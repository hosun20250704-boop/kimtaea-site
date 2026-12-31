const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];

// 한 쪽짜리 홈페이지 시절의 주소(#request 등)로 들어오면 새 쪽으로 보낸다
if (document.body.classList.contains('p-home')) {
  const old = { request: 'contact.html', contact: 'contact.html', teach: 'lecture.html', faq: 'lecture.html#faq', works: 'works.html', hosun: 'hosun.html', career: 'about.html#career', cert: 'about.html#cert', forum: 'about.html#award' }[location.hash.slice(1)];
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

// 의뢰서: 이 홈페이지에 저장하지 않고 메일로 넘긴다
const form = $('#rq-form');
if (form) {
  const q = i => document.getElementById('rq-' + i), to = 'hafnium72@naver.com';
  form.oninput = e => { if (e.target !== q('text')) q('out').hidden = true; };
  form.onsubmit = e => {
    e.preventDefault();
    const val = i => q(i).value.trim() || '미정', kind = $('[name=kind]:checked').value;
    const text = ['[영상제작 의뢰서]', '', '이름/기관: ' + val('name'), '답변 받을 연락처: ' + val('reply'), '영상 종류: ' + kind, '영상 길이: ' + val('len'), '화면 방향: ' + val('ratio'), '희망 완성일: ' + val('date'), '예산: ' + val('budget'), '사용할 곳: ' + val('use'), '참고 영상: ' + (q('ref').value.trim() || '없음'), '', '만들고 싶은 영상:', val('body')].join('\n');
    q('text').value = text; q('msg').textContent = '';
    q('mail').href = 'mailto:' + to + '?subject=' + encodeURIComponent('영상제작 의뢰 - ' + val('name')) + '&body=' + encodeURIComponent(text.replace(/\n/g, '\r\n'));
    q('out').hidden = false; q('done').focus();
  };
  q('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(q('text').value); q('msg').textContent = '복사했습니다. 메일에 붙여 넣어 ' + to + '으로 보내 주세요.'; }
    catch { q('text').focus(); q('text').select(); q('msg').textContent = '자동 복사가 되지 않았습니다. 선택된 글을 직접 복사해 주세요.'; }
  };
}
