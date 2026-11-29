package agents

import (
	"os"
	"path/filepath"
	"testing"
)

func TestExpandPathAndDetectInstalledAgents(t *testing.T) {
	tmp := t.TempDir()
	fakeHome := filepath.Join(tmp, "home")
	fakeAppData := filepath.Join(tmp, "appdata")
	fakeLocal := filepath.Join(tmp, "localappdata")
	for _, d := range []string{fakeHome, fakeAppData, fakeLocal} {
		if err := os.MkdirAll(d, 0755); err != nil {
			t.Fatal(err)
		}
	}

	t.Setenv("USERPROFILE", fakeHome)
	t.Setenv("APPDATA", fakeAppData)
	t.Setenv("LOCALAPPDATA", fakeLocal)

	if got := ExpandPath("~/my/skills"); got != filepath.Join(fakeHome, "my", "skills") {
		t.Fatalf("ExpandPath(~/) mismatch: got %q", got)
	}
	if got := ExpandPath(`%appdata%\Cursor\skills`); got != filepath.Join(fakeAppData, "Cursor", "skills") {
		t.Fatalf("ExpandPath(%%APPDATA%%) mismatch: got %q", got)
	}
	if got := ExpandPath("   "); got != "" {
		t.Fatalf("expected empty ExpandPath for whitespace, got %q", got)
	}

	// Populate only claude and cursor markers inside isolated temp dirs
	if err := os.MkdirAll(filepath.Join(fakeHome, ".claude"), 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(filepath.Join(fakeAppData, "Cursor"), 0755); err != nil {
		t.Fatal(err)
	}

	detected := DetectInstalledAgents(BuiltinPresets(), true)
	byID := make(map[string]bool, len(detected))
	for _, a := range detected {
		byID[a.ID] = a.Detected && a.Enabled
	}
	if !byID["claude"] {
		t.Fatalf("expected claude detected & enabled")
	}
	if !byID["cursor"] {
		t.Fatalf("expected cursor detected & enabled via APPDATA marker")
	}
	if byID["codex"] {
		t.Fatalf("did not expect codex detected in empty fake home")
	}
}
