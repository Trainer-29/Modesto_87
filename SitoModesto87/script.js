/* Mobile nav toggle */
const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
}

/* Theme toggle (dark/light) with persistence */
(function themeToggle(){
  const html = document.documentElement;
  const key = 'm87-theme';
  const saved = localStorage.getItem(key);
  if (saved === 'light' || saved === 'dark') html.setAttribute('data-theme', saved);
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  btn.addEventListener('click', ()=>{
    const current = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', current);
    localStorage.setItem(key, current);
  });
})();

/* Intersection Observer for reveal animations (micro-interactions) */
(function revealOnScroll(){
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || !els.length) {
    els.forEach(el=>el.classList.add('in')); return;
  }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.18 });
  els.forEach(el=>io.observe(el));
})();

/* Parallax background on social section */
(function parallax(){
  const section = document.querySelector('.parallax');
  const bg = document.querySelector('.parallax-bg');
  if (!section || !bg) return;
  function onScroll(){
    const rect = section.getBoundingClientRect();
    const vpH = window.innerHeight || document.documentElement.clientHeight;
    const offset = (vpH - rect.top) * 0.06;
    bg.style.transform = `translate3d(0, ${offset}px, 0)`;
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* Particles background (hero pallini animati) */
(function particles(){
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, points = [], rafId = 0;
  const DPR = Math.max(1, Math.floor(window.devicePixelRatio || 1));
  const MAX_POINTS = 110;

  function resize(){
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * DPR; canvas.height = h * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function rand(a,b){ return a + Math.random()*(b-a); }
  function init(){
    points = new Array(MAX_POINTS).fill(0).map(()=>({
      x: rand(0,w), y: rand(0,h),
      vx: rand(-0.35,0.35), vy: rand(-0.35,0.35),
      r: rand(1.2,2.6), o: rand(0.3,0.75)
    }));
  }
  function step(){
    ctx.clearRect(0,0,w,h);
    for (const p of points){
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = w+20; if (p.x > w+20) p.x = -20;
      if (p.y < -20) p.y = h+20; if (p.y > h+20) p.y = -20;

      // glow dot
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 24);
      g.addColorStop(0, `rgba(108,242,255,${p.o})`);
      g.addColorStop(1, 'rgba(108,242,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r*10, 0, Math.PI*2); ctx.fill();

      // subtle link lines
      for (let j = 0; j < 2; j++){
        const q = points[(Math.floor(p.x + p.y + j) + j*7) % points.length];
        const dx = p.x - q.x, dy = p.y - q.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 120){
          ctx.strokeStyle = `rgba(108,242,255,${0.05 * (120-dist)/120})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
    rafId = requestAnimationFrame(step);
  }
  const ro = new ResizeObserver(()=>{ resize(); init(); });
  ro.observe(canvas);
  resize(); init(); step();

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cancelAnimationFrame(rafId); ctx.clearRect(0,0,w,h);
  }
})();

/* Countdown live serali (lun-ven, 21:30) */
(function countdown(){
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');
  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  function isWeekend(d){ const day = d.getDay(); return day === 0 || day === 6; }

  function nextLive(now){
    const target = new Date(now);
    target.setHours(21,30,0,0); // live serali 21:30
    const day = now.getDay();
    if (day === 6) target.setDate(target.getDate() + 2);
    if (day === 0) target.setDate(target.getDate() + 1);
    if (target <= now || isWeekend(target)) {
      do { target.setDate(target.getDate() + 1); } while (isWeekend(target));
      target.setHours(21,30,0,0);
    }
    return target;
  }

  function tick(){
    const now = new Date();
    const tgt = nextLive(now);
    const diff = Math.max(0, tgt - now);
    const d = Math.floor(diff / (1000*60*60*24));
    const h = Math.floor((diff % (1000*60*60*24)) / (1000*60*60));
    const m = Math.floor((diff % (1000*60*60)) / (1000*60));
    const s = Math.floor((diff % (1000*60)) / 1000);
    daysEl.textContent = d; hoursEl.textContent = h; minsEl.textContent = m; secsEl.textContent = s;
  }
  tick();
  setInterval(tick, 1000);
})();

/* Button micro-glow follow cursor */
document.querySelectorAll('.btn').forEach(btn => {
  let glow = btn.querySelector('.btn-glow');
  if (!glow) { glow = document.createElement('span'); glow.className = 'btn-glow'; btn.appendChild(glow); }
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    glow.style.background = `radial-gradient(80px 80px at ${x}px ${y}px, rgba(255,255,255,.35), transparent 60%)`;
  });
  btn.addEventListener('mouseleave', () => { glow.style.background = 'none'; });
});

/* Tilt 3D cards */
document.querySelectorAll('.tilt').forEach(card => {
  let rect;
  card.addEventListener('mouseenter', () => rect = card.getBoundingClientRect());
  card.addEventListener('mousemove', (e) => {
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const rx = ((y/rect.height) - 0.5) * -6;
    const ry = ((x/rect.width) - 0.5) * 6;
    card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

/* Super switch campionati: underline morph + ring burst + panel toggle */
(function superSwitch(){
  const switchBtns = document.querySelectorAll('.super-switch .switch-btn');
  const underline = document.querySelector('.super-switch .switch-underline');
  const ring = document.querySelector('.super-switch .switch-ring');
  const panels = document.querySelectorAll('.panel');
  if (!switchBtns.length || !underline || !ring || !panels.length) return;

  function moveUnderlineTo(btn){
    const rect = btn.getBoundingClientRect();
    const parentRect = btn.parentElement.getBoundingClientRect();
    const left = rect.left - parentRect.left + 4;
    underline.style.width = rect.width + 8 + 'px';
    underline.style.left = left + 'px';
  }

  function burstAt(btn){
    const rect = btn.getBoundingClientRect();
    const parentRect = btn.parentElement.getBoundingClientRect();
    const cx = rect.left - parentRect.left + rect.width/2;
    const cy = rect.top - parentRect.top + rect.height/2;
    ring.style.left = (cx - 15) + 'px';
    ring.style.top = (cy - 15) + 'px';
    ring.style.boxShadow = '0 0 0 0 rgba(108,242,255,.55)';
    void ring.offsetWidth; // reflow
    ring.style.boxShadow = '0 0 0 22px rgba(108,242,255,0)';
  }

  function activatePanel(id){
    panels.forEach(p => p.classList.remove('active'));
    const panel = document.getElementById(id);
    if (panel) panel.classList.add('active');
  }

  switchBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      switchBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
      moveUnderlineTo(btn); burstAt(btn);
      const panelId = btn.getAttribute('aria-controls');
      activatePanel(panelId);
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
        const idx = Array.from(switchBtns).indexOf(btn);
        const nextIdx = e.key === 'ArrowRight' ? (idx+1)%switchBtns.length : (idx-1+switchBtns.length)%switchBtns.length;
        switchBtns[nextIdx].focus();
      }
    });
  });

  const initialActive = document.querySelector('.super-switch .switch-btn.active');
  if (initialActive) moveUnderlineTo(initialActive);
})();
