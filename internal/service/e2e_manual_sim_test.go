//go:build windows

package service

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"
	"unicode/utf8"

	"skillsman/internal/deployer"
	"skillsman/internal/model"
	"skillsman/internal/repo"
	"skillsman/internal/resolver"
	"skillsman/internal/skillpkg"
	"skillsman/internal/storage"
	"skillsman/internal/winutil"
)

func setupIsolatedTestService(t *testing.T) (*SkillsService, *storage.Store, string) {
	t.Helper()
	tmp := t.TempDir()
	storeRoot := filepath.Join(tmp, "skillsman-root")
	store, err := storage.NewStore(storeRoot)
	if err != nil {
		t.Fatalf("NewStore failed: %v", err)
	}

	fakeHome := filepath.Join(tmp, "fake-home")
	err = store.Update(func(st *model.AppState) error {
		st.Agents = []model.AgentProfile{
			{
				ID:                   "claude",
				Name:                 "Claude Code",
				Builtin:              true,
				Enabled:              true,
				Detected:             true,
				UserSkillsDir:        filepath.Join(fakeHome, "claude", "skills"),
				ProjectSkillsRelDir:  ".claude/skills",
				DefaultDeployMode:    model.DeployJunction,
				WorkflowGuideEnabled: true,
			},
			{
				ID:                   "codex",
				Name:                 "OpenAI Codex",
				Builtin:              true,
				Enabled:              true,
				Detected:             true,
				UserSkillsDir:        filepath.Join(fakeHome, "codex", "skills"),
				ProjectSkillsRelDir:  ".codex/skills",
				DefaultDeployMode:    model.DeployCopy,
				WorkflowGuideEnabled: true,
			},
			{
				ID:                   "cursor",
				Name:                 "Cursor",
				Builtin:              true,
				Enabled:              false,
				Detected:             false,
				UserSkillsDir:        filepath.Join(fakeHome, "cursor", "skills"),
				ProjectSkillsRelDir:  ".cursor/skills",
				DefaultDeployMode:    model.DeployJunction,
				WorkflowGuideEnabled: true,
			},
		}
		for _, a := range st.Agents {
			if mkErr := os.MkdirAll(a.UserSkillsDir, 0755); mkErr != nil {
				return mkErr
			}
		}
		st.Workflows = []model.Workflow{}
		st.Projects = []model.Project{}
		st.Repos = []model.RepoSource{}
		return nil
	})
	if err != nil {
		t.Fatalf("failed to isolate test agents: %v", err)
	}
	svc := NewSkillsService(store, &RuntimeHooks{})
	return svc, store, tmp
}

func runGitTestCmd(t *testing.T, dir string, args ...string) {
	t.Helper()
	fullArgs := append([]string{"-c", "core.longpaths=true"}, args...)
	cmd := exec.Command("git", fullArgs...)
	cmd.Dir = dir
	out, err := cmd.CombinedOutput()
	if err != nil {
		t.Fatalf("git %v failed: %v\n%s", args, err, string(out))
	}
}

