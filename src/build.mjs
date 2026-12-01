// build.mjs — sinh toàn bộ các trang HTML tĩnh từ eTechbank final.html
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

// ─── Đọc file gốc ────────────────────────────────────────────────────────────
const src = fs.readFileSync(path.join(ROOT, 'eTechbank final.html'), 'utf8');

// ─── Trích CSS ───────────────────────────────────────────────────────────────
const styleMatches = [...src.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)];
const css0 = styleMatches[0][1]; // reset
const css1 = styleMatches[1][1]; // main

// Kết hợp 2 style block, loại dòng trùng lặp blank
const combinedCss = css0 + '\n' + css1;

// ─── Trích Script ────────────────────────────────────────────────────────────
const scriptMatch = src.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
const script = scriptMatch[1];

// ─── Trích xuất dữ liệu từ script bằng eval trong this context ───────────────
// Dùng vm để eval an toàn
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const vm = require('vm');

// Lấy phần dữ liệu (không gồm event listeners cuối)
const dataEnd = script.indexOf('document.addEventListener(');
const dataPart = script.slice(0, dataEnd);

// Chạy để extract các biến
const ctx = {};
ctx.window = ctx;
ctx.document = { addEventListener() {} };
vm.runInNewContext(dataPart + '; globalThis.__DATA__ = { LOGO, P, FIELDS, TECH, LAY, NEEDS, OPPS, STEPS, RES, NEWS, EVENTS, MENU };', { globalThis: ctx, window: ctx, document: ctx.document });
const { LOGO, P, FIELDS, TECH, LAY, NEEDS, OPPS, STEPS, RES, NEWS, EVENTS, MENU } = ctx.__DATA__;

// ─── Helper functions (giống trong code gốc) ─────────────────────────────────
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ic = n => `<svg viewBox="0 0 ${P[n][0]} ${P[n][0]}" fill="none" stroke="currentColor" stroke-width="${P[n][0] === 48 ? 2.6 : 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n][1]}</svg>`;
const layChip = k => { const l = LAY[k]; return `<span class="chip ${k}" title="${l[2]}">${l[1]} ${l[0]}</span>`; };
const verChip = v => v ? '<span class="chip ver">✔ Đã xác minh</span>' : '<span class="chip ver-no">Chưa xác minh</span>';
const thumb = f => { const c = FIELDS[f]; return `<div class="thumb" style="background:${c[0]};color:${c[1]}">${ic('lab')}</div>`; };
const logo = (kind) => {
  const alt = 'eTechBank - Right People - Right Technology';
  if (kind === 'hero') {
    return `<span class="lg-img"><img src="assets/logo-hero.png" alt="${alt}"></span>`;
  }
  if (kind === 'foot') {
    return `<span class="lg-img"><img src="assets/logo-footer.png" alt="${alt}"></span>`;
  }
  return `<span class="lg-img"><img class="lt" src="assets/logo-header.png" alt="${alt}"><img class="dk" src="assets/logo-hero.png" alt="" aria-hidden="true"></span>`;
};

// ─── Card components ──────────────────────────────────────────────────────────
const techCard = (t, hrefFn) => {
  const href = hrefFn ? hrefFn(t) : `tech-detail-${t.id.toLowerCase()}.html`;
  return `<a href="${href}" class="card click" style="text-decoration:none;color:inherit;display:flex;flex-direction:column">
  ${thumb(t.f)}<div class="chips">${layChip(t.lay)}${verChip(t.ver)}<span class="chip trl">TRL ${t.trl}</span></div>
  <h3>${esc(t.name)}</h3><p class="muted small" style="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(t.sum)}</p>
  <div class="meta"><span>${esc(t.org)}</span><span>${t.upd}</span></div></a>`;
};

const needCard = (n) => `<div class="card"><div class="chips"><span class="chip ${n.st[0]}">${n.st[1]}</span><span class="chip trl">${n.f}</span></div>
  <h3>${esc(n.t)}</h3><p class="muted small">${esc(n.note)}</p>
  <div class="meta"><span>${esc(n.by)}</span><span>Hạn ${n.dl}</span></div>
  <button class="btn sm sec" type="button">Đề xuất công nghệ</button></div>`;

