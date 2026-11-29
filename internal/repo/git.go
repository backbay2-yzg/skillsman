package repo

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io/fs"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strings"
	"syscall"
	"time"

	"skillsman/internal/model"
	"skillsman/internal/skillpkg"
)

func isDangerousGitURL(u string) bool {
	if u == "" || strings.HasPrefix(u, "-") || strings.ContainsAny(u, "\r\n\x00") {
		return true
	}
	lower := strings.ToLower(u)
	return strings.HasPrefix(lower, "ext::") || strings.HasPrefix(lower, "fd::")
}

// ValidateRepoURL validates and normalizes a repository URL or local path against option/protocol injection.
func ValidateRepoURL(raw string) (string, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return "", errors.New("repository URL is required")
	}
	if isDangerousGitURL(trimmed) {
		return "", fmt.Errorf("unsafe repository URL: %s", trimmed)
	}
	norm := NormalizeRepoURL(trimmed)
	if isDangerousGitURL(norm) {
		return "", fmt.Errorf("unsafe repository URL: %s", norm)
	}
	return norm, nil
}

// ValidateHTTPURL validates that raw is an http:// or https:// URL with a non-empty host.
func ValidateHTTPURL(raw string) (string, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return "", errors.New("URL is required")
	}
	if strings.ContainsAny(trimmed, " \t\r\n\x00") || strings.HasPrefix(trimmed, "-") {
		return "", fmt.Errorf("invalid URL: %s", trimmed)
	}
	u, err := url.Parse(trimmed)
	if err != nil || (!strings.EqualFold(u.Scheme, "http") && !strings.EqualFold(u.Scheme, "https")) || u.Hostname() == "" {
		return "", fmt.Errorf("invalid HTTP/HTTPS URL: %s", trimmed)
	}
	return trimmed, nil
}

// ValidateProxyURL validates an HTTP/HTTPS/SOCKS5 proxy URL.
func ValidateProxyURL(raw string) (*url.URL, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return nil, nil
	}
	if strings.ContainsAny(trimmed, " \t\r\n\x00") {
		return nil, fmt.Errorf("invalid proxy URL: %s", trimmed)
	}
	u, err := url.Parse(trimmed)
	if err != nil || u.Hostname() == "" {
		return nil, fmt.Errorf("invalid proxy URL: %s", trimmed)
	}
	switch strings.ToLower(u.Scheme) {
	case "http", "https", "socks5", "socks5h":
		return u, nil
	default:
		return nil, fmt.Errorf("unsupported proxy scheme %q", u.Scheme)
	}
}

func validateBranch(raw string) (string, error) {
	b := strings.TrimSpace(raw)
	if b == "" {
		return "", nil
	}
	if strings.HasPrefix(b, "-") || strings.ContainsAny(b, " \t\r\n\x00~^:?*[\\") || strings.Contains(b, "..") || strings.HasPrefix(b, "/") || strings.HasSuffix(b, "/") {
		return "", fmt.Errorf("invalid git branch name: %s", b)
	}
	return b, nil
}

func isTrustedGitHubHTTPS(rawURL string) bool {
	u, err := url.Parse(strings.TrimSpace(rawURL))
	if err != nil || !strings.EqualFold(u.Scheme, "https") || u.User != nil {
		return false
	}
	switch strings.ToLower(u.Hostname()) {
	case "github.com", "api.github.com", "raw.githubusercontent.com":
		return true
	default:
		return false
	}
}