func TestCreateSkillNoDeadlockAndYAMLRoundTrip(t *testing.T) {
	svc, _, _ := setupIsolatedTestService(t)

	done := make(chan model.Skill, 1)
	errCh := make(chan error, 1)
	wantName := `Go "Pro" 审查助手`
	wantDesc := `用于审查 "重要" 代码与 C:\src 路径`
	longChineseBody := strings.Repeat("中文描述测试截断安全性与多字节字符完整性。", 12)

	go func() {
		sk, err := svc.CreateSkill(wantName, wantDesc, "QA Tester", "1.0.0", []string{"go", "review"}, longChineseBody)
		if err != nil {
			errCh <- err
			return
		}
		done <- sk
	}()

	var created model.Skill
	select {
	case err := <-errCh:
		t.Fatalf("CreateSkill returned error: %v", err)
	case created = <-done:
	case <-time.After(3 * time.Second):
		t.Fatalf("CreateSkill deadlocked (timeout > 3s)")
	}

	if created.Name != wantName {
		t.Fatalf("expected name %q, got %q", wantName, created.Name)
	}
	if created.Description != wantDesc {
		t.Fatalf("expected description %q, got %q", wantDesc, created.Description)
	}

	// Save twice without changing values to verify zero backslash inflation
	for i := 0; i < 2; i++ {
		updated, err := svc.SaveSkillContent(created.ID, wantName, wantDesc, "QA Tester", "1.0.1", []string{"go", "a,b"}, longChineseBody)
		if err != nil {
			t.Fatalf("SaveSkillContent pass %d failed: %v", i+1, err)
		}
		if updated.Name != wantName || updated.Description != wantDesc {
			t.Fatalf("roundtrip %d corrupted values: name=%q desc=%q", i+1, updated.Name, updated.Description)
		}
	}

	content, err := svc.ReadSkillContent(created.ID)
	if err != nil {
		t.Fatalf("ReadSkillContent failed: %v", err)
	}
	if content.Name != wantName || content.Description != wantDesc {
		t.Fatalf("ReadSkillContent mismatch: name=%q desc=%q", content.Name, content.Description)
	}
	if len(content.Tags) != 2 || content.Tags[1] != "a,b" {
		t.Fatalf("expected quoted comma tag preserved, got %+v", content.Tags)
	}

	// Verify UTF-8 rune truncation in inferDescription
	meta, _ := skillpkg.ParseSkillMD(longChineseBody, "fallback")
	if !utf8.ValidString(meta.Description) {
		t.Fatalf("inferred Chinese description produced invalid UTF-8: %q", meta.Description)
	}
	if !strings.HasSuffix(meta.Description, "...") || len([]rune(meta.Description)) > 180 {
		t.Fatalf("unexpected inferred rune length=%d desc=%q", len([]rune(meta.Description)), meta.Description)
	}
}