// ─── Header & Footer ──────────────────────────────────────────────────────────
const renderHeader = (opts = {}) => {
  const { activeRoute = '', login = false, menuOpen = null, avatarMenuOpen = false } = opts;
  const navItems = [
    { route: 'home', label: 'Trang chủ', href: 'index.html', simple: true }
  ].concat(MENU.map(m => ({
    route: m[0],
    label: m[1],
    desc: m[2],
    items: m[3]
  })));

  const routeHrefs = {
    'home': 'index.html',
    'tech': 'tech-catalog.html',
    'need': 'need-list.html',
    'conn': login ? 'logged-conn-opportunities.html' : 'conn-guest.html',
    'res': 'res-devices.html',
    'info': 'info-news.html',
  };
  const tabHrefs = {
    'tech:cat': 'tech-catalog.html',
    'tech:res': 'tech-results.html',
    'tech:mine': login ? 'logged-tech-mine.html' : 'gate-login-required.html',
    'need:list': 'need-list.html',
    'need:post': login ? 'logged-need-post-1.html' : 'gate-login-required.html',
    'conn:sug': login ? 'logged-conn-suggest.html' : 'conn-guest.html',
    'conn:req': login ? 'logged-conn-requests.html' : 'conn-guest.html',
    'conn:room': login ? 'logged-conn-rooms.html' : 'conn-guest.html',
    'conn:opp': login ? 'logged-conn-opportunities.html' : 'conn-guest.html',
    'res:dev': 'res-devices.html',
    'res:org': 'res-orgs.html',
    'res:exp': 'res-experts.html',
    'info:news': 'info-news.html',
    'info:event': 'info-events.html',
    'info:about': 'info-about.html',
  };

  const navHtml = `<div class="nav-item"><a class="nav-btn" href="index.html" ${activeRoute === 'home' ? 'aria-current="page"' : ''}>Trang chủ</a></div>` +
    MENU.map(m => {
      const isOpen = menuOpen === m[0];
      return `<div class="nav-item${isOpen ? ' open' : ''}">
        <button class="nav-btn" type="button" data-toggle ${activeRoute === m[0] ? 'aria-current="page"' : ''}>
          ${m[1]} <span aria-hidden="true" style="font-size:10px">▾</span>
          ${m[0] === 'conn' && login ? '<span class="chip st-warn" style="padding:0 6px">3</span>' : ''}
        </button>
        <div class="drop">
          <div class="desc">${m[2]}</div>
          ${(Array.isArray(m[3]) ? m[3] : m[4] || []).map(item => {
            const k = `${m[0]}:${item[2]}`;
            const href = tabHrefs[k] || routeHrefs[m[0]] || '#';
            const locked = item[3] && !login;
            return `<a href="${href}"${locked ? ' class="nav-locked"' : ''}><span>${item[0]}</span>${locked ? '<span class="lock" title="Cần đăng nhập">🔒</span>' : ''}</a>`;
          }).join('')}
        </div>
      </div>`;
    }).join('');

  const actionsHtml = `<a href="tech-catalog.html" class="icon-btn" aria-label="Tìm kiếm">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--glass)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5.5 5.5"/>
      </svg></a>
    <div style="position:relative">
      <button class="btn sm up" type="button">Đăng tải ▾</button>
      <div class="menu-pop" id="upPop">
        <a href="${login ? 'logged-tech-mine.html' : 'gate-login-required.html'}">Đăng công nghệ</a>
        <a href="${login ? 'logged-need-post-1.html' : 'gate-login-required.html'}">Đăng nhu cầu</a>
      </div>
    </div>` +
    (login
      ? `<a href="logged-conn-opportunities.html" class="icon-btn" aria-label="Thông báo">🔔<span class="badge">3</span></a>
         <div style="position:relative">
           <button class="avatar" type="button" id="avBtn" aria-label="Tài khoản">NT</button>
           <div class="menu-pop${avatarMenuOpen ? ' open' : ''}" id="avPop">
             <a href="logged-conn-opportunities.html">Tổng quan, việc cần làm</a>
             <a href="#">Đã lưu và quan tâm (0)</a>
             <a href="logged-tech-mine.html">Công nghệ của tôi</a>
             <a href="need-list.html">Nhu cầu của tôi</a>
             <a href="#">Hồ sơ tổ chức, phân quyền</a>
             <a href="#">Cài đặt tài khoản</a>
             <a href="index.html" style="color:var(--err)">Đăng xuất</a>
           </div>
         </div>`
      : `<a href="modal-login.html" class="btn sm sec">Đăng nhập</a>`
    );

  return `
  <div class="demo-bar">
    <div class="wrap">
      <span>Bản demo thiết kế theo đề án eTechbank. Toàn bộ dữ liệu là ví dụ minh họa.</span>
      <span style="display:flex;gap:8px"><button id="themeBtn" type="button">Giao diện sáng/tối</button></span>
    </div>
  </div>
  <header class="top">
    <div class="wrap">
      <div class="bar">
        <a href="index.html" class="logo" aria-label="eTechbank, về trang chủ" id="hdrLogo">${logo()}</a>
        <nav class="main" id="nav" aria-label="Menu chính">${navHtml}</nav>
        <div class="actions" id="actions">${actionsHtml}</div>
        <button class="icon-btn burger" id="burger" type="button" aria-label="Mở menu">☰</button>
      </div>
    </div>
  </header>`;
};

const renderFooter = () => `
  <footer>
    <div class="wrap">
      <div class="fgrid">
        <div>
          <div class="on-dark" id="ftLogo">${logo('foot')}</div>
          <p style="margin-top:12px;opacity:.85">etechbank.vn</p>
          <div class="soc" aria-label="Trung tâm Khởi nghiệp và Đổi mới sáng tạo TP. Cần Thơ">
            <a href="#" aria-label="Trang web CASIC" title="Trang web CASIC">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                <circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>
              </svg></a>
            <a href="#" aria-label="Fanpage CASIC" title="Fanpage CASIC">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M14 8V6.5c0-.8.2-1.2 1.3-1.2H17V2.2C16.6 2.1 15.6 2 14.5 2 12 2 10.2 3.5 10.2 6.3V8H7.5v3.3h2.7V22H14V11.3h2.7L17.2 8z"/>
              </svg></a>
          </div>
          <p class="small" style="margin-top:10px;opacity:.75">Trung tâm Khởi nghiệp và Đổi mới sáng tạo TP. Cần Thơ</p>
        </div>
        <div>
          <h3>Liên kết nhanh</h3>
          <a href="index.html" class="flink">Trang chủ</a>
          <a href="tech-catalog.html" class="flink">Công nghệ</a>
          <a href="need-list.html" class="flink">Nhu cầu</a>
          <a href="conn-guest.html" class="flink">Kết nối</a>
          <a href="res-devices.html" class="flink">Nguồn lực</a>
          <a href="info-news.html" class="flink">Thông tin</a>
        </div>
        <div>
          <h3>Hệ thống CASIC Hubs</h3>
          <div class="hubs">
            <div><b>CASIC Co-working Space</b><span>118/3 Trần Phú, Phường Cái Khế, TP. Cần Thơ</span></div>
            <div><b>CASIC Complex Hub</b><span>04 Võ Nguyên Giáp, P. Vị Tân, TP. Cần Thơ</span></div>
            <div><b>CASIC Services Hub</b><span>07 Điện Biên Phủ, Phường Vị Tân, TP. Cần Thơ</span></div>
            <div><b>CASIC Local Hub</b><span>217 Trần Bình Trọng, Phường Phú Lợi, TP. Cần Thơ</span></div>
          </div>
        </div>
      </div>
      <div class="fbottom"><span>© 2026 eTechbank</span>
        <nav aria-label="Pháp lý"><a href="#">Điều khoản sử dụng</a><a href="#">Chính sách bảo mật</a></nav>
      </div>
    </div>
  </footer>`;

const scrimEmpty = `<div class="scrim" id="scrim"><div class="dialog" id="dialog" role="dialog" aria-modal="true"></div></div>`;
const toastEmpty = `<div class="toast" id="toast" role="status"></div>`;

// ─── Template wrapper ─────────────────────────────────────────────────────────
const page = (opts) => {
  const { title, body, login = false, activeRoute = '', menuOpen = null, avatarMenuOpen = false, dark = false, modal = '' } = opts;
  return `<!doctype html>
<html lang="vi"${dark ? ' data-theme="dark"' : ''}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | eTechbank</title>
  <meta name="description" content="eTechbank - Nền tảng kết nối và thương mại hóa kết quả nghiên cứu khoa học, công nghệ">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
  <style>
    /* export overrides: no sticky, no transitions for Figma import */
    body.export .top { position: relative; }
    body.export .card.click { transition: none; }
    .drop { display: none; }
    .nav-item.open .drop { display: block; }
    a.nav-locked { opacity: .65; }
    .menu-pop { display: none; }
    .menu-pop.open { display: block; }
    .nav-btn { text-decoration: none; background: none; border: 0; font: inherit; cursor: pointer; }
    a.nav-btn, .nav-btn { display: inline-flex; align-items: center; gap: 4px; }
    .flink { text-decoration: none; }
    footer a { text-decoration: none; }
    .actions a.btn { text-decoration: none; }
    .actions a.icon-btn { text-decoration: none; }
    nav a { text-decoration: none; }
  </style>
</head>
<body class="export">
  ${renderHeader({ activeRoute, login, menuOpen, avatarMenuOpen })}
  <main id="view">
    ${body}
  </main>
  ${renderFooter()}
  ${modal}
  ${scrimEmpty}
  ${toastEmpty}
</body>
</html>`;
};

