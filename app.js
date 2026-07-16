/* =========================================================
   DataSight — shared app behaviour
   Pure client-side. No fetches, no backend required.
   ========================================================= */

/* ---------- Theme ---------- */
function initTheme(){
  const saved = localStorage.getItem('ds-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  document.body.setAttribute('data-theme', saved);
  const sw = document.getElementById('themeSwitch');
  if(sw) sw.classList.toggle('on', saved === 'light');
}
function toggleTheme(){
  const current = document.body.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  const next = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  document.body.setAttribute('data-theme', next);
  localStorage.setItem('ds-theme', next);
  const sw = document.getElementById('themeSwitch');
  if(sw) sw.classList.toggle('on', next === 'light');
  showToast('Switched to ' + next + ' mode');
}

/* ---------- Toasts ---------- */
function showToast(message){
  let stack = document.querySelector('.toast-stack');
  if(!stack){
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span class="dot"></span><span>${message}</span>`;
  stack.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

/* ---------- Dropdowns ---------- */
function toggleDropdown(id){
  const el = document.getElementById(id);
  if(!el) return;
  const willOpen = !el.classList.contains('open');
  document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
  if(willOpen) el.classList.add('open');
}
document.addEventListener('click', (e) => {
  if(!e.target.closest('.avatar-wrap') && !e.target.closest('.icon-btn')){
    document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
  }
});

/* ---------- Modals ---------- */
function openModal(id){
  const m = document.getElementById(id);
  if(m) m.classList.add('open');
}
function closeModal(id){
  const m = document.getElementById(id);
  if(m) m.classList.remove('open');
}
document.addEventListener('click', (e) => {
  if(e.target.classList && e.target.classList.contains('modal-overlay')){
    e.target.classList.remove('open');
  }
});
document.addEventListener('keydown', (e) => {
  if(e.key === 'Escape'){
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
  }
});

/* ---------- Topbar builder (notifications + avatar + settings) ---------- */
function renderTopbarWidgets(){
  const bell = document.getElementById('notifList');
  if(bell){
    bell.innerHTML = DS_DATA.notifications.map(n => `
      <div class="dropdown-item">
        ${n.unread ? '<span class="unread-dot"></span>' : '<span style="width:7px;flex-shrink:0"></span>'}
        <div>
          <div class="notif-title">${n.title}</div>
          <div class="notif-detail">${n.detail}</div>
          <div class="notif-time">${n.time}</div>
        </div>
      </div>`).join('');
  }
  const avatarInitials = document.querySelectorAll('.js-user-initials');
  avatarInitials.forEach(el => el.textContent = DS_DATA.user.initials);
  const nameEls = document.querySelectorAll('.js-user-name');
  nameEls.forEach(el => el.textContent = DS_DATA.user.name);
  const roleEls = document.querySelectorAll('.js-user-role');
  roleEls.forEach(el => el.textContent = DS_DATA.user.role);
}

function markAllRead(){
  DS_DATA.notifications.forEach(n => n.unread = false);
  document.querySelectorAll('.badge-dot').forEach(b => b.classList.add('hide'));
  renderTopbarWidgets();
  showToast('All notifications marked as read');
}

function handleLogout(){
  showToast('Signed out — refresh to sign back in');
  document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
}

/* ---------- CSV export (client-side only) ---------- */
function exportCSV(filename, headers, rows){
  const escapeCell = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [headers.map(escapeCell).join(',')].concat(
    rows.map(r => r.map(escapeCell).join(','))
  );
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`Exported ${filename}`);
}

/* ---------- SVG line/area chart ---------- */
function renderLineChart(svg, points, opts = {}){
  const w = 600, h = 190;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.innerHTML = '';
  const pad = 8;
  const max = Math.max(...points) * 1.15;
  const min = Math.min(...points) * 0.85;
  const stepX = (w - pad * 2) / (points.length - 1);
  const coords = points.map((p, i) => {
    const x = pad + i * stepX;
    const y = h - pad - ((p - min) / (max - min)) * (h - pad * 2);
    return [x, y];
  });
  const linePath = coords.map((c, i) => (i === 0 ? 'M' : 'L') + c[0].toFixed(1) + ' ' + c[1].toFixed(1)).join(' ');
  const areaPath = linePath + ` L${coords[coords.length-1][0]},${h} L${coords[0][0]},${h} Z`;

  const ns = 'http://www.w3.org/2000/svg';
  const defs = document.createElementNS(ns, 'defs');
  const gradId = 'grad-' + Math.random().toString(36).slice(2,8);
  defs.innerHTML = `<linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${opts.color || 'var(--accent)'}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${opts.color || 'var(--accent)'}" stop-opacity="0"/>
    </linearGradient>`;
  svg.appendChild(defs);

  const area = document.createElementNS(ns, 'path');
  area.setAttribute('d', areaPath);
  area.setAttribute('fill', `url(#${gradId})`);
  svg.appendChild(area);

  const line = document.createElementNS(ns, 'path');
  line.setAttribute('d', linePath);
  line.setAttribute('fill', 'none');
  line.setAttribute('stroke', opts.color || 'var(--accent)');
  line.setAttribute('stroke-width', '2.4');
  line.setAttribute('stroke-linecap', 'round');
  line.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(line);

  // hover dot + guideline
  const guide = document.createElementNS(ns, 'line');
  guide.setAttribute('stroke', 'var(--panel-border)');
  guide.setAttribute('stroke-width', '1');
  guide.setAttribute('y1', 0); guide.setAttribute('y2', h);
  guide.setAttribute('opacity', '0');
  svg.appendChild(guide);

  const dot = document.createElementNS(ns, 'circle');
  dot.setAttribute('r', '4.5');
  dot.setAttribute('fill', opts.color || 'var(--accent)');
  dot.setAttribute('class', 'tooltip-dot');
  dot.setAttribute('opacity', '0');
  svg.appendChild(dot);

  const label = document.createElementNS(ns, 'text');
  label.setAttribute('font-size', '11');
  label.setAttribute('fill', 'var(--text)');
  label.setAttribute('font-family', 'Inter, sans-serif');
  label.setAttribute('font-weight', '700');
  label.setAttribute('opacity', '0');
  svg.appendChild(label);

  const hitArea = document.createElementNS(ns, 'rect');
  hitArea.setAttribute('x', 0); hitArea.setAttribute('y', 0);
  hitArea.setAttribute('width', w); hitArea.setAttribute('height', h);
  hitArea.setAttribute('fill', 'transparent');
  svg.appendChild(hitArea);

  hitArea.addEventListener('mousemove', (e) => {
    const rect = svg.getBoundingClientRect();
    const scaleX = w / rect.width;
    const mx = (e.clientX - rect.left) * scaleX;
    let idx = Math.round((mx - pad) / stepX);
    idx = Math.max(0, Math.min(points.length - 1, idx));
    const [x, y] = coords[idx];
    guide.setAttribute('x1', x); guide.setAttribute('x2', x); guide.setAttribute('opacity', '1');
    dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.setAttribute('opacity', '1');
    label.setAttribute('x', Math.min(Math.max(x - 14, 0), w - 30));
    label.setAttribute('y', Math.max(y - 12, 12));
    label.textContent = (opts.prefix||'') + Math.round(points[idx]).toLocaleString();
    label.setAttribute('opacity', '1');
  });
  hitArea.addEventListener('mouseleave', () => {
    guide.setAttribute('opacity','0'); dot.setAttribute('opacity','0'); label.setAttribute('opacity','0');
  });
}

/* ---------- SVG bar chart (generic, multi-series) ---------- */
function renderBarChart(svg, labels, series, opts = {}){
  const w = 600, h = 220, pad = 26;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.innerHTML = '';
  const ns = 'http://www.w3.org/2000/svg';
  const max = Math.max(...series.flatMap(s => s.values)) * 1.15;
  const groupW = (w - pad * 2) / labels.length;
  const barW = Math.min(26, groupW / (series.length + 1.4));

  labels.forEach((label, i) => {
    const groupX = pad + i * groupW + groupW / 2;
    series.forEach((s, si) => {
      const val = s.values[i];
      const barH = (val / max) * (h - pad * 2);
      const x = groupX - (series.length * barW) / 2 + si * barW + 2;
      const y = h - pad - barH;
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', x); rect.setAttribute('y', y);
      rect.setAttribute('width', barW - 4); rect.setAttribute('height', barH);
      rect.setAttribute('rx', 5);
      rect.setAttribute('fill', s.color);
      rect.setAttribute('opacity', '0.92');
      svg.appendChild(rect);
    });
    const text = document.createElementNS(ns, 'text');
    text.setAttribute('x', groupX); text.setAttribute('y', h - 6);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '10.5');
    text.setAttribute('fill', 'var(--muted)');
    text.textContent = label;
    svg.appendChild(text);
  });
}

/* ---------- Donut chart ---------- */
function renderDonut(svg, segments){
  const size = 160, r = 62, cx = size/2, cy = size/2, strokeW = 22;
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.innerHTML = '';
  const ns = 'http://www.w3.org/2000/svg';
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  segments.forEach(seg => {
    const dash = (seg.pct/100) * circumference;
    const circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('cx', cx); circle.setAttribute('cy', cy); circle.setAttribute('r', r);
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', getComputedColor(seg.color));
    circle.setAttribute('stroke-width', strokeW);
    circle.setAttribute('stroke-dasharray', `${dash} ${circumference-dash}`);
    circle.setAttribute('stroke-dashoffset', -offset);
    circle.setAttribute('transform', `rotate(-90 ${cx} ${cy})`);
    circle.setAttribute('stroke-linecap', 'round');
    svg.appendChild(circle);
    offset += dash;
  });
  const label = document.createElementNS(ns, 'text');
  label.setAttribute('x', cx); label.setAttribute('y', cy - 2);
  label.setAttribute('text-anchor','middle');
  label.setAttribute('font-size','20'); label.setAttribute('font-weight','700');
  label.setAttribute('fill','var(--text)');
  label.textContent = segments[0].pct + '%';
  svg.appendChild(label);
  const sub = document.createElementNS(ns,'text');
  sub.setAttribute('x', cx); sub.setAttribute('y', cy + 16);
  sub.setAttribute('text-anchor','middle'); sub.setAttribute('font-size','9.5');
  sub.setAttribute('fill','var(--muted)');
  sub.textContent = segments[0].label;
  svg.appendChild(sub);
}
function getComputedColor(varStr){
  if(!varStr.startsWith('var(')) return varStr;
  const name = varStr.slice(4, -1).trim();
  return getComputedStyle(document.body).getPropertyValue(name).trim() || '#A78BFA';
}

/* ---------- Calendar ---------- */
function buildCalendar(container, monthLabel, highlighted, today){
  const dows = ['S','M','T','W','T','F','S'];
  const firstDow = 2; // arbitrary alignment for July 2026 mock
  const daysInMonth = 31;
  let html = `<div class="calendar-head"><span class="month">${monthLabel}</span>
    <div class="calendar-nav">
      <button onclick="showToast('Showing previous month (demo)')">&#8249;</button>
      <button onclick="showToast('Showing next month (demo)')">&#8250;</button>
    </div></div><div class="cal-grid">`;
  dows.forEach(d => html += `<div class="cal-dow">${d}</div>`);
  for(let i=0;i<firstDow;i++) html += `<div class="cal-day empty"></div>`;
  for(let d=1; d<=daysInMonth; d++){
    let cls = 'cal-day';
    if(highlighted.includes(d)) cls += ' highlight';
    if(d === today) cls += ' today';
    html += `<div class="${cls}" onclick="selectDay(${d}, this)">${d}</div>`;
  }
  container.innerHTML = html;
}
function selectDay(day, el){
  document.querySelectorAll('.cal-day').forEach(d => d.style.outline = 'none');
  el.style.outline = '2px solid var(--accent)';
  showToast(`Loaded compute cost detail for July ${day}, 2026`);
}

/* ---------- Simple decorative world dot-map ---------- */
function renderWorldDots(svg, highlightPoints = []){
  const ns = 'http://www.w3.org/2000/svg';
  const w = 480, h = 220;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.innerHTML = '';
  // Deterministic pseudo-random dot field to suggest a world map silhouette
  let seed = 42;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const blobs = [
    {cx:90,cy:70,rx:70,ry:38},{cx:70,cy:130,rx:40,ry:55},{cx:230,cy:60,rx:60,ry:34},
    {cx:250,cy:110,rx:55,ry:50},{cx:330,cy:150,rx:40,ry:30},{cx:390,cy:90,rx:70,ry:45},
    {cx:410,cy:150,rx:35,ry:35}
  ];
  for(let i=0;i<620;i++){
    const b = blobs[Math.floor(rnd()*blobs.length)];
    const ang = rnd()*Math.PI*2, rad = rnd();
    const x = b.cx + Math.cos(ang)*b.rx*rad;
    const y = b.cy + Math.sin(ang)*b.ry*rad;
    const dot = document.createElementNS(ns,'circle');
    dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1));
    dot.setAttribute('r', rnd() > 0.85 ? 1.8 : 1.1);
    dot.setAttribute('fill', 'var(--accent)');
    dot.setAttribute('opacity', (0.15 + rnd()*0.35).toFixed(2));
    svg.appendChild(dot);
  }
  highlightPoints.forEach(p => {
    const dot = document.createElementNS(ns,'circle');
    dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); dot.setAttribute('r', 4.5);
    dot.setAttribute('fill', 'var(--accent2)');
    dot.setAttribute('class','tooltip-dot');
    svg.appendChild(dot);
  });
}

/* ---------- Init on every page ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderTopbarWidgets();
});