func TestMatrixAndProjectWorkflowSkillMuteE2E(t *testing.T) {
	svc, store, tmp := setupIsolatedTestService(t)

	sk, err := svc.CreateSkill("Review Helper", "Checks PRs", "QA", "1.0.0", []string{"qa"}, "Body")
	if err != nil {
		t.Fatalf("CreateSkill failed: %v", err)
	}
	wf, err := svc.SaveWorkflow(model.Workflow{
		Name:          "Dev Pipeline",
		GenerateGuide: true,
		Stages: []model.WorkflowStage{
			{Name: "Review", SkillIDs: []string{sk.ID}},
		},
	})
	if err != nil {
		t.Fatalf("SaveWorkflow failed: %v", err)
	}

	projPath := filepath.Join(tmp, "proj-alpha")
	if err := os.MkdirAll(projPath, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(projPath, ".gitignore"), []byte("dist/\n"), 0644); err != nil {
		t.Fatal(err)
	}
	proj, err := svc.AddProject(projPath)
	if err != nil {
		t.Fatalf("AddProject failed: %v", err)
	}

	if _, err := svc.ToggleProjectWorkflow(proj.ID, "", wf.ID, true); err != nil {
		t.Fatalf("ToggleProjectWorkflow failed: %v", err)
	}

	matrixBefore := svc.GetMatrix(string(model.ScopeProject), proj.ID)
	var wfCellClaude model.MatrixCell
	var skCellClaude model.MatrixCell
	for _, r := range matrixBefore.Rows {
		for _, c := range r.Cells {
			if c.AgentID == "claude" {
				if r.ID == wf.ID {
					wfCellClaude = c
				}
				if r.ID == sk.ID {
					skCellClaude = c
				}
			}
		}
	}
	if !wfCellClaude.Active || !wfCellClaude.Inherited || wfCellClaude.Direct {
		t.Fatalf("expected workflow cell inherited & not direct before mute, got %+v", wfCellClaude)
	}
	if !skCellClaude.Active || !skCellClaude.Inherited || skCellClaude.Direct {
		t.Fatalf("expected skill cell inherited & not direct before mute, got %+v", skCellClaude)
	}

	// Mute the project-inherited workflow for claude ONLY
	sum, err := svc.ToggleProjectWorkflowMute(proj.ID, "claude", wf.ID, true)
	if err != nil {
		t.Fatalf("ToggleProjectWorkflowMute failed: %v", err)
	}
	if len(sum.Errors) > 0 {
		t.Fatalf("unexpected sync errors: %v", sum.Errors)
	}

	// Claude project directory must NOT have skill or guide; Codex project directory MUST have both
	claudeProjSkill := filepath.Join(projPath, ".claude", "skills", sk.Slug)
	codexProjSkill := filepath.Join(projPath, ".codex", "skills", sk.Slug)
	codexProjGuide := filepath.Join(projPath, ".codex", "skills", "workflow-"+wf.Slug, "SKILL.md")
	if _, err := os.Lstat(claudeProjSkill); !os.IsNotExist(err) {
		t.Fatalf("expected claude project skill muted/absent at %s", claudeProjSkill)
	}
	if _, err := os.Stat(filepath.Join(codexProjSkill, "SKILL.md")); err != nil {
		t.Fatalf("expected codex project skill deployed: %v", err)
	}
	if _, err := os.Stat(codexProjGuide); err != nil {
		t.Fatalf("expected codex workflow guide deployed: %v", err)
	}

	gi, err := os.ReadFile(filepath.Join(projPath, ".gitignore"))
	if err != nil || !strings.Contains(string(gi), "dist/") || !strings.Contains(string(gi), ".codex/skills/"+sk.Slug+"/") {
		t.Fatalf("unexpected .gitignore after sync:\n%s", string(gi))
	}

	// Unmute workflow for claude and verify junction is created
	if _, err := svc.ToggleProjectWorkflowMute(proj.ID, "claude", wf.ID, false); err != nil {
		t.Fatalf("unmute workflow failed: %v", err)
	}
	if isJ, _ := winutil.IsJunction(claudeProjSkill); !isJ {
		t.Fatalf("expected claude project skill junction after unmute at %s", claudeProjSkill)
	}

	// Delete project -> cleans up deployments and managed .gitignore block while preserving dist/
	if err := svc.DeleteProject(proj.ID); err != nil {
		t.Fatalf("DeleteProject failed: %v", err)
	}
	giAfter, _ := os.ReadFile(filepath.Join(projPath, ".gitignore"))
	if strings.Contains(string(giAfter), "SkillsMan Managed") || !strings.Contains(string(giAfter), "dist/") {
		t.Fatalf("expected SkillsMan block removed and dist/ preserved, got:\n%s", string(giAfter))
	}
	_ = store
}