// ─── Nội dung từng trang ─────────────────────────────────────────────────────

// 1. index.html — Trang chủ (khách)
const viewHome = (login = false) => {
  const hl = TECH.filter(t => t.lay !== 'sec').slice(0, 6);
  const hrefFn = (t) => `tech-detail-${t.id.toLowerCase()}.html`;
  return `<section class="hero"><div class="wrap">
   <h1 class="on-dark" aria-label="eTechbank - Right People - Right Technology">${logo('hero')}</h1>
   <p class="lead">Nền tảng kết nối và thương mại hóa kết quả nghiên cứu khoa học, công nghệ và nhu cầu đổi mới công nghệ.</p>
   <form class="searchbox" id="heroForm" role="search" action="tech-catalog.html" method="get">
     <input id="heroQ" type="text" name="q" aria-label="Mô tả bài toán cần giải quyết" placeholder="Ví dụ: giảm hao hụt trái cây sau thu hoạch">
     <button class="btn" type="submit">Tìm theo bài toán</button>
   </form>
   <div class="try">Thử:
     <a href="tech-results.html" type="button" class="nav-btn">hao hụt trái cây</a>
     <a href="tech-results.html" type="button" class="nav-btn">nước ao nuôi</a>
     <a href="tech-results.html" type="button" class="nav-btn">hạt sen</a>
   </div>
   <div class="hero-cta">
     <a href="tech-catalog.html" class="btn sec">Tìm công nghệ</a>
     <a href="${login ? 'logged-need-post-1.html' : 'gate-login-required.html'}" class="btn sec">Đăng nhu cầu</a>
     <a href="${login ? 'logged-tech-mine.html' : 'gate-login-required.html'}" class="btn sec">Đăng công nghệ</a>
   </div>
  </div></section>
  <section class="blk"><div class="wrap">
   <div class="pipe">
    <div class="pstep" style="--c:var(--brand)"><div class="orb" data-n="1">${ic('lab')}</div><span class="cap">Bên cung</span><h3>Công nghệ</h3><div class="minis"><span class="mini">${ic('up')}Đăng tải</span><span class="mini">${ic('search')}Tra cứu</span><span class="mini">${ic('lock')}Phân lớp</span></div><a href="tech-catalog.html" class="more">Vào mục Công nghệ →</a></div>
    <div class="plink" aria-hidden="true"><i></i></div>
    <div class="pstep" style="--c:var(--teal)"><div class="orb" data-n="2">${ic('target')}</div><span class="cap">Bên cầu</span><h3>Nhu cầu</h3><div class="minis"><span class="mini">${ic('form')}Đăng nhu cầu</span><span class="mini">${ic('bell')}Nhận gợi ý</span><span class="mini">${ic('chart')}Theo dõi</span></div><a href="need-list.html" class="more">Vào mục Nhu cầu →</a></div>
    <div class="plink" aria-hidden="true"><i></i></div>
    <div class="pstep" style="--c:var(--cond-ink)"><div class="orb" data-n="3" style="border-color:var(--amber)">${ic('net')}</div><span class="cap">Cầu nối</span><h3>Kết nối</h3><div class="minis"><span class="mini">${ic('users')}Ghép nối</span><span class="mini">${ic('chat')}Phòng chung</span><span class="mini">${ic('shield')}Ký NDA</span></div><a href="${login ? 'logged-conn-suggest.html' : 'conn-guest.html'}" class="more">Vào mục Kết nối →</a></div>
   </div>
  </div></section>
  <section class="blk" style="padding-top:0"><div class="wrap"><div class="sec-head"><h2>Công nghệ nổi bật</h2><a href="tech-catalog.html" class="btn sm sec">Xem tất cả</a></div>
   <div class="grid g3">${hl.map(t => techCard(t, hrefFn)).join('')}</div></div></section>
  <section class="blk" style="padding-top:0"><div class="wrap"><div class="sec-head"><h2>Nhu cầu công nghệ mới</h2><a href="need-list.html" class="btn sm sec">Xem tất cả</a></div>
   <div class="grid g4">${NEEDS.slice(0, 4).map(needCard).join('')}</div></div></section>
  <section class="blk" style="padding-top:0"><div class="wrap"><div class="sec-head"><h2>Nguồn lực khoa học, công nghệ</h2><a href="res-devices.html" class="btn sm sec">Xem tất cả</a></div>
   <div class="rgrid">
    <a href="res-orgs.html" class="rcard"><span class="rn">1</span><span class="ri">${ic('lab')}</span><b>Phòng thí nghiệm</b><span class="d">Phân tích, thử nghiệm</span><span class="go">Xem →</span></a>
    <a href="res-devices.html" class="rcard"><span class="rn">2</span><span class="ri">${ic('gear')}</span><b>Thiết bị</b><span class="d">Dùng chung</span><span class="go">Xem →</span></a>
    <a href="res-orgs.html" class="rcard"><span class="rn">3</span><span class="ri">${ic('clip')}</span><b>Dịch vụ kỹ thuật</b><span class="d">Kiểm định, chế tạo mẫu</span><span class="go">Xem →</span></a>
    <a href="res-experts.html" class="rcard"><span class="rn">4</span><span class="ri">${ic('person')}</span><b>Chuyên gia</b><span class="d">Tư vấn, phản biện</span><span class="go">Xem →</span></a>
   </div></div></section>
  <section class="blk" style="padding-top:0"><div class="wrap"><div class="sec-head"><h2>Tin tức và sự kiện</h2></div><div class="two">
   <div class="panel news"><header>Tin tức <a href="info-news.html">Xem tất cả tin tức</a></header>
    ${NEWS.map(n => `<div class="row2"><div class="nimg"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="32" height="32" rx="4"/><path d="M15 17h18M15 24h18M15 31h10"/></svg></div><div><h3>${n[1]}</h3><p class="m">${n[2]}</p></div></div>`).join('')}
   </div>
   <div class="panel ev"><header>Sự kiện <a href="info-events.html">Xem tất cả sự kiện</a></header>
    ${EVENTS.map(n => { const m = n[2].match(/(\d{1,2})\/(\d{1,2})/); return `<div class="row2"><div class="dtile"><b>${m ? m[1] : '--'}</b><span>Th${m ? m[2] : ''}</span></div><div><span class="chip st-warn" style="margin-bottom:4px">${n[0]}</span><h3>${n[1]}</h3><p class="m">${n[2]} · ${n[3]}</p></div></div>`; }).join('')}
   </div>
  </div></div></section>`;
};

