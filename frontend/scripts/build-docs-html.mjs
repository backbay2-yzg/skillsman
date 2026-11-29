import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOCS_DATA,
  BUILTIN_AGENTS_DOC,
  SKILL_TEMPLATES,
} from '../src/data/docs/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(frontendDir, '..');
const outDir = path.join(repoRoot, 'docs');
const outFile = path.join(outDir, 'index.html');
const iconPath = path.join(frontendDir, 'public', 'appicon.png');

let iconDataUri = '';
if (fs.existsSync(iconPath)) {
  const b64 = fs.readFileSync(iconPath).toString('base64');
  iconDataUri = `data:image/png;base64,${b64}`;
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

const payload = {
  docs: DOCS_DATA,
  agents: BUILTIN_AGENTS_DOC,
  templates: SKILL_TEMPLATES,
};

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SkillsMan Guide</title>
  ${iconDataUri ? `<link rel="icon" type="image/png" href="${iconDataUri}" />` : ''}
  <style>
    :root {
      color-scheme: light;
      --accent: #0078d4;
      --accent-hover: #106ebe;
      --accent-soft: rgba(0, 120, 212, 0.11);
      --accent-border: rgba(0, 120, 212, 0.32);

      --mica-bg: radial-gradient(circle at 12% 10%, rgba(0, 120, 212, 0.10), transparent 44%),
                 radial-gradient(circle at 88% 12%, rgba(3, 131, 135, 0.08), transparent 40%),
                 #f5f5f5;
      --mica-shell: rgba(245, 245, 245, 0.86);
      --mica-canvas: rgba(255, 255, 255, 0.78);
      --card-bg: rgba(255, 255, 255, 0.88);
      --card-hover: rgba(255, 255, 255, 0.98);
      --card-subtle: rgba(0, 0, 0, 0.032);
      --card-border: rgba(0, 0, 0, 0.08);
      --divider: rgba(0, 0, 0, 0.075);
      --input-bg: rgba(255, 255, 255, 0.86);
      --input-border: rgba(0, 0, 0, 0.15);
      --drawer-bg: rgba(250, 250, 250, 0.97);

      --text-primary: #1a1a1a;
      --text-secondary: #555555;
      --text-muted: #848484;

      --success: #0f7b0f;
      --success-soft: rgba(15, 123, 15, 0.10);
      --warning: #9d5d00;
      --warning-soft: rgba(157, 93, 0, 0.10);
      --danger: #c42b1c;
      --danger-soft: rgba(196, 43, 28, 0.10);
    }

    html.dark {
      color-scheme: dark;
      --accent: #60cdff;
      --accent-hover: #4cc2ff;
      --accent-soft: rgba(96, 205, 255, 0.14);
      --accent-border: rgba(96, 205, 255, 0.34);

      --mica-bg: radial-gradient(circle at 12% 10%, rgba(96, 205, 255, 0.11), transparent 44%),
                 radial-gradient(circle at 88% 12%, rgba(135, 100, 184, 0.10), transparent 40%),
                 #1b1b1b;
      --mica-shell: rgba(28, 28, 28, 0.84);
      --mica-canvas: rgba(36, 36, 36, 0.76);
      --card-bg: rgba(46, 46, 46, 0.78);
      --card-hover: rgba(56, 56, 56, 0.90);
      --card-subtle: rgba(255, 255, 255, 0.042);
      --card-border: rgba(255, 255, 255, 0.085);
      --divider: rgba(255, 255, 255, 0.085);
      --input-bg: rgba(34, 34, 34, 0.84);
      --input-border: rgba(255, 255, 255, 0.14);
      --drawer-bg: rgba(34, 34, 34, 0.97);

      --text-primary: #ffffff;
      --text-secondary: #cccccc;
      --text-muted: #929292;

      --success: #6ccb5f;
      --success-soft: rgba(108, 203, 95, 0.14);
      --warning: #fce100;
      --warning-soft: rgba(252, 225, 0, 0.13);
      --danger: #ff99a4;
      --danger-soft: rgba(255, 153, 164, 0.14);
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background: var(--mica-bg);
      background-attachment: fixed;
      color: var(--text-primary);
      font-family: "Segoe UI Variable Text", "Segoe UI Variable", "Segoe UI", "Microsoft YaHei UI", system-ui, -apple-system, sans-serif;
      font-size: 14.5px;
      line-height: 1.75;
      -webkit-font-smoothing: antialiased;
    }

    button, input, select {
      font-family: inherit;
    }

    .topbar {
      position: sticky;
      top: 0;
      z-index: 30;
      background: var(--mica-shell);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--divider);
    }

    .topbar-inner {
      max-width: 1180px;
      margin: 0 auto;
      padding: 10px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .brand img {
      width: 24px;
      height: 24px;
      border-radius: 5px;
    }

    .brand-title {
      font-size: 14.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }

    .topbar-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .shell {
      max-width: 1180px;
      margin: 0 auto;
      padding: 28px 24px 56px;
      display: flex;
      align-items: flex-start;
      gap: 44px;
    }

    .toc-aside {
      position: sticky;
      top: 76px;
      width: 236px;
      flex-shrink: 0;
      max-height: calc(100vh - 96px);
      overflow-y: auto;
      padding-right: 18px;
      border-right: 1px solid var(--divider);
    }

    .mobile-nav {
      display: none;
      width: 100%;
      margin-bottom: 24px;
      gap: 10px;
      flex-direction: column;
    }

    .search-wrap {
      position: relative;
      margin-bottom: 22px;
    }

    .search-icon {
      position: absolute;
      left: 10px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      pointer-events: none;
      display: inline-flex;
    }

    .search-clear {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      border: none;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      padding: 2px;
      display: inline-flex;
    }
    .search-clear:hover {
      color: var(--text-primary);
    }

    .fluent-input {
      width: 100%;
      background: var(--input-bg);
      border: 1px solid var(--input-border);
      border-bottom: 2px solid var(--input-border);
      color: var(--text-primary);
      border-radius: 6px;
      padding: 6px 10px;
      font-size: 13px;
      outline: none;
      transition: border-color 140ms ease;
    }
    .fluent-input:focus {
      border-bottom-color: var(--accent);
    }
    .search-input {
      padding-left: 30px;
      padding-right: 26px;
      font-size: 12.5px;
    }

    .toc-group {
      margin-bottom: 22px;
    }

    .toc-group-label {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: var(--text-muted);
      padding: 0 10px 6px;
    }

    .toc-link {
      position: relative;
      display: block;
      width: 100%;
      padding: 6px 10px;
      margin: 2px 0;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: var(--text-secondary);
      font-size: 13px;
      line-height: 1.4;
      text-align: left;
      cursor: pointer;
      transition: background-color 120ms ease, color 120ms ease;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .toc-link:hover {
      background: var(--card-subtle);
      color: var(--text-primary);
    }
    .toc-link.active {
      background: var(--accent-soft);
      color: var(--accent);
      font-weight: 600;
    }
    .toc-link.active::before {
      content: "";
      position: absolute;
      left: 0;
      top: 6px;
      bottom: 6px;
      width: 3px;
      border-radius: 999px;
      background: var(--accent);
    }

    .reader-wrap {
      flex: 1;
      min-width: 0;
    }

    .reader-article {
      max-width: 740px;
      margin: 0 auto;
      background: var(--mica-canvas);
      border: 1px solid var(--card-border);
      border-radius: 14px;
      padding: 36px 40px 44px;
    }

    .chapter-header {
      padding-bottom: 28px;
      border-bottom: 1px solid var(--divider);
    }

    .eyebrow {
      font-size: 12px;
      font-weight: 600;
      color: var(--accent);
    }

    .chapter-header h1 {
      margin: 6px 0 0;
      font-size: 27px;
      font-weight: 600;
      letter-spacing: -0.02em;
      line-height: 1.3;
    }

    .chapter-lead {
      margin: 14px 0 0;
      font-size: 15px;
      line-height: 1.8;
      color: var(--text-secondary);
    }

    .blocks-stack {
      margin-top: 36px;
      display: flex;
      flex-direction: column;
      gap: 42px;
    }

    .block-heading {
      margin: 0 0 16px;
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
    }

    .block-subtitle {
      margin: -10px 0 16px;
      font-size: 13.5px;
      color: var(--text-secondary);
    }

    /* Segmented & buttons */
    .segmented {
      display: inline-flex;
      align-items: center;
      padding: 2px;
      border-radius: 7px;
      border: 1px solid var(--card-border);
      background: var(--card-subtle);
      gap: 2px;
    }
    .segmented button {
      border: none;
      background: transparent;
      color: var(--text-secondary);
      padding: 4px 10px;
      border-radius: 5px;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
    }
    .segmented button.active {
      background: var(--card-hover);
      color: var(--text-primary);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
    }

    .fluent-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      border: 1px solid var(--card-border);
      background: var(--card-bg);
      color: var(--text-primary);
      transition: background-color 120ms ease, border-color 120ms ease;
    }
    .fluent-btn:hover {
      background: var(--card-hover);
    }
    .fluent-btn-primary {
      background: var(--accent);
      color: #ffffff;
      border-color: transparent;
    }
    html.dark .fluent-btn-primary {
      color: #0b1926;
      font-weight: 600;
    }
    .fluent-btn-primary:hover {
      background: var(--accent-hover);
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 5px;
      font-size: 11px;
      font-weight: 600;
      border: 1px solid transparent;
      white-space: nowrap;
    }
    .badge-neutral { background: var(--card-subtle); color: var(--text-secondary); border-color: var(--card-border); }
    .badge-accent { background: var(--accent-soft); color: var(--accent); border-color: var(--accent-border); }
    .badge-success { background: var(--success-soft); color: var(--success); }
    .badge-warning { background: var(--warning-soft); color: var(--warning); }
    .badge-danger { background: var(--danger-soft); color: var(--danger); }

    /* Flow block */
    .flow-grid {
      display: grid;
      grid-template-columns: 1fr auto 1fr auto 1fr;
      gap: 12px;
      align-items: stretch;
    }
    .flow-node {
      border-radius: 10px;
      padding: 16px;
      background: var(--card-subtle);
      border: 1px solid var(--card-border);
    }
    .flow-step {
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: var(--accent);
    }
    .flow-title {
      font-size: 14.5px;
      font-weight: 600;
      margin-top: 4px;
    }
    .flow-desc {
      margin: 6px 0 0;
      font-size: 13px;
      line-height: 1.65;
      color: var(--text-secondary);
    }
    .flow-arrow {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);
    }

    /* Concepts open flow */
    .concepts-list {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .concept-item {
      padding-left: 16px;
      border-left: 2px solid var(--accent-border);
    }
    .concept-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--accent);
    }
    .concept-item h3 {
      margin: 4px 0 6px;
      font-size: 15.5px;
      font-weight: 600;
    }
    .concept-item p {
      margin: 0;
      font-size: 14.5px;
      line-height: 1.8;
      color: var(--text-secondary);
    }

    /* Goal entry cards */
    .goals-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }
    .goal-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 10px;
      padding: 16px;
      text-align: left;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      transition: background-color 140ms ease, border-color 140ms ease;
    }
    .goal-card:hover {
      background: var(--card-hover);
      border-color: var(--accent-border);
    }
    .goal-card-title {
      font-size: 14.5px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .goal-card-desc {
      margin: 6px 0 0;
      font-size: 13px;
      line-height: 1.65;
      color: var(--text-secondary);
    }
    .goal-card-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--accent);
    }

    /* Sandbox offline notice */
    .sandbox-box {
      border-radius: 10px;
      border: 1px solid var(--accent-border);
      background: var(--accent-soft);
      padding: 16px 20px;
    }
    .sandbox-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--accent);
    }
    .sandbox-title {
      font-size: 14.5px;
      font-weight: 600;
      margin-top: 4px;
    }
    .sandbox-desc {
      margin: 4px 0 0;
      font-size: 13px;
      line-height: 1.65;
      color: var(--text-secondary);
    }

    /* Steps timeline */
    .step-row {
      display: flex;
      gap: 16px;
    }
    .step-rail {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex-shrink: 0;
    }
    .step-circle {
      width: 28px;
      height: 28px;
      border-radius: 999px;
      background: var(--accent);
      color: #ffffff;
      font-size: 12.5px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    html.dark .step-circle {
      color: #0b1926;
    }
    .step-line {
      width: 1px;
      flex: 1;
      background: var(--divider);
      margin: 8px 0;
    }
    .step-body {
      flex: 1;
      min-width: 0;
      padding-bottom: 30px;
    }
    .step-row:last-child .step-body {
      padding-bottom: 2px;
    }
    .step-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }
    .step-head h3 {
      margin: 0;
      font-size: 15.5px;
      font-weight: 600;
    }
    .step-uipath {
      font-size: 12px;
      color: var(--text-muted);
    }
    .step-desc {
      margin: 8px 0 0;
      font-size: 14.5px;
      line-height: 1.8;
      color: var(--text-secondary);
    }
    .step-tip {
      margin-top: 12px;
      padding: 4px 0 4px 14px;
      border-left: 2px solid var(--accent);
      font-size: 13.5px;
      line-height: 1.7;
      color: var(--text-secondary);
    }

    /* Callout */
    .callout {
      border-radius: 0 8px 8px 0;
      padding: 14px 18px;
      border-left: 3px solid var(--accent);
      background: var(--accent-soft);
    }
    .callout.success {
      border-left-color: var(--success);
      background: var(--success-soft);
    }
    .callout.warning {
      border-left-color: var(--warning);
      background: var(--warning-soft);
    }
    .callout-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--accent);
    }
    .callout.success .callout-title { color: var(--success); }
    .callout.warning .callout-title { color: var(--warning); }
    .callout p {
      margin: 4px 0 0;
      font-size: 14px;
      line-height: 1.75;
      color: var(--text-primary);
    }

    /* Scope explorer */
    .scope-tabs {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
      margin-bottom: 14px;
    }
    .scope-btn {
      padding: 12px 14px;
      border-radius: 8px;
      border: 1px solid var(--card-border);
      background: var(--card-bg);
      color: var(--text-primary);
      text-align: left;
      cursor: pointer;
      transition: border-color 140ms ease, background-color 140ms ease;
    }
    .scope-btn.active {
      background: var(--accent-soft);
      border-color: var(--accent);
    }
    .scope-panel {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 8px;
      padding: 18px 20px;
    }

    /* Divider lists (legend, modules, mechanisms, topics) */
    .divider-list {
      border-top: 1px solid var(--divider);
      border-bottom: 1px solid var(--divider);
    }
    .divider-item {
      padding: 16px 0;
      border-bottom: 1px solid var(--divider);
    }
    .divider-item:last-child {
      border-bottom: none;
    }

    .topic-item {
      padding: 26px 0;
      border-bottom: 1px solid var(--divider);
    }
    .topic-item:first-child { padding-top: 0; }
    .topic-item:last-child { border-bottom: none; padding-bottom: 0; }
    .topic-item h2 {
      margin: 0 0 8px;
      font-size: 16px;
      font-weight: 600;
    }
    .topic-item p {
      margin: 0;
      font-size: 14.5px;
      line-height: 1.8;
      color: var(--text-secondary);
    }
    .topic-item ul {
      margin: 10px 0 0;
      padding-left: 20px;
      font-size: 14px;
      line-height: 1.75;
      color: var(--text-secondary);
    }
    .topic-item li {
      margin: 4px 0;
    }

    /* Templates & code */
    .tpl-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .tpl-pill {
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12.5px;
      font-weight: 500;
      border: 1px solid var(--card-border);
      background: var(--card-bg);
      color: var(--text-secondary);
      cursor: pointer;
    }
    .tpl-pill.active {
      background: var(--accent-soft);
      color: var(--accent);
      border-color: var(--accent-border);
    }

    pre.code-block {
      margin: 10px 0 0;
      padding: 16px;
      border-radius: 8px;
      background: var(--card-subtle);
      border: 1px solid var(--card-border);
      font-family: "Cascadia Code", "Consolas", monospace;
      font-size: 12.5px;
      line-height: 1.65;
      overflow-x: auto;
      color: var(--text-primary);
      white-space: pre;
    }

    code.inline {
      font-family: "Cascadia Code", "Consolas", monospace;
      font-size: 12px;
      padding: 1px 6px;
      border-radius: 4px;
      background: var(--card-subtle);
      border: 1px solid var(--card-border);
      color: var(--text-secondary);
    }

    /* Tables */
    .table-wrap {
      overflow-x: auto;
      border: 1px solid var(--card-border);
      border-radius: 8px;
      background: var(--card-bg);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    th, td {
      text-align: left;
      padding: 11px 14px;
      border-bottom: 1px solid var(--divider);
      vertical-align: top;
      line-height: 1.65;
    }
    th {
      font-weight: 600;
      background: var(--card-subtle);
      color: var(--text-primary);
      white-space: nowrap;
    }
    tr:last-child td {
      border-bottom: none;
    }

    /* Accordion */
    .accordion-trigger {
      width: 100%;
      border: none;
      background: transparent;
      padding: 0;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      color: inherit;
    }
    .accordion-body {
      margin-top: 14px;
      padding-top: 14px;
      border-top: 1px solid var(--divider);
    }
    .controls-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px 24px;
      margin: 0;
    }
    .controls-grid dt {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-primary);
    }
    .controls-grid dd {
      margin: 2px 0 0;
      font-size: 13px;
      line-height: 1.65;
      color: var(--text-secondary);
    }

    /* Details box */
    .details-box {
      border: 1px solid var(--card-border);
      border-radius: 8px;
      background: var(--card-bg);
      overflow: hidden;
    }
    .details-trigger {
      width: 100%;
      border: none;
      background: transparent;
      padding: 12px 16px;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      color: var(--text-primary);
      font-size: 13.5px;
      font-weight: 500;
    }
    .details-trigger:hover {
      background: var(--card-subtle);
    }
    .details-panel {
      padding: 14px 18px;
      border-top: 1px solid var(--divider);
      background: var(--card-subtle);
      font-size: 13.5px;
      line-height: 1.75;
      color: var(--text-secondary);
    }
    .details-panel ul {
      margin: 0;
      padding-left: 18px;
    }
    .details-panel li {
      margin: 4px 0;
    }

    /* Chapter footer */
    .chapter-footer {
      margin-top: 48px;
      padding-top: 28px;
      border-top: 1px solid var(--divider);
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }
    .pager-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 8px;
      padding: 14px 16px;
      cursor: pointer;
      color: inherit;
      transition: background-color 140ms ease, border-color 140ms ease;
    }
    .pager-card:hover {
      background: var(--card-hover);
      border-color: var(--accent-border);
    }
    .pager-meta {
      font-size: 11.5px;
      color: var(--text-muted);
      font-weight: 500;
    }
    .pager-title {
      font-size: 14px;
      font-weight: 600;
      margin-top: 4px;
      color: var(--text-primary);
    }

    .search-result-btn {
      width: 100%;
      border: none;
      background: transparent;
      text-align: left;
      padding: 16px 12px;
      margin: 0 -12px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      color: inherit;
    }
    .search-result-btn:hover {
      background: var(--card-subtle);
    }

    .toast {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 60;
      padding: 10px 14px;
      border-radius: 8px;
      border: 1px solid var(--card-border);
      background: var(--drawer-bg);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.2);
      font-size: 12.5px;
      opacity: 0;
      pointer-events: none;
      transform: translateY(8px);
      transition: opacity 150ms ease, transform 150ms ease;
    }
    .toast.show {
      opacity: 1;
      transform: translateY(0);
    }

    @media (max-width: 960px) {
      .shell {
        flex-direction: column;
        padding: 18px 16px 40px;
        gap: 0;
      }
      .toc-aside {
        display: none;
      }
      .mobile-nav {
        display: flex;
      }
      .reader-article {
        padding: 24px 20px 32px;
      }
      .flow-grid {
        grid-template-columns: 1fr;
      }
      .flow-arrow {
        display: none;
      }
      .goals-grid, .scope-tabs, .controls-grid, .chapter-footer {
        grid-template-columns: 1fr;
      }
    }

    @media print {
      .topbar, .toc-aside, .mobile-nav, .chapter-footer {
        display: none !important;
      }
      .shell {
        display: block;
        padding: 0;
      }
      .reader-article {
        border: none;
        background: #ffffff;
        padding: 0;
        max-width: 100%;
      }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        ${iconDataUri ? `<img src="${iconDataUri}" alt="SkillsMan" />` : ''}
        <span class="brand-title" id="brandTitle">SkillsMan</span>
        <span class="badge badge-accent" id="offlineBadge"></span>
      </div>
      <div class="topbar-controls">
        <div class="segmented" id="langSwitch"></div>
        <div class="segmented" id="themeSwitch"></div>
      </div>
    </div>
  </header>

  <div class="shell">
    <div class="mobile-nav" id="mobileNav"></div>
    <aside class="toc-aside" id="tocAside"></aside>
    <main class="reader-wrap">
      <article class="reader-article" id="readerArticle"></article>
    </main>
  </div>

  <div class="toast" id="toastBox"></div>

  <script>
    const LAUNCH_PREF = /*__SKILLSMAN_LAUNCH_PREF__*/null;
    const DATA = ${safeJsonForScript(payload)};

    function escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function storageGet(key, fallback) {
      try {
        return localStorage.getItem(key) || fallback;
      } catch {
        return fallback;
      }
    }

    function storageSet(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {}
    }

    function parseHashParams() {
      const h = (window.location.hash || '').replace(/^#/, '');
      const out = Object.create(null);
      if (!h || !h.includes('=')) return out;
      for (const pair of h.split('&')) {
        const idx = pair.indexOf('=');
        if (idx > 0) {
          try {
            const k = decodeURIComponent(pair.slice(0, idx));
            const v = decodeURIComponent(pair.slice(idx + 1));
            if (k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') {
              out[k] = v;
            }
          } catch {}
        }
      }
      return out;
    }

    const hashPref = parseHashParams();
    let initialPref = {
      tab: storageGet('skillsman.docs.tab', 'guide'),
      lang: storageGet('skillsman.docs.lang', 'zh-CN'),
      theme: storageGet('skillsman.docs.theme', 'system'),
      chapter: ''
    };

    if (LAUNCH_PREF && typeof LAUNCH_PREF === 'object') {
      const lastTs = storageGet('skillsman.docs.lastLaunchTs', '');
      if (String(LAUNCH_PREF.ts || '') !== String(lastTs || '')) {
        if (LAUNCH_PREF.tab === 'guide' || LAUNCH_PREF.tab === 'features') initialPref.tab = LAUNCH_PREF.tab;
        if (LAUNCH_PREF.lang === 'zh-CN' || LAUNCH_PREF.lang === 'en-US') initialPref.lang = LAUNCH_PREF.lang;
        if (LAUNCH_PREF.theme === 'system' || LAUNCH_PREF.theme === 'light' || LAUNCH_PREF.theme === 'dark') {
          initialPref.theme = LAUNCH_PREF.theme;
        }
        storageSet('skillsman.docs.lastLaunchTs', String(LAUNCH_PREF.ts || ''));
      }
    }

    if (hashPref.tab === 'guide' || hashPref.tab === 'features') initialPref.tab = hashPref.tab;
    if (hashPref.lang === 'zh-CN' || hashPref.lang === 'en-US') initialPref.lang = hashPref.lang;
    if (hashPref.theme === 'system' || hashPref.theme === 'light' || hashPref.theme === 'dark') {
      initialPref.theme = hashPref.theme;
    }
    if (hashPref.chapter) {
      initialPref.chapter = hashPref.chapter;
    }

    const validChapters = new Set(DATA.docs['zh-CN'].chapters.map((c) => c.id));
    let initialChapter = initialPref.tab === 'features' ? 'ui-reference' : 'welcome';
    if (validChapters.has(initialPref.chapter)) {
      initialChapter = initialPref.chapter;
    }

    const state = {
      lang: initialPref.lang === 'en-US' ? 'en-US' : 'zh-CN',
      theme: ['system', 'light', 'dark'].includes(initialPref.theme) ? initialPref.theme : 'system',
      chapterId: initialChapter,
      search: '',
      searchPickedChapter: false,
      activeScope: 'store',
      activeTplId: DATA.templates[0] ? DATA.templates[0].id : 'tpl-minimal',
      expandedIds: new Set()
    };

    const SVG = {
      arrowRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
      arrowLeft: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
      chevronDown: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
      search: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
      x: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>'
    };

    function applyTheme() {
      const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = state.theme === 'dark' || (state.theme === 'system' && sysDark);
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.lang = state.lang;
      try {
        localStorage.setItem('skillsman.docs.lang', state.lang);
        localStorage.setItem('skillsman.docs.theme', state.theme);
      } catch {}
    }

    function showToast(msg) {
      const el = document.getElementById('toastBox');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
    }

    async function copyText(text, okMsg) {
      try {
        await navigator.clipboard.writeText(text);
        showToast(okMsg);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(okMsg);
      }
    }

    function matchesQuery(text, q) {
      if (!q) return true;
      return String(text || '').toLowerCase().includes(q);
    }

    function getModuleSearchText(m) {
      return m.title + ' ' + m.summary + ' ' + m.controls.map((c) => c.name + ' ' + c.desc).join(' ') + ' ' + (m.tip || '');
    }

    function getMechanismSearchText(m) {
      const tableText = m.table
        ? m.table.headers.join(' ') + ' ' + m.table.rows.map((r) => r.join(' ')).join(' ')
        : '';
      return m.badge + ' ' + m.title + ' ' + m.summary + ' ' + m.paragraphs.join(' ') + ' ' + (m.bullets || []).join(' ') + ' ' + tableText + ' ' + (m.codeBlock ? m.codeBlock.code : '');
    }

    function getBlockSearchText(block, lang) {
      switch (block.kind) {
        case 'flow':
          return (block.title || '') + ' ' + block.nodes.map((n) => n.title + ' ' + n.desc).join(' ');
        case 'concepts':
          return (block.title || '') + ' ' + block.items.map((i) => i.title + ' ' + i.analogy + ' ' + i.desc).join(' ');
        case 'goals':
          return block.title + ' ' + block.items.map((i) => i.title + ' ' + i.desc).join(' ');
        case 'sandbox':
          return lang === 'en-US' ? 'sandbox demo skill' : '沙盒 练习 示例';
        case 'steps':
          return (block.title || '') + ' ' + block.items.map((s) => s.title + ' ' + s.desc + ' ' + (s.uiPath || '') + ' ' + (s.tip || '')).join(' ');
        case 'callout':
          return block.title + ' ' + block.body;
        case 'scope-explorer':
          return (block.title || '') + ' ' + (block.subtitle || '') + ' ' + block.layers.map((l) => l.badge + ' ' + l.title + ' ' + l.pathHint + ' ' + l.meaning + ' ' + l.whenToUse + ' ' + l.ruleSummary).join(' ');
        case 'legend':
          return block.title + ' ' + (block.subtitle || '') + ' ' + block.items.map((i) => i.label + ' ' + i.meaning + ' ' + i.clickAction).join(' ');
        case 'table':
          return (block.title || '') + ' ' + (block.subtitle || '') + ' ' + block.headers.join(' ') + ' ' + block.rows.map((r) => r.join(' ')).join(' ');
        case 'topics':
          return block.items.map((t) => t.title + ' ' + t.desc + ' ' + (t.bullets || []).join(' ') + ' ' + (t.tip || '')).join(' ');
        case 'details':
          return block.title + ' ' + block.bullets.join(' ');
        case 'templates':
          return block.title + ' ' + (block.subtitle || '') + ' ' + DATA.templates.map((t) => (lang === 'en-US' ? t.titleEn + ' ' + t.descEn : t.titleZh + ' ' + t.descZh) + ' ' + t.code).join(' ');
        case 'modules':
          return block.items.map(getModuleSearchText).join(' ');
        case 'agents-table':
          return block.headers.join(' ') + ' ' + DATA.agents.map((a) => a.name + ' ' + a.userSkillsDir + ' ' + a.projectSkillsRelDir + ' ' + (lang === 'en-US' ? a.detectNotesEn : a.detectNotesZh)).join(' ');
        case 'mechanisms':
          return block.items.map(getMechanismSearchText).join(' ');
        default:
          return '';
      }
    }

    function getChapterSearchText(ch, lang) {
      return ch.navTitle + ' ' + ch.eyebrow + ' ' + ch.title + ' ' + ch.lead + ' ' + ch.blocks.map((b) => getBlockSearchText(b, lang)).join(' ');
    }

    function renderTopbar() {
      const doc = DATA.docs[state.lang];
      document.title = doc.meta.brandTitle;
      document.getElementById('brandTitle').textContent = doc.meta.brandTitle;
      document.getElementById('offlineBadge').textContent = doc.meta.offlineBadge;

      document.getElementById('langSwitch').innerHTML = [
        { id: 'zh-CN', label: '中文' },
        { id: 'en-US', label: 'EN' }
      ]
        .map((item) => \`<button type="button" class="\${state.lang === item.id ? 'active' : ''}" data-lang="\${item.id}">\${item.label}</button>\`)
        .join('');

      document.getElementById('themeSwitch').innerHTML = [
        { id: 'system', label: doc.meta.themeSystem },
        { id: 'light', label: doc.meta.themeLight },
        { id: 'dark', label: doc.meta.themeDark }
      ]
        .map((item) => \`<button type="button" class="\${state.theme === item.id ? 'active' : ''}" data-theme="\${item.id}">\${escapeHtml(item.label)}</button>\`)
        .join('');
    }

    function renderSearchBoxHtml(doc) {
      return \`
        <div class="search-wrap">
          <span class="search-icon">\${SVG.search}</span>
          <input type="text" class="fluent-input search-input" data-role="search-input" placeholder="\${escapeHtml(doc.meta.searchPlaceholder)}" value="\${escapeHtml(state.search)}" />
          <button type="button" class="search-clear" data-action="clear-search" title="\${escapeHtml(doc.meta.clearSearch)}" style="display:\${state.search ? 'inline-flex' : 'none'};">\${SVG.x}</button>
        </div>
      \`;
    }

    function syncSearchBoxes(doc) {
      document.querySelectorAll('.search-wrap').forEach((wrap) => {
        const input = wrap.querySelector('input[data-role="search-input"]');
        if (input) {
          input.placeholder = doc.meta.searchPlaceholder;
          if (document.activeElement !== input && input.value !== state.search) {
            input.value = state.search;
          }
        }
        const clearBtn = wrap.querySelector('[data-action="clear-search"]');
        if (clearBtn) {
          clearBtn.title = doc.meta.clearSearch;
          clearBtn.style.display = state.search ? 'inline-flex' : 'none';
        }
      });
    }

    function renderTocAndMobile() {
      const doc = DATA.docs[state.lang];
      const chapterMap = new Map(doc.chapters.map((c) => [c.id, c]));
      const q = state.search.trim().toLowerCase();
      const showingResults = q !== '' && !state.searchPickedChapter;

      const groupsHtml = doc.groups
        .map((g) => {
          const linksHtml = g.chapters
            .map((cid) => {
              const ch = chapterMap.get(cid);
              if (!ch) return '';
              const active = !showingResults && ch.id === state.chapterId;
              return \`<button type="button" class="toc-link \${active ? 'active' : ''}" data-chapter="\${escapeHtml(ch.id)}">\${escapeHtml(ch.navTitle)}</button>\`;
            })
            .join('');
          return \`
            <div class="toc-group">
              <div class="toc-group-label">\${escapeHtml(g.label)}</div>
              \${linksHtml}
            </div>
          \`;
        })
        .join('');

      const tocAside = document.getElementById('tocAside');
      if (!tocAside.querySelector('.toc-groups-host')) {
        tocAside.innerHTML = renderSearchBoxHtml(doc) + '<div class="toc-groups-host"></div>';
      }
      tocAside.querySelector('.toc-groups-host').innerHTML = groupsHtml;

      const optionsHtml = doc.groups
        .map((g) => {
          const opts = g.chapters
            .map((cid) => {
              const ch = chapterMap.get(cid);
              if (!ch) return '';
              return \`<option value="\${escapeHtml(cid)}" \${cid === state.chapterId ? 'selected' : ''}>\${escapeHtml(ch.navTitle)}</option>\`;
            })
            .join('');
          return \`<optgroup label="\${escapeHtml(g.label)}">\${opts}</optgroup>\`;
        })
        .join('');

      const mobileNav = document.getElementById('mobileNav');
      if (!mobileNav.querySelector('.mobile-select-host')) {
        mobileNav.innerHTML = renderSearchBoxHtml(doc) + '<div class="mobile-select-host"></div>';
      }
      mobileNav.querySelector('.mobile-select-host').innerHTML = \`
        <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-secondary);">
          <span style="flex-shrink:0;">\${escapeHtml(doc.meta.tocSelectLabel)}:</span>
          <select class="fluent-input" id="mobileChapterSelect">\${optionsHtml}</select>
        </label>
      \`;
      syncSearchBoxes(doc);
    }

    function renderBlock(block, blockIdx, chapter, doc, q) {
      switch (block.kind) {
        case 'flow':
          return \`
            <section>
              \${block.title ? \`<h2 class="block-heading">\${escapeHtml(block.title)}</h2>\` : ''}
              <div class="flow-grid">
                \${block.nodes
                  .map(
                    (n, i) => \`
                  <div class="flow-node">
                    <div class="flow-step">\${escapeHtml(n.step)}</div>
                    <div class="flow-title">\${escapeHtml(n.title)}</div>
                    <p class="flow-desc">\${escapeHtml(n.desc)}</p>
                  </div>
                  \${i < block.nodes.length - 1 ? \`<div class="flow-arrow">\${SVG.arrowRight}</div>\` : ''}
                \`
                  )
                  .join('')}
              </div>
            </section>
          \`;

        case 'concepts':
          return \`
            <section>
              \${block.title ? \`<h2 class="block-heading">\${escapeHtml(block.title)}</h2>\` : ''}
              <div class="concepts-list">
                \${block.items
                  .map(
                    (item) => \`
                  <div class="concept-item">
                    <div class="concept-label">\${escapeHtml(item.label)} · \${escapeHtml(item.analogy)}</div>
                    <h3>\${escapeHtml(item.title)}</h3>
                    <p>\${escapeHtml(item.desc)}</p>
                  </div>
                \`
                  )
                  .join('')}
              </div>
            </section>
          \`;

        case 'goals':
          return \`
            <section>
              <h2 class="block-heading">\${escapeHtml(block.title)}</h2>
              <div class="goals-grid">
                \${block.items
                  .map(
                    (g) => \`
                  <button type="button" class="goal-card" data-chapter="\${escapeHtml(g.targetChapter)}">
                    <div>
                      <div class="goal-card-title">\${escapeHtml(g.title)}</div>
                      <p class="goal-card-desc">\${escapeHtml(g.desc)}</p>
                    </div>
                    <span class="goal-card-link">\${escapeHtml(g.actionLabel)} \${SVG.arrowRight}</span>
                  </button>
                \`
                  )
                  .join('')}
              </div>
            </section>
          \`;

        case 'sandbox':
          return \`
            <section class="sandbox-box">
              <div class="sandbox-badge">\${escapeHtml(doc.sandbox.badge)}</div>
              <div class="sandbox-title">\${escapeHtml(doc.sandbox.title)}</div>
              <p class="sandbox-desc">\${escapeHtml(doc.sandbox.offlineHint)}</p>
            </section>
          \`;

        case 'steps':
          return \`
            <section>
              \${block.title ? \`<h2 class="block-heading">\${escapeHtml(block.title)}</h2>\` : ''}
              <div>
                \${block.items
                  .map(
                    (s, i) => \`
                  <div class="step-row">
                    <div class="step-rail">
                      <span class="step-circle">\${i + 1}</span>
                      \${i < block.items.length - 1 ? '<div class="step-line"></div>' : ''}
                    </div>
                    <div class="step-body">
                      <div class="step-head">
                        <h3>\${escapeHtml(s.title)}</h3>
                        \${s.uiPath ? \`<span class="step-uipath">\${escapeHtml(s.uiPath)}</span>\` : ''}
                      </div>
                      <p class="step-desc">\${escapeHtml(s.desc)}</p>
                      \${s.tip ? \`<div class="step-tip">\${escapeHtml(s.tip)}</div>\` : ''}
                    </div>
                  </div>
                \`
                  )
                  .join('')}
              </div>
            </section>
          \`;

        case 'callout':
          return \`
            <section class="callout \${escapeHtml(block.tone)}">
              <div class="callout-title">\${escapeHtml(block.title)}</div>
              <p>\${escapeHtml(block.body)}</p>
            </section>
          \`;

        case 'scope-explorer': {
          const activeLayer = block.layers.find((l) => l.id === state.activeScope) || block.layers[0];
          return \`
            <section>
              \${block.title ? \`<h2 class="block-heading">\${escapeHtml(block.title)}</h2>\` : ''}
              \${block.subtitle ? \`<p class="block-subtitle">\${escapeHtml(block.subtitle)}</p>\` : ''}
              <div class="scope-tabs">
                \${block.layers
                  .map(
                    (l) => \`
                  <button type="button" class="scope-btn \${l.id === activeLayer.id ? 'active' : ''}" data-scope="\${escapeHtml(l.id)}">
                    <div style="font-size:11px;font-weight:600;color:\${l.id === activeLayer.id ? 'var(--accent)' : 'var(--text-muted)'};">\${escapeHtml(l.badge)}</div>
                    <div style="font-size:13.5px;font-weight:600;margin-top:4px;">\${escapeHtml(l.title)}</div>
                  </button>
                \`
                  )
                  .join('')}
              </div>
              <div class="scope-panel">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                  <span class="badge badge-accent">\${escapeHtml(activeLayer.badge)}</span>
                  <strong>\${escapeHtml(activeLayer.title)}</strong>
                  <code class="inline">\${escapeHtml(activeLayer.pathHint)}</code>
                </div>
                <p style="margin:0 0 8px;font-size:14.5px;color:var(--text-secondary);">\${escapeHtml(activeLayer.meaning)}</p>
                <p style="margin:0 0 6px;font-size:14px;"><strong style="color:var(--accent);">\${escapeHtml(doc.meta.scopeWhenPrefix)}</strong>\${escapeHtml(activeLayer.whenToUse)}</p>
                <p style="margin:0;font-size:13px;color:var(--text-muted);">\${escapeHtml(activeLayer.ruleSummary)}</p>
              </div>
            </section>
          \`;
        }

        case 'legend':
          return \`
            <section>
              <h2 class="block-heading">\${escapeHtml(block.title)}</h2>
              \${block.subtitle ? \`<p class="block-subtitle">\${escapeHtml(block.subtitle)}</p>\` : ''}
              <div class="divider-list">
                \${block.items
                  .map(
                    (item) => \`
                  <div class="divider-item" style="display:flex;flex-wrap:wrap;align-items:flex-start;gap:14px;">
                    <div style="width:108px;flex-shrink:0;padding-top:2px;">
                      <span class="badge badge-\${escapeHtml(item.tone)}">\${escapeHtml(item.label)}</span>
                    </div>
                    <div style="flex:1;min-width:200px;">
                      <div style="font-size:14px;">\${escapeHtml(item.meaning)}</div>
                      <div style="font-size:13px;color:var(--text-muted);margin-top:2px;">\${escapeHtml(item.clickAction)}</div>
                    </div>
                  </div>
                \`
                  )
                  .join('')}
              </div>
            </section>
          \`;

        case 'table':
          return \`
            <section>
              \${block.title ? \`<h2 class="block-heading">\${escapeHtml(block.title)}</h2>\` : ''}
              \${block.subtitle ? \`<p class="block-subtitle">\${escapeHtml(block.subtitle)}</p>\` : ''}
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>\${block.headers.map((h) => \`<th>\${escapeHtml(h)}</th>\`).join('')}</tr>
                  </thead>
                  <tbody>
                    \${block.rows
                      .map(
                        (r) => \`<tr>\${r.map((col, ci) => \`<td style="\${ci === 0 ? 'font-weight:600;white-space:nowrap;' : 'color:var(--text-secondary);'}">\${escapeHtml(col)}</td>\`).join('')}</tr>\`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </section>
          \`;

        case 'topics':
          return \`
            <section>
              \${block.items
                .map(
                  (t) => \`
                <div class="topic-item">
                  <h2>\${escapeHtml(t.title)}</h2>
                  <p>\${escapeHtml(t.desc)}</p>
                  \${t.bullets && t.bullets.length ? \`<ul>\${t.bullets.map((b) => \`<li>\${escapeHtml(b)}</li>\`).join('')}</ul>\` : ''}
                  \${t.tip ? \`<div class="step-tip">\${escapeHtml(t.tip)}</div>\` : ''}
                </div>
              \`
                )
                .join('')}
            </section>
          \`;

        case 'details': {
          const id = 'details-' + chapter.id + '-' + blockIdx;
          const isOpen = q !== '' || state.expandedIds.has(id);
          return \`
            <section class="details-box">
              <button type="button" class="details-trigger" data-toggle-id="\${escapeHtml(id)}">
                <span>\${escapeHtml(block.title)}</span>
                <span style="display:inline-flex;transform:\${isOpen ? 'rotate(180deg)' : 'none'};">\${SVG.chevronDown}</span>
              </button>
              \${isOpen ? \`<div class="details-panel"><ul>\${block.bullets.map((b) => \`<li>\${escapeHtml(b)}</li>\`).join('')}</ul></div>\` : ''}
            </section>
          \`;
        }

        case 'templates': {
          const tpl = DATA.templates.find((t) => t.id === state.activeTplId) || DATA.templates[0];
          const desc = state.lang === 'en-US' ? tpl.descEn : tpl.descZh;
          return \`
            <section>
              <h2 class="block-heading">\${escapeHtml(block.title)}</h2>
              \${block.subtitle ? \`<p class="block-subtitle">\${escapeHtml(block.subtitle)}</p>\` : ''}
              <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
                <div class="tpl-pills">
                  \${DATA.templates
                    .map((t) => {
                      const title = state.lang === 'en-US' ? t.titleEn : t.titleZh;
                      return \`<button type="button" class="tpl-pill \${t.id === tpl.id ? 'active' : ''}" data-tpl-select="\${escapeHtml(t.id)}">\${escapeHtml(title)}</button>\`;
                    })
                    .join('')}
                </div>
                <button type="button" class="fluent-btn fluent-btn-primary" data-copy-tpl="\${escapeHtml(tpl.id)}">\${escapeHtml(doc.meta.copyBtn)}</button>
              </div>
              <p style="margin:0 0 8px;font-size:13.5px;color:var(--text-secondary);">\${escapeHtml(desc)}</p>
              <pre class="code-block">\${escapeHtml(tpl.code)}</pre>
            </section>
          \`;
        }

        case 'modules':
          return \`
            <section class="divider-list">
              \${block.items
                .map((m) => {
                  const matched = q !== '' && matchesQuery(getModuleSearchText(m), q);
                  const isOpen = state.expandedIds.has(m.id) || matched;
                  return \`
                  <div class="divider-item">
                    <button type="button" class="accordion-trigger" data-toggle-id="\${escapeHtml(m.id)}">
                      <div style="min-width:0;flex:1;">
                        <div style="font-size:15.5px;font-weight:600;">\${escapeHtml(m.title)}</div>
                        <div style="font-size:13.5px;color:var(--text-secondary);margin-top:2px;">\${escapeHtml(m.summary)}</div>
                      </div>
                      <span class="fluent-btn" style="flex-shrink:0;">
                        <span>\${escapeHtml(isOpen ? doc.meta.collapseDetails : doc.meta.expandDetails)}</span>
                        <span style="display:inline-flex;transform:\${isOpen ? 'rotate(180deg)' : 'none'};">\${SVG.chevronDown}</span>
                      </span>
                    </button>
                    \${isOpen ? \`
                      <div class="accordion-body">
                        <dl class="controls-grid">
                          \${m.controls.map((c) => \`<div><dt>\${escapeHtml(c.name)}</dt><dd>\${escapeHtml(c.desc)}</dd></div>\`).join('')}
                        </dl>
                        \${m.tip ? \`<div class="step-tip"><strong>\${escapeHtml(doc.meta.tipPrefix)}</strong>\${escapeHtml(m.tip)}</div>\` : ''}
                      </div>
                    \` : ''}
                  </div>
                \`;
                })
                .join('')}
            </section>
          \`;

        case 'agents-table':
          return \`
            <section>
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>\${block.headers.map((h) => \`<th>\${escapeHtml(h)}</th>\`).join('')}</tr>
                  </thead>
                  <tbody>
                    \${DATA.agents
                      .map(
                        (a) => \`
                      <tr>
                        <td><strong>\${escapeHtml(a.name)}</strong></td>
                        <td><code class="inline">\${escapeHtml(a.userSkillsDir)}</code></td>
                        <td><code class="inline">\${escapeHtml(a.projectSkillsRelDir)}</code></td>
                        <td><span class="badge badge-neutral">\${escapeHtml(a.defaultMode === 'copy' ? (state.lang === 'en-US' ? 'Copy' : '文件复制') : (state.lang === 'en-US' ? 'Junction' : '目录联接'))}</span></td>
                        <td style="color:var(--text-secondary);">\${escapeHtml(state.lang === 'en-US' ? a.detectNotesEn : a.detectNotesZh)}</td>
                      </tr>
                    \`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </section>
          \`;

        case 'mechanisms':
          return \`
            <section class="divider-list">
              \${block.items
                .map((m) => {
                  const matched = q !== '' && matchesQuery(getMechanismSearchText(m), q);
                  const isOpen = state.expandedIds.has(m.id) || matched;
                  return \`
                  <div class="divider-item">
                    <button type="button" class="accordion-trigger" data-toggle-id="\${escapeHtml(m.id)}">
                      <div style="min-width:0;flex:1;">
                        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                          <span style="font-size:11.5px;font-weight:600;color:var(--accent);">\${escapeHtml(m.badge)}</span>
                          <span style="font-size:15.5px;font-weight:600;">\${escapeHtml(m.title)}</span>
                        </div>
                        <div style="font-size:13.5px;color:var(--text-secondary);margin-top:2px;">\${escapeHtml(m.summary)}</div>
                      </div>
                      <span style="display:inline-flex;margin-top:4px;color:var(--text-secondary);transform:\${isOpen ? 'rotate(180deg)' : 'none'};">\${SVG.chevronDown}</span>
                    </button>
                    \${isOpen ? \`
                      <div class="accordion-body">
                        \${m.paragraphs.map((p) => \`<p style="margin:0 0 10px;font-size:14px;color:var(--text-secondary);">\${escapeHtml(p)}</p>\`).join('')}
                        \${m.bullets && m.bullets.length ? \`<ul style="margin:6px 0 0;padding-left:20px;font-size:13.5px;color:var(--text-secondary);">\${m.bullets.map((b) => \`<li style="margin:4px 0;">\${escapeHtml(b)}</li>\`).join('')}</ul>\` : ''}
                        \${m.table ? \`
                          <div class="table-wrap" style="margin-top:12px;">
                            <table>
                              <thead><tr>\${m.table.headers.map((h) => \`<th>\${escapeHtml(h)}</th>\`).join('')}</tr></thead>
                              <tbody>\${m.table.rows.map((r) => \`<tr>\${r.map((col) => \`<td style="color:var(--text-secondary);">\${escapeHtml(col)}</td>\`).join('')}</tr>\`).join('')}</tbody>
                            </table>
                          </div>
                        \` : ''}
                        \${m.codeBlock ? \`
                          <div style="margin-top:12px;">
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                              <span style="font-size:12px;color:var(--text-muted);font-weight:500;">\${escapeHtml(m.codeBlock.label)}</span>
                              <button type="button" class="fluent-btn" data-copy-mech="\${escapeHtml(m.id)}">\${escapeHtml(doc.meta.copyBtn)}</button>
                            </div>
                            <pre class="code-block">\${escapeHtml(m.codeBlock.code)}</pre>
                          </div>
                        \` : ''}
                      </div>
                    \` : ''}
                  </div>
                \`;
                })
                .join('')}
            </section>
          \`;

        default:
          return '';
      }
    }

    function renderArticle() {
      const doc = DATA.docs[state.lang];
      const chapterMap = new Map(doc.chapters.map((c) => [c.id, c]));
      const groupNameMap = new Map(doc.groups.map((g) => [g.id, g.label]));
      const ordered = [];
      for (const g of doc.groups) {
        for (const cid of g.chapters) {
          const ch = chapterMap.get(cid);
          if (ch) ordered.push(ch);
        }
      }

      const q = state.search.trim().toLowerCase();
      const showingResults = q !== '' && !state.searchPickedChapter;
      const container = document.getElementById('readerArticle');

      if (showingResults) {
        const results = doc.chapters.filter((ch) => matchesQuery(getChapterSearchText(ch, state.lang), q));
        if (results.length === 0) {
          container.innerHTML = \`
            <div style="padding:40px 12px;text-align:center;">
              <p style="margin:0 0 14px;color:var(--text-secondary);">\${escapeHtml(doc.meta.noSearchMatches)}</p>
              <button type="button" class="fluent-btn fluent-btn-primary" data-action="clear-search">\${escapeHtml(doc.meta.clearSearch)}</button>
            </div>
          \`;
          return;
        }
        container.innerHTML = \`
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--divider);">
            <h2 style="margin:0;font-size:18px;">\${escapeHtml(doc.meta.searchResultsTitle)} (\${results.length})</h2>
            <button type="button" class="fluent-btn" data-action="clear-search">\${escapeHtml(doc.meta.clearSearch)}</button>
          </div>
          <div class="divider-list" style="border-top:none;">
            \${results
              .map(
                (ch) => \`
              <div class="divider-item" style="padding:4px 0;">
                <button type="button" class="search-result-btn" data-search-pick="\${escapeHtml(ch.id)}">
                  <div style="min-width:0;">
                    <div style="font-size:11.5px;font-weight:600;color:var(--accent);">\${escapeHtml(groupNameMap.get(ch.group) || '')}</div>
                    <div style="font-size:15.5px;font-weight:600;margin-top:2px;">\${escapeHtml(ch.title)}</div>
                    <p style="margin:4px 0 0;font-size:13.5px;color:var(--text-secondary);">\${escapeHtml(ch.lead)}</p>
                  </div>
                  <span style="color:var(--text-muted);margin-top:8px;">\${SVG.arrowRight}</span>
                </button>
              </div>
            \`
              )
              .join('')}
          </div>
        \`;
        return;
      }

      const chapter = chapterMap.get(state.chapterId) || ordered[0];
      const idx = ordered.findIndex((c) => c.id === chapter.id);
      const prev = idx > 0 ? ordered[idx - 1] : null;
      const next = idx >= 0 && idx < ordered.length - 1 ? ordered[idx + 1] : null;

      const bannerHtml =
        q !== '' && state.searchPickedChapter
          ? \`
          <div style="margin-bottom:20px;padding:8px 14px;border-radius:8px;border:1px solid var(--card-border);background:var(--card-subtle);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12.5px;">
            <span style="color:var(--text-secondary);">\${escapeHtml(doc.meta.searchActiveBanner)}: <strong style="color:var(--text-primary);">\${escapeHtml(state.search)}</strong></span>
            <div style="display:flex;align-items:center;gap:10px;">
              <button type="button" data-action="back-results" style="border:none;background:transparent;color:var(--accent);cursor:pointer;font-weight:600;padding:0;">\${escapeHtml(doc.meta.searchBackBtn)}</button>
              <span style="color:var(--divider);">|</span>
              <button type="button" data-action="clear-search" style="border:none;background:transparent;color:var(--text-secondary);cursor:pointer;padding:0;">\${escapeHtml(doc.meta.clearSearch)}</button>
            </div>
          </div>
        \`
          : '';

      container.innerHTML = \`
        \${bannerHtml}
        <header class="chapter-header">
          <div class="eyebrow">\${escapeHtml(chapter.eyebrow)}\${chapter.readTime ? ' · ' + escapeHtml(chapter.readTime) : ''}</div>
          <h1>\${escapeHtml(chapter.title)}</h1>
          <p class="chapter-lead">\${escapeHtml(chapter.lead)}</p>
        </header>
        <div class="blocks-stack">
          \${chapter.blocks.map((b, i) => renderBlock(b, i, chapter, doc, q)).join('')}
        </div>
        <footer class="chapter-footer">
          \${prev ? \`
            <button type="button" class="pager-card" style="text-align:left;" data-chapter="\${escapeHtml(prev.id)}">
              <div class="pager-meta">\${SVG.arrowLeft} \${escapeHtml(doc.meta.prevChapterLabel)}</div>
              <div class="pager-title">\${escapeHtml(prev.navTitle)}</div>
            </button>
          \` : '<div></div>'}
          \${next ? \`
            <button type="button" class="pager-card" style="text-align:right;" data-chapter="\${escapeHtml(next.id)}">
              <div class="pager-meta">\${escapeHtml(doc.meta.nextChapterLabel)} \${SVG.arrowRight}</div>
              <div class="pager-title">\${escapeHtml(next.navTitle)}</div>
            </button>
          \` : ''}
        </footer>
      \`;
    }

    function renderAll() {
      applyTheme();
      renderTopbar();
      renderTocAndMobile();
      renderArticle();
    }

    function goChapter(cid, fromSearch) {
      state.chapterId = cid;
      state.searchPickedChapter = Boolean(fromSearch);
      renderTocAndMobile();
      renderArticle();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    document.getElementById('langSwitch').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-lang]');
      if (!btn) return;
      state.lang = btn.dataset.lang;
      renderAll();
    });

    document.getElementById('themeSwitch').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-theme]');
      if (!btn) return;
      state.theme = btn.dataset.theme;
      renderAll();
    });

    let searchComposing = false;

    function handleSearchEvent(e) {
      const input = e.target.closest('input[data-role="search-input"]');
      if (!input || searchComposing || e.isComposing) return;
      state.search = input.value || '';
      state.searchPickedChapter = false;
      renderTocAndMobile();
      renderArticle();
    }

    ['tocAside', 'mobileNav'].forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('compositionstart', (e) => {
        if (e.target.closest('input[data-role="search-input"]')) searchComposing = true;
      });
      el.addEventListener('compositionend', (e) => {
        if (e.target.closest('input[data-role="search-input"]')) {
          searchComposing = false;
          handleSearchEvent(e);
        }
      });
      el.addEventListener('input', handleSearchEvent);
    });

    document.addEventListener('click', (e) => {
      const clearBtn = e.target.closest('[data-action="clear-search"]');
      if (clearBtn) {
        state.search = '';
        state.searchPickedChapter = false;
        renderTocAndMobile();
        renderArticle();
        return;
      }
      const backBtn = e.target.closest('[data-action="back-results"]');
      if (backBtn) {
        state.searchPickedChapter = false;
        renderTocAndMobile();
        renderArticle();
        return;
      }
      const pickBtn = e.target.closest('[data-search-pick]');
      if (pickBtn) {
        goChapter(pickBtn.dataset.searchPick, true);
        return;
      }
      const chBtn = e.target.closest('[data-chapter]');
      if (chBtn) {
        goChapter(chBtn.dataset.chapter, state.search.trim() !== '');
        return;
      }
      const scopeBtn = e.target.closest('[data-scope]');
      if (scopeBtn) {
        state.activeScope = scopeBtn.dataset.scope;
        renderArticle();
        return;
      }
      const tplBtn = e.target.closest('[data-tpl-select]');
      if (tplBtn) {
        state.activeTplId = tplBtn.dataset.tplSelect;
        renderArticle();
        return;
      }
      const toggleBtn = e.target.closest('[data-toggle-id]');
      if (toggleBtn) {
        const id = toggleBtn.dataset.toggleId;
        if (state.expandedIds.has(id)) state.expandedIds.delete(id);
        else state.expandedIds.add(id);
        renderArticle();
        return;
      }
      const copyTplBtn = e.target.closest('[data-copy-tpl]');
      if (copyTplBtn) {
        const tpl = DATA.templates.find((t) => t.id === copyTplBtn.dataset.copyTpl);
        if (tpl) copyText(tpl.code, DATA.docs[state.lang].meta.copiedText);
        return;
      }
      const copyMechBtn = e.target.closest('[data-copy-mech]');
      if (copyMechBtn) {
        const mechChapter = DATA.docs[state.lang].chapters.find((c) => c.id === 'mechanisms');
        const mechBlock = mechChapter ? mechChapter.blocks.find((b) => b.kind === 'mechanisms') : null;
        const item = mechBlock ? mechBlock.items.find((m) => m.id === copyMechBtn.dataset.copyMech) : null;
        if (item && item.codeBlock) copyText(item.codeBlock.code, DATA.docs[state.lang].meta.copiedText);
      }
    });

    document.getElementById('mobileNav').addEventListener('change', (e) => {
      const sel = e.target.closest('#mobileChapterSelect');
      if (sel) goChapter(sel.value, state.search.trim() !== '');
    });

    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (state.theme === 'system') applyTheme();
      });
    }

    renderAll();
  </script>
</body>
</html>
`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, html, 'utf8');
console.log(`Generated ${outFile} (${Buffer.byteLength(html, 'utf8')} bytes)`);
