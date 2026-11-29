package repo

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"skillsman/internal/model"
)

func TestRepoURLRewriteAndMonorepoDiscovery(t *testing.T) {
	if got := NormalizeRepoURL("anthropics/skills"); got != "https://github.com/anthropics/skills.git" {
		t.Fatalf("unexpected normalized URL: %s", got)
	}
	if got := RewriteGitURL("anthropics/skills", "https://gh-proxy.com"); got != "https://gh-proxy.com/https://github.com/anthropics/skills.git" {
		t.Fatalf("unexpected mirrored URL: %s", got)
	}

	tmp := t.TempDir()
	// Create monorepo with nested skills and ignored .git / node_modules
	s1 := filepath.Join(tmp, "skills", "alpha")
	s2 := filepath.Join(tmp, "skills", "beta")
	ignored := filepath.Join(tmp, "node_modules", "fake")
	for _, d := range []string{s1, s2, ignored} {
		if err := os.MkdirAll(d, 0755); err != nil {
			t.Fatal(err)
		}
	}
	_ = os.WriteFile(filepath.Join(s1, "SKILL.md"), []byte("---\nname: Alpha\ndescription: First\n---\n"), 0644)
	_ = os.WriteFile(filepath.Join(s2, "SKILL.md"), []byte("---\nname: Beta\ndescription: Second\n---\n"), 0644)
	_ = os.WriteFile(filepath.Join(ignored, "SKILL.md"), []byte("---\nname: Ignored\n---\n"), 0644)

	discovered, err := DiscoverSkillsInDir(tmp)
	if err != nil {
		t.Fatal(err)
	}
	if len(discovered) != 2 {
		t.Fatalf("expected 2 discovered skills, got %d: %+v", len(discovered), discovered)
	}
	if discovered[0].Subpath != "skills/alpha" || discovered[1].Subpath != "skills/beta" {
		t.Fatalf("unexpected subpaths: %+v", discovered)
	}
}

func TestParseRegistryJSON(t *testing.T) {
	payload := `{
		"skills": [
			{
				"id": "vercel-labs/agent-skills/react-best-practices",
				"name": "React Best Practices",
				"description": "Official React guide",
				"source": "vercel-labs/agent-skills",
				"subpath": "skills/react-best-practices",
				"installs": 1240,
				"tags": ["react", "frontend"]
			}
		]
	}`
	items, err := ParseRegistryJSON([]byte(payload), "reg-skills-sh")
	if err != nil {
		t.Fatal(err)
	}
	if len(items) != 1 {
		t.Fatalf("expected 1 registry item, got %d", len(items))
	}
	it := items[0]
	if it.RepoURL != "https://github.com/vercel-labs/agent-skills.git" || it.Subpath != "skills/react-best-practices" || it.Installs != 1240 {
		t.Fatalf("unexpected parsed item: %+v", it)
	}
}