// 2. Tech catalog
const techCatalogBody = (login = false, filter = 'cat', title = 'Danh mục công nghệ') => {
  let list = TECH;
  if (filter === 'res') list = TECH.filter(t => t.trl <= 6);
  const hrefFn = (t) => `tech-detail-${t.id.toLowerCase()}.html`;
  return `<div class="wrap"><div class="page-title"><div class="crumb">Công nghệ › ${title}</div><h1>${title}</h1>
   <p class="muted">Gõ vấn đề cần giải quyết. Hệ thống đối chiếu với trường vấn đề, chức năng và thông số của từng bản ghi.</p></div>
   <div class="toolbar">
     <input id="q" type="search" aria-label="Tìm theo vấn đề" placeholder="Ví dụ: giảm hao hụt sau thu hoạch">
     <select id="fField" aria-label="Lĩnh vực"><option value="">Mọi lĩnh vực</option>${Object.keys(FIELDS).map(f => `<option>${f}</option>`).join('')}</select>
     <select id="fTrl" aria-label="Giai đoạn TRL"><option value="">Mọi giai đoạn</option><option value="low">Nghiên cứu (TRL 1 đến 4)</option><option value="mid">Nguyên mẫu, thử nghiệm (TRL 5 đến 7)</option><option value="high">Sẵn sàng thị trường (TRL 8, 9)</option></select>
     <select id="fLay" aria-label="Lớp truy cập"><option value="">Mọi lớp truy cập</option><option value="pub">🌐 Công khai</option><option value="cond">🔑 Có điều kiện</option><option value="sec">🔒 Bảo mật</option></select>
   </div>
   <div class="result-line"><span>${list.length} bản ghi</span><span>Sắp xếp: Phù hợp nhất</span></div>
   <div class="grid g3">${list.map(t => techCard(t, hrefFn)).join('')}</div>
  </div>`;
};

// 3. Tech detail
const techDetailBody = (t, opts = {}) => {
  const { login = false, unlockedCond = false, isSaved = false } = opts;
  const unlocked = login || unlockedCond || t.lay === 'pub';
  return `<div class="wrap">
  <!-- Đường dẫn điều hướng: ← Danh mục công nghệ / CT-0001 -->
  <nav class="detail-nav-bar" aria-label="Đường dẫn điều hướng">
    <a class="detail-back-link" href="tech-catalog.html" title="Quay lại Danh mục công nghệ">
      <svg class="detail-back-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M19 12H5M12 19l-7-7 7-7"/>
      </svg>
      <span>Danh mục công nghệ</span>
    </a>
    <span class="detail-nav-sep" aria-hidden="true">/</span>
    <span class="detail-nav-code" title="Mã công nghệ">${t.id}</span>
  </nav>

  <!-- Phần tiêu đề và nhóm nhãn trạng thái -->
  <div class="detail-header">
    <div class="detail-badges" aria-label="Nhãn trạng thái và phân loại">
      <span class="detail-badge badge-lay-${t.lay}" title="${LAY[t.lay][2]}">${LAY[t.lay][1]} ${LAY[t.lay][0]}</span>
      <span class="detail-badge ${t.ver ? 'badge-ver' : 'badge-unver'}" title="${t.ver ? 'Đã được CASIC xác minh' : 'Chưa xác minh'}">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>
        </svg>
        ${t.ver ? 'Đã xác minh' : 'Chưa xác minh'}
      </span>
      <span class="detail-badge badge-trl" title="Mức độ sẵn sàng công nghệ: TRL ${t.trl}">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/>
          <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-2.05 9-1 1.2-2.5 2-4 2z"/>
        </svg>
        TRL ${t.trl}
      </span>
      <span class="detail-badge badge-field" title="Lĩnh vực: ${t.f}">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
        </svg>
        ${t.f}
      </span>
    </div>

    <h1 class="detail-title">${esc(t.name)}</h1>

    <div class="detail-meta">
      <div class="detail-meta-item detail-meta-org" title="Đơn vị chủ trì nghiên cứu / sở hữu">
        <svg class="detail-meta-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9h1"/><path d="M9 13h1"/><path d="M9 17h1"/>
        </svg>
        <span>${esc(t.org)}</span>
      </div>
      <span class="detail-meta-dot" aria-hidden="true">•</span>
      <div class="detail-meta-item detail-meta-date" title="Ngày cập nhật dữ liệu">
        <svg class="detail-meta-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
          <line x1="16" y1="2" x2="16" y2="6"/>
          <line x1="8" y1="2" x2="8" y2="6"/>
          <line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        <span>Cập nhật ${t.upd}</span>
      </div>
    </div>
  </div>
  <div class="split"><div>
   <h3 style="margin-bottom:8px">Vấn đề cần giải quyết</h3><p style="margin-bottom:18px">${esc(t.problem)}</p>
   <h3 style="margin-bottom:8px">Tóm tắt</h3><p style="margin-bottom:22px">${esc(t.sum)}</p>
   <h3 style="margin-bottom:10px">Thông tin theo lớp truy cập</h3>
   <div class="layer"><span class="ico">🌐</span><div><b>Công khai</b><dl class="kv" style="margin:8px 0 0"><dt>Hình thức hợp tác</dt><dd>${t.coop}</dd><dt>Tình trạng SHTT</dt><dd>${t.ip}</dd><dt>Giai đoạn</dt><dd>TRL ${t.trl}</dd></dl></div></div>
   ${unlocked
     ? `<div class="layer"><span class="ico">🔑</span><div><b>Có điều kiện</b><p class="small" style="margin-top:6px">${t.lay === 'pub' ? 'Thông số kỹ thuật công bố đầy đủ.' : 'Bên cung cấp đã đồng ý cho tài khoản xác minh của bạn.'}</p><p style="margin-top:6px">${esc(t.params)}</p></div></div>`
     : `<div class="layer locked"><span class="ico">🔑</span><div><b>Có điều kiện</b><p class="small muted" style="margin-top:6px">Thông số kỹ thuật chỉ hiện với tài khoản đã đăng nhập và được bên cung cấp đồng ý. Bạn đang thiếu thông tin vì chưa đăng nhập.</p><p style="margin-top:10px"><a href="modal-login.html" class="btn sm">Đăng nhập để xem</a></p></div></div>`}
   <div class="layer locked"><span class="ico">🔒</span><div><b>Bảo mật</b><p class="small muted" style="margin-top:6px">Bí quyết, dữ liệu chưa công bố. Xem sau khi hai bên ký thỏa thuận bảo mật trong phòng làm việc của cơ hội kết nối.</p></div></div>
  </div>
  <aside class="card" style="align-self:start">
   <h3>Quan tâm công nghệ này?</h3><p class="muted small">Yêu cầu của bạn được CASIC sàng lọc trước khi chuyển tới bên cung cấp.</p>
   <a href="modal-request.html" class="btn">Gửi yêu cầu trao đổi</a>
   <button class="btn sec" type="button">${isSaved ? '★ Đã lưu' : '☆ Lưu quan tâm'}</button>
   <p class="small muted">Hình thức: ${t.coop}</p>
  </aside></div></div>`;
};