func TestAdoptLocalSkillsDisabledVsEnabledAgentSafety(t *testing.T) {
	svc, store, _ := setupIsolatedTestService(t)
	snap := svc.GetSnapshot()
	var claudeDir, cursorDir string
	for _, a := range snap.State.Agents {
		if a.ID == "claude" {
			claudeDir = a.UserSkillsDir
		} else if a.ID == "cursor" {
			cursorDir = a.UserSkillsDir
		}
	}

	enabledLocal := filepath.Join(claudeDir, "local-enabled")
	disabledLocal := filepath.Join(cursorDir, "local-disabled")
	for _, pair := range []struct {
		dir  string
		name string
	}{
		{enabledLocal, "Local Enabled"},
		{disabledLocal, "Local Disabled"},
	} {
		if err := os.MkdirAll(pair.dir, 0755); err != nil {
			t.Fatal(err)
		}
		md := skillpkg.SerializeSkillMD(pair.name, "desc", "qa", "1.0", nil, "# "+pair.name+"\n")
		if err := os.WriteFile(filepath.Join(pair.dir, "SKILL.md"), []byte(md), 0644); err != nil {
			t.Fatal(err)
		}
	}

	detected := svc.ScanLocalSkills()
	if len(detected) != 2 {
		t.Fatalf("expected 2 detected skills, got %d: %+v", len(detected), detected)
	}

	adopted, err := svc.AdoptLocalSkills([]string{enabledLocal, disabledLocal})
	if err != nil {
		t.Fatalf("AdoptLocalSkills failed: %v", err)
	}
	if len(adopted) != 2 {
		t.Fatalf("expected 2 adopted skills, got %d", len(adopted))
	}

	// Enabled agent folder must now be a junction pointing to store
	if isJ, _ := winutil.IsJunction(enabledLocal); !isJ {
		t.Fatalf("expected enabled agent skill %s converted to junction", enabledLocal)
	}
	// Disabled agent folder must still exist intact on disk (never deleted!)
	if _, err := os.Stat(filepath.Join(disabledLocal, "SKILL.md")); err != nil {
		t.Fatalf("disabled agent original skill was unexpectedly deleted: %v", err)
	}
	_ = store
}

func TestConflictBackupUniqueAdoptAndCopyDriftForceSync(t *testing.T) {
	svc, store, _ := setupIsolatedTestService(t)
	snap := svc.GetSnapshot()
	var codexDir string
	for _, a := range snap.State.Agents {
		if a.ID == "codex" {
			codexDir = a.UserSkillsDir
		}
	}

	conflictPath := filepath.Join(codexDir, "shared-skill")
	if err := os.MkdirAll(conflictPath, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(conflictPath, "SKILL.md"), []byte("---\nname: Unmanaged One\n---\nKeep\n"), 0644); err != nil {
		t.Fatal(err)
	}

	sk, err := svc.CreateSkill("shared-skill", "Canonical", "QA", "1.0", nil, "Canonical body")
	if err != nil {
		t.Fatal(err)
	}
	sum, err := svc.ToggleAgentUserSkill("codex", sk.ID, true)
	if err != nil {
		t.Fatal(err)
	}
	if len(sum.Conflicts) != 1 {
		t.Fatalf("expected 1 conflict on codex, got %+v", sum.Conflicts)
	}

	// Trigger two backups in rapid succession (same second) to ensure unique backup directories
	if _, err := svc.ResolveConflictBackup(conflictPath); err != nil {
		t.Fatalf("ResolveConflictBackup #1 failed: %v", err)
	}
	// Simulate another unmanaged dir at the same path after removing copy
	_ = os.RemoveAll(conflictPath)
	_ = os.MkdirAll(conflictPath, 0755)
	_ = os.WriteFile(filepath.Join(conflictPath, "SKILL.md"), []byte("---\nname: Unmanaged Two\n---\nKeep2\n"), 0644)
	if _, err := svc.ResolveConflictBackup(conflictPath); err != nil {
		t.Fatalf("ResolveConflictBackup #2 failed: %v", err)
	}

	backups, err := os.ReadDir(store.Paths().Backups)
	if err != nil {
		t.Fatal(err)
	}
	if len(backups) < 2 {
		t.Fatalf("expected 2 distinct backup directories in %s, got %d", store.Paths().Backups, len(backups))
	}

	// Simulate Copy drift and ForceSyncDrift recovery
	if err := os.WriteFile(filepath.Join(conflictPath, "SKILL.md"), []byte("locally modified"), 0644); err != nil {
		t.Fatal(err)
	}
	issues := svc.CheckHealth()
	foundDrift := false
	for _, iss := range issues {
		if iss.Kind == "drift" && winutil.PathsEqualFold(iss.TargetPath, conflictPath) {
			foundDrift = true
		}
	}
	if !foundDrift {
		t.Fatalf("expected drift issue detected, got %+v", issues)
	}
	if _, err := svc.ForceSyncDrift(conflictPath); err != nil {
		t.Fatalf("ForceSyncDrift failed: %v", err)
	}
	restored, _ := os.ReadFile(filepath.Join(conflictPath, "SKILL.md"))
	if !strings.Contains(string(restored), "Canonical body") {
		t.Fatalf("expected canonical body after ForceSyncDrift, got %q", string(restored))
	}
}

