// Every iteration of the picture, as prints.
//
// The post carries an empty <div class="jx" data-base="media/explore/">. Where the blog shows its
// desk (a window wider than a phone's) this lifts that block off the sheet and lays it on the desk
// below the page: one large print of the iteration in hand, a print for every stage fanned out
// beside it by chapter, and a slip of paper that says what the print is (its stage, the note behind
// it, when it was rendered and what had been spent by then) and carries the slider and the buttons.
// On a phone, where the sheet fills the screen and there is no desk, the same things stand in the
// page, one under the other, with the chapters as words.
//
// Nothing here changes size once it is laid out, so choosing a chapter or a stage never moves the
// page (the sheet is drawn by a program that would have to draw it again).
//
// Pictures are fetched as they are asked for. A sheet of tiny ones (thumbs.jpg) stands in at once
// while each loads, so dragging the slider always shows something. The blog's loupe reads any
// picture and the desk itself; each picture here names a larger copy for it in data-loupe, and
// the Loupe button sets the glass down on the heart.
(() => {
  const root = document.querySelector('.jx');
  if (!root) return;
  const base = root.dataset.base || 'media/explore/';
  const html = document.documentElement;
  const scene = document.querySelector('.scene');
  const leaf = scene && scene.querySelector('.leaf');

  const style = document.createElement('style');
  style.textContent = `
.jx{--jx-ink:var(--ink,#2b211a);--jx-verm:var(--verm,#b4301d);--jx-blue:var(--indigo,#2b3f6e);--cw:clamp(64px,5.4vw,96px);--ch:calc(var(--cw) * 4 / 3);box-sizing:border-box;margin:0;color:var(--jx-ink);font-family:"Stonebrook",Georgia,serif;font-size:19px;line-height:1.4;-webkit-tap-highlight-color:transparent}
.jx *,.jx *::before,.jx *::after{box-sizing:border-box}
.jx button{margin:0;font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
.jx button:focus-visible,.jx-range:focus-visible{outline:2px solid var(--jx-blue);outline-offset:3px}

/* the print in hand */
.jx-hero{position:relative;flex:none;width:var(--hero-w)}
.jx-print{position:relative}
.jx-pic{position:relative;aspect-ratio:3/4;background-color:#2b211a;background-repeat:no-repeat;overflow:hidden}
.jx-img{position:absolute;inset:0;display:block;width:100%;height:100%;opacity:0}
.jx-img.on{opacity:1}
.jx .jx-step{position:absolute;top:0;bottom:0;width:20%;padding:0;border:0;border-radius:0;background:none;color:#f4ead6;font:38px/1 Georgia,serif;opacity:0;text-shadow:0 1px 6px rgba(0,0,0,.75)}
.jx .jx-prev{left:0;text-align:left;padding-left:22px}
.jx .jx-next{right:0;text-align:right;padding-right:22px}
.jx-hero:hover .jx-step,.jx .jx-step:focus-visible{opacity:.9}
html.inspecting .jx .jx-step{display:none}
html.inspecting .jx-pic{cursor:zoom-in}
.jx-flag{position:absolute;left:20px;top:20px;padding:1px 10px 2px;background:#e1d4ba;color:var(--jx-ink);font-style:italic;font-size:17px;box-shadow:0 1px 2px rgba(6,3,1,.6),2px 4px 8px rgba(6,3,1,.4);transform:rotate(-1.5deg);pointer-events:none}

/* the slip that says what it is */
.jx-slip{position:relative;width:100%}
.jx-chapter{margin:0 0 3px;font-size:17px;line-height:1.2}
.jx .jx-title{margin:0 0 12px;padding:0;font:400 34px/1.1 "Stonebrook Roman","Stonebrook",Georgia,serif;letter-spacing:.03em;color:var(--jx-verm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jx-note{margin:0 0 14px;font-style:italic;font-size:19px;line-height:1.36;height:calc(3 * 1.36em);overflow:hidden}
.jx-facts{display:flex;justify-content:space-between;gap:14px;margin:0 0 2px;font-size:16px;line-height:1.3;white-space:nowrap;font-variant-numeric:tabular-nums}
.jx-range{display:block;width:100%;height:30px;margin:0;background:transparent;-webkit-appearance:none;appearance:none;cursor:pointer}
.jx-range::-webkit-slider-runnable-track{height:2px;background:var(--jx-ink);opacity:.75}
.jx-range::-moz-range-track{height:2px;background:var(--jx-ink);opacity:.75}
.jx-range::-webkit-slider-thumb{-webkit-appearance:none;width:13px;height:24px;margin-top:-11px;background:var(--jx-verm);border:0;border-radius:2px}
.jx-range::-moz-range-thumb{width:13px;height:24px;background:var(--jx-verm);border:0;border-radius:2px}
.jx-marks{position:relative;height:8px;margin:-6px 6px 12px;pointer-events:none}
.jx-marks i{position:absolute;top:0;width:1.5px;height:8px;background:var(--jx-ink);opacity:.55}
.jx-tools{display:flex;flex-wrap:wrap;gap:8px}
.jx .jx-tools button{min-height:36px;padding:2px 12px;border:1.5px solid var(--jx-ink);border-radius:3px;background:none;font-size:17px;line-height:1.2;user-select:none;-webkit-user-select:none}
.jx .jx-tools button:hover{background:rgba(43,33,26,.08)}
.jx .jx-tools button[aria-pressed="true"]{background:var(--jx-ink);color:#e9dfc4}
.jx .jx-tools .jx-play{min-width:4.2em}
.jx-chapters{display:none}
.jx .jx-word{padding:3px 0;border:0;border-bottom:1.5px solid transparent;border-radius:0;background:none;color:var(--jx-blue);font-size:17px;min-height:34px}
.jx .jx-word[aria-pressed="true"]{color:var(--jx-verm);border-bottom-color:currentColor}

/* a print for every stage, fanned by chapter */
.jx-fan{--mid:calc((var(--n) - 1) / 2);flex:none;width:min(100%,calc(var(--cw) + (var(--n) - 1) * var(--cw) * .43))}
.jx-hand{position:relative;height:calc(var(--ch) + 26px + var(--mid) * var(--mid) * 1.1px)}
.jx .jx-card{--off:calc(var(--i) - (var(--n) - 1) / 2);position:absolute;bottom:4px;left:calc(var(--i) / max(1, var(--n) - 1) * (100% - var(--cw)));z-index:var(--i);width:var(--cw);height:var(--ch);padding:0;border:3px solid #dfd2b7;border-radius:1px;background-color:#dfd2b7;box-shadow:0 1px 2px rgba(6,3,1,.6),3px 6px 10px rgba(6,3,1,.42);transform-origin:50% 100%;transform:translateY(calc(var(--up,0px) + (var(--off) * var(--off) - var(--mid) * var(--mid)) * 1.1px)) rotate(calc(var(--off) * 2.2deg));transition:transform .16s ease-out}
.jx .jx-card:hover,.jx .jx-card:focus-visible{--up:-10px}
.jx-card img{display:block;width:100%;height:100%;pointer-events:none}
.jx .jx-card[aria-pressed="true"]{--up:-18px;border-color:#efe4cb;background-color:#efe4cb;box-shadow:0 0 0 2px var(--jx-verm),0 1px 2px rgba(6,3,1,.6),4px 10px 16px rgba(6,3,1,.5)}
.jx .jx-tab{display:inline-block;margin:8px 0 0 2px;padding:1px 10px 2px;border:0;border-radius:0;background:#ddd0b4;font-size:16px;line-height:1.25;box-shadow:0 1px 2px rgba(6,3,1,.6),2px 4px 7px rgba(6,3,1,.4);transform:rotate(-1.2deg)}
.jx-fan:nth-child(even) .jx-tab{transform:rotate(.9deg)}
.jx-fan.now .jx-tab{color:var(--jx-verm)}

/* ---- in the page (a phone, or anywhere without the desk): one under the other ---- */
.jx-page{display:flex;flex-direction:column;gap:14px;--hero-w:100%}
.jx-page .jx-wing{display:contents}
.jx-page .jx-hero{order:0}
.jx-page .jx-slip{order:1}
.jx-page .jx-fan,.jx-page .jx-chapter{display:none}
.jx-page .jx-chapters{display:flex;flex-wrap:wrap;gap:0 16px;margin:0 0 6px}
.jx-page .jx-pic{outline:1px solid rgba(43,33,26,.48);outline-offset:3px;box-shadow:0 0 0 .5px rgba(43,33,26,.28),0 1px 4px rgba(48,34,20,.12)}
.jx-page .jx-title{font-size:28px}
.jx-page .jx-flag{left:8px;top:8px}
.jx-page .jx-prev{padding-left:10px}
.jx-page .jx-next{padding-right:10px}

/* ---- on the desk, below the sheet ---- */
.jx-desk{position:relative;z-index:1;display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:30px 28px;min-height:100vh;padding:30px clamp(18px,2.4vw,44px) 64px;--hero-w:min(100% - 24px,calc((100vh - 96px) * .75))}
.jx-desk .jx-wing{display:contents}
.jx-desk .jx-hero{order:0;margin:0 max(0px,calc((100% - var(--hero-w) - 24px) / 2))}
.jx-desk .jx-slip{order:1;max-width:520px;margin:0 max(0px,calc((100% - 520px) / 2))}
.jx-desk .jx-fan{order:2}
.jx-desk .jx-print,.jx-desk .jx-slip{background-color:#d8cab0;background-image:linear-gradient(154deg,#e1d4ba 0%,#d7c9ad 54%,#c9b999 100%);box-shadow:inset 0 0 18px rgba(84,58,32,.10),inset 0 1px 0 rgba(255,249,234,.38),inset 1px 0 0 rgba(255,249,234,.24),inset 0 -1px 0 rgba(48,32,18,.28),inset -1px 0 0 rgba(48,32,18,.22),0 1px 2px rgba(6,3,1,.64),4px 8px 16px rgba(6,3,1,.50),11px 20px 36px rgba(5,2,1,.34)}
.jx-desk .jx-print{padding:12px}
.jx-desk .jx-slip{padding:20px 24px 20px;transform:rotate(-.6deg)}
@media (min-width:1180px) and (min-height:600px){
  .jx-desk{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);column-gap:clamp(24px,2.6vw,46px);padding-bottom:30px;--hero-w:min(calc((100vh - 60px) * .75),calc(100vw - 860px))}
  .jx-desk .jx-wing{display:flex;flex-wrap:wrap;align-content:flex-start;align-items:flex-start;gap:20px 26px;min-width:0}
  .jx-desk .jx-hero,.jx-desk .jx-slip{margin:0}
  .jx-desk .jx-slip{max-width:430px;margin-bottom:10px}
  .jx-desk .jx-wing.before{padding-top:8px}
}
@media (hover:none){.jx .jx-step{opacity:.5}.jx .jx-tools button{min-height:42px}.jx .jx-word{min-height:40px}}
@media (prefers-reduced-motion:no-preference){.jx-img{transition:opacity .12s linear}}
@media (prefers-reduced-motion:reduce){.jx .jx-card{transition:none}}
`;
  document.head.appendChild(style);

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const button = (cls, text, label) => {
    const b = el('button', cls, text);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    return b;
  };
  const file = (i) => `${base}${String(i + 1).padStart(3, '0')}.webp`;
  const large = (i) => `${base}full/${String(i + 1).padStart(3, '0')}.avif`;

  // ---- everything that takes room, before any data has come ---------------------------------
  const before = el('div', 'jx-wing before'), after = el('div', 'jx-wing after');
  const slip = el('section', 'jx-slip');
  slip.setAttribute('data-loupe-paper', '');   // (the blog's loupe draws paper it is told of: pictures.js)
  slip.setAttribute('aria-label', 'Every iteration of the picture');
  const words = el('div', 'jx-chapters');
  words.setAttribute('role', 'group');
  words.setAttribute('aria-label', 'Chapters');
  const chapter = el('p', 'jx-chapter', ' ');
  const title = el('h3', 'jx-title', ' ');
  const note = el('p', 'jx-note');
  const facts = el('p', 'jx-facts', ' ');
  const range = el('input', 'jx-range');
  range.type = 'range';
  range.min = 1;
  range.max = 2;
  range.step = 1;
  range.setAttribute('aria-label', 'Iteration');
  const marks = el('div', 'jx-marks');
  marks.setAttribute('aria-hidden', 'true');
  const tools = el('div', 'jx-tools');
  const play = button('jx-play', 'Play');
  const cmp = button('jx-cmp', 'Hold for the finished picture');
  const loupe = button('jx-loupe', 'Loupe');
  loupe.hidden = true;
  tools.append(play, cmp, loupe);
  slip.append(words, chapter, title, note, facts, range, marks, tools);

  const hero = el('div', 'jx-hero');
  const print = el('div', 'jx-print');
  const pic = el('div', 'jx-pic');
  const img = el('img', 'jx-img');
  img.decoding = 'sync';
  img.draggable = false;
  img.alt = '';
  const flag = el('span', 'jx-flag');
  flag.hidden = true;
  const prev = button('jx-step jx-prev', '‹', 'Previous iteration');
  const next = button('jx-step jx-next', '›', 'Next iteration');
  pic.append(img);
  print.append(pic, flag);
  hero.append(print, prev, next);
  after.append(slip);
  root.append(before, hero, after);

  // On a screen with a desk the prints lie on it, below the sheet; on a small one, in the page.
  const home = document.createComment('the prints');
  root.before(home);
  const holder = root.parentElement;
  const wide = matchMedia('(min-width: 701px)');
  function place() {
    const onDesk = !!(scene && leaf && wide.matches);
    if (onDesk && root.parentNode !== scene) scene.append(root);
    if (!onDesk && root.parentNode === scene) home.after(root);
    if (holder && holder.classList.contains('raw') && holder.children.length <= (onDesk ? 0 : 1)) holder.hidden = onDesk;
    root.classList.toggle('jx-desk', onDesk);
    root.classList.toggle('jx-page', !onDesk);
    window.dispatchEvent(new Event('scriptorium-layout'));
  }
  place();
  root.hidden = false;
  wide.addEventListener('change', place);

  fetch(base + 'data.json').then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then(build).catch(() => {
    note.textContent = 'The pictures could not be loaded.';
  });

  function build(d) {
    const n = d.n, last = n - 1;
    let at = -1, peeking = false, playing = 0, want = 0;
    const ends = d.tracks.map((t, k) => (k + 1 < d.tracks.length ? d.tracks[k + 1].from : n) - 1);

    pic.style.backgroundImage = `url(${base}thumbs.jpg)`;
    pic.style.backgroundSize = `${d.cols * 100}% ${d.rows * 100}%`;
    img.width = d.w;
    img.height = d.h;
    range.max = n;
    d.chapters.slice(1).forEach((c) => {
      const m = el('i');
      m.style.left = `${(c.from / last) * 100}%`;
      marks.append(m);
    });

    // the chapters as words (in the page), and as fanned hands of prints (on the desk)
    const wordEls = d.chapters.map((c) => {
      const b = button('jx-word', c.t);
      b.addEventListener('click', () => { stop(); show(c.from); });
      words.append(b);
      return b;
    });
    const cards = [];
    const fans = d.chapters.map((c, k) => {
      const mine = d.tracks.map((t, j) => [t, j]).filter(([t]) => t.c === k);
      const fan = el('div', 'jx-fan');
      fan.style.setProperty('--n', mine.length);
      const hand = el('div', 'jx-hand');
      mine.forEach(([t, j], i) => {
        const card = button('jx-card', '', `${t.t}, in ${c.t}`);
        card.title = t.t;
        card.style.setProperty('--i', i);
        const face = el('img');
        face.alt = '';
        face.draggable = false;
        face.src = `${base}stages/${String(j + 1).padStart(2, '0')}.jpg`;
        face.dataset.loupe = file(ends[j]);
        card.append(face);
        card.addEventListener('click', () => { stop(); show(ends[j]); });
        cards[j] = card;
        hand.append(card);
      });
      const tab = button('jx-tab', c.t, `${c.t}: from its first picture`);
      tab.setAttribute('data-loupe-paper', '');
      tab.addEventListener('click', () => { stop(); show(c.from); });
      fan.append(hand, tab);
      return fan;
    });
    // the story runs down the left of the print in hand; the last chapter lies under the slip, on the right
    fans.forEach((fan, k) => (k < fans.length - 1 ? before : after).append(fan));

    // A few pictures are held decoded, so stepping back and forth and playing never blink.
    const kept = new Map();
    function hold(i) {
      let im = kept.get(i);
      if (im) kept.delete(i);
      else {
        im = new Image();
        im.decoding = 'async';
        im.src = file(i);
      }
      kept.set(i, im);
      if (kept.size > 14) kept.delete(kept.keys().next().value);
      return im;
    }
    const label = (i) => {
      const t = d.tracks[d.frames[i][0]];
      return `${d.chapters[t.c].t}: ${t.t}`;
    };

    function paint(i, peek) {
      const f = d.frames[i], t = d.tracks[f[0]];
      // the tiny picture at once, the real one as soon as it has loaded
      pic.style.backgroundPosition = `${((i % d.cols) / (d.cols - 1)) * 100}% ${(Math.floor(i / d.cols) / (d.rows - 1)) * 100}%`;
      const token = ++want;
      if (img.dataset.at !== String(i)) {
        const im = hold(i);
        const put = () => {
          if (token !== want) return;
          img.src = im.src;
          img.dataset.at = String(i);
          img.dataset.loupe = large(i);
          img.alt = `Iteration ${i + 1} of ${n}. ${label(i)}.`;
          img.classList.add('on');
        };
        if (im.complete && im.naturalWidth) put();
        else {
          img.classList.remove('on');
          im.addEventListener('load', put, { once: true });
        }
      }
      flag.hidden = !peek;
      if (peek) return;
      chapter.textContent = d.chapters[t.c].t;
      title.textContent = t.t;
      note.textContent = t.note;
      facts.replaceChildren(el('span', '', `${i + 1} of ${n}`), el('span', '', f[1]), el('span', '', `$${f[2]} spent`));
      range.value = i + 1;
      range.setAttribute('aria-valuetext', `${i + 1} of ${n}, ${label(i)}`);
      wordEls.forEach((b, k) => b.setAttribute('aria-pressed', String(k === t.c)));
      fans.forEach((fan, k) => fan.classList.toggle('now', k === t.c));
      cards.forEach((card, j) => card.setAttribute('aria-pressed', String(j === f[0])));
    }

    function show(i) {
      at = Math.max(0, Math.min(last, i));
      paint(at, false);
      for (const k of [at + 1, at + 2, at - 1]) if (k >= 0 && k < n) hold(k);
      hold(at);
    }
    const step = (by) => { stop(); show(at + by); };

    function stop() {
      if (!playing) return;
      clearTimeout(playing);
      playing = 0;
      play.textContent = 'Play';
      play.setAttribute('aria-pressed', 'false');
    }
    function tick() {
      if (at >= last) { stop(); return; }
      // wait for the next picture before moving on, so playing never shows a gap
      const im = hold(at + 1);
      const go = () => { if (playing) { show(at + 1); playing = setTimeout(tick, 150); } };
      if (im.complete) go();
      else {
        im.addEventListener('load', go, { once: true });
        im.addEventListener('error', go, { once: true });
      }
    }
    play.addEventListener('click', () => {
      if (playing) { stop(); return; }
      if (at >= last) show(0);
      play.textContent = 'Pause';
      play.setAttribute('aria-pressed', 'true');
      playing = setTimeout(tick, 150);
    });

    range.addEventListener('input', () => { stop(); show(Number(range.value) - 1); });
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    root.addEventListener('keydown', (e) => {
      if (e.target === range || e.altKey || e.metaKey || e.ctrlKey || html.classList.contains('inspecting')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });

    // hold to see the finished picture in place of this one
    flag.textContent = 'the finished picture';
    const peek = (on) => {
      if (on === peeking) return;
      peeking = on;
      cmp.setAttribute('aria-pressed', String(on));
      paint(on ? last : at, on);
    };
    cmp.addEventListener('pointerdown', (e) => { stop(); cmp.setPointerCapture(e.pointerId); peek(true); });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) cmp.addEventListener(type, () => peek(false));
    cmp.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); stop(); peek(true); } });
    cmp.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') peek(false); });
    cmp.addEventListener('contextmenu', (e) => e.preventDefault());

    // The page's loupe, where the page has one.
    const syncLoupe = () => {
      loupe.hidden = !(html.classList.contains('can-inspect') && html.classList.contains('reader-tools'));
      loupe.setAttribute('aria-pressed', String(html.classList.contains('inspecting')));
    };
    loupe.addEventListener('click', () => {
      if (html.classList.contains('inspecting')) {
        window.dispatchEvent(new CustomEvent('scriptorium-inspect', { detail: { close: true } }));
        return;
      }
      stop();
      // on the heart: a little above the middle of the picture
      const r = pic.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent('scriptorium-inspect', { detail: { x: r.left + r.width * 0.5, y: r.top + r.height * 0.405, from: loupe } }));
    });
    new MutationObserver(syncLoupe).observe(html, { attributes: true, attributeFilter: ['class'] });
    syncLoupe();

    show(last);
  }
})();