// 4. Gate
const gateBody = (what = 'Mục này') => `<div class="wrap" style="max-width:640px;padding-block:48px"><div class="empty"><div style="font-size:34px">🔒</div><h2>${what} cần đăng nhập</h2><p class="muted">Đăng nhập xong, bạn quay lại đúng trang này. Khách vẫn xem được lớp công khai của công nghệ, nhu cầu, nguồn lực và tin tức.</p><a href="modal-login.html" class="btn">Đăng nhập</a></div></div>`;

// 5. Need list
const needListBody = (login = false) => `<div class="wrap"><div class="page-title"><div class="crumb">Nhu cầu › Danh sách nhu cầu</div><h1>Danh sách nhu cầu</h1><p class="muted">Các bài toán thực tế đang tìm giải pháp. Bên nghiên cứu có thể đề xuất công nghệ.</p></div>
   <div style="margin-bottom:16px"><a href="${login ? 'logged-need-post-1.html' : 'gate-login-required.html'}" class="btn">Đăng nhu cầu</a></div>
   <div class="grid g3">${NEEDS.map(needCard).join('')}</div></div>`;

// 6. Conn guest
const connGuestBody = () => `<div class="wrap"><div class="page-title"><div class="crumb">Kết nối</div><h1>Kết nối cung - cầu, một nơi theo dõi cho mỗi cơ hội</h1><p class="muted" style="max-width:62ch">Khi một bên quan tâm bên kia, eTechbank mở một phòng làm việc chung: trao đổi, tài liệu, lịch họp và thỏa thuận bảo mật. CASIC điều phối từ đầu đến khi ghi nhận kết quả.</p></div>
    <div class="grid g4" style="margin-bottom:24px">
      ${['Gợi ý ghép nối|Hệ thống và quản trị viên đề xuất đối tác phù hợp', 'Yêu cầu kết nối|Yêu cầu đã gửi hoặc nhận, chờ chấp nhận', 'Phòng trao đổi công nghệ|Hộp thư các phòng trao đổi theo công nghệ, nhu cầu', 'Cơ hội kết nối|Theo dõi từng cơ hội qua các bước đến khi ghi nhận kết quả'].map(x => { const [a, b] = x.split('|'); return `<div class="card"><span class="lock">🔒 Cần đăng nhập</span><h3>${a}</h3><p class="muted small">${b}</p></div>`; }).join('')}
    </div>
    <div class="note" style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap"><span>Đăng nhập để vào bốn mục trên. Trang này không có dữ liệu riêng của người dùng.</span><a href="modal-login.html" class="btn sm">Đăng nhập</a></div></div>`;

// 7. Res tabs
const resBody = (tab) => {
  const tabs = [['dev', 'Thiết bị KH&CN', 'res-devices.html'], ['org', 'Tổ chức cung ứng dịch vụ', 'res-orgs.html'], ['exp', 'Chuyên gia', 'res-experts.html']];
  const cards = RES[tab].map(r => tab === 'exp'
    ? `<div class="card" style="flex-direction:row;gap:14px;align-items:center"><div class="avatar" style="width:52px;height:52px;flex:none">${r[0].split(' ').pop()[0]}</div><div><h3>${r[0]}</h3><p class="small muted">${r[1]}<br>${r[2]}</p></div></div>`
    : `<div class="card"><span class="chip trl" style="align-self:flex-start">${r[2]}</span><h3>${r[0]}</h3><p class="muted small">${r[1]}</p><button class="btn sm sec" type="button">Gửi yêu cầu dịch vụ</button></div>`
  ).join('');
  return `<div class="wrap"><div class="page-title"><div class="crumb">Nguồn lực</div><h1>Nguồn lực khoa học, công nghệ</h1><p class="muted">Tìm theo việc cần làm, ví dụ "đo hàm lượng vitamin C", không chỉ theo tên đơn vị.</p></div>
  <div class="tabs" role="tablist">${tabs.map(x => `<a href="${x[2]}" role="tab" aria-selected="${tab === x[0]}" class="nav-btn">${x[1]}</a>`).join('')}</div><div class="grid g3">${cards}</div></div>`;
};

// 8. Info tabs
const infoBody = (tab) => {
  const tabs = [['news', 'Tin tức', 'info-news.html'], ['event', 'Sự kiện và chương trình', 'info-events.html'], ['about', 'Về eTechbank', 'info-about.html']];
  let b = '';
  if (tab === 'news') b = `<div class="grid g3">${NEWS.map(n => `<div class="card"><h3>${n[1]}</h3><div class="meta"><span>${n[2]}</span></div></div>`).join('')}</div>`;
  else if (tab === 'event') b = `<div class="grid g3">${EVENTS.map(n => `<div class="card"><span class="chip st-warn" style="align-self:flex-start">${n[0]}</span><h3>${n[1]}</h3><div class="meta"><span>${n[2]}</span><span>${n[3]}</span></div><button class="btn sm sec" type="button">Đăng ký tham gia</button></div>`).join('')}</div>`;
  else b = `<div class="grid g3">${[['Cấp độ 1', 'Công bố cơ bản', 'Đăng thông tin bắt buộc. Nhanh nhất, phù hợp khi mới bắt đầu.'], ['Cấp độ 2', 'Hồ sơ có cấu trúc', 'Thêm thông số, kiểm chứng, sở hữu trí tuệ để dễ ghép nối.'], ['Cấp độ 3', 'Ủy quyền hỗ trợ thương mại hóa', 'CASIC cùng điều phối cơ hội và đàm phán.']].map(x => `<div class="card"><span class="chip trl" style="align-self:flex-start">${x[0]}</span><h3>${x[1]}</h3><p class="muted small">${x[2]}</p></div>`).join('')}</div>
   <p class="note" style="margin-top:16px">Ba cấp độ là gói dịch vụ, không phải xếp hạng chất lượng. Bạn có thể nâng cấp sau.</p>
   <h2 style="margin:28px 0 12px">Ba lớp truy cập</h2><div style="max-width:720px">${['pub', 'cond', 'sec'].map(k => `<div class="layer"><span class="ico">${LAY[k][1]}</span><div><b>${LAY[k][0]}</b><p class="small muted">${LAY[k][2]}</p></div></div>`).join('')}</div>`;
  return `<div class="wrap"><div class="page-title"><div class="crumb">Thông tin</div><h1>Thông tin</h1></div>
  <div class="tabs" role="tablist">${tabs.map(x => `<a href="${x[2]}" role="tab" aria-selected="${tab === x[0]}" class="nav-btn">${x[1]}</a>`).join('')}</div>${b}</div>`;
};

