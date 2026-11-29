//go:build windows

package winutil

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"

	"golang.org/x/sys/windows"
)

func shellExecuteDefault(targetPath string) error {
	if strings.ContainsRune(targetPath, 0) {
		return fmt.Errorf("invalid null byte in path")
	}
	filePtr, err := windows.UTF16PtrFromString(targetPath)
	if err != nil {
		return err
	}
	return windows.ShellExecute(0, nil, filePtr, nil, nil, windows.SW_SHOWNORMAL)
}

// OpenInExplorer opens a folder or selects a file in Windows Explorer without flashing a console.
func OpenInExplorer(path string) error {
	clean := filepath.Clean(path)
	st, err := os.Stat(clean)
	if err != nil {
		return err
	}
	var cmd *exec.Cmd
	if st.IsDir() {
		cmd = exec.Command("explorer.exe", clean)
	} else {
		cmd = exec.Command("explorer.exe", "/select,"+clean)
	}
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
	return cmd.Start()
}

// OpenInEditor opens a file or folder with the configured editor, falling back to VS Code or Windows default association.
func OpenInEditor(targetPath string, customEditor string) error {
	clean := filepath.Clean(targetPath)
	editor := strings.TrimSpace(customEditor)
	if len(editor) >= 2 && strings.HasPrefix(editor, `"`) && strings.HasSuffix(editor, `"`) {
		editor = editor[1 : len(editor)-1]
	}
	if editor != "" {
		cmd := exec.Command(editor, clean)
		cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
		return cmd.Start()
	}

	// Prefer VS Code CLI if available in PATH
	if codePath, err := exec.LookPath("code"); err == nil {
		cmd := exec.Command(codePath, clean)
		cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
		return cmd.Start()
	}

	// Fallback to Windows default shell association directly via ShellExecuteW (no cmd.exe)
	return shellExecuteDefault(clean)
}

// OpenInBrowser opens a local HTML file in the user's default browser without flashing a console.
func OpenInBrowser(filePath string) error {
	clean := filepath.Clean(filePath)
	st, err := os.Stat(clean)
	if err != nil {
		return err
	}
	if st.IsDir() {
		return fmt.Errorf("expected file, got directory: %s", clean)
	}
	return shellExecuteDefault(clean)
}
