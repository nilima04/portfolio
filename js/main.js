// Shared behavior for every page. The site works without this file:
// it only adds the theme toggle, the mobile menu, the project filter and gentle motion.
{
  const root = document.documentElement;
  root.classList.add('js');

  // ---------- Theme toggle (remembers the choice when storage is available) ----------
  const themeBtn = document.querySelector('.theme-btn');
  const readTheme = () => { try { return localStorage.getItem('nr-theme'); } catch (e) { return null; } };
  const saveTheme = (t) => { try { localStorage.setItem('nr-theme', t); } catch (e) { /* storage blocked: fine */ } };
  const applyTheme = (t) => {
    if (t === 'dark' || t === 'light') root.dataset.theme = t;
    const isDark = root.dataset.theme === 'dark' ||
      (!root.dataset.theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(isDark));
  };
  applyTheme(readTheme());
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = themeBtn.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
      applyTheme(next);
      saveTheme(next);
    });
  }

  // ---------- Mobile menu ----------
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('site-nav');
  const closeMenu = (returnFocus) => {
    if (!menuBtn || !nav) return;
    nav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    if (returnFocus) menuBtn.focus();
  };
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      nav.classList.toggle('is-open', !open);
      menuBtn.setAttribute('aria-expanded', String(!open));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') closeMenu(true);
    });
    nav.addEventListener('focusout', (e) => {
      if (window.matchMedia('(max-width: 860px)').matches && !nav.contains(e.relatedTarget) && e.relatedTarget !== menuBtn) closeMenu(false);
    });
  }

  // ---------- Project filter (Work page) ----------
  const filterBtns = document.querySelectorAll('[data-filter]');
  const projects = document.querySelectorAll('[data-tags]');
  const status = document.getElementById('filter-status');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      let shown = 0;
      projects.forEach((p) => {
        const match = f === 'all' || p.dataset.tags.split(' ').includes(f);
        p.hidden = !match;
        if (match) shown++;
      });
      if (status) status.textContent = `Showing ${shown} ${shown === 1 ? 'project' : 'projects'}`;
    });
  });

  // ---------- Gentle reveal on scroll (skipped when the user prefers reduced motion) ----------
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = document.querySelectorAll('.reveal');
  if (!calm && 'IntersectionObserver' in window && revealEls.length) {
    root.classList.add('reveal-ready');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealObserver.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // ---------- Line chart drawn from the data table on the Position Paper page ----------
  // The chart reads the table, so you only edit the numbers in one place (the HTML table).
  const chart = document.getElementById('data-chart');
  const table = document.getElementById('data-table');
  if (chart && table) {
    const data = [...table.tBodies[0].rows]
      .map((r) => [r.cells[0]?.textContent.trim(), parseFloat(r.cells[1]?.textContent)])
      .filter((d) => d[0] && !Number.isNaN(d[1]));
    if (data.length < 2) {
      chart.innerHTML = '<p class="empty">The chart appears once the table below has at least two rows of numbers.</p>';
    } else {
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('aria-hidden', 'true'); // the table and the summary carry the same information
      chart.appendChild(svg);
      const unit = table.dataset.unit || '';
      const vals = data.map((d) => d[1]);
      const span = Math.max(...vals) - Math.min(...vals) || 1;
      const lo = Math.min(...vals) - span * 0.25, hi = Math.max(...vals) + span * 0.25;
      const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const draw = () => {
        const W = chart.clientWidth, H = chart.clientHeight;
        if (!W || !H) return;
        const small = W < 520;
        const pad = { l: small ? 48 : 64, r: 28, t: 34, b: 42 };
        const x = (i) => pad.l + (i / (data.length - 1)) * (W - pad.l - pad.r);
        const y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
        const steps = 4;
        let s = '';
        for (let k = 0; k <= steps; k++) {
          const v = lo + (k / steps) * (hi - lo);
          s += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--hair)"/>`;
          s += `<text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="13" fill="var(--muted)">${v.toFixed(1)}${esc(unit)}</text>`;
        }
        s += `<path d="${data.map((d, i) => `${i ? 'L' : 'M'}${x(i)} ${y(d[1])}`).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>`;
        data.forEach((d, i) => {
          const last = i === data.length - 1;
          if (!small || i % 2 === 0 || last) s += `<text x="${x(i)}" y="${H - 14}" text-anchor="middle" font-size="13" fill="var(--muted)">${esc(d[0])}</text>`;
          s += `<circle cx="${x(i)}" cy="${y(d[1])}" r="${last ? 7 : 5}" fill="${last ? 'var(--rani)' : 'var(--paper)'}" stroke="${last ? 'var(--rani)' : 'var(--ink)'}" stroke-width="2.5"/>`;
          if (!small || last || i === 0) s += `<text x="${x(i)}" y="${y(d[1]) - 14}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${esc(d[1])}${esc(unit)}</text>`;
        });
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        svg.innerHTML = s;
      };
      const chartObserver = new ResizeObserver(draw);
      chartObserver.observe(chart);
    }
  }

  // ---------- Footer year ----------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}
