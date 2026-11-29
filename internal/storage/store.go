package storage

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"skillsman/internal/agents"
	"skillsman/internal/model"
	"skillsman/internal/skillpkg"
)

// Store manages the thread-safe persisted AppState and canonical file directories.
type Store struct {
	mu    sync.RWMutex
	paths Paths
	state model.AppState
}

// NewStore opens or initializes the store at the resolved root directory.
func NewStore(customRoot string) (*Store, error) {
	root, portable := ResolveRoot(customRoot)
	paths, err := BuildPaths(root, portable)
	if err != nil {
		return nil, err
	}
	s := &Store{paths: paths}
	if err := s.loadOrInit(); err != nil {
		return nil, err
	}
	return s, nil
}

// Paths returns a copy of the resolved storage paths.
func (s *Store) Paths() Paths {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.paths
}

// StateSnapshot returns a deep-cloned copy of the current AppState.
func (s *Store) StateSnapshot() model.AppState {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return cloneState(s.state)
}

// Read executes a read-only callback under the store read lock.
func (s *Store) Read(fn func(state *model.AppState)) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	fn(&s.state)
}

// Update executes a mutating callback under write lock and persists state atomically.
func (s *Store) Update(fn func(state *model.AppState) error) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	snapshot := cloneState(s.state)
	if err := fn(&s.state); err != nil {
		s.state = snapshot
		return err
	}
	normalizeState(&s.state)
	if err := s.saveLocked(); err != nil {
		s.state = snapshot
		return err
	}
	return nil
}

// SwitchRoot relocates the active root paths and reloads or migrates state safely.
func (s *Store) SwitchRoot(newCustomRoot string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if s.paths.Portable {
		return errors.New("cannot change store root in portable mode")
	}

	trimmed := strings.TrimSpace(newCustomRoot)
	root, portable := ResolveRootTarget(trimmed)
	if absRoot, err := filepath.Abs(root); err == nil {
		root = absRoot
	}
	newPaths, err := BuildPaths(root, portable)
	if err != nil {
		return err
	}

	if _, statErr := os.Stat(newPaths.State); errors.Is(statErr, os.ErrNotExist) {
		nextState := cloneState(s.state)
		if !strings.EqualFold(filepath.Clean(s.paths.Root), filepath.Clean(newPaths.Root)) {
			if err := migrateStoreAssets(s.paths, newPaths); err != nil {
				return err
			}
			rebaseStatePaths(&nextState, s.paths, newPaths)
		}
		nextState.Settings.CustomStoreRoot = trimmed
		if err := saveStateToPath(newPaths.State, &nextState); err != nil {
			return err
		}
		if err := SaveBootstrapCustomRoot(trimmed); err != nil {
			_ = os.Remove(newPaths.State)
			return err
		}
		s.paths = newPaths
		s.state = nextState
		return nil
	} else if statErr != nil {
		return statErr
	}

	loaded, err := readStateFile(newPaths.State)
	if err != nil {
		return err
	}
	mergeMissingBuiltinAgents(&loaded)
	normalizeState(&loaded)
	loaded.Settings.CustomStoreRoot = trimmed

	if err := saveStateToPath(newPaths.State, &loaded); err != nil {
		return err
	}
	if err := SaveBootstrapCustomRoot(trimmed); err != nil {
		return err
	}
	s.paths = newPaths
	s.state = loaded
	return nil
}

func readStateFile(statePath string) (model.AppState, error) {
	data, err := os.ReadFile(statePath)
	if err != nil {
		return model.AppState{}, err
	}
	var loaded model.AppState
	if err := json.Unmarshal(data, &loaded); err != nil {
		return model.AppState{}, err
	}
	normalizeState(&loaded)
	return loaded, nil
}

func migrateStoreAssets(oldPaths, newPaths Paths) error {
	pairs := [][2]string{
		{oldPaths.Store, newPaths.Store},
		{oldPaths.Repos, newPaths.Repos},
		{oldPaths.Guides, newPaths.Guides},
		{oldPaths.Backups, newPaths.Backups},
	}
	for _, pair := range pairs {
		src, dst := pair[0], pair[1]
		if src == "" || dst == "" || strings.EqualFold(filepath.Clean(src), filepath.Clean(dst)) {
			continue
		}
		st, err := os.Stat(src)
		if err != nil || !st.IsDir() {
			continue
		}
		entries, err := os.ReadDir(src)
		if err != nil || len(entries) == 0 {
			continue
		}
		if err := skillpkg.CopyDir(src, dst); err != nil {
			return err
		}
	}
	return nil
}

func rebasePath(p, oldBase, newBase string) string {
	if p == "" || oldBase == "" || newBase == "" {
		return p
	}
	cleanP := filepath.Clean(p)
	cleanOld := filepath.Clean(oldBase)
	if strings.EqualFold(cleanP, cleanOld) {
		return filepath.Clean(newBase)
	}
	prefix := cleanOld + string(filepath.Separator)
	if strings.HasPrefix(strings.ToLower(cleanP), strings.ToLower(prefix)) {
		rel := cleanP[len(prefix):]
		return filepath.Join(newBase, rel)
	}
	return p
}