// 9. Conn logged tabs
const connLoggedBody = (tab) => {
  const tabs = [['sug', 'Gợi ý ghép nối', 'logged-conn-suggest.html'], ['req', 'Yêu cầu kết nối', 'logged-conn-requests.html'], ['room', 'Phòng trao đổi', 'logged-conn-rooms.html'], ['opp', 'Cơ hội', 'logged-conn-opportunities.html']];
  let body = '';
  if (tab === 'sug') body = `<div class="grid g3">${TECH.slice(0, 3).map(t => `<div class="card"><div class="chips">${layChip(t.lay)}<span class="chip trl">TRL ${t.trl}</span></div><h3>${esc(t.name)}</h3><p class="muted small">${esc(t.org)}</p><p class="small">Phù hợp nhu cầu: <b>${NEEDS[0]?.t || 'Nhu cầu #1'}</b></p><a href="tech-detail-${t.id.toLowerCase()}.html" class="btn sm">Xem chi tiết</a></div>`).join('')}</div>`;
  else if (tab === 'req') body = `<div class="tbl"><table><thead><tr><th>Gửi tới</th><th>Mục đích</th><th>Trạng thái</th></tr></thead><tbody>
    <tr><td>Hệ thống cảm biến nước ao nuôi tôm</td><td>Hợp tác thử nghiệm</td><td><span class="chip st-ok">Đã chấp nhận → cơ hội CH-0027</span></td></tr>
    <tr><td>Quy trình sấy lạnh trái cây</td><td>Báo giá cấp phép</td><td><span class="chip st-warn">Bên cung cấp đề nghị bổ sung thông tin</span></td></tr>
    </tbody></table></div>`;
  else if (tab === 'room') body = `<div class="grid g3">${OPPS.map(o => `<a href="logged-conn-workspace.html" class="card click" style="text-decoration:none;color:inherit"><h3>${esc(o.tech)}</h3><p class="muted small">Tin mới: "Chúng tôi gửi lại thông số vào thứ Sáu."</p><div class="meta"><span>${o.who}</span></div></a>`).join('')}</div>`;
  else body = `<div class="tbl"><table><thead><tr><th>Cơ hội</th><th>Đối tác</th><th>Bước hiện tại</th><th>Đang chờ</th><th>Mốc gần nhất</th></tr></thead><tbody>${OPPS.map(o => `<tr><td><b>${o.id}</b><br><span class="small muted">${esc(o.tech)}</span></td><td>${o.who}</td><td><span class="chip st-info">${o.step + 1}. ${STEPS[o.step]}</span></td><td>${o.wait}</td><td>${o.due}</td></tr>`).join('')}</tbody></table></div>`;
  return `<div class="wrap"><div class="page-title"><div class="crumb">Kết nối</div><h1>Kết nối</h1><p class="muted">Bốn lối vào dùng chung một dữ liệu. Một việc chỉ đổi trạng thái: gợi ý → yêu cầu → cơ hội.</p></div>
   <div class="tabs" role="tablist">${tabs.map(x => `<a href="${x[2]}" role="tab" aria-selected="${tab === x[0]}" class="nav-btn">${x[1]}${x[0] === 'opp' ? ' <span class="chip st-warn" style="padding:0 6px">3</span>' : ''}</a>`).join('')}</div>${body}</div>`;
};

// 10. Workspace CH-0031
const workspaceBody = () => {
  const o = OPPS[0];
  return `<div class="wrap"><div class="card" style="margin-bottom:16px"><div class="chips"><span class="chip st-info">${o.id}</span><span class="chip st-info">Bước ${o.step + 1}: ${STEPS[o.step]}</span></div><h2>${esc(o.tech)}</h2><p class="muted">Nhu cầu: ${esc(o.need)} · ${o.who}</p>
  <div class="steps" aria-label="Tiến trình">${STEPS.map((s, i) => `<div class="step ${i < o.step ? 'done' : i === o.step ? 'now' : ''}" data-n="${i + 1}">${s}</div>`).join('')}</div></div>
  <div class="split"><div class="card"><div class="tabs">${['Trao đổi', 'Tài liệu', 'Lịch họp', 'Thỏa thuận bảo mật', 'Báo giá và đề xuất', 'Việc cần làm', 'Nhật ký'].map((x, i) => `<button type="button" role="tab" aria-selected="${i === 0}">${x}</button>`).join('')}</div>
   <div class="thread" id="thread"><div class="msg"><b>PGS.TS Trần Minh Khoa · bên cung cấp</b><p>Chúng tôi có thể thử trên 200 kg xoài cát vào đầu tháng 11.</p></div><div class="msg me"><b>Bạn · HTX Xoài Cao Lãnh</b><p>Hợp tác xã cần biết chi phí màng trên mỗi kg trái.</p></div><div class="msg" style="background:var(--cond-bg);color:var(--cond-ink)"><b>CASIC điều phối</b><p>Hai bên ký thỏa thuận bảo mật trước khi xem dữ liệu thử nghiệm lớp bảo mật.</p></div></div>
   <form id="msgForm" style="display:flex;gap:8px;flex-wrap:wrap"><input id="msgIn" aria-label="Tin nhắn" placeholder="Nhập tin nhắn" style="flex:1;min-width:200px;height:44px;border:1.5px solid var(--field);border-radius:8px;padding:0 12px;font:inherit;background:var(--card);color:var(--ink)"><button class="btn" type="submit">Gửi</button></form>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sm sec" type="button">Đề nghị bổ sung thông tin</button><button class="btn sm sec" type="button">Đề xuất hợp tác</button><button class="btn sm sec" type="button">Đặt lịch họp</button></div></div>
   <aside class="card" style="align-self:start"><h3>Thành viên</h3><p class="small">ĐH Cần Thơ (bên cung cấp)<br>HTX Xoài Cao Lãnh (bên có nhu cầu)</p><h3>Người điều phối</h3><p class="small">Nhân viên CASIC</p><h3>Chuyên gia được mời</h3><p class="small">TS. Lê Thu Hà</p><button class="btn sm sec" type="button">Mời thêm</button></aside></div></div>`;
};