func TestLocalLongPathGitRepoInstallDeleteAndSubpathTraversal(t *testing.T) {
	svc, _, tmp := setupIsolatedTestService(t)

	deepRepo := filepath.Join(tmp, "very-long-workspace-parent-directory-segment", "nested-level-for-windows-path-length-regression", "local-git-repo")
	skDir := filepath.Join(deepRepo, "skills", "repo-alpha")
	if err := os.MkdirAll(skDir, 0755); err != nil {
		t.Fatal(err)
	}
	_ = os.WriteFile(filepath.Join(skDir, "SKILL.md"), []byte("---\nname: Repo Alpha\ndescription: From local git\n---\n# Alpha\n"), 0644)

	runGitTestCmd(t, deepRepo, "init", "-b", "main")
	runGitTestCmd(t, deepRepo, "config", "user.email", "qa@skillsman.local")
	runGitTestCmd(t, deepRepo, "config", "user.name", "QA")
	runGitTestCmd(t, deepRepo, "add", ".")
	runGitTestCmd(t, deepRepo, "commit", "-m", "init")

	addedRepo, err := svc.AddRepo(deepRepo, "main", "")
	if err != nil {
		t.Fatalf("AddRepo on deep local repo failed: %v", err)
	}
	if len(addedRepo.ID) > 50 {
		t.Fatalf("expected concise repo ID to avoid MAX_PATH issues, got len=%d (%s)", len(addedRepo.ID), addedRepo.ID)
	}
	if len(addedRepo.DiscoveredSkills) != 1 || addedRepo.DiscoveredSkills[0].Subpath != "skills/repo-alpha" {
		t.Fatalf("unexpected discovered skills: %+v", addedRepo.DiscoveredSkills)
	}

	// Reject subpath traversal attempt
	if _, _, err := repo.InstallSkillFromRepo(addedRepo, "../../outside", filepath.Join(tmp, "out"), nil); err == nil {
		t.Fatalf("expected subpath traversal error, got nil")
	}

	installed, err := svc.InstallRepoSkills(addedRepo.ID, []string{"skills/repo-alpha"})
	if err != nil || len(installed) != 1 {
		t.Fatalf("InstallRepoSkills failed: err=%v installed=%+v", err, installed)
	}

	// Verify DiscoveredSkills marked as installed, then cleared after DeleteSkill
	snap1 := svc.GetSnapshot()
	if snap1.State.Repos[0].DiscoveredSkills[0].InstalledSkillID == "" {
		t.Fatalf("expected InstalledSkillID set after install")
	}
	if err := svc.DeleteSkill(installed[0].ID); err != nil {
		t.Fatalf("DeleteSkill failed: %v", err)
	}
	snap2 := svc.GetSnapshot()
	if snap2.State.Repos[0].DiscoveredSkills[0].InstalledSkillID != "" {
		t.Fatalf("expected InstalledSkillID cleared after DeleteSkill, got %q", snap2.State.Repos[0].DiscoveredSkills[0].InstalledSkillID)
	}
}

