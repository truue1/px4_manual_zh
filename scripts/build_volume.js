#!/usr/bin/env node
/* Assemble translated PX4 v1.17 Markdown into a link-aware Chinese book HTML. */
const fs = require('fs');
const path = require('path');
const MarkdownIt = require('markdown-it');
const anchor = require('markdown-it-anchor');
const attrs = require('markdown-it-attrs');
const container = require('markdown-it-container');

const sourceDocs = process.env.PX4_DOCS_DIR || path.join(fs.readFileSync('/tmp/px4-docs-path', 'utf8').trim(), 'docs');
const { number, name, subtitle, sourceDir, htmlFile, chapters, sections } = require('./volumes');
const out = process.argv[2] || htmlFile;
const officialBase = 'https://docs.px4.io/v1.17/en/';

function fileKey(route) { return 'doc-' + route.replace(/\.md$/i, '').replace(/[^a-z0-9_-]+/gi, '-'); }
function sourceFile(route) { return path.join(sourceDir, route); }
const chapterNumber = index => String(index + 1).padStart(2, '0');
function englishPage(route) {
  const page = route === 'assembly/_assembly.md' ? 'assembly/index.md' : route;
  return officialBase + page.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html');
}
const included = new Map(chapters.map(([route]) => [route, fileKey(route)]));
if (included.has('assembly/_assembly.md')) included.set('assembly/index.md', fileKey('assembly/_assembly.md'));

function modeIcons(route) {
  const titles = {
    'Easy to fly': '容易操控', 'Medium difficulty to fly': '操控难度中等', 'Hard to fly': '操控难度高',
    'Manual/Remote control required': '需手动控制输入', 'Altitude required (e.g. Baro, Rangefinder)': '需高度估计',
    'Position fix required (e.g. GPS)': '需定位', 'Global position fix required (e.g. GPS)': '需全局定位',
    'Position estimate required (e.g. GPS)': '需位置估计',
  };
  const original = fs.readFileSync(path.join(sourceDocs, 'en', route), 'utf8');
  const icons = Array.from(original.matchAll(/<img src="([^"]+\/site\/[^"/]+)" title="([^"]+)"/g), ([, src, title]) => {
    if (!titles[title]) throw new Error(`Unknown mode icon: ${title}`);
    return `<span><img src="${src}" alt="" width="25"> ${titles[title]}</span>`;
  });
  if (!icons.length) throw new Error(`No mode icons for ${route}`);
  return `<div class="requirements">${icons.join('')}</div>`;
}

const md = new MarkdownIt({ html: true, linkify: true, typographer: false, breaks: false })
  .use(attrs, { allowedAttributes: ['id', 'class', 'style', 'target', 'rel', 'width', 'height', 'alt', 'title'] })
  .use(anchor, { slugify: title => title.trim().toLowerCase().replace(/\s+/g, '-') });
const labels = { info: '说明', tip: '提示', warning: '警告', danger: '危险', details: '补充说明' };
for (const [name, label] of Object.entries(labels)) {
  md.use(container, name, {
    render(tokens, idx) {
      const token = tokens[idx];
      const topic = token.info.trim().slice(name.length).trim();
      const title = topic ? `${label}　${md.utils.escapeHtml(topic)}` : label;
      return token.nesting === 1
        ? `<aside class="callout ${name}"><div class="callout-title">${title}</div><div class="callout-body">\n`
        : '</div></aside>\n';
    },
  });
}

function rewriteImages(html, route) {
  const sourceRouteName = `en/${route}`;
  return html.replace(/(<img\b[^>]*?\bsrc\s*=\s*["'])([^"']+)(["'][^>]*>)/gi, (all, before, raw, after) => {
    const asset = path.posix.normalize(path.posix.join(path.posix.dirname(sourceRouteName), decodeURIComponent(raw)));
    const mime = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.svg': 'svg+xml', '.webp': 'webp', '.gif': 'gif' }[path.extname(asset).toLowerCase()];
    if (!asset.startsWith('assets/') || !mime) throw new Error(`Unsupported image in ${route}: ${raw}`);
    const data = fs.readFileSync(path.join(sourceDocs, asset)).toString('base64');
    return `${before}data:image/${mime};base64,${data}${after}`;
  });
}

