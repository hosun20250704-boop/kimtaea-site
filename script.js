const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];

// 한 쪽짜리 홈페이지 시절의 주소(#request 등)로 들어오면 새 쪽으로 보낸다
if (document.body.classList.contains('p-home')) {
  const old = { request: 'contact.html', contact: 'contact.html', teach: 'lecture.html', faq: 'lecture-org.html#faq', works: 'works.html', hosun: 'hosun.html', career: 'about.html#career', cert: 'about.html#cert', forum: 'about.html#award' }[location.hash.slice(1)];
  if (old) location.replace(old);
}

// 휴대폰 메뉴
const mb = $('.mbtn'), nav = $('.top nav');
mb.onclick = () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); mb.textContent = o ? '닫기' : '메뉴'; };

// 첫 화면: 가리킨 장면이 넓어진다. 손가락으로는 한 번 누르면 넓어지고 다시 누르면 이동한다
const cuts = $$('.cut');
const open = c => cuts.forEach(x => x.classList.toggle('on', x === c));
cuts.forEach(c => {
  c.onpointerenter = e => { if (e.pointerType === 'mouse') open(c); };
  c.onfocus = () => { if (c.matches(':focus-visible')) open(c); };
  c.onclick = e => { if (!c.classList.contains('on')) { e.preventDefault(); open(c); } };
});

// 소리 없는 배경 영상: 화면에 보일 때만 재생하고, 멈출 수 있다
const loops = $$('video[data-loop]'), stop = $('[data-stop]');
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
const seen = new IntersectionObserver(es => es.forEach(e => { e.target.seen = e.isIntersecting; run(e.target); }), { rootMargin: '100px' });
const run = v => { if (v.seen && !paused) v.play().catch(() => {}); else v.pause(); };
loops.forEach(v => { v.muted = true; seen.observe(v); });
const label = () => { if (stop) stop.textContent = paused ? '장면 움직이기' : '장면 멈추기'; };
if (stop) stop.onclick = () => { paused = !paused; label(); loops.forEach(run); };
label();

// 영상과 증서를 크게 보기
const box = $('dialog');
if (box) {
  const stage = $('figure', box), cap = $('span', box);
  $$('[data-video],[data-photo]').forEach(b => b.onclick = () => {
    const isV = 'video' in b.dataset, n = document.createElement(isV ? 'video' : 'img');
    n.src = isV ? b.dataset.video : b.dataset.photo;
    if (isV) { n.controls = n.autoplay = n.playsInline = true; n.setAttribute('aria-label', b.dataset.cap); } else n.alt = b.dataset.cap;
    stage.replaceChildren(n); cap.textContent = b.dataset.cap; box.showModal();
  });
  $('button', box).onclick = () => box.close();
  box.onclick = e => { if (e.target === box) box.close(); };
  box.onclose = () => stage.replaceChildren();
}

// 장면 넘겨 보기
$$('[data-go]').forEach(b => b.onclick = () => { const s = document.getElementById(b.dataset.for); s.scrollBy({ left: +b.dataset.go * s.clientWidth * .7, behavior: 'smooth' }); });

// 기간이 지난 안내는 숨긴다 (data-until 날짜까지 보인다)
const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
$$('[data-until]').forEach(n => { if (today > n.dataset.until) n.hidden = true; });

// 의뢰서(영상 제작, 강의): 이 홈페이지에 저장하지 않고 메일로 넘긴다
const form = $('#rq-form');
if (form) {
  const q = i => document.getElementById('rq-' + i), to = 'hafnium72@naver.com', kind = form.dataset.kind;
  const picked = f => $$('input:checked', f).map(i => i.value).join(', ');
  const warn = $('.warn', form);
  form.oninput = e => { if (e.target !== q('text')) q('out').hidden = true; if (warn && picked(warn.parentNode)) warn.hidden = true; };
  form.onsubmit = e => {
    e.preventDefault();
    if (warn && !picked(warn.parentNode)) { warn.hidden = false; $('input', warn.parentNode).focus(); return; }
    const lines = $$('[data-l]', form).map(f => {
      const v = (f.tagName === 'FIELDSET' ? picked(f) : f.value.trim()) || '미정';
      return 'block' in f.dataset ? `\n${f.dataset.l}:\n${v}\n` : `${f.dataset.l}: ${v}`;
    });
    const text = [`[${kind}서]`, '', ...lines].join('\n').trim();
    q('text').value = text; q('msg').textContent = '';
    q('mail').href = `mailto:${to}?subject=${encodeURIComponent(kind + ' - ' + q('name').value.trim())}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
    q('out').hidden = false; q('done').focus();
  };
  q('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(q('text').value); q('msg').textContent = `복사했습니다. 메일에 붙여 넣어 ${to}으로 보내 주세요.`; }
    catch { q('text').focus(); q('text').select(); q('msg').textContent = '자동 복사가 되지 않았습니다. 선택된 글을 직접 복사해 주세요.'; }
  };
}

// 제목 글씨의 빛: 마우스를 따라, 휴대폰에서는 화면을 넘기는 만큼 움직인다
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const heads = $$('.d3').map(s => s.parentNode), live = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => live[e.isIntersecting ? 'add' : 'delete'](e.target)));
  heads.forEach(h => io.observe(h));
  let px = null, py = 0, due = false;
  const light = () => { due = false; live.forEach(h => {
    const y = h.getBoundingClientRect().top / innerHeight;
    h.style.setProperty('--gx', (px === null ? 100 - y * 100 : 100 - px * 100).toFixed(1) + '%');
    if (px !== null && h.tagName === 'H1') { h.style.setProperty('--ry', ((px - .5) * 9).toFixed(2) + 'deg'); h.style.setProperty('--rx', ((.5 - py) * 6).toFixed(2) + 'deg'); }
  }); };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(light); } };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth; py = e.clientY / innerHeight; ask(); } }, { passive: true });
  addEventListener('scroll', ask, { passive: true });
}