// NormalizeRepoURL expands owner/repo shorthand into a full GitHub clone URL.
func NormalizeRepoURL(raw string) string {
	u := strings.TrimSpace(raw)
	if u == "" {
		return ""
	}
	if strings.HasPrefix(u, "http://") || strings.HasPrefix(u, "https://") || strings.HasPrefix(u, "git@") || strings.HasPrefix(u, "ssh://") {
		return u
	}
	// Strip leading github.com/ if typed without scheme
	if strings.HasPrefix(strings.ToLower(u), "github.com/") {
		u = "https://" + u
		if !strings.HasSuffix(u, ".git") {
			u += ".git"
		}
		return u
	}
	// Support owner/repo shorthand
	parts := strings.Split(strings.Trim(u, "/"), "/")
	if len(parts) == 2 && !strings.Contains(parts[0], ".") {
		return fmt.Sprintf("https://github.com/%s/%s.git", parts[0], strings.TrimSuffix(parts[1], ".git"))
	}
	return u
}

// RewriteGitURL optionally applies a GitHub mirror prefix to https://github.com/ URLs.
func RewriteGitURL(rawURL string, mirror string) string {
	norm := NormalizeRepoURL(rawURL)
	validMirror, err := ValidateHTTPURL(mirror)
	if err != nil {
		return norm
	}
	lower := strings.ToLower(norm)
	if strings.HasPrefix(lower, "https://github.com/") || strings.HasPrefix(lower, "http://github.com/") {
		if !strings.HasSuffix(validMirror, "/") {
			validMirror += "/"
		}
		return validMirror + norm
	}
	return norm
}

func runGit(ctx context.Context, settings model.Settings, dir string, urlForAuth string, args ...string) (string, error) {
	fullArgs := make([]string, 0, len(args)+4)
	fullArgs = append(fullArgs, "-c", "core.longpaths=true")
	if tok := strings.TrimSpace(settings.GitHubToken); tok != "" && !strings.ContainsAny(tok, "\r\n\x00") && isTrustedGitHubHTTPS(urlForAuth) {
		if u, err := url.Parse(strings.TrimSpace(urlForAuth)); err == nil {
			fullArgs = append(fullArgs, "-c", fmt.Sprintf("http.https://%s/.extraHeader=Authorization: Bearer %s", strings.ToLower(u.Hostname()), tok))
		}
	}
	fullArgs = append(fullArgs, args...)

	cmd := exec.CommandContext(ctx, "git", fullArgs...)
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
	if dir != "" {
		cmd.Dir = dir
	}

	env := append(os.Environ(), "GIT_TERMINAL_PROMPT=0", "GCM_INTERACTIVE=never")
	if proxyURL, err := ValidateProxyURL(settings.HTTPProxy); err == nil && proxyURL != nil {
		proxyStr := proxyURL.String()
		env = append(env, "HTTP_PROXY="+proxyStr, "HTTPS_PROXY="+proxyStr, "http_proxy="+proxyStr, "https_proxy="+proxyStr)
	}
	cmd.Env = env

	var stdout, stderr bytes.Buffer
	cmd.Stdout = &stdout
	cmd.Stderr = &stderr
	if err := cmd.Run(); err != nil {
		msg := strings.TrimSpace(stderr.String())
		if msg == "" {
			msg = strings.TrimSpace(stdout.String())
		}
		if msg == "" {
			msg = err.Error()
		}
		return stdout.String(), fmt.Errorf("git %s: %s", strings.Join(args, " "), msg)
	}
	return strings.TrimSpace(stdout.String()), nil
}