// 11. Need wizard steps
const needWizardBody = (step, draft = {}) => {
  const steps = ['Bài toán', 'Mong muốn', 'Gửi duyệt'];
  const w = step;
  const d = { t: 'Xoài hư sau 3 ngày vận chuyển', f: 'Nông nghiệp', n: 'Giảm hao hụt xuống dưới 8%', d: '2026-12-31', ...draft };
  return `<div class="wrap" style="max-width:720px"><div class="page-title"><div class="crumb">Nhu cầu › Đăng nhu cầu</div><h1>Đăng nhu cầu công nghệ</h1><p class="muted">Chỉ 3 câu hỏi. Bạn không cần dùng thuật ngữ kỹ thuật.</p></div>
    <div class="tabs" role="tablist">${steps.map((s, i) => `<button type="button" role="tab" aria-selected="${i === w}" ${i > w ? 'disabled' : ''} style="opacity:${i <= w ? 1 : .55}">${i + 1}. ${s}</button>`).join('')}</div>
    <form class="card" id="needForm">${w === 0 ? `
     <div class="field"><label for="nT">Bạn đang gặp vấn đề gì?</label><span class="help">Mô tả bằng lời của bạn, ví dụ "xoài hư sau 3 ngày vận chuyển".</span><input id="nT" required value="${esc(d.t)}"></div>
     <div class="field"><label for="nF">Thuộc lĩnh vực nào?</label><select id="nF">${Object.keys(FIELDS).map(f => `<option${d.f === f ? ' selected' : ''}>${f}</option>`).join('')}</select></div>` : w === 1 ? `
     <div class="field"><label for="nN">Bạn mong muốn kết quả ra sao?</label><span class="help">Ví dụ: giảm hao hụt xuống dưới 8%, chi phí dưới 30 triệu đồng.</span><textarea id="nN">${esc(d.n)}</textarea></div>
     <div class="field"><label for="nD">Cần có giải pháp trước ngày</label><input id="nD" type="date" value="${d.d}"></div>` : `
     <p>Kiểm tra lại trước khi gửi:</p><dl class="kv" style="margin:12px 0"><dt>Vấn đề</dt><dd>${esc(d.t)}</dd><dt>Lĩnh vực</dt><dd>${d.f}</dd><dt>Mong muốn</dt><dd>${esc(d.n)}</dd><dt>Hạn</dt><dd>${d.d}</dd></dl>
     <p class="note">Nhu cầu sẽ ở trạng thái "Chờ duyệt". Quản trị viên CASIC có thể liên hệ để làm rõ bài toán.</p>`}
     <div style="display:flex;gap:8px;justify-content:space-between;margin-top:8px">${w > 0 ? '<button class="btn sec" type="button" id="prev">Quay lại</button>' : '<span></span>'}<button class="btn" type="submit">${w === 2 ? 'Gửi duyệt' : 'Tiếp tục'}</button></div></form></div>`;
};

// 12. Tech mine (logged)
const techMineBody = () => `<div class="wrap"><div class="page-title"><div class="crumb">Công nghệ › Công nghệ của tôi</div><h1>Công nghệ của tôi</h1></div>
    <div class="tbl"><table><thead><tr><th>Tên</th><th>Lớp truy cập</th><th>Trạng thái</th><th>Yêu cầu nhận</th></tr></thead><tbody>
    <tr><td><a href="tech-detail-ct-0001.html">Màng bao gói sinh học</a></td><td>${layChip('pub')}</td><td><span class="chip st-ok">Đã đăng</span></td><td>2</td></tr>
    <tr><td><a href="tech-detail-ct-0003.html">Quy trình sấy lạnh trái cây</a></td><td>${layChip('cond')}</td><td><span class="chip st-info">Chờ duyệt</span></td><td>0</td></tr>
    <tr><td><a href="tech-detail-ct-0005.html">Chế phẩm vi sinh xử lý bùn đáy ao</a></td><td>${layChip('sec')}</td><td><span class="chip st-warn">Cần chỉnh sửa</span></td><td>0</td></tr>
    </tbody></table></div>
    <p style="margin-top:16px"><button class="btn" type="button">Đăng công nghệ mới</button></p></div>`;

// 13. Modal login dialog
const loginDialog = `<div class="scrim open" id="scrim">
  <div class="dialog" id="dialog" role="dialog" aria-modal="true" aria-labelledby="dlgLoginTitle">
    <h2 id="dlgLoginTitle">Đăng nhập</h2>
    <p class="muted small">Bản demo: không cần mật khẩu thật. Sau khi đăng nhập, bạn quay lại đúng trang đang xem.</p>
    <form id="loginForm">
      <div class="field"><label for="lE">Email</label><input id="lE" type="email" value="nguoidung@congty.vn" required></div>
      <div class="field"><label for="lP">Mật khẩu</label><input id="lP" type="password" value="demo1234" required></div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <a href="index.html" class="btn sec">Hủy</a>
        <button class="btn" type="submit">Đăng nhập</button>
      </div>
    </form>
  </div>
</div>`;

// 14. Request dialog
const requestDialog = (t) => `<div class="scrim open" id="scrim">
  <div class="dialog" id="dialog" role="dialog" aria-modal="true" aria-labelledby="dlgReqTitle">
    <h2 id="dlgReqTitle">Gửi yêu cầu trao đổi</h2>
    <p class="muted small">${esc(t.name)}</p>
    <form id="reqForm">
      <div class="field"><label for="rP">Mục đích</label><select id="rP"><option>Tìm hiểu thêm</option><option>Hợp tác thử nghiệm</option><option>Báo giá, cấp phép</option><option>Đầu tư</option></select></div>
      <div class="field"><label for="rM">Tin nhắn</label><textarea id="rM">Chúng tôi quan tâm giải pháp này cho bài toán đang gặp.</textarea></div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <a href="tech-detail-${t.id.toLowerCase()}.html" class="btn sec">Hủy</a>
        <button class="btn" type="submit">Gửi yêu cầu</button>
      </div>
    </form>
  </div>
</div>`;

// ─── Tạo thư mục ─────────────────────────────────────────────────────────────
const dist = path.join(ROOT, 'dist');
const cssDir = path.join(dist, 'css');
const assetsDir = path.join(dist, 'assets');

[dist, cssDir, assetsDir].forEach(d => fs.mkdirSync(d, { recursive: true }));

// ─── Ghi CSS ─────────────────────────────────────────────────────────────────
fs.writeFileSync(path.join(cssDir, 'styles.css'), combinedCss, 'utf8');
console.log('✓ css/styles.css');

// ─── Giải mã logo PNG ────────────────────────────────────────────────────────
const bufFull = Buffer.from(LOGO.full.replace(/^data:image\/png;base64,/, ''), 'base64');
const bufFullD = Buffer.from(LOGO.fullD.replace(/^data:image\/png;base64,/, ''), 'base64');
fs.writeFileSync(path.join(assetsDir, 'logo-light.png'), bufFull);
fs.writeFileSync(path.join(assetsDir, 'logo-dark.png'), bufFullD);
console.log('✓ assets/logo-light.png + logo-dark.png');

// ─── Ghi từng trang ──────────────────────────────────────────────────────────
const write = (filename, opts) => {
  fs.writeFileSync(path.join(dist, filename), page(opts), 'utf8');
  console.log(`✓ ${filename}`);
};