func rebaseStatePaths(st *model.AppState, oldPaths, newPaths Paths) {
	for i := range st.Skills {
		st.Skills[i].StorePath = rebasePath(st.Skills[i].StorePath, oldPaths.Store, newPaths.Store)
	}
	for i := range st.Repos {
		st.Repos[i].CachePath = rebasePath(st.Repos[i].CachePath, oldPaths.Repos, newPaths.Repos)
	}
	for k, rec := range st.Deployments {
		rec.SourceStorePath = rebasePath(rec.SourceStorePath, oldPaths.Store, newPaths.Store)
		rec.SourceStorePath = rebasePath(rec.SourceStorePath, oldPaths.Guides, newPaths.Guides)
		st.Deployments[k] = rec
	}
}

func (s *Store) loadOrInit() error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, err := os.Stat(s.paths.State); errors.Is(err, os.ErrNotExist) {
		s.state = defaultInitialState()
		return s.saveLocked()
	}
	if err := s.loadLocked(); err != nil {
		return err
	}
	// Merge any new builtin agents added in newer versions
	changed := mergeMissingBuiltinAgents(&s.state)
	normalizeState(&s.state)
	if changed {
		return s.saveLocked()
	}
	return nil
}

func (s *Store) loadLocked() error {
	loaded, err := readStateFile(s.paths.State)
	if err != nil {
		return err
	}
	s.state = loaded
	return nil
}

func saveStateToPath(statePath string, st *model.AppState) error {
	normalizeState(st)
	data, err := json.MarshalIndent(st, "", "  ")
	if err != nil {
		return err
	}
	return writeFileAtomic(statePath, data, 0644)
}

func (s *Store) saveLocked() error {
	return saveStateToPath(s.paths.State, &s.state)
}

func defaultInitialState() model.AppState {
	now := time.Now().Format(time.RFC3339)
	detectedAgents := agents.DetectInstalledAgents(agents.BuiltinPresets(), true)
	hasAnyEnabled := false
	for _, a := range detectedAgents {
		if a.Enabled {
			hasAnyEnabled = true
			break
		}
	}
	if !hasAnyEnabled && len(detectedAgents) > 0 {
		detectedAgents[0].Enabled = true
	}

	st := model.AppState{
		Version: 1,
		Skills:  []model.Skill{},
		Agents:  detectedAgents,
		Projects: []model.Project{},
		Workflows: []model.Workflow{
			{
				ID:            "wf-fullstack-default",
				Name:          "全栈标准开发流",
				Slug:          "fullstack-standard",
				Description:   "按「规划 → 开发 → 测试 → 审查」四阶段组织项目常用 Skills，可自由分配给全局、单 Agent 或项目。",
				Color:         "#0078D4",
				GenerateGuide: false,
				Stages: []model.WorkflowStage{
					{ID: "stg-plan", Name: "规划设计", Order: 1, SkillIDs: []string{}},
					{ID: "stg-dev", Name: "编码实现", Order: 2, SkillIDs: []string{}},
					{ID: "stg-test", Name: "测试验证", Order: 3, SkillIDs: []string{}},
					{ID: "stg-review", Name: "审查交付", Order: 4, SkillIDs: []string{}},
				},
				CreatedAt: now,
				UpdatedAt: now,
			},
		},
		Global: model.GlobalAssignment{
			SkillIDs:    []string{},
			WorkflowIDs: []string{},
		},
		Repos: []model.RepoSource{
			{
				ID:               "repo-anthropics-skills",
				Name:             "Anthropic Official Skills",
				URL:              "https://github.com/anthropics/skills.git",
				Branch:           "main",
				DiscoveredSkills: []model.DiscoveredSkill{},
			},
			{
				ID:               "repo-vercel-agent-skills",
				Name:             "Vercel Labs Agent Skills",
				URL:              "https://github.com/vercel-labs/agent-skills.git",
				Branch:           "main",
				DiscoveredSkills: []model.DiscoveredSkill{},
			},
		},
		Registries: []model.RegistrySource{
			{
				ID:      "reg-skills-sh",
				Name:    "skills.sh 在线市场",
				Kind:    "skills.sh",
				URL:     "https://skills.sh",
				Enabled: true,
				Builtin: true,
			},
		},
		Deployments: map[string]model.DeploymentRecord{},
		Conflicts:   []model.ConflictItem{},
		Settings: model.Settings{
			Theme:                model.ThemeSystem,
			FollowSystemAccent:   true,
			Language:             model.LangZhCN,
			NavPosition:          model.NavLeft,
			CloseToTray:          true,
			AutoStart:            false,
			AutoCheckUpdates:     true,
			CheckIntervalMinutes: 60,
		},
	}
	normalizeState(&st)
	return st
}

func mergeMissingBuiltinAgents(st *model.AppState) bool {
	existing := make(map[string]struct{}, len(st.Agents))
	for _, a := range st.Agents {
		existing[a.ID] = struct{}{}
	}
	changed := false
	for _, preset := range agents.DetectInstalledAgents(agents.BuiltinPresets(), true) {
		if _, ok := existing[preset.ID]; !ok {
			st.Agents = append(st.Agents, preset)
			changed = true
		}
	}
	return changed
}