// SyncRepo clones or updates a repository into reposCacheRoot and scans all SKILL.md packages.
func SyncRepo(repo *model.RepoSource, reposCacheRoot string, settings model.Settings) error {
	if repo.ID == "" {
		return errors.New("repo id is required")
	}
	normURL, err := ValidateRepoURL(repo.URL)
	if err != nil {
		return err
	}
	branch, err := validateBranch(repo.Branch)
	if err != nil {
		return err
	}
	repo.URL = normURL
	repo.Branch = branch
	remoteURL := RewriteGitURL(normURL, settings.GitHubMirror)
	if isDangerousGitURL(remoteURL) {
		return fmt.Errorf("unsafe rewritten repository URL: %s", remoteURL)
	}

	if repo.CachePath == "" {
		repo.CachePath = filepath.Join(reposCacheRoot, repo.ID)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	defer cancel()

	gitDir := filepath.Join(repo.CachePath, ".git")
	if _, err := os.Stat(gitDir); os.IsNotExist(err) {
		_ = os.RemoveAll(repo.CachePath)
		if err := os.MkdirAll(filepath.Dir(repo.CachePath), 0755); err != nil {
			return err
		}
		cloneArgs := []string{"clone", "--depth", "1"}
		if branch != "" {
			cloneArgs = append(cloneArgs, "-b", branch)
		}
		cloneArgs = append(cloneArgs, "--", remoteURL, repo.CachePath)
		if _, err := runGit(ctx, settings, "", remoteURL, cloneArgs...); err != nil {
			// Retry without -b in case repository uses a different default branch name
			if branch != "" {
				_ = os.RemoveAll(repo.CachePath)
				if _, retryErr := runGit(ctx, settings, "", remoteURL, "clone", "--depth", "1", "--", remoteURL, repo.CachePath); retryErr != nil {
					return retryErr
				}
			} else {
				return err
			}
		}
	} else {
		_, _ = runGit(ctx, settings, repo.CachePath, remoteURL, "remote", "set-url", "origin", remoteURL)
		fetchTarget := "HEAD"
		if branch != "" {
			fetchTarget = branch
		}
		if _, err := runGit(ctx, settings, repo.CachePath, remoteURL, "fetch", "--depth", "1", "origin", "--", fetchTarget); err != nil {
			// Fallback to fetching default HEAD
			if _, retryErr := runGit(ctx, settings, repo.CachePath, remoteURL, "fetch", "--depth", "1", "--", "origin"); retryErr != nil {
				return retryErr
			}
		}
		if _, err := runGit(ctx, settings, repo.CachePath, remoteURL, "reset", "--hard", "FETCH_HEAD"); err != nil {
			return err
		}
	}

	if headSHA, err := runGit(ctx, settings, repo.CachePath, remoteURL, "rev-parse", "HEAD"); err == nil {
		repo.LastCommit = headSHA
		repo.RemoteCommit = headSHA
		repo.HasUpdate = false
	}
	if branch == "" {
		if br, err := runGit(ctx, settings, repo.CachePath, remoteURL, "rev-parse", "--abbrev-ref", "HEAD"); err == nil && br != "" && br != "HEAD" {
			repo.Branch = br
		}
	}

	repo.LastCheckedAt = time.Now().Format(time.RFC3339)
	skills, err := DiscoverSkillsInDir(repo.CachePath)
	if err != nil {
		return err
	}
	repo.DiscoveredSkills = skills
	if strings.TrimSpace(repo.Name) == "" {
		repo.Name = InferRepoName(repo.URL)
	}
	return nil
}

// CheckRepoUpdate queries the remote repository via git ls-remote to detect new commits.
func CheckRepoUpdate(repo *model.RepoSource, settings model.Settings) error {
	normURL, err := ValidateRepoURL(repo.URL)
	if err != nil {
		return err
	}
	branch, err := validateBranch(repo.Branch)
	if err != nil {
		return err
	}
	remoteURL := RewriteGitURL(normURL, settings.GitHubMirror)
	if isDangerousGitURL(remoteURL) {
		return fmt.Errorf("unsafe rewritten repository URL: %s", remoteURL)
	}
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()

	ref := "HEAD"
	if branch != "" {
		ref = "refs/heads/" + branch
	}
	out, err := runGit(ctx, settings, "", remoteURL, "ls-remote", "--", remoteURL, ref)
	if err != nil || out == "" {
		out, err = runGit(ctx, settings, "", remoteURL, "ls-remote", "--", remoteURL, "HEAD")
		if err != nil {
			return err
		}
	}
	fields := strings.Fields(out)
	if len(fields) > 0 {
		repo.RemoteCommit = fields[0]
		repo.HasUpdate = repo.LastCommit != "" && repo.RemoteCommit != "" && repo.RemoteCommit != repo.LastCommit
	}
	repo.LastCheckedAt = time.Now().Format(time.RFC3339)
	return nil
}

// DiscoverSkillsInDir recursively finds all directories containing a SKILL.md inside rootDir.
func DiscoverSkillsInDir(rootDir string) ([]model.DiscoveredSkill, error) {
	var found []model.DiscoveredSkill
	seenSubpaths := make(map[string]bool)

	err := filepath.WalkDir(rootDir, func(p string, d fs.DirEntry, walkErr error) error {
		if walkErr != nil {
			return nil
		}
		if d.IsDir() {
			name := d.Name()
			if p != rootDir && (strings.HasPrefix(name, ".") || name == "node_modules" || name == "dist" || name == "build") {
				return filepath.SkipDir
			}
			return nil
		}
		if !strings.EqualFold(d.Name(), "SKILL.md") {
			return nil
		}
		skillDir := filepath.Dir(p)
		rel, err := filepath.Rel(rootDir, skillDir)
		if err != nil {
			return nil
		}
		subpath := filepath.ToSlash(rel)
		if seenSubpaths[subpath] {
			return nil
		}
		seenSubpaths[subpath] = true

		meta, _, _, err := skillpkg.ParseSkillDir(skillDir)
		if err != nil {
			return nil
		}
		slugBase := filepath.Base(skillDir)
		if subpath == "." {
			slugBase = meta.Name
		}
		slug := skillpkg.SanitizeSlug(slugBase)
		found = append(found, model.DiscoveredSkill{
			Slug:        slug,
			Name:        meta.Name,
			Description: meta.Description,
			Subpath:     subpath,
			Tags:        meta.Tags,
		})
		return nil
	})
	if err != nil {
		return nil, err
	}
	sort.Slice(found, func(i, j int) bool {
		return strings.ToLower(found[i].Name) < strings.ToLower(found[j].Name)
	})
	return found, nil
}

// InstallSkillFromRepo copies or updates a discovered skill from a synced repo cache into storeRoot.
func InstallSkillFromRepo(repo model.RepoSource, subpath string, storeRoot string, existing []model.Skill) (model.Skill, bool, error) {
	cleanCache := filepath.Clean(repo.CachePath)
	cleanSub := filepath.FromSlash(strings.TrimSpace(subpath))
	srcDir := cleanCache
	if cleanSub != "" && cleanSub != "." {
		srcDir = filepath.Join(cleanCache, cleanSub)
	}
	cleanSrc := filepath.Clean(srcDir)
	if !strings.EqualFold(cleanSrc, cleanCache) && !strings.HasPrefix(strings.ToLower(cleanSrc), strings.ToLower(cleanCache+string(filepath.Separator))) {
		return model.Skill{}, false, fmt.Errorf("invalid skill subpath outside repository cache: %s", subpath)
	}
	meta, _, files, err := skillpkg.ParseSkillDir(cleanSrc)
	if err != nil {
		return model.Skill{}, false, err
	}

	now := time.Now().Format(time.RFC3339)
	// Check if already installed from this repo+subpath -> update in place atomically via staging swap
	for _, sk := range existing {
		if sk.SourceRepoID == repo.ID && filepath.ToSlash(sk.SourceSubpath) == filepath.ToSlash(subpath) {
			if err := replaceDirAtomic(cleanSrc, sk.StorePath); err != nil {
				return model.Skill{}, false, err
			}
			hash, err := skillpkg.HashDir(sk.StorePath)
			if err != nil {
				return model.Skill{}, false, err
			}
			sk.Name = meta.Name
			sk.Description = meta.Description
			sk.Author = meta.Author
			sk.Version = meta.Version
			sk.Tags = meta.Tags
			sk.Files = files
			sk.ContentHash = hash
			sk.CommitHash = repo.LastCommit
			sk.RemoteCommit = repo.LastCommit
			sk.HasUpdate = false
			sk.UpdatedAt = now
			return sk, true, nil
		}
	}

	baseSlug := skillpkg.SanitizeSlug(filepath.Base(cleanSrc))
	if subpath == "." || subpath == "" || baseSlug == "skill" {
		baseSlug = skillpkg.SanitizeSlug(meta.Name)
	}
	slug := uniqueSlug(existing, baseSlug, storeRoot)
	destDir := filepath.Join(storeRoot, slug)
	if err := skillpkg.CopyDir(cleanSrc, destDir); err != nil {
		_ = os.RemoveAll(destDir)
		return model.Skill{}, false, err
	}
	hash, err := skillpkg.HashDir(destDir)
	if err != nil {
		_ = os.RemoveAll(destDir)
		return model.Skill{}, false, err
	}

	sk := model.Skill{
		ID:            skillpkg.NewID("sk", slug),
		Slug:          slug,
		Name:          meta.Name,
		Description:   meta.Description,
		Author:        meta.Author,
		Version:       meta.Version,
		Tags:          meta.Tags,
		SourceType:    "git",
		SourceRepoID:  repo.ID,
		SourceSubpath: filepath.ToSlash(subpath),
		SourceURL:     repo.URL,
		CommitHash:    repo.LastCommit,
		RemoteCommit:  repo.LastCommit,
		StorePath:     destDir,
		ContentHash:   hash,
		CreatedAt:     now,
		UpdatedAt:     now,
		Files:         files,
	}
	return sk, false, nil
}

func replaceDirAtomic(srcDir, targetDir string) error {
	parent := filepath.Dir(targetDir)
	if err := os.MkdirAll(parent, 0755); err != nil {
		return err
	}
	stageDir, err := os.MkdirTemp(parent, ".stage-*")
	if err != nil {
		return err
	}
	cleanupStage := true
	defer func() {
		if cleanupStage {
			_ = os.RemoveAll(stageDir)
		}
	}()

	if err := skillpkg.CopyDir(srcDir, stageDir); err != nil {
		return err
	}

	if _, statErr := os.Lstat(targetDir); errors.Is(statErr, os.ErrNotExist) {
		if err := os.Rename(stageDir, targetDir); err != nil {
			return err
		}
		cleanupStage = false
		return nil
	}

	backupDir := filepath.Join(parent, ".bak-"+filepath.Base(stageDir))
	if err := os.Rename(targetDir, backupDir); err != nil {
		return err
	}
	if err := os.Rename(stageDir, targetDir); err != nil {
		_ = os.Rename(backupDir, targetDir)
		return err
	}
	cleanupStage = false
	_ = os.RemoveAll(backupDir)
	return nil
}

func uniqueSlug(existing []model.Skill, base, storeRoot string) string {
	used := make(map[string]bool, len(existing))
	for _, s := range existing {
		used[strings.ToLower(s.Slug)] = true
	}
	candidate := base
	for i := 2; ; i++ {
		if !used[strings.ToLower(candidate)] {
			if _, err := os.Stat(filepath.Join(storeRoot, candidate)); os.IsNotExist(err) {
				return candidate
			}
		}
		candidate = fmt.Sprintf("%s-%d", base, i)
	}
}

// InferRepoName extracts a concise display name from a Git URL or local path.
func InferRepoName(u string) string {
	trimmed := strings.TrimSuffix(strings.TrimSuffix(filepath.ToSlash(strings.TrimSpace(u)), "/"), ".git")
	if trimmed == "" {
		return ""
	}
	isLocalPath := (len(trimmed) >= 2 && trimmed[1] == ':') || strings.HasPrefix(trimmed, "/") || strings.HasPrefix(strings.ToLower(trimmed), "file://")
	parts := strings.Split(strings.Trim(trimmed, "/"), "/")
	if isLocalPath && len(parts) >= 1 {
		return parts[len(parts)-1]
	}
	if len(parts) >= 2 {
		return parts[len(parts)-2] + "/" + parts[len(parts)-1]
	}
	return trimmed
}
