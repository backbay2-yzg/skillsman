package storage

import (
	"errors"
	"os"
	"path/filepath"
	"testing"

	"skillsman/internal/model"
)

func TestStoreInitUpdateRollbackAndNormalization(t *testing.T) {
	tmp := t.TempDir()
	t.Setenv("LOCALAPPDATA", filepath.Join(tmp, "localappdata"))
	t.Setenv("APPDATA", filepath.Join(tmp, "appdata"))
	t.Setenv("USERPROFILE", filepath.Join(tmp, "home"))

	root := filepath.Join(tmp, "store-root")
	st, err := NewStore(root)
	if err != nil {
		t.Fatalf("NewStore failed: %v", err)
	}
	if _, err := os.Stat(st.Paths().State); err != nil {
		t.Fatalf("expected state.json created: %v", err)
	}

	// Callback error must roll back in-memory and persisted state
	err = st.Update(func(s *model.AppState) error {
		s.Global.SkillIDs = append(s.Global.SkillIDs, "sk-should-rollback")
		return errors.New("abort update")
	})
	if err == nil {
		t.Fatalf("expected error from failing Update callback")
	}
	if len(st.StateSnapshot().Global.SkillIDs) != 0 {
		t.Fatalf("expected rollback on failed Update, got %+v", st.StateSnapshot().Global.SkillIDs)
	}
}

func TestSwitchRootFailurePreservesBootstrapAndMigration(t *testing.T) {
	tmp := t.TempDir()
	localAppData := filepath.Join(tmp, "localappdata")
	fakeHome := filepath.Join(tmp, "home")
	t.Setenv("LOCALAPPDATA", localAppData)
	t.Setenv("APPDATA", filepath.Join(tmp, "appdata"))
	t.Setenv("USERPROFILE", fakeHome)

	root1 := filepath.Join(tmp, "root1")
	st, err := NewStore(root1)
	if err != nil {
		t.Fatalf("NewStore(root1) failed: %v", err)
	}

	skillDir := filepath.Join(st.Paths().Store, "alpha")
	if err := os.MkdirAll(skillDir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(skillDir, "SKILL.md"), []byte("# Alpha\n"), 0644); err != nil {
		t.Fatal(err)
	}
	if err := st.Update(func(s *model.AppState) error {
		s.Skills = append(s.Skills, model.Skill{
			ID:        "sk-alpha",
			Slug:      "alpha",
			Name:      "Alpha",
			StorePath: skillDir,
		})
		return nil
	}); err != nil {
		t.Fatal(err)
	}

	// Attempt to switch to a regular file -> must fail WITHOUT poisoning bootstrap.json or root1
	blockerFile := filepath.Join(tmp, "not-a-dir")
	if err := os.WriteFile(blockerFile, []byte("file"), 0644); err != nil {
		t.Fatal(err)
	}
	if err := st.SwitchRoot(blockerFile); err == nil {
		t.Fatalf("expected SwitchRoot onto regular file to fail")
	}
	if boot := LoadBootstrapCustomRoot(); boot != "" {
		t.Fatalf("expected bootstrap.json untouched on failed SwitchRoot, got %q", boot)
	}
	if st.Paths().Root != root1 {
		t.Fatalf("expected store root unchanged after failed switch, got %q", st.Paths().Root)
	}

	// Switch to valid empty root2 -> must migrate store assets, rebase StorePath, and update bootstrap.json
	root2 := filepath.Join(tmp, "root2")
	if err := st.SwitchRoot(root2); err != nil {
		t.Fatalf("SwitchRoot(root2) failed: %v", err)
	}
	if LoadBootstrapCustomRoot() != root2 {
		t.Fatalf("expected bootstrap.json set to %q, got %q", root2, LoadBootstrapCustomRoot())
	}
	wantMigratedDir := filepath.Join(root2, "store", "alpha")
	if _, err := os.Stat(filepath.Join(wantMigratedDir, "SKILL.md")); err != nil {
		t.Fatalf("expected migrated skill in root2: %v", err)
	}
	snap2 := st.StateSnapshot()
	if len(snap2.Skills) != 1 || snap2.Skills[0].StorePath != wantMigratedDir {
		t.Fatalf("expected rebased StorePath %q, got %+v", wantMigratedDir, snap2.Skills)
	}

	// Switch to root3 with corrupt state.json -> must fail WITHOUT overwriting bootstrap.json
	root3 := filepath.Join(tmp, "root3")
	if err := os.MkdirAll(root3, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(root3, "state.json"), []byte("{not-json"), 0644); err != nil {
		t.Fatal(err)
	}
	if err := st.SwitchRoot(root3); err == nil {
		t.Fatalf("expected SwitchRoot onto corrupt state.json to fail")
	}
	if LoadBootstrapCustomRoot() != root2 {
		t.Fatalf("expected bootstrap.json preserved as %q after corrupt target failure, got %q", root2, LoadBootstrapCustomRoot())
	}

	// Switching to "" clears bootstrap.json cleanly
	if err := st.SwitchRoot(""); err != nil {
		t.Fatalf("SwitchRoot('') failed: %v", err)
	}
	if boot := LoadBootstrapCustomRoot(); boot != "" {
		t.Fatalf("expected bootstrap.json removed after SwitchRoot(''), got %q", boot)
	}
}
