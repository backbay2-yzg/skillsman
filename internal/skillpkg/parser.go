package skillpkg

import (
	"archive/zip"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync/atomic"
	"time"
)

var fallbackIDSeq atomic.Uint64

// NewID generates a collision-safe identifier with the given prefix and slug.
func NewID(prefix, slug string) string {
	var b [4]byte
	if _, err := rand.Read(b[:]); err == nil {
		suffix := hex.EncodeToString(b[:])
		if slug == "" {
			return fmt.Sprintf("%s-%s", prefix, suffix)
		}
		return fmt.Sprintf("%s-%s-%s", prefix, slug, suffix)
	}
	n := fallbackIDSeq.Add(1)
	if slug == "" {
		return fmt.Sprintf("%s-%d-%d", prefix, time.Now().UnixNano(), n)
	}
	return fmt.Sprintf("%s-%s-%d-%d", prefix, slug, time.Now().UnixNano(), n)
}

// SkillMeta holds parsed metadata from a skill's SKILL.md frontmatter.
type SkillMeta struct {
	Name        string
	Description string
	Author      string
	Version     string
	Tags        []string
}

func resolveWalkRoot(dir string) string {
	cur := filepath.Clean(dir)
	for i := 0; i < 8; i++ {
		info, err := os.Lstat(cur)
		if err != nil || info.Mode()&(os.ModeSymlink|os.ModeIrregular) == 0 {
			break
		}
		target, err := os.Readlink(cur)
		if err != nil {
			break
		}
		target = strings.TrimPrefix(target, `\??\`)
		target = strings.TrimPrefix(target, `\\?\`)
		if !filepath.IsAbs(target) {
			target = filepath.Join(filepath.Dir(cur), target)
		}
		cur = filepath.Clean(target)
	}
	return cur
}

// ParseSkillDir reads SKILL.md (or skill.md) inside dir and extracts metadata, body, and relative file list.
func ParseSkillDir(dir string) (SkillMeta, string, []string, error) {
	info, err := os.Stat(dir)
	if err != nil {
		return SkillMeta{}, "", nil, err
	}
	if !info.IsDir() {
		return SkillMeta{}, "", nil, fmt.Errorf("not a directory: %s", dir)
	}

	walkRoot := resolveWalkRoot(dir)
	var files []string
	var skillMDPath string
	err = filepath.WalkDir(walkRoot, func(p string, d fs.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if d.IsDir() {
			if d.Name() == ".git" || d.Name() == "node_modules" {
				return filepath.SkipDir
			}
			return nil
		}
		rel, err := filepath.Rel(walkRoot, p)
		if err != nil {
			return err
		}
		relSlash := filepath.ToSlash(rel)
		files = append(files, relSlash)
		if skillMDPath == "" && strings.EqualFold(relSlash, "SKILL.md") {
			skillMDPath = p
		}
		return nil
	})
	if err != nil {
		return SkillMeta{}, "", nil, err
	}
	sort.Strings(files)

	if skillMDPath == "" {
		return SkillMeta{}, "", files, errors.New("SKILL.md not found in directory")
	}

	raw, err := os.ReadFile(skillMDPath)
	if err != nil {
		return SkillMeta{}, "", files, err
	}
	meta, body := ParseSkillMD(string(raw), filepath.Base(dir))
	return meta, body, files, nil
}

// ParseSkillMD extracts YAML frontmatter fields and the markdown body from raw SKILL.md content.
func ParseSkillMD(raw string, fallbackName string) (SkillMeta, string) {
	normalized := strings.ReplaceAll(strings.TrimPrefix(raw, "\ufeff"), "\r\n", "\n")
	meta := SkillMeta{Name: fallbackName}
	body := normalized

	if strings.HasPrefix(normalized, "---\n") {
		rest := normalized[4:]
		if idx := strings.Index(rest, "\n---\n"); idx >= 0 {
			fm := rest[:idx]
			body = strings.TrimLeft(rest[idx+5:], "\n")
			parseFrontmatter(fm, &meta)
		} else if strings.HasSuffix(rest, "\n---") {
			fm := strings.TrimSuffix(rest, "\n---")
			body = ""
			parseFrontmatter(fm, &meta)
		}
	}

	if strings.TrimSpace(meta.Name) == "" {
		meta.Name = fallbackName
		for _, line := range strings.Split(body, "\n") {
			trimmed := strings.TrimSpace(line)
			if strings.HasPrefix(trimmed, "# ") {
				meta.Name = strings.TrimSpace(strings.TrimPrefix(trimmed, "# "))
				break
			}
		}
	}

	if strings.TrimSpace(meta.Description) == "" {
		meta.Description = inferDescription(body)
	}

	return meta, body
}

func parseFrontmatter(fm string, meta *SkillMeta) {
	lines := strings.Split(fm, "\n")
	inTagsList := false
	inMultilineDesc := false
	var descLines []string

	flushDesc := func() {
		if inMultilineDesc {
			meta.Description = strings.TrimSpace(strings.Join(descLines, " "))
			descLines = nil
			inMultilineDesc = false
		}
	}

	for _, rawLine := range lines {
		trimmed := strings.TrimSpace(rawLine)
		if trimmed == "" || strings.HasPrefix(trimmed, "#") {
			continue
		}

		isIndented := strings.HasPrefix(rawLine, " ") || strings.HasPrefix(rawLine, "\t")
		if inTagsList && (strings.HasPrefix(trimmed, "- ") || isIndented) {
			if strings.HasPrefix(trimmed, "- ") {
				tag := cleanYAMLValue(strings.TrimPrefix(trimmed, "- "))
				if tag != "" {
					meta.Tags = append(meta.Tags, tag)
				}
			}
			continue
		}
		if inMultilineDesc && isIndented {
			descLines = append(descLines, trimmed)
			continue
		}

		inTagsList = false
		flushDesc()

		colonIdx := strings.Index(trimmed, ":")
		if colonIdx <= 0 {
			continue
		}
		key := strings.ToLower(strings.TrimSpace(trimmed[:colonIdx]))
		val := strings.TrimSpace(trimmed[colonIdx+1:])

		switch key {
		case "name":
			meta.Name = cleanYAMLValue(val)
		case "author":
			meta.Author = cleanYAMLValue(val)
		case "version":
			meta.Version = cleanYAMLValue(val)
		case "description":
			if val == "|" || val == ">" || val == "|-" || val == ">-" {
				inMultilineDesc = true
			} else {
				meta.Description = cleanYAMLValue(val)
			}
		case "tags", "keywords":
			if val == "" {
				inTagsList = true
			} else {
				meta.Tags = append(meta.Tags, parseInlineList(val)...)
			}
		}
	}
	flushDesc()
	meta.Tags = dedupStrings(meta.Tags)
}

func cleanYAMLValue(v string) string {
	v = strings.TrimSpace(v)
	if len(v) >= 2 {
		if v[0] == '"' && v[len(v)-1] == '"' {
			inner := v[1 : len(v)-1]
			var sb strings.Builder
			sb.Grow(len(inner))
			for i := 0; i < len(inner); i++ {
				if inner[i] == '\\' && i+1 < len(inner) {
					next := inner[i+1]
					switch next {
					case '"', '\\':
						sb.WriteByte(next)
						i++
						continue
					case 'n':
						sb.WriteByte('\n')
						i++
						continue
					case 't':
						sb.WriteByte('\t')
						i++
						continue
					}
				}
				sb.WriteByte(inner[i])
			}
			return sb.String()
		}
		if v[0] == '\'' && v[len(v)-1] == '\'' {
			return strings.ReplaceAll(v[1:len(v)-1], "''", "'")
		}
	}
	return v
}

func parseInlineList(v string) []string {
	v = strings.TrimSpace(v)
	v = strings.TrimPrefix(v, "[")
	v = strings.TrimSuffix(v, "]")
	if v == "" {
		return nil
	}
	var parts []string
	var cur strings.Builder
	var quote byte
	escaped := false
	for i := 0; i < len(v); i++ {
		ch := v[i]
		if escaped {
			cur.WriteByte(ch)
			escaped = false
			continue
		}
		if quote == '"' && ch == '\\' {
			cur.WriteByte(ch)
			escaped = true
			continue
		}
		if quote != 0 {
			cur.WriteByte(ch)
			if ch == quote {
				quote = 0
			}
			continue
		}
		if ch == '"' || ch == '\'' {
			quote = ch
			cur.WriteByte(ch)
			continue
		}
		if ch == ',' {
			parts = append(parts, cur.String())
			cur.Reset()
			continue
		}
		cur.WriteByte(ch)
	}
	parts = append(parts, cur.String())

	var out []string
	for _, p := range parts {
		if cleaned := cleanYAMLValue(p); cleaned != "" {
			out = append(out, cleaned)
		}
	}
	return out
}

func inferDescription(body string) string {
	for _, line := range strings.Split(body, "\n") {
		trimmed := strings.TrimSpace(line)
		if trimmed == "" || strings.HasPrefix(trimmed, "#") || strings.HasPrefix(trimmed, "```") {
			continue
		}
		runes := []rune(trimmed)
		if len(runes) > 180 {
			return string(runes[:177]) + "..."
		}
		return trimmed
	}
	return ""
}