function rewriteLinks(html, route) {
  return html.replace(/\bhref=(['"])(.*?)\1/gi, (all, quote, raw) => {
    const href = raw.replace(/&amp;/g, '&');
    if (/^(?:https?:|mailto:)/i.test(href)) return all;
    const target = new URL(href, officialBase + route);
    if (!target.href.startsWith(officialBase)) throw new Error(`Invalid reference in ${route}: ${href}`);
    const relative = target.pathname.slice(new URL(officialBase).pathname.length);
    const mdRoute = decodeURIComponent(relative).replace(/\/$/, '/index.md').replace(/\.html$/, '.md')
      .replace(/^flight_modes_(mc|fw|vtol)\/offboard\.md$/, 'flight_modes/offboard.md');
    const key = included.get(mdRoute);
    const destination = key && !target.search
      ? `#${key}${target.hash ? '--' + target.hash.slice(1) : ''}`
      : englishPage(mdRoute) + target.search + target.hash;
    return `href=${quote}${md.utils.escapeHtml(destination)}${quote}`;
  });
}

function prefixIds(html, route) {
  const prefix = fileKey(route) + '--';
  return html.replace(/\bid=(['"])(.*?)\1/gi, (all, quote, id) => `id=${quote}${prefix}${id}${quote}`);
}

const missing = chapters.filter(([route]) => !fs.existsSync(sourceFile(route)));
if (missing.length) {
  console.error('Missing translations:\n' + missing.map(([r]) => r).join('\n'));
  process.exit(1);
}

let body = '';
for (const [index, [route]] of chapters.entries()) {
  let source = fs.readFileSync(sourceFile(route), 'utf8');
  source = source.replace(/^---\s*\n[\s\S]*?\n---\s*\n/, '');
  source = source.replace(/^\{\{mode-icons\}\}$/gm, () => modeIcons(route));
  source = source.replace(/\{\{tune:([\w-]+):([\w-]+)\}\}/g, (match, file, section) => {
    const data = fs.readFileSync(path.join(sourceDocs, 'assets', 'tunes', file + '.mp3')).toString('base64');
    return `<a href="${englishPage(route)}#${section}">在线试听</a><audio controls preload="none" src="data:audio/mpeg;base64,${data}" aria-label="${file}"></audio>`;
  });
  source = source.replace(/<Badge\b[^>]*\btext="([^"]+)"[^>]*\/?\s*>/gi, (all, text) => `<span class="version-badge">${/v\d+\.\d+/.test(text) ? `${text} 起` : text}</span>`);
  source = source.replace(/^<a id="([\w-]+)"><\/a>\s*\n(#{2,6} [^\n{]+)$/gm, '$2 {#$1}');
  source = source.replace(/(?<![\w])_([^_\n`]*[\u4e00-\u9fff][^_\n`]*)_(?![\w])/g, '<em>$1</em>');
  source = source.replace(/\*\*([^*\n]+[）：“”])\*\*(?=[\p{L}\p{N}])/gu, '<strong>$1</strong>');
  let html = md.render(source);
  html = rewriteLinks(html, route);
  html = prefixIds(html, route);
  html = html.replace(/<p>(<a id="[^"]+"><\/a>)<\/p>\s*/g, '$1');
  html = rewriteImages(html, route);
  const pdfId = fileKey(route);
  body += `<article class="chapter" id="${pdfId}"><div class="chapter-meta"><b>第 ${chapterNumber(index)} 章</b>　<a href="#book-toc">本卷目录</a><a class="original" href="${englishPage(route)}">查看英文原文 ↗</a></div>${html}</article>\n`;
}

const toc = chapters.map(([route, title], index) => {
  const group = sections.has(index) ? `<div class="group">${sections.get(index)}</div>` : '';
  return `${group}<a class="entry" href="#${fileKey(route)}"><span>${chapterNumber(index)}</span>${title}<i></i><b></b></a>`;
}).join('\n');
const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PX4 v1.17 用户指南（${name}）</title>
<style>
@page {
  size: A4; margin: 16mm 17mm 18mm;
  @bottom-left { content: 'PX4  /  v1.17     ·     用户指南    ${name}'; color: #537080; font: 8pt 'WenQuanYi Zen Hei', sans-serif; }
  @bottom-right { content: counter(page) '    /    ' counter(pages); color: #35576d; font: 8.5pt sans-serif; }
}
@page :first { @bottom-left { content: none; } @bottom-right { content: none; } }
* { box-sizing: border-box; }
html { font-family: "WenQuanYi Zen Hei", "Noto Sans CJK SC", sans-serif; color: #17212b; }
body { margin: 0 auto; max-width: 900px; font-size: 10.5pt; line-height: 1.58; overflow-wrap: anywhere; }
a { color: #08679b; text-decoration: underline; text-decoration-thickness: .5pt; text-underline-offset: 1.5pt; }
h1,h2,h3,h4,h5,h6 { break-after: avoid; break-inside: avoid; text-wrap: balance; }
h1 { font-size: 22pt; line-height: 1.3; margin: 0 0 14pt; color: #102b45; }
h2 { font-size: 15pt; margin: 18pt 0 7pt; padding-bottom: 3pt; border-bottom: 1px solid #d5dee7; color: #173f62; }
h3 { font-size: 12.5pt; margin: 14pt 0 6pt; color: #1c4a6c; }
h4,h5,h6 { font-size: 10.5pt; margin: 14pt 0 5pt; }
p { margin: 5pt 0; orphans: 2; widows: 2; }
em { font-style: normal; color: #114768; font-weight: bold; }
ul,ol { padding-left: 1.55em; margin: 5pt 0 8pt; }
li { margin: 2pt 0; }
blockquote { margin: 8pt 0; padding: 2pt 10pt; border-left: 3px solid #8aa8c3; color: #344b60; background: #f5f8fa; }
table { border-collapse: collapse; width: 100%; margin: 9pt 0 13pt; font-size: 9pt; page-break-inside: auto; }
thead { display: table-header-group; }
tr { page-break-inside: avoid; }
th,td { border: 1px solid #b7c4d0; padding: 4pt 5pt; vertical-align: top; }
th { background: #e6f0f5; color: #173f62; text-align: left; }
tr:nth-child(even) td { background: #f7fafb; }
td:has(a[href*="parameter_reference"]) { word-break: normal; }
td a[href*="parameter_reference"] { white-space: nowrap; font: 8.8pt 'DejaVu Sans Mono',monospace; }
img { max-width: 100%; max-height: 121mm; object-fit: contain; vertical-align: middle; break-inside: avoid; }
td img { width: 10pt; height: 10pt; }
p:has(>img:only-child) { text-align: center; margin: 7pt 0; break-inside: avoid; }
p:has(>img:nth-child(2)) { display: flex; align-items: center; justify-content: center; gap: 8pt; break-inside: avoid; }
p:has(>img:nth-child(2)) img { min-width: 0; max-height: 65mm; }
#doc-getting_started-flight_controller_selection img { max-height: 40mm; }
#doc-config-flight_mode img[alt*="CH5"] { max-height: 76mm; }
pre { white-space: pre-wrap; overflow-wrap: anywhere; background: #f2f5f7; border: 1px solid #d9e0e6; padding: 8pt; font-size: 8.5pt; line-height: 1.45; page-break-inside: avoid; }
code { font-family: "DejaVu Sans Mono", monospace; font-size: .9em; background: #f2f5f7; padding: 0 2px; }
pre code { background: transparent; padding: 0; }
hr { border: 0; border-top: 1px solid #ccd6df; margin: 16pt 0; }
.cover { height: 261mm; display: flex; flex-direction: column; page-break-after: always; background: #102f48; color: #fff; padding: 14mm 12mm 12mm; position: relative; overflow: hidden; }
.cover > * { position: relative; }
.cover .banner { display: flex; justify-content: space-between; padding-bottom: 9pt; border-bottom: 1px solid #6593a5; font: 10pt sans-serif; letter-spacing: 1.2pt; }
.cover h1 { color: white; font-size: 35pt; margin: 9pt 0; letter-spacing: 1.5pt; }
.cover .volume { margin-top: 23mm; font-size: 13pt; color: #86dfd7; letter-spacing: 3pt; }
.cover .subtitle { font-size: 20pt; color: #d5eaf3; }
.cover .meta { margin-top: auto; padding-top: 11pt; border-top: 1px solid #6593a5; font-size: 9.5pt; color: #d5eaf3; }
.cover .meta a { color: white; float: right; }
.cover svg { position: absolute; left: 0; width: 100%; bottom: 38mm; }
.toc { page-break-after: always; }
.toc h1 { margin-bottom: 5pt; }
.toc .small { color: #456374; margin: 0 0 6pt; }
.group { color: #126d73; margin: 6pt 0 2pt; font-size: 10pt; font-weight: bold; letter-spacing: .8pt; }
.entry { display: flex; align-items: baseline; gap: 7pt; color: #143c5a; text-decoration: none; line-height: 17.4pt; font-size: 10.5pt; }
.entry span { width: 16pt; font: 9pt sans-serif; color: #527081; }
.entry i { flex: 1; border-bottom: 1px dotted #a3b6c1; }
.entry b { text-align: right; width: 20pt; font: 10pt sans-serif; color: #0e625e; }
.chapter { page-break-before: always; }
.chapter-meta { font-size: 9pt; color: #0b676b; border-bottom: 1px solid #b3ccd7; padding-bottom: 5pt; margin-bottom: 12pt; }
.original { float: right; }
.callout { padding: 8pt 10pt; border-left: 4px solid; margin: 10pt 0; page-break-inside: avoid; }
.callout-title { font-weight: 700; margin-bottom: 2pt; }
.callout.info { background: #eef6fc; border-color: #3684b9; }
.callout.tip { background: #edf8f1; border-color: #3a9563; }
.callout.warning { background: #fff7e8; border-color: #d59520; }
.callout.danger { background: #fff0ef; border-color: #cc4a42; }
.details { background: #f2f5f6; border-color: #668698; }
.callout-title { break-after: avoid; }
.callout-body > :last-child { margin-bottom: 0; }
.callout-body p:first-child { margin-top: 2pt; }
.small { font-size: 9pt; }
.version-badge { display: inline-block; padding: 1pt 5pt; border-radius: 3pt; background: #e9f3fb; color: #24577a; font-size: 8pt; }
.requirements { display: flex; align-items: center; flex-wrap: wrap; gap: 12pt; font-size: 9pt; color: #35576d; margin: 5pt 0 10pt; break-after: avoid; }
.formula { font-family: 'DejaVu Serif', serif; text-align: center; margin: 9pt 0; }
.vtol-gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 48mm), 1fr)); gap: 9pt; }
.vtol-gallery figure { margin: 0; break-inside: avoid; text-align: center; font-size: 9pt; }
.vtol-gallery img { width: 100%; height: 32mm; display: block; margin-bottom: 3pt; }
audio { display: block; width: 215px; height: 35px; margin-top: 4pt; }
@media print {
  audio { display: none; }
  #doc-flight_modes_mc-index, #doc-flight_modes_mc-altitude { font-size: 10pt; line-height: 1.44; }
  #doc-flight_modes_mc-index h2, #doc-flight_modes_mc-index h3, #doc-flight_modes_mc-altitude h2 { margin: 9pt 0 4pt; }
  #doc-flight_modes_mc-index li { margin: 1pt 0; }
  #doc-flight_modes_mc-altitude img:not([width]) { max-height: 41mm; }
  #doc-flight_modes_mc-altitude_cruise h2[id$="manual-control-loss"], #doc-flight_modes_mc-position_slow h2[id$="set-limits-using-rc-control"] { break-before: page; }
  #doc-flight_modes_mc-acro img:not([width]) { max-height: 45mm; }
  #doc-flight_modes_mc-acro p:has(>img:nth-child(2)) img { max-height: 37mm; }
  #doc-flight_modes_mc-orbit img:not([width]) { max-height: 74mm; }
  #doc-flight_modes_mc-return h2, #doc-flight_modes-return h2 { margin-top: 12pt; }
  #doc-flight_modes_mc-return img:not([width]), #doc-flight_modes-return img:not([width]) { max-height: 56mm; }
  #doc-flight_modes_mc-return td, #doc-flight_modes-return td { padding: 3pt 4pt; line-height: 1.45; }
  #doc-flight_modes_mc-return .callout, #doc-flight_modes-return .callout { margin: 7pt 0; }
  #doc-flight_modes-return { line-height: 1.49; }
  #doc-flight_modes-return p:has(>strong:only-child) { break-after: avoid; }
  #doc-flight_modes-return h3 { margin-top: 10pt; }
  #doc-flight_modes_mc-mission h2 { margin: 12pt 0 5pt; }
  #doc-flight_modes_mc-mission h3 { margin: 9pt 0 4pt; }
  #doc-flight_modes_mc-mission table { margin: 6pt 0 9pt; }
  #doc-flight_modes_mc-mission td, #doc-flight_modes_mc-mission th { padding: 3.2pt 4pt; }
  #doc-flight_modes_mc-mission td:has(a[href*="mavlink.io"]) { white-space: nowrap; font-size: 8.6pt; }
  #doc-flight_modes_mc-mission img:not([width]) { max-height: 65mm; }
  #doc-flight_modes-offboard img:not([width]) { max-height: 90mm; }
  #doc-flight_modes-offboard table:has(th code) th { white-space: nowrap; }
  #doc-flight_modes-offboard table:has(th code) td:nth-child(2) { width: 18%; }
  #doc-flight_modes-offboard table, #doc-flight_modes_mc-mission table:has(a[href*="parameter_reference"]) { break-inside: avoid; }
  #doc-flight_modes-offboard h2[id$="offboard-parameters"] { break-before: page; }
  #doc-flying-basic_flying_fw p:has(+ p > img) { break-after: avoid; }
  #doc-flight_modes_fw-index { font-size: 10pt; line-height: 1.43; }
  #doc-flight_modes_fw-index li { margin: 1pt 0; }
  #doc-flight_modes_fw-index :is(h2,h3) { margin: 8pt 0 4pt; }
  :is(#doc-flight_modes_fw-position,#doc-flight_modes_fw-altitude,#doc-flight_modes_fw-stabilized) { font-size: 10pt; line-height: 1.42; }
  :is(#doc-flight_modes_fw-position,#doc-flight_modes_fw-altitude,#doc-flight_modes_fw-stabilized) :is(h2,h3) { margin: 9pt 0 4pt; }
  :is(#doc-flight_modes_fw-position,#doc-flight_modes_fw-altitude,#doc-flight_modes_fw-stabilized) img:not([width]) { max-height: 43mm; }
  :is(#doc-flight_modes_fw-position,#doc-flight_modes_fw-altitude,#doc-flight_modes_fw-stabilized) :is(td,th) { padding: 2.5pt 4pt; line-height: 1.32; }
  :is(#doc-flight_modes_fw-position,#doc-flight_modes_fw-altitude,#doc-flight_modes_fw-stabilized) :is(.callout,table) { margin: 6pt 0; }
  :is(#doc-flight_modes_fw-position,#doc-flight_modes_fw-altitude) p { margin: 3pt 0; }
  :is(#doc-flight_modes_fw-position,#doc-flight_modes_fw-altitude) img:not([width]) { max-height: 35mm; }
  #doc-flight_modes_fw-position .callout { padding: 4pt 7pt; font-size: 9pt; }
  #doc-flight_modes_fw-position .callout-title { float: left; margin: 0 8pt 0 0; }
  #doc-flight_modes_fw-mission h2 { margin: 12pt 0 5pt; }
  #doc-flight_modes_fw-mission :is(h3,h4) { margin: 9pt 0 4pt; }
  #doc-flight_modes_fw-mission table { margin: 6pt 0 9pt; }
  #doc-flight_modes_fw-mission :is(td,th) { padding: 3pt 4pt; line-height: 1.43; }
  #doc-flight_modes_fw-mission td:has(a[href*="mavlink.io"]) { white-space: nowrap; font-size: 8.6pt; }
  #doc-flight_modes_fw-mission img:not([width]) { max-height: 65mm; }
  #doc-flight_modes_fw-mission img[alt*="平移整条进近航线"] { max-height: 56mm; }
  #doc-flight_modes_fw-mission :is(h2[id$="mission-parameters"],h3[id$="near-ground-safety-constraints"]) + p { break-after: avoid; }
  #doc-flight_modes_fw-mission p:has(+ .formula) { break-after: avoid; }
  #doc-flight_modes_fw-mission :is(ol,table:has(a[href*="parameter_reference"])) { break-inside: avoid; }
  #doc-flight_modes_fw-mission h2[id$="mission-parameters"] { break-before: page; }
  #doc-flight_modes_fw-return h2[id$="parameters"] { break-before: page; }
  #doc-flight_modes_rover-manual img { max-height: 83mm; }
  #doc-flight_modes_rover-manual th:first-child { width: 16%; }
  #doc-flight_modes_rover-manual table { break-inside: avoid; }
  #doc-flight_modes_rover-manual :is(td,th) { padding: 3pt 4pt; line-height: 1.4; }
  #doc-flight_modes_rover-manual h2[id$="stabilized-mode"] { break-before: page; }
  :is(#doc-flight_modes_vtol-mission,#doc-flight_modes_rover-auto) a[href*="mavlink.io"] { white-space: nowrap; }
  #doc-computer_vision-collision_prevention p:has(>strong:first-child), #doc-config_mc-filter_tuning p:has(>strong:only-child) { break-after: avoid; }
  #doc-computer_vision-collision_prevention pre { font-size: 8.2pt; line-height: 1.39; }
  #doc-advanced_features-precland h3[id$="landing-phases-flow-diagram"] { break-before: page; }
  #doc-advanced_features-precland img { width: 100%; height: 218mm; max-height: 218mm; }
  #doc-config_mc-index { line-height: 1.45; font-size: 10pt; }
  #doc-config_mc-index :is(h2,h3) { margin: 10pt 0 5pt; }
  #doc-config_mc-index :is(.callout,ul,ol) { margin: 5pt 0; }
  #doc-config_mc-index h2[id$="sensor-setup-and-calibration"] { break-before: page; }
  #doc-config_mc-filter_tuning table { break-inside: avoid; }
  #doc-config_mc-filter_tuning img { max-height: 59mm; }
  #doc-config_mc-filter_tuning h3:has(+ p + p > img[alt*="32 Hz"]) { break-before: page; }
  #doc-config_mc-filter_tuning h3[id$="low-pass-filter"] { break-before: page; }
  :is(#doc-config_mc-pid_tuning_guide_multicopter_basic,#doc-config_mc-pid_tuning_guide_multicopter) table { break-inside: avoid; }
  #doc-config_mc-pid_tuning_guide_multicopter_basic h2[id$="tuning-procedure"] { break-before: page; }
  #doc-config_mc-pid_tuning_guide_multicopter_basic img { max-height: 76mm; }
  #doc-config_mc-pid_tuning_guide_multicopter img[alt*="结构"] { max-height: 63mm; }
  #doc-config_mc-pid_tuning_guide_multicopter h4[id$="rate-pid-tuning"] { break-before: page; }
  #doc-config_mc-pid_tuning_guide_multicopter img[alt*="角速度"]:not([alt*="结构"]) { max-height: 54mm; }
  #doc-config_mc-pid_tuning_guide_multicopter img[alt*="曲线拟合"] { max-height: 82mm; }
  #doc-config_mc-pid_tuning_guide_multicopter :is(h4,h5) { margin-top: 10pt; }
  #doc-config_mc-pid_tuning_guide_multicopter p:not(:has(img)):has(+ p > img) { break-after: avoid; }
  #doc-config_mc-mc_jerk_limited_type_trajectory :is(td,th) { padding: 3pt 4pt; line-height: 1.42; }
  #doc-config_mc-mc_jerk_limited_type_trajectory :is(h2,h3) { margin: 12pt 0 5pt; }
  #doc-config_mc-mc_jerk_limited_type_trajectory h2[id$="manual-mode"] { break-before: page; }
  #doc-config_mc-racer_setup h3[id$="control-latency"], #doc-advanced_config-land_detector h4[id$="ground-contact"] { break-before: page; }
  #doc-advanced_config-land_detector :is(h2,h4) { margin: 11pt 0 4pt; }
  #doc-config_fw-trimming_guide_fixedwing h2[id$="advanced-trimming"] { break-before: page; }
  #doc-config-autotune_fw { line-height: 1.46; }
  #doc-config-autotune_fw :is(h2,h3,h4) { margin: 10pt 0 4pt; }
  #doc-config-autotune_fw .callout { margin: 6pt 0; padding: 6pt 9pt; }
  #doc-config_fw-position_tuning_guide_fixedwing h3[id$="2nd-airspeed-throttle-limits"] { break-before: page; }
  #doc-config_fw-weight_and_altitude_tuning p:has(+ .formula) { break-after: avoid; }
  #doc-frames_vtol-index img { max-height: 57mm; }
  #doc-frames_vtol-index :is(h2,h3) { margin: 10pt 0 5pt; }
  #doc-frames_vtol-index :is(h3[id$="tiltrotor-type"],h2[id$="flying-and-flight-modes"]) { break-before: page; }
  #doc-frames_vtol-index h2[id$="flying-and-flight-modes"] ~ :is(p,ul,aside) { line-height: 1.42; margin-block: 4pt; }
  #doc-frames_vtol-index h2[id$="videos"] ~ h3 { margin: 5pt 0 2pt; }
  #doc-frames_vtol-tailsitter > p img { max-height: 84mm; }
  #doc-frames_vtol-tailsitter :is(h3[id$="quad-tailsitter"],h2[id$="videos"]) { break-before: page; }
  #doc-config-autotune_vtol { page-break-before: auto; margin-top: 16mm; }
  #doc-config_vtol-vtol_quad_configuration { line-height: 1.46; }
  #doc-config_vtol-vtol_quad_configuration :is(h2,h3) { margin: 10pt 0 4pt; }
  #doc-config_vtol-vtol_quad_configuration .callout { margin: 7pt 0; padding: 6pt 9pt; }
  #doc-config_vtol-vtol_quad_configuration h3[id$="transition-getting-ready"] { break-before: page; }
  #doc-flying-index { page-break-before: auto; margin-top: 15mm; }
  #doc-flying-geofence img { max-height: 86mm; }
  #doc-flying-geofence ol { break-before: page; }
  #doc-flying-geofence ol img { max-height: 75mm; }
  #doc-flying-plan_safety_points img { max-height: 76mm; }
  #doc-flying-plan_safety_points :is(h2,.callout) { margin-block: 9pt; }
  #doc-advanced_config-flight_termination h2[id$="logic-diagram"] { break-before: page; }
  #doc-advanced_config-flight_termination img { max-height: 200mm; }
  #doc-flying-missions img { max-height: 92mm; }
  #doc-flying-missions h3[id$="mission-feasibility-checks"], #doc-flying-missions h3[id$="package-delivery-cargo-missions"] { break-before: page; }
  #doc-flying-package_delivery_mission ol li { break-inside: avoid; }
  #doc-flying-package_delivery_mission ol img { max-height: 79mm; }
  #doc-flying-package_delivery_mission :is(h3[id$="example-plans"],h2[id$="notes"]) { break-before: page; }
  #doc-flying-package_delivery_mission > p img { max-height: 80mm; }
  #doc-getting_started-led_meanings { line-height: 1.45; }
  #doc-getting_started-led_meanings img { max-height: 72mm; }
  #doc-getting_started-led_meanings :is(th,td) { padding: 3pt 5pt; }
  #doc-getting_started-led_meanings table:first-of-type { break-before: page; }
  #doc-getting_started-led_meanings h2[id$="status_led"] { break-before: page; }
  #doc-getting_started-tunes h2[id$="operational"] { break-before: page; }
  #doc-getting_started-tunes td:nth-child(1) { width: 24%; }
  #doc-getting_started-tunes td:nth-child(2) { width: 15%; }
  #doc-log-flight_log_analysis img { max-height: 81mm; }
  #doc-log-flight_log_analysis h3[id$="pyulog"] { break-before: page; }
  #doc-log-flight_log_analysis :is(h3[id$="flightplot"],h3[id$="mavgcl"]) { break-before: page; }
  #doc-log-flight_log_analysis :is(h3[id$="flightplot"],h3[id$="px4tools"]) ~ p img { max-height: 70mm; }
  #doc-log-flight_log_analysis p:has(+ pre) { break-after: avoid; }
  #doc-log-flight_log_analysis pre { font-size: 8.3pt; line-height: 1.29; margin: 6pt 0; }
  #doc-log-flight_review img { max-height: 63mm; }
  #doc-log-flight_review :is(h2,h3,h4) { margin-top: 10pt; margin-bottom: 4pt; }
  #doc-log-flight_review p:not(:has(img)):has(+ p > img, + aside + p > img), #doc-log-flight_review aside:has(+ p > img) { break-after: avoid; }
  #doc-log-flight_review :is(h2[id$="--vibration"], h2[id$="--actuator-outputs"], h3[id$="--fifo_logging"], h2[id$="--flight-frame-log-review-examples"], h3[id$="--dji-f450"], h3[id$="--s500"]) { break-before: page; }
  #doc-log-flight_review h2[id$="--sampling-regularity-of-sensor-data"] ~ p img { max-height: 43mm; }
  #doc-log-flight_review h2[id$="--flight-frame-log-review-examples"] ~ p img { max-height: 59mm; }
  #doc-log-plotjuggler_log_analysis img { max-height: 77mm; }
  #doc-log-plotjuggler_log_analysis { line-height: 1.45; }
  #doc-log-plotjuggler_log_analysis :is(h2,h3,h4) { margin: 9pt 0 4pt; }
  #doc-log-plotjuggler_log_analysis :is(h3[id$="multi-panel"],h3[id$="displaying-data-in-2d"],h2[id$="advanced-usage"]) { break-before: page; }
  #doc-log-plotjuggler_log_analysis img[alt*="XY 平面"], #doc-log-plotjuggler_log_analysis img[alt*="回放位置"] { max-height: 68mm; }
  #doc-log-plotjuggler_log_analysis p:not(:has(img)):has(+ p > img) { break-after: avoid; }
  #doc-complete_vehicles_mc-modalai_starling ol img { max-height: 71mm; }
  #doc-complete_vehicles_mc-modalai_starling h2[id$="tutorials"] { break-before: page; }
  #doc-complete_vehicles_mc-modalai_starling h4[id$="setting-up-the-transmitter"] { break-before: page; }
  #doc-complete_vehicles_mc-modalai_starling li:has(img), #doc-complete_vehicles_mc-px4_vision_kit li:has(img) { break-inside: avoid; }
  #doc-complete_vehicles_mc-px4_vision_kit table { break-inside: avoid; }
  #doc-complete_vehicles_mc-px4_vision_kit img { max-height: 81mm; }
  #doc-complete_vehicles_mc-px4_vision_kit ol img { max-height: 61mm; }
  #doc-complete_vehicles_mc-px4_vision_kit h2[id$="first-time-setup"] { break-before: page; }
  :is(#doc-complete_vehicles_mc-mindracer210,#doc-complete_vehicles_mc-nanomind110,#doc-complete_vehicles_mc-holybro_kopis2) h2 { margin: 10pt 0 4pt; }
  :is(#doc-complete_vehicles_mc-mindracer210,#doc-complete_vehicles_mc-nanomind110,#doc-complete_vehicles_mc-holybro_kopis2) img { max-height: 63mm; }
  #doc-complete_vehicles_mc-amov_F410_drone img { max-height: 78mm; }
  #doc-complete_vehicles_mc-amov_F410_drone :is(th,td) { line-height: 1.35; padding: 3.2pt 5pt; }
  #doc-complete_vehicles_mc-amov_F410_drone table { break-inside: avoid; }
  #doc-complete_vehicles_mc-amov_F410_drone :is(h2,h3) { margin: 10pt 0 4pt; }
  :is(#doc-complete_vehicles_mc-crazyflie21,#doc-complete_vehicles_mc-crazyflie2) :is(h2,h3) { margin: 11pt 0 4pt; }
  :is(#doc-complete_vehicles_mc-crazyflie21,#doc-complete_vehicles_mc-crazyflie2) img { max-height: 67mm; }
  :is(#doc-complete_vehicles_mc-crazyflie21,#doc-complete_vehicles_mc-crazyflie2) pre { font-size: 8.2pt; margin-block: 6pt; padding: 6pt; }
  :is(#doc-complete_vehicles_mc-crazyflie21,#doc-complete_vehicles_mc-crazyflie2) p:has(+ pre, + p > img) { break-after: avoid; }
  :is(#doc-complete_vehicles_mc-crazyflie21,#doc-complete_vehicles_mc-crazyflie2) :is(table, li:has(img),h3[id$="--ros"] + ol) { break-inside: avoid; }
  #doc-complete_vehicles_vtol-index { page-break-before: auto; margin-top: 12mm; }
  #doc-complete_vehicles_rover-aion_r1 { page-break-before: auto; margin-top: 12mm; }
  #doc-complete_vehicles_rover-aion_r1 img { max-height: 86mm; }
  #doc-complete_vehicles_rover-aion_r1 p:has(+ p > img) { break-after: avoid; }
}
@media screen { body { padding: 3vw; font-size: 16px; } .cover { height: auto; min-height: 75vh; } .cover .meta { margin-top: 40vh; } .cover h1 { font-size: clamp(20pt,5vw,36pt); } .cover .subtitle { font-size: clamp(14pt,3.6vw,22pt); } .toc,.chapter { margin-top: 32px; padding-top: 16px; } .entry i,.entry b { display: none; } .entry:hover { text-decoration: underline; } .chapter-meta { position: sticky; top: 0; background: white; padding: 10px 0; } [id] { scroll-margin-top: 55px; } table { display: block; overflow-x: auto; } }
</style></head><body>
<section class="cover" id="book-cover">
<svg viewBox="0 0 650 350" fill="none" aria-hidden="true">
<g stroke="#28516b" stroke-width="1"><path d="M0 80H650M0 140H650M0 200H650M0 260H650M0 320H650M85 20V350M165 20V350M245 20V350M325 20V350M405 20V350M485 20V350M565 20V350"/><circle cx="405" cy="200" r="128"/><circle cx="405" cy="200" r="97"/><circle cx="405" cy="200" r="67"/></g>
<path d="M-8 290L165 200L245 260L405 140L547 163" stroke="#82e2d9" stroke-width="2.2" stroke-linejoin="round"/>
<g fill="#102f48" stroke="#82e2d9" stroke-width="3"><circle cx="165" cy="200" r="6"/><circle cx="245" cy="260" r="6"/><circle cx="405" cy="140" r="6"/></g>
<path d="M523 139L582 168L516 180L535 161Z" fill="#d3fbf6"/></svg>
<div class="banner"><span>PX4 AUTOPILOT</span><span>V1.17　/　VOL. ${String(number).padStart(2, '0')}</span></div>
<div class="volume">${name}　·　中文译本</div><h1>PX4 用户指南</h1><div class="subtitle">${subtitle}</div>
<div class="meta"><p><a href="#book-toc">打开目录 →</a>根据 PX4 v1.17 英文指南独立翻译</p><p>PX4 项目及贡献者　/　CC BY 4.0　　 2026 年 12 月 14 日</p></div></section>
<nav class="toc" id="book-toc"><h1>本卷目录</h1><p class="small">点击章名可跳转。卷外主题链接到 v1.17 英文指南，视频、仿真器及外部资料需联网打开。</p>${toc}</nav>
${body}
</body></html>`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html, 'utf8');
console.log(`Wrote ${out}; ${chapters.length} chapters, ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MiB HTML.`);