func TestCustomRegistrySearchInstallOutsideLockAndDelete(t *testing.T) {
	svc, _, tmp := setupIsolatedTestService(t)

	localRepo := filepath.Join(tmp, "market-source-repo")
	skDir := filepath.Join(localRepo, "skills", "market-skill")
	if err := os.MkdirAll(skDir, 0755); err != nil {
		t.Fatal(err)
	}
	_ = os.WriteFile(filepath.Join(skDir, "SKILL.md"), []byte("---\nname: Market Skill\ndescription: From mock market\n---\n# Market\n"), 0644)
	runGitTestCmd(t, localRepo, "init", "-b", "main")
	runGitTestCmd(t, localRepo, "config", "user.email", "qa@skillsman.local")
	runGitTestCmd(t, localRepo, "config", "user.name", "QA")
	runGitTestCmd(t, localRepo, "add", ".")
	runGitTestCmd(t, localRepo, "commit", "-m", "init market")

	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		payload := map[string]any{
			"skills": []map[string]any{
				{
					"id":          "mock/market-skill",
					"slug":        "market-skill",
					"name":        "Market Skill",
					"description": "From mock market",
					"repoUrl":     localRepo,
					"subpath":     "skills/market-skill",
					"installs":    99,
					"tags":        []string{"market"},
				},
			},
		}
		_ = json.NewEncoder(w).Encode(payload)
	}))
	defer srv.Close()

	reg, err := svc.AddCustomRegistry("Mock JSON", srv.URL)
	if err != nil {
		t.Fatalf("AddCustomRegistry failed: %v", err)
	}
	items, err := svc.SearchRegistry(reg.ID, "market")
	if err != nil || len(items) != 1 {
		t.Fatalf("SearchRegistry failed: err=%v items=%+v", err, items)
	}
	installed, err := svc.InstallRegistryItem(items[0])
	if err != nil || installed.SourceType != "registry" {
		t.Fatalf("InstallRegistryItem failed: err=%v sk=%+v", err, installed)
	}
	if err := svc.DeleteRegistry(reg.ID); err != nil {
		t.Fatalf("DeleteRegistry failed: %v", err)
	}
}

func TestWorkflowSlugUniquenessAndGuideGeneration(t *testing.T) {
	svc, _, _ := setupIsolatedTestService(t)

	sk, err := svc.CreateSkill("Stage Skill", "Stage", "QA", "1.0", nil, "Body")
	if err != nil {
		t.Fatal(err)
	}
	wf1, err := svc.SaveWorkflow(model.Workflow{
		Name:          "Team Flow",
		GenerateGuide: true,
		Stages:        []model.WorkflowStage{{Name: "S1", SkillIDs: []string{sk.ID}}},
	})
	if err != nil {
		t.Fatal(err)
	}
	wf2, err := svc.SaveWorkflow(model.Workflow{
		Name:          "Team Flow",
		GenerateGuide: true,
		Stages:        []model.WorkflowStage{{Name: "S1", SkillIDs: []string{sk.ID}}},
	})
	if err != nil {
		t.Fatal(err)
	}
	if wf1.Slug == wf2.Slug {
		t.Fatalf("expected unique workflow slugs for duplicate names, both got %q", wf1.Slug)
	}

	if _, err := svc.ToggleGlobalWorkflow(wf1.ID, true); err != nil {
		t.Fatal(err)
	}
	if _, err := svc.ToggleGlobalWorkflow(wf2.ID, true); err != nil {
		t.Fatal(err)
	}

	snap := svc.GetSnapshot()
	var claudeDir string
	for _, a := range snap.State.Agents {
		if a.ID == "claude" {
			claudeDir = a.UserSkillsDir
		}
	}
	if _, err := os.Stat(filepath.Join(claudeDir, "workflow-"+wf1.Slug, "SKILL.md")); err != nil {
		t.Fatalf("missing guide for wf1: %v", err)
	}
	if _, err := os.Stat(filepath.Join(claudeDir, "workflow-"+wf2.Slug, "SKILL.md")); err != nil {
		t.Fatalf("missing guide for wf2: %v", err)
	}
	if err := svc.DeleteWorkflow(wf1.ID); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Lstat(filepath.Join(claudeDir, "workflow-"+wf1.Slug)); !os.IsNotExist(err) {
		t.Fatalf("expected wf1 guide cleaned up after DeleteWorkflow")
	}

	// Keep helper import used for explicit BuildMatrix / Deployer checks
	_ = resolver.NormalizePathKey(claudeDir)
	_ = deployer.CheckHealth(snap.State)
}

