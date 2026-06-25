#!/usr/bin/env node
/**
 * K-Play Superpowers HTML 리포트 생성기
 *
 * Fastlane send_report lane에서 호출됨.
 * reports/pending.json 이 존재할 때만 동작:
 *   1. reports/latest-report.html 생성
 *   2. localhost:3333 에서 HTTP 서버 시작
 *   3. reports/pending.json 삭제 (중복 실행 방지)
 *
 * ※ Slack 전송은 Fastlane send_report lane이 담당
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const REPORTS_DIR = path.join(PROJECT_ROOT, 'reports');
const PENDING_FILE = path.join(REPORTS_DIR, 'pending.json');
const HTML_FILE = path.join(REPORTS_DIR, 'latest-report.html');
const SERVER_PORT = 3333;

// pending.json 이 없으면 즉시 종료
if (!fs.existsSync(PENDING_FILE)) {
  process.exit(0);
}

let data;
try {
  data = JSON.parse(fs.readFileSync(PENDING_FILE, 'utf8'));
} catch (_) {
  process.exit(0);
}

// ── 1. HTML 리포트 생성 ──────────────────────────────────────
fs.mkdirSync(REPORTS_DIR, { recursive: true });
fs.writeFileSync(HTML_FILE, generateHTML(data), 'utf8');

// ── 2. 로컬 HTTP 서버 시작 (기존 포트 점유 해제 후 재시작) ──
try {
  execSync(`lsof -ti:${SERVER_PORT} | xargs kill -9 2>/dev/null || true`, { stdio: 'ignore' });
} catch (_) {}

const server = spawn('python3', ['-m', 'http.server', String(SERVER_PORT), '--directory', REPORTS_DIR], {
  detached: true,
  stdio: 'ignore',
});
server.unref();

// ── 3. pending.json 삭제 (중복 실행 방지) ───────────────────
try { fs.unlinkSync(PENDING_FILE); } catch (_) {}

// ─────────────────────────────────────────────────────────────
// HTML 생성
// ─────────────────────────────────────────────────────────────
function generateHTML(data) {
  const { type, timestamp, branch, commit, summary, sections = [] } = data;
  const date = new Date(timestamp || Date.now()).toLocaleString('ko-KR');
  const typeLabel = { code_review: '코드 리뷰', error_analysis: '에러 분석', full_check: '전체 검사' }[type] || '분석 리포트';
  const overallPass = sections.length > 0 && sections.every(s => s.status === 'pass');
  const totalIssues = sections.reduce((n, s) => n + (s.items?.length || 0), 0);

  const severityColor = { critical: '#e53935', important: '#fb8c00', minor: '#757575' };

  const sectionsHTML = sections.map(sec => {
    const itemsHTML = (sec.items || []).map(item => {
      const color = severityColor[item.severity] || '#757575';
      return `
      <div style="border-left:4px solid ${color};padding:10px 14px;margin:8px 0;background:#fafafa;border-radius:0 6px 6px 0;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="background:${color};color:#fff;border-radius:4px;padding:2px 8px;font-size:11px;font-weight:700;letter-spacing:.5px;">${(item.severity || 'info').toUpperCase()}</span>
          ${item.file ? `<code style="font-size:12px;color:#555;background:#f0f0f0;padding:2px 6px;border-radius:3px;">${item.file}${item.line ? `:${item.line}` : ''}</code>` : ''}
        </div>
        <p style="margin:6px 0 0;font-size:13px;line-height:1.6;color:#333;">${item.message}</p>
      </div>`;
    }).join('');

    const icon = sec.status === 'pass' ? '✅' : '❌';
    const bg   = sec.status === 'pass' ? '#e8f5e9' : '#fff3e0';
    const badge = sec.detail
      ? `<span style="margin-left:auto;font-size:12px;color:#555;background:#fff;border:1px solid #ddd;padding:2px 8px;border-radius:10px;">${sec.detail}</span>`
      : (sec.items?.length ? `<span style="margin-left:auto;font-size:12px;color:#666;">${sec.items.length}개 이슈</span>` : '');
    return `
    <div style="margin-bottom:20px;border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.07);">
      <div style="background:${bg};padding:14px 18px;display:flex;align-items:center;gap:10px;">
        <span style="font-size:20px;">${icon}</span>
        <strong style="font-size:15px;color:#222;">${sec.title}</strong>
        ${badge}
      </div>
      <div style="padding:${itemsHTML ? '12px' : '0'};">
        ${itemsHTML || '<p style="text-align:center;color:#4caf50;padding:14px;margin:0;">이슈 없음 🎉</p>'}
      </div>
    </div>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>K-Play ${typeLabel} 리포트</title>
  <style>
    *{box-sizing:border-box}
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:0;background:#f4f6f8;color:#333}
    .header{background:${overallPass ? '#2e7d32' : '#c62828'};color:#fff;padding:28px 36px}
    .header h1{margin:0 0 6px;font-size:22px;font-weight:700}
    .meta{font-size:13px;opacity:.85;display:flex;gap:20px;flex-wrap:wrap;margin-top:10px}
    .container{max-width:820px;margin:28px auto;padding:0 18px}
    .summary{background:#fff;border-radius:10px;padding:16px 20px;margin-bottom:24px;border-left:5px solid ${overallPass ? '#4caf50' : '#f44336'};box-shadow:0 1px 4px rgba(0,0,0,.08);font-size:14px;line-height:1.7}
    .stats{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:24px}
    .stat{background:#fff;border-radius:10px;padding:14px 20px;flex:1;min-width:120px;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.07)}
    .stat .num{font-size:28px;font-weight:700;color:${overallPass ? '#2e7d32' : '#c62828'}}
    .stat .lbl{font-size:12px;color:#888;margin-top:2px}
    footer{text-align:center;color:#aaa;font-size:12px;padding:24px 0 32px}
  </style>
</head>
<body>
  <div class="header">
    <h1>${overallPass ? '✅' : '❌'} K-Play ${typeLabel} 리포트</h1>
    <div class="meta">
      <span>📅 ${date}</span>
      ${branch ? `<span>🌿 ${branch}</span>` : ''}
      ${commit ? `<span>🔖 ${commit}</span>` : ''}
    </div>
  </div>
  <div class="container">
    ${summary ? `<div class="summary">📋 <strong>요약:</strong> ${summary}</div>` : ''}
    <div class="stats">
      <div class="stat"><div class="num">${sections.length}</div><div class="lbl">검사 항목</div></div>
      <div class="stat"><div class="num">${totalIssues}</div><div class="lbl">전체 이슈</div></div>
      <div class="stat"><div class="num">${sections.filter(s => s.status === 'pass').length}</div><div class="lbl">통과</div></div>
      <div class="stat"><div class="num">${sections.filter(s => s.status !== 'pass').length}</div><div class="lbl">실패</div></div>
    </div>
    ${sectionsHTML}
  </div>
  <footer>K-Play · Superpowers AI 분석 리포트 · ${date}</footer>
</body>
</html>`;
}