func dedupStrings(items []string) []string {
	seen := make(map[string]struct{}, len(items))
	var out []string
	for _, item := range items {
		t := strings.TrimSpace(item)
		if t == "" {
			continue
		}
		if _, ok := seen[t]; ok {
			continue
		}
		seen[t] = struct{}{}
		out = append(out, t)
	}
	return out
}

// SerializeSkillMD formats clean YAML frontmatter and body into SKILL.md text.
func SerializeSkillMD(name, description, author, version string, tags []string, body string) string {
	var sb strings.Builder
	sb.WriteString("---\n")
	sb.WriteString("name: ")
	sb.WriteString(yamlQuote(name))
	sb.WriteString("\n")
	if strings.TrimSpace(description) != "" {
		sb.WriteString("description: ")
		sb.WriteString(yamlQuote(description))
		sb.WriteString("\n")
	}
	if strings.TrimSpace(author) != "" {
		sb.WriteString("author: ")
		sb.WriteString(yamlQuote(author))
		sb.WriteString("\n")
	}
	if strings.TrimSpace(version) != "" {
		sb.WriteString("version: ")
		sb.WriteString(yamlQuote(version))
		sb.WriteString("\n")
	}
	cleanedTags := dedupStrings(tags)
	if len(cleanedTags) > 0 {
		sb.WriteString("tags: [")
		for i, t := range cleanedTags {
			if i > 0 {
				sb.WriteString(", ")
			}
			sb.WriteString(yamlQuote(t))
		}
		sb.WriteString("]\n")
	}
	sb.WriteString("---\n\n")
	sb.WriteString(strings.TrimLeft(strings.ReplaceAll(body, "\r\n", "\n"), "\n"))
	if !strings.HasSuffix(sb.String(), "\n") {
		sb.WriteString("\n")
	}
	return sb.String()
}