func TestSettingsNavPositionPersistenceAndNormalization(t *testing.T) {
	svc, store, _ := setupIsolatedTestService(t)
	storeRoot := store.Paths().Root

	snap0 := svc.GetSnapshot()
	if snap0.State.Settings.NavPosition != model.NavLeft {
		t.Fatalf("expected default NavPosition=%q, got %q", model.NavLeft, snap0.State.Settings.NavPosition)
	}

	// Switch to top navigation while preserving AutoStart so registry is untouched
	next := snap0.State.Settings
	next.NavPosition = model.NavTop
	saved, err := svc.SaveSettings(next)
	if err != nil {
		t.Fatalf("SaveSettings(NavTop) failed: %v", err)
	}
	if saved.State.Settings.NavPosition != model.NavTop {
		t.Fatalf("expected returned NavPosition=%q, got %q", model.NavTop, saved.State.Settings.NavPosition)
	}

	// Re-open store from disk to verify persistence in state.json
	reopened, err := storage.NewStore(storeRoot)
	if err != nil {
		t.Fatalf("reopen store failed: %v", err)
	}
	if got := reopened.StateSnapshot().Settings.NavPosition; got != model.NavTop {
		t.Fatalf("expected persisted NavPosition=%q after reopen, got %q", model.NavTop, got)
	}

	// Invalid NavPosition values must normalize back to NavLeft
	invalid := saved.State.Settings
	invalid.NavPosition = model.NavPosition("bottom-invalid")
	normSnap, err := svc.SaveSettings(invalid)
	if err != nil {
		t.Fatalf("SaveSettings(invalid) failed: %v", err)
	}
	if normSnap.State.Settings.NavPosition != model.NavLeft {
		t.Fatalf("expected invalid NavPosition normalized to %q, got %q", model.NavLeft, normSnap.State.Settings.NavPosition)
	}
}