func normalizeState(st *model.AppState) {
	if st.Version == 0 {
		st.Version = 1
	}
	if st.Skills == nil {
		st.Skills = []model.Skill{}
	}
	for i := range st.Skills {
		if st.Skills[i].Tags == nil {
			st.Skills[i].Tags = []string{}
		}
		if st.Skills[i].Files == nil {
			st.Skills[i].Files = []string{}
		}
	}
	if st.Agents == nil {
		st.Agents = []model.AgentProfile{}
	}
	for i := range st.Agents {
		if st.Agents[i].GlobalMutedSkillIDs == nil {
			st.Agents[i].GlobalMutedSkillIDs = []string{}
		}
		if st.Agents[i].GlobalMutedWorkflowIDs == nil {
			st.Agents[i].GlobalMutedWorkflowIDs = []string{}
		}
		if st.Agents[i].UserSkillIDs == nil {
			st.Agents[i].UserSkillIDs = []string{}
		}
		if st.Agents[i].UserWorkflowIDs == nil {
			st.Agents[i].UserWorkflowIDs = []string{}
		}
		if st.Agents[i].DefaultDeployMode == "" {
			st.Agents[i].DefaultDeployMode = model.DeployJunction
		}
	}
	if st.Projects == nil {
		st.Projects = []model.Project{}
	}
	for i := range st.Projects {
		if st.Projects[i].EnabledAgentIDs == nil {
			st.Projects[i].EnabledAgentIDs = []string{}
		}
		if st.Projects[i].WorkflowIDs == nil {
			st.Projects[i].WorkflowIDs = []string{}
		}
		if st.Projects[i].DirectSkillIDs == nil {
			st.Projects[i].DirectSkillIDs = []string{}
		}
		if st.Projects[i].ExcludedSkillIDs == nil {
			st.Projects[i].ExcludedSkillIDs = []string{}
		}
		if st.Projects[i].AgentOverrides == nil {
			st.Projects[i].AgentOverrides = map[string]model.ProjectAgentOverride{}
		}
		for k, ov := range st.Projects[i].AgentOverrides {
			if ov.ExtraSkillIDs == nil {
				ov.ExtraSkillIDs = []string{}
			}
			if ov.MutedSkillIDs == nil {
				ov.MutedSkillIDs = []string{}
			}
			if ov.ExtraWorkflowIDs == nil {
				ov.ExtraWorkflowIDs = []string{}
			}
			if ov.MutedWorkflowIDs == nil {
				ov.MutedWorkflowIDs = []string{}
			}
			st.Projects[i].AgentOverrides[k] = ov
		}
	}
	if st.Workflows == nil {
		st.Workflows = []model.Workflow{}
	}
	for i := range st.Workflows {
		if st.Workflows[i].Stages == nil {
			st.Workflows[i].Stages = []model.WorkflowStage{}
		}
		for j := range st.Workflows[i].Stages {
			if st.Workflows[i].Stages[j].SkillIDs == nil {
				st.Workflows[i].Stages[j].SkillIDs = []string{}
			}
		}
	}
	if st.Global.SkillIDs == nil {
		st.Global.SkillIDs = []string{}
	}
	if st.Global.WorkflowIDs == nil {
		st.Global.WorkflowIDs = []string{}
	}
	if st.Repos == nil {
		st.Repos = []model.RepoSource{}
	}
	for i := range st.Repos {
		if st.Repos[i].DiscoveredSkills == nil {
			st.Repos[i].DiscoveredSkills = []model.DiscoveredSkill{}
		}
		for j := range st.Repos[i].DiscoveredSkills {
			if st.Repos[i].DiscoveredSkills[j].Tags == nil {
				st.Repos[i].DiscoveredSkills[j].Tags = []string{}
			}
		}
	}
	if st.Registries == nil {
		st.Registries = []model.RegistrySource{}
	}
	if st.Deployments == nil {
		st.Deployments = map[string]model.DeploymentRecord{}
	}
	if st.Conflicts == nil {
		st.Conflicts = []model.ConflictItem{}
	}
	if st.Settings.Theme == "" {
		st.Settings.Theme = model.ThemeSystem
	}
	if st.Settings.Language == "" {
		st.Settings.Language = model.LangZhCN
	}
	if st.Settings.NavPosition != model.NavTop {
		st.Settings.NavPosition = model.NavLeft
	}
	if st.Settings.CheckIntervalMinutes <= 0 {
		st.Settings.CheckIntervalMinutes = 60
	}
}

func cloneState(st model.AppState) model.AppState {
	b, _ := json.Marshal(st)
	var copySt model.AppState
	_ = json.Unmarshal(b, &copySt)
	normalizeState(&copySt)
	return copySt
}

// SkillStorePath computes the canonical folder path for a skill slug inside store/.
func (s *Store) SkillStorePath(slug string) string {
	return filepath.Join(s.Paths().Store, slug)
}