func yamlQuote(s string) string {
	s = strings.ReplaceAll(s, "\r", "")
	s = strings.TrimSpace(strings.ReplaceAll(s, "\n", " "))
	if s == "" {
		return `""`
	}
	needsQuote := strings.ContainsAny(s, ":#{}[]&*!|>\"'%@`,") || strings.HasPrefix(s, "-") || strings.HasPrefix(s, " ")
	if needsQuote {
		escaped := strings.ReplaceAll(s, `\`, `\\`)
		escaped = strings.ReplaceAll(escaped, `"`, `\"`)
		return `"` + escaped + `"`
	}
	return s
}

func isWindowsReservedName(slug string) bool {
	base := slug
	if idx := strings.IndexByte(base, '.'); idx >= 0 {
		base = base[:idx]
	}
	switch strings.ToUpper(base) {
	case "CON", "PRN", "AUX", "NUL",
		"COM1", "COM2", "COM3", "COM4", "COM5", "COM6", "COM7", "COM8", "COM9",
		"LPT1", "LPT2", "LPT3", "LPT4", "LPT5", "LPT6", "LPT7", "LPT8", "LPT9":
		return true
	}
	return false
}

// SanitizeSlug converts an arbitrary name into a safe Windows directory slug.
func SanitizeSlug(name string) string {
	s := strings.ToLower(strings.TrimSpace(name))
	var sb strings.Builder
	prevDash := false
	for _, r := range s {
		switch {
		case (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9'):
			sb.WriteRune(r)
			prevDash = false
		case r == '-' || r == '_' || r == ' ' || r == '.' || r == '/':
			if sb.Len() > 0 && !prevDash {
				sb.WriteRune('-')
				prevDash = true
			}
		default:
			// Preserve non-ASCII letters (e.g., CJK) stripped of Windows forbidden path symbols
			if r > 127 && !strings.ContainsRune(`<>:"/\|?*`, r) {
				sb.WriteRune(r)
				prevDash = false
			}
		}
	}
	out := strings.Trim(sb.String(), "-_.")
	if runes := []rune(out); len(runes) > 64 {
		out = strings.Trim(string(runes[:64]), "-_.")
	}
	if out == "" {
		return "skill"
	}
	if isWindowsReservedName(out) {
		return out + "-skill"
	}
	return out
}

// HashDir computes a deterministic SHA-256 digest of all files inside dir (excluding .git).
func HashDir(dir string) (string, error) {
	walkRoot := resolveWalkRoot(dir)
	var paths []string
	err := filepath.WalkDir(walkRoot, func(p string, d fs.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if d.IsDir() {
			if d.Name() == ".git" {
				return filepath.SkipDir
			}
			return nil
		}
		rel, err := filepath.Rel(walkRoot, p)
		if err != nil {
			return err
		}
		paths = append(paths, filepath.ToSlash(rel))
		return nil
	})
	if err != nil {
		return "", err
	}
	sort.Strings(paths)

	h := sha256.New()
	for _, rel := range paths {
		h.Write([]byte(rel))
		h.Write([]byte{0})
		f, err := os.Open(filepath.Join(walkRoot, filepath.FromSlash(rel)))
		if err != nil {
			return "", err
		}
		if _, err := io.Copy(h, f); err != nil {
			f.Close()
			return "", err
		}
		f.Close()
		h.Write([]byte{0})
	}
	return hex.EncodeToString(h.Sum(nil)), nil
}

// CopyDir recursively copies src directory to dst, excluding .git.
func CopyDir(src, dst string) error {
	if err := os.MkdirAll(dst, 0755); err != nil {
		return err
	}
	walkSrc := resolveWalkRoot(src)
	return filepath.WalkDir(walkSrc, func(p string, d fs.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if d.IsDir() && d.Name() == ".git" {
			return filepath.SkipDir
		}
		rel, err := filepath.Rel(walkSrc, p)
		if err != nil {
			return err
		}
		if rel == "." {
			return nil
		}
		target := filepath.Join(dst, rel)
		if d.IsDir() {
			return os.MkdirAll(target, 0755)
		}
		return copyFile(p, target)
	})
}

func copyFile(src, dst string) error {
	if err := os.MkdirAll(filepath.Dir(dst), 0755); err != nil {
		return err
	}
	in, err := os.Open(src)
	if err != nil {
		return err
	}
	defer in.Close()

	out, err := os.Create(dst)
	if err != nil {
		return err
	}
	defer out.Close()

	if _, err := io.Copy(out, in); err != nil {
		return err
	}
	return out.Close()
}

const (
	maxZipTotalBytes int64 = 100 << 20
	maxZipFileBytes  int64 = 25 << 20
)

// ExtractZipSkill extracts a ZIP archive into destDir with zip-slip protection and finds the folder containing SKILL.md.
func ExtractZipSkill(zipPath, destDir string) (string, error) {
	r, err := zip.OpenReader(zipPath)
	if err != nil {
		return "", err
	}
	defer r.Close()

	cleanDest, err := filepath.Abs(filepath.Clean(destDir))
	if err != nil {
		return "", err
	}
	if err := os.MkdirAll(cleanDest, 0755); err != nil {
		return "", err
	}

	var totalBytes int64
	for _, f := range r.File {
		if strings.ContainsRune(f.Name, 0) {
			return "", fmt.Errorf("illegal zip entry path: %s", f.Name)
		}
		nativeName := filepath.FromSlash(f.Name)
		if filepath.VolumeName(nativeName) != "" || filepath.IsAbs(nativeName) || strings.HasPrefix(nativeName, string(filepath.Separator)) {
			return "", fmt.Errorf("illegal zip entry path: %s", f.Name)
		}
		cleanTarget := filepath.Clean(filepath.Join(cleanDest, nativeName))
		rel, relErr := filepath.Rel(cleanDest, cleanTarget)
		// Reject zip-slip traversal outside destDir (works even when destDir is a drive root)
		if relErr != nil || rel == ".." || strings.HasPrefix(rel, ".."+string(filepath.Separator)) || filepath.IsAbs(rel) {
			return "", fmt.Errorf("illegal zip entry path: %s", f.Name)
		}
		if f.FileInfo().IsDir() {
			if err := os.MkdirAll(cleanTarget, 0755); err != nil {
				return "", err
			}
			continue
		}
		if err := os.MkdirAll(filepath.Dir(cleanTarget), 0755); err != nil {
			return "", err
		}
		rc, err := f.Open()
		if err != nil {
			return "", err
		}
		out, err := os.Create(cleanTarget)
		if err != nil {
			rc.Close()
			return "", err
		}
		n, copyErr := io.Copy(out, io.LimitReader(rc, maxZipFileBytes+1))
		closeErr := out.Close()
		rc.Close()
		if copyErr != nil {
			return "", copyErr
		}
		if closeErr != nil {
			return "", closeErr
		}
		if n > maxZipFileBytes {
			return "", fmt.Errorf("zip entry %s exceeds max file size limit", f.Name)
		}
		totalBytes += n
		if totalBytes > maxZipTotalBytes {
			return "", errors.New("zip archive exceeds total extracted size limit")
		}
	}

	// Find SKILL.md at root or shallowest directory containing SKILL.md
	type candidate struct {
		path  string
		depth int
	}
	var candidates []candidate
	_ = filepath.WalkDir(cleanDest, func(p string, d fs.DirEntry, walkErr error) error {
		if walkErr != nil {
			return nil
		}
		if !d.IsDir() && strings.EqualFold(d.Name(), "SKILL.md") {
			dir := filepath.Dir(p)
			rel, err := filepath.Rel(cleanDest, dir)
			if err != nil {
				return nil
			}
			depth := 0
			if rel != "." {
				depth = strings.Count(filepath.ToSlash(rel), "/") + 1
			}
			candidates = append(candidates, candidate{path: dir, depth: depth})
		}
		return nil
	})
	if len(candidates) == 0 {
		return "", errors.New("ZIP archive does not contain a SKILL.md file")
	}
	sort.Slice(candidates, func(i, j int) bool {
		if candidates[i].depth != candidates[j].depth {
			return candidates[i].depth < candidates[j].depth
		}
		if len(candidates[i].path) != len(candidates[j].path) {
			return len(candidates[i].path) < len(candidates[j].path)
		}
		return candidates[i].path < candidates[j].path
	})
	return candidates[0].path, nil
}