func TestProjectPathValidationBatchIDsAndSettingsGuards(t *testing.T) {
	tmpHome := t.TempDir()
	t.Setenv("LOCALAPPDATA", filepath.Join(tmpHome, "localappdata"))
	t.Setenv("APPDATA", filepath.Join(tmpHome, "appdata"))
	t.Setenv("USERPROFILE", filepath.Join(tmpHome, "home"))

	svc, store, tmp := setupIsolatedTestService(t)

	// 1. AddProject rejects empty / whitespace paths instead of registering "."
	for _, empty := range []string{"", "   "} {
		if _, err := svc.AddProject(empty); err == nil {
			t.Fatalf("expected AddProject(%q) to fail", empty)
		}
	}

	// 2. AddProjectsBatch rejects invalid paths and assigns unique IDs to same-basename dirs
	p1 := filepath.Join(tmp, "team-a", "app")
	p2 := filepath.Join(tmp, "team-b", "app")
	for _, d := range []string{p1, p2} {
		if err := os.MkdirAll(d, 0755); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := svc.AddProjectsBatch([]string{p1, ""}); err == nil {
		t.Fatalf("expected AddProjectsBatch with empty path to fail")
	}
	projs, err := svc.AddProjectsBatch([]string{p1, p2})
	if err != nil || len(projs) != 2 {
		t.Fatalf("AddProjectsBatch valid dirs failed: err=%v projs=%+v", err, projs)
	}
	if projs[0].ID == projs[1].ID {
		t.Fatalf("expected distinct project IDs for same-basename dirs, both got %q", projs[0].ID)
	}

	// 3. SaveAgent rejects escaping ProjectSkillsRelDir
	if _, err := svc.SaveAgent(model.AgentProfile{
		Name:                "BadAgent",
		ProjectSkillsRelDir: "../../outside",
	}); err == nil {
		t.Fatalf("expected SaveAgent to reject escaping ProjectSkillsRelDir")
	}

	// 4. SaveSettings validation & CheckIntervalMinutes clamping
	base := svc.GetSnapshot().State.Settings
	badTok := base
	badTok.GitHubToken = "tok\r\ninjected"
	if _, err := svc.SaveSettings(badTok); err == nil {
		t.Fatalf("expected SaveSettings to reject CR/LF in GitHubToken")
	}
	badProxy := base
	badProxy.HTTPProxy = "not a proxy"
	if _, err := svc.SaveSettings(badProxy); err == nil {
		t.Fatalf("expected SaveSettings to reject invalid HTTPProxy")
	}
	badRoot := base
	blocker := filepath.Join(tmp, "root-blocker")
	_ = os.WriteFile(blocker, []byte("x"), 0644)
	badRoot.CustomStoreRoot = blocker
	if _, err := svc.SaveSettings(badRoot); err == nil {
		t.Fatalf("expected SaveSettings to reject unwritable CustomStoreRoot")
	}
	if svc.GetSnapshot().State.Settings.CustomStoreRoot != "" {
		t.Fatalf("expected old state CustomStoreRoot untouched on failed SwitchRoot")
	}

	lowInterval := base
	lowInterval.CheckIntervalMinutes = 5
	savedLow, err := svc.SaveSettings(lowInterval)
	if err != nil || savedLow.State.Settings.CheckIntervalMinutes != 15 {
		t.Fatalf("expected CheckIntervalMinutes clamped to 15, got err=%v val=%d", err, savedLow.State.Settings.CheckIntervalMinutes)
	}
	_ = store
}

func TestConcurrentRepoRefreshAndInstallSafety(t *testing.T) {
	svc, _, tmp := setupIsolatedTestService(t)

	repoDir := filepath.Join(tmp, "concurrent-repo")
	skDir := filepath.Join(repoDir, "skills", "race-skill")
	if err := os.MkdirAll(skDir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(skDir, "SKILL.md"), []byte("---\nname: Race Skill\n---\n# V1\n"), 0644); err != nil {
		t.Fatal(err)
	}
	runGitTestCmd(t, repoDir, "init", "-b", "main")
	runGitTestCmd(t, repoDir, "config", "user.email", "qa@skillsman.local")
	runGitTestCmd(t, repoDir, "config", "user.name", "QA")
	runGitTestCmd(t, repoDir, "add", ".")
	runGitTestCmd(t, repoDir, "commit", "-m", "v1")

	added, err := svc.AddRepo(repoDir, "main", "RaceRepo")
	if err != nil {
		t.Fatalf("AddRepo failed: %v", err)
	}

	var wg sync.WaitGroup
	errs := make(chan error, 8)
	for i := 0; i < 4; i++ {
		wg.Add(2)
		go func() {
			defer wg.Done()
			if _, rerr := svc.RefreshRepo(added.ID); rerr != nil {
				errs <- rerr
			}
		}()
		go func() {
			defer wg.Done()
			if _, ierr := svc.InstallRepoSkills(added.ID, []string{"skills/race-skill"}); ierr != nil {
				errs <- ierr
			}
		}()
	}
	wg.Wait()
	close(errs)
	for e := range errs {
		t.Fatalf("concurrent repo operation failed: %v", e)
	}

	// CheckAllUpdates with 0 remote-commit repos returns nil without error
	if err := svc.DeleteRepo(added.ID); err != nil {
		t.Fatalf("DeleteRepo failed: %v", err)
	}
	if updated, err := svc.CheckAllUpdates(); err != nil || len(updated) != 0 {
		t.Fatalf("expected empty CheckAllUpdates, got updated=%v err=%v", updated, err)
	}
}
