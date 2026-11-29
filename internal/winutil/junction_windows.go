//go:build windows

package winutil

import (
	"encoding/binary"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"syscall"
	"unicode/utf16"

	"golang.org/x/sys/windows"
)

// CreateJunction creates a Windows NTFS directory junction via Win32 FSCTL_SET_REPARSE_POINT without admin privileges or cmd.exe.
func CreateJunction(linkPath, targetPath string) error {
	if strings.ContainsRune(linkPath, 0) || strings.ContainsRune(targetPath, 0) {
		return fmt.Errorf("invalid null byte in path")
	}
	absLink, err := filepath.Abs(linkPath)
	if err != nil {
		return err
	}
	absTarget, err := filepath.Abs(targetPath)
	if err != nil {
		return err
	}
	absLink = filepath.Clean(absLink)
	absTarget = filepath.Clean(absTarget)

	st, err := os.Stat(absTarget)
	if err != nil {
		return fmt.Errorf("target path unavailable: %w", err)
	}
	if !st.IsDir() {
		return fmt.Errorf("target path is not a directory: %s", absTarget)
	}
	if _, err := os.Lstat(absLink); err == nil {
		return fmt.Errorf("junction path already exists: %s", absLink)
	} else if !os.IsNotExist(err) {
		return err
	}

	if err := os.MkdirAll(filepath.Dir(absLink), 0755); err != nil {
		return err
	}
	if err := os.Mkdir(absLink, 0755); err != nil {
		return err
	}
	cleanupDir := true
	defer func() {
		if cleanupDir {
			_ = os.Remove(absLink)
		}
	}()

	printName := absTarget
	var subName string
	switch {
	case strings.HasPrefix(absTarget, `\\?\UNC\`):
		printName = `\\` + absTarget[8:]
		subName = `\??\UNC\` + absTarget[8:]
	case strings.HasPrefix(absTarget, `\\?\`):
		printName = absTarget[4:]
		subName = `\??\` + absTarget[4:]
	case strings.HasPrefix(absTarget, `\\`):
		subName = `\??\UNC\` + absTarget[2:]
	default:
		subName = `\??\` + absTarget
	}

	subU16 := utf16.Encode([]rune(subName))
	printU16 := utf16.Encode([]rune(printName))
	subLen := len(subU16) * 2
	printLen := len(printU16) * 2
	reparseDataLen := 8 + subLen + 2 + printLen + 2
	buf := make([]byte, 8+reparseDataLen)
	if len(buf) > windows.MAXIMUM_REPARSE_DATA_BUFFER_SIZE {
		return fmt.Errorf("junction target path exceeds reparse buffer size")
	}

	binary.LittleEndian.PutUint32(buf[0:4], windows.IO_REPARSE_TAG_MOUNT_POINT)
	binary.LittleEndian.PutUint16(buf[4:6], uint16(reparseDataLen))
	binary.LittleEndian.PutUint16(buf[6:8], 0)
	binary.LittleEndian.PutUint16(buf[8:10], 0)
	binary.LittleEndian.PutUint16(buf[10:12], uint16(subLen))
	binary.LittleEndian.PutUint16(buf[12:14], uint16(subLen+2))
	binary.LittleEndian.PutUint16(buf[14:16], uint16(printLen))

	pos := 16
	for _, ch := range subU16 {
		binary.LittleEndian.PutUint16(buf[pos:pos+2], ch)
		pos += 2
	}
	pos += 2 // NUL terminator
	for _, ch := range printU16 {
		binary.LittleEndian.PutUint16(buf[pos:pos+2], ch)
		pos += 2
	}

	linkPtr, err := windows.UTF16PtrFromString(absLink)
	if err != nil {
		return err
	}
	h, err := windows.CreateFile(
		linkPtr,
		windows.GENERIC_WRITE,
		0,
		nil,
		windows.OPEN_EXISTING,
		windows.FILE_FLAG_BACKUP_SEMANTICS|windows.FILE_FLAG_OPEN_REPARSE_POINT,
		0,
	)
	if err != nil {
		return fmt.Errorf("open junction directory %s: %w", absLink, err)
	}
	var bytesReturned uint32
	devErr := windows.DeviceIoControl(
		h,
		windows.FSCTL_SET_REPARSE_POINT,
		&buf[0],
		uint32(len(buf)),
		nil,
		0,
		&bytesReturned,
		nil,
	)
	closeErr := windows.CloseHandle(h)
	if devErr != nil {
		return fmt.Errorf("FSCTL_SET_REPARSE_POINT failed: %w", devErr)
	}
	if closeErr != nil {
		return closeErr
	}

	ok, err := IsJunction(absLink)
	if err != nil || !ok {
		return fmt.Errorf("created path is not a valid junction: %s", absLink)
	}
	cleanupDir = false
	return nil
}

// IsJunction reports whether path exists and is a Windows directory reparse point (junction/symlink).
func IsJunction(path string) (bool, error) {
	p16, err := syscall.UTF16PtrFromString(filepath.Clean(path))
	if err != nil {
		return false, err
	}
	attrs, err := syscall.GetFileAttributes(p16)
	if err != nil {
		if os.IsNotExist(err) {
			return false, nil
		}
		return false, err
	}
	const want = syscall.FILE_ATTRIBUTE_REPARSE_POINT | syscall.FILE_ATTRIBUTE_DIRECTORY
	return (attrs & want) == want, nil
}

// ReadJunctionTarget resolves the target path pointed to by a Windows directory junction.
func ReadJunctionTarget(path string) (string, error) {
	target, err := os.Readlink(filepath.Clean(path))
	if err != nil {
		return "", err
	}
	target = strings.TrimPrefix(target, `\??\`)
	target = strings.TrimPrefix(target, `\\?\`)
	return filepath.Clean(target), nil
}

// RemoveJunction safely removes ONLY the junction reparse point without touching target files.
func RemoveJunction(path string) error {
	clean := filepath.Clean(path)
	isJ, err := IsJunction(clean)
	if err != nil {
		return err
	}
	if !isJ {
		return fmt.Errorf("refusing to remove non-junction via RemoveJunction: %s", clean)
	}
	return os.Remove(clean)
}

// PathsEqualFold compares two cleaned Windows paths case-insensitively.
func PathsEqualFold(a, b string) bool {
	return strings.EqualFold(filepath.Clean(a), filepath.Clean(b))
}