// === KHÁCH ===
write('index.html', {
  title: 'Trang chủ',
  activeRoute: 'home',
  body: viewHome(false),
});

write('tech-catalog.html', {
  title: 'Danh mục công nghệ',
  activeRoute: 'tech',
  body: techCatalogBody(false, 'cat', 'Danh mục công nghệ'),
});

write('tech-results.html', {
  title: 'Kết quả nghiên cứu',
  activeRoute: 'tech',
  body: techCatalogBody(false, 'res', 'Kết quả nghiên cứu'),
});

// Tech details — tất cả 8 công nghệ
TECH.forEach(t => {
  const isGuest = true;
  const unlocked = t.lay === 'pub';
  write(`tech-detail-${t.id.toLowerCase()}.html`, {
    title: `${t.name} · ${t.id}`,
    activeRoute: 'tech',
    body: techDetailBody(t, { login: false, unlockedCond: unlocked }),
  });
});

// Tech detail public CT-0001
write('tech-detail-public.html', {
  title: 'Chi tiết CT-0001 · Công khai',
  activeRoute: 'tech',
  body: techDetailBody(TECH.find(t => t.id === 'CT-0001'), { login: false }),
});

// Tech detail conditional guest CT-0002
write('tech-detail-conditional-guest.html', {
  title: 'Chi tiết CT-0002 · Có điều kiện (khách)',
  activeRoute: 'tech',
  body: techDetailBody(TECH.find(t => t.id === 'CT-0002'), { login: false, unlockedCond: false }),
});

// Tech detail secret CT-0005
write('tech-detail-secret.html', {
  title: 'Chi tiết CT-0005 · Bảo mật',
  activeRoute: 'tech',
  body: techDetailBody(TECH.find(t => t.id === 'CT-0005'), { login: false }),
});

write('need-list.html', {
  title: 'Danh sách nhu cầu',
  activeRoute: 'need',
  body: needListBody(false),
});

write('conn-guest.html', {
  title: 'Kết nối',
  activeRoute: 'conn',
  body: connGuestBody(),
});

write('res-devices.html', {
  title: 'Thiết bị KH&CN',
  activeRoute: 'res',
  body: resBody('dev'),
});

write('res-orgs.html', {
  title: 'Tổ chức cung ứng dịch vụ',
  activeRoute: 'res',
  body: resBody('org'),
});

write('res-experts.html', {
  title: 'Chuyên gia',
  activeRoute: 'res',
  body: resBody('exp'),
});

write('info-news.html', {
  title: 'Tin tức',
  activeRoute: 'info',
  body: infoBody('news'),
});

write('info-events.html', {
  title: 'Sự kiện',
  activeRoute: 'info',
  body: infoBody('event'),
});

write('info-about.html', {
  title: 'Về eTechbank',
  activeRoute: 'info',
  body: infoBody('about'),
});

write('gate-login-required.html', {
  title: 'Cần đăng nhập',
  body: gateBody('Mục này'),
});

// Modal login (nền là index)
write('modal-login.html', {
  title: 'Đăng nhập',
  activeRoute: 'home',
  body: viewHome(false),
  modal: loginDialog,
});

// === ĐÃ ĐĂNG NHẬP ===
write('logged-home.html', {
  title: 'Trang chủ',
  activeRoute: 'home',
  login: true,
  body: viewHome(true),
});

write('logged-tech-mine.html', {
  title: 'Công nghệ của tôi',
  activeRoute: 'tech',
  login: true,
  body: techMineBody(),
});

write('logged-tech-detail-conditional.html', {
  title: 'Chi tiết CT-0002 · Đã mở khóa',
  activeRoute: 'tech',
  login: true,
  body: techDetailBody(TECH.find(t => t.id === 'CT-0002'), { login: true, unlockedCond: true }),
});

write('logged-need-post-1.html', {
  title: 'Đăng nhu cầu · Bước 1',
  activeRoute: 'need',
  login: true,
  body: needWizardBody(0),
});

write('logged-need-post-2.html', {
  title: 'Đăng nhu cầu · Bước 2',
  activeRoute: 'need',
  login: true,
  body: needWizardBody(1),
});

write('logged-need-post-3.html', {
  title: 'Đăng nhu cầu · Bước 3 Xác nhận',
  activeRoute: 'need',
  login: true,
  body: needWizardBody(2),
});

write('logged-conn-suggest.html', {
  title: 'Gợi ý ghép nối',
  activeRoute: 'conn',
  login: true,
  body: connLoggedBody('sug'),
});

write('logged-conn-requests.html', {
  title: 'Yêu cầu kết nối',
  activeRoute: 'conn',
  login: true,
  body: connLoggedBody('req'),
});

write('logged-conn-rooms.html', {
  title: 'Phòng trao đổi',
  activeRoute: 'conn',
  login: true,
  body: connLoggedBody('room'),
});

write('logged-conn-opportunities.html', {
  title: 'Cơ hội kết nối',
  activeRoute: 'conn',
  login: true,
  body: connLoggedBody('opp'),
});

write('logged-conn-workspace.html', {
  title: 'Phòng làm việc CH-0031',
  activeRoute: 'conn',
  login: true,
  body: workspaceBody(),
});

// Modal request (nền là tech detail CT-0001, đã đăng nhập)
const t0001 = TECH.find(t => t.id === 'CT-0001');
write('modal-request.html', {
  title: 'Gửi yêu cầu trao đổi',
  activeRoute: 'tech',
  login: true,
  body: techDetailBody(t0001, { login: true }),
  modal: requestDialog(t0001),
});

// === TRẠNG THÁI MENU ===
write('state-menu-open.html', {
  title: 'Menu Kết nối đang mở',
  activeRoute: 'home',
  menuOpen: 'conn',
  body: viewHome(false),
});

write('state-avatar-menu-open.html', {
  title: 'Menu avatar đang mở',
  activeRoute: 'home',
  login: true,
  avatarMenuOpen: true,
  body: viewHome(true),
});

// === DARK MODE ===
write('index-dark.html', {
  title: 'Trang chủ (Tối)',
  activeRoute: 'home',
  dark: true,
  body: viewHome(false),
});

write('tech-catalog-dark.html', {
  title: 'Danh mục công nghệ (Tối)',
  activeRoute: 'tech',
  dark: true,
  body: techCatalogBody(false, 'cat', 'Danh mục công nghệ'),
});

write('logged-conn-workspace-dark.html', {
  title: 'Phòng làm việc CH-0031 (Tối)',
  activeRoute: 'conn',
  login: true,
  dark: true,
  body: workspaceBody(),
});

console.log('\n🎉 Build xong! Mở dist/ bằng: npx serve dist -l 3000');