func TestGitHubTokenScopingAndInjectionSafety(t *testing.T) {
	// 1. Token must only match exact trusted HTTPS GitHub hosts
	if !isTrustedGitHubHTTPS("https://github.com/anthropics/skills.git") {
		t.Fatalf("expected https://github.com to be trusted")
	}
	if !isTrustedGitHubHTTPS("https://api.github.com/repos/a/b") {
		t.Fatalf("expected https://api.github.com to be trusted")
	}
	mirrored := RewriteGitURL("anthropics/skills", "https://gh-proxy.com")
	if isTrustedGitHubHTTPS(mirrored) {
		t.Fatalf("mirrored URL %q must NOT be trusted for GitHubToken", mirrored)
	}
	if isTrustedGitHubHTTPS("http://github.com/anthropics/skills.git") {
		t.Fatalf("plain HTTP github.com must NOT receive bearer token")
	}
	if isTrustedGitHubHTTPS("https://evil.example/github.com/skills.git") {
		t.Fatalf("non-GitHub host with github.com in path must NOT receive token")
	}

	// 2. Custom registry with "github" in URL path must NOT receive GitHubToken
	var gotAuth string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotAuth = r.Header.Get("Authorization")
		_, _ = w.Write([]byte(`{"skills":[{"id":"demo/skill","name":"Demo","repoUrl":"https://github.com/demo/skill.git"}]}`))
	}))
	defer srv.Close()

	reg := model.RegistrySource{
		ID:      "custom-evil",
		Kind:    "custom-json",
		URL:     srv.URL + "/github-mirror.json",
		Enabled: true,
	}
	items, err := SearchRegistry(reg, "", model.Settings{GitHubToken: "ghp_super_secret"})
	if err != nil || len(items) != 1 {
		t.Fatalf("SearchRegistry failed: err=%v items=%+v", err, items)
	}
	if gotAuth != "" {
		t.Fatalf("GitHubToken leaked in Authorization header to non-GitHub registry: %q", gotAuth)
	}

	// 3. Reject git option / ext:: injection and unsafe branches
	for _, bad := range []string{"--upload-pack=calc.exe", "-u", "ext::sh -c calc", "fd::1", "https://github.com/a/b\nfoo"} {
		if _, err := ValidateRepoURL(bad); err == nil {
			t.Fatalf("expected ValidateRepoURL to reject %q", bad)
		}
	}
	for _, badBranch := range []string{"--upload-pack=evil", "-f", "main..dev", "bad branch"} {
		if _, err := validateBranch(badBranch); err == nil {
			t.Fatalf("expected validateBranch to reject %q", badBranch)
		}
	}
	if err := SyncRepo(&model.RepoSource{ID: "r1", URL: "--upload-pack=calc.exe", CachePath: t.TempDir()}, t.TempDir(), model.Settings{}); err == nil {
		t.Fatalf("expected SyncRepo to reject flag-like URL")
	}

	// 4. Preserve ssh:// URLs in ParseRegistryJSON
	sshPayload := `[{"id":"ssh-skill","name":"SSH Skill","repoUrl":"ssh://git@example.com/org/skills.git","subpath":"skills/a"}]`
	sshItems, err := ParseRegistryJSON([]byte(sshPayload), "reg-ssh")
	if err != nil || len(sshItems) != 1 || sshItems[0].RepoURL != "ssh://git@example.com/org/skills.git" {
		t.Fatalf("expected ssh:// repoUrl preserved, got err=%v items=%+v", err, sshItems)
	}
}

func TestRegistryRepoKeyDisambiguationAndProxyValidation(t *testing.T) {
	k1, _, err1 := RegistryRepoKey("https://github.com/team/skills.git")
	k2, _, err2 := RegistryRepoKey("https://gitlab.com/team/skills.git")
	if err1 != nil || err2 != nil {
		t.Fatalf("RegistryRepoKey failed: %v / %v", err1, err2)
	}
	if k1 == k2 {
		t.Fatalf("expected distinct RegistryRepoKey for different hosts, both got %q", k1)
	}
	long1, _, _ := RegistryRepoKey("https://github.com/very-long-organization-name-prefix/super-long-repository-name-alpha.git")
	long2, _, _ := RegistryRepoKey("https://github.com/very-long-organization-name-prefix/super-long-repository-name-beta.git")
	if long1 == long2 {
		t.Fatalf("expected distinct RegistryRepoKey for truncated long repos, both got %q", long1)
	}
	if !strings.HasPrefix(long1, "reg-") || len(long1) > 48 {
		t.Fatalf("unexpected RegistryRepoKey format/length: %q", long1)
	}

	// Invalid HTTPProxy must return error rather than silently falling back
	_, err := SearchRegistry(model.RegistrySource{Kind: "custom-json", URL: "http://127.0.0.1:1/x"}, "", model.Settings{HTTPProxy: "ftp://bad-proxy:21"})
	if err == nil {
		t.Fatalf("expected error for unsupported proxy scheme")
	}

	// InstallSkillFromRepo must preserve existing store folder if update fails
	tmp := t.TempDir()
	storeRoot := filepath.Join(tmp, "store")
	existingDir := filepath.Join(storeRoot, "keep-me")
	if err := os.MkdirAll(existingDir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(existingDir, "SKILL.md"), []byte("# Keep"), 0644); err != nil {
		t.Fatal(err)
	}
	repoSrc := model.RepoSource{ID: "r1", CachePath: filepath.Join(tmp, "missing-cache")}
	existing := []model.Skill{{ID: "sk1", Slug: "keep-me", SourceRepoID: "r1", SourceSubpath: "skills/a", StorePath: existingDir}}
	if _, _, err := InstallSkillFromRepo(repoSrc, "skills/a", storeRoot, existing); err == nil {
		t.Fatalf("expected InstallSkillFromRepo error on missing source")
	}
	if b, rerr := os.ReadFile(filepath.Join(existingDir, "SKILL.md")); rerr != nil || string(b) != "# Keep" {
		t.Fatalf("existing skill was lost on failed update: err=%v body=%q", rerr, string(b))
	}
}
