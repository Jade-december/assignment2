/* 唱片页交互：点封套展开感悟；把唱片拖到俯视唱机上就播放（文章 front matter 写了 audio 的会真的出声），
   点「抬起唱臂」暂停、再点「放下唱臂」接着放；也能把唱片从唱机拖回唱片架。
   没有 audio 的唱片保持可视化播放（转盘旋转 + 唱臂落下 + 计时）。 */
(function () {
  'use strict';
  if (window.__recordPlayerReady) return;
  window.__recordPlayerReady = true;

  var drag = null, tick = null, seconds = 0, audio = null, audioFailed = false;
  var loadedDisc = null; // 当前放在唱机上的那张唱片（唱片架里的原件）
  var current = null;    // 当前唱片：{ song, src }
  var playing = false;   // 唱机是否在转（播放中）
  var visualStart = 0;   // 无音频时，本段开始走的时刻（毫秒）

  function pad(n) { return String(n).padStart(2, '0'); }
  function fmt(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    return pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
  }

  function setNow(title, sec) {
    var t = document.getElementById('np-title');
    var s = document.getElementById('np-time');
    if (t) t.textContent = title || '还没有放唱片';
    if (s) s.textContent = fmt(sec);
  }
  function setLabel(text) {
    var el = document.querySelector('.now-playing .np-label');
    if (el) el.textContent = text;
  }
  function setButton(text, paused) {
    var btn = document.getElementById('stop-btn');
    if (!btn) return;
    btn.textContent = text;
    if (paused) btn.classList.add('is-paused');
    else btn.classList.remove('is-paused');
  }
  function getTurntable() { return document.getElementById('turntable'); }
  function clearTick() { if (tick) { clearInterval(tick); tick = null; } }

  function stopAudio() {
    var old = audio;
    audio = null;
    audioFailed = false;
    if (old) {
      try { old.pause(); old.removeAttribute('src'); old.load(); } catch (e) {}
    }
  }

  /* 当前放到第几秒：有音频读 currentTime，没有音频读秒表 */
  function currentSeconds() {
    if (audio && !audioFailed) return audio.currentTime || 0;
    return seconds + (playing ? (Date.now() - visualStart) / 1000 : 0);
  }

  function startTick() {
    clearTick();
    tick = setInterval(function () {
      if (!current || !playing) return;
      if (audio && !audioFailed) {
        if (!audio.paused) setNow(current.song, audio.currentTime);
      } else {
        setNow(current.song, currentSeconds());
      }
    }, 250);
  }

  /* 把一首歌放上唱机，从头开始放 */
  function play(song, src) {
    var tt = getTurntable();
    if (!tt) return;
    clearTick();
    stopAudio();
    current = { song: song || '', src: src || '' };
    playing = true;
    seconds = 0;
    visualStart = Date.now();
    tt.classList.add('has-disc');
    tt.classList.add('playing');
    setNow(current.song, 0);
    setLabel('正在播放');
    setButton('抬起唱臂', false);
    if (current.src) {
      var a = new Audio(current.src);
      audio = a;
      a.loop = true;
      a.preload = 'auto';
      /* 音频加载失败或被浏览器拦下：退回纯计时，界面照常转 */
      a.addEventListener('error', function () { if (audio === a) audioFailed = true; });
      var p = a.play();
      if (p && p.catch) p.catch(function () { if (audio === a) audioFailed = true; });
    }
    startTick();
  }

  /* 抬起唱臂：暂停，唱片留在唱机上 */
  function pausePlayback() {
    if (!current || !playing) return;
    seconds = currentSeconds();
    playing = false;
    if (audio && !audioFailed) { try { audio.pause(); } catch (e) {} }
    var tt = getTurntable();
    if (tt) tt.classList.remove('playing');
    setLabel('已暂停');
    setButton('放下唱臂', true);
  }

  /* 放下唱臂：从刚才停的地方接着放 */
  function resumePlayback() {
    if (!current || playing) return;
    playing = true;
    visualStart = Date.now();
    var tt = getTurntable();
    if (tt) tt.classList.add('playing');
    if (audio && !audioFailed) {
      var a = audio;
      var p = a.play();
      if (p && p.catch) p.catch(function () { if (audio === a) audioFailed = true; });
    }
    setLabel('正在播放');
    setButton('抬起唱臂', false);
  }

  /* 把唱机清空、复位 */
  function stopAll() {
    playing = false;
    current = null;
    clearTick();
    stopAudio();
    seconds = 0;
    var tt = getTurntable();
    if (tt) tt.classList.remove('playing', 'has-disc');
    setNow(null, 0);
    setLabel('正在播放');
    setButton('抬起唱臂', false);
  }

  /* 把唱片放回唱片架 */
  function putBack(disc) {
    if (disc) disc.classList.remove('is-lifted');
    if (loadedDisc === disc) loadedDisc = null;
    stopAll();
  }

  /* 把唱片放上唱机；若唱机上已有别的唱片，先让它归位 */
  function putOn(disc, song, src) {
    if (loadedDisc && loadedDisc !== disc) loadedDisc.classList.remove('is-lifted');
    loadedDisc = disc;
    if (disc) disc.classList.add('is-lifted');
    play(song, src);
  }

  /* 打开感悟阅读浮层：把封套里的内容搬进放大的信纸 */
  function openReader(sleeve) {
    var modal = document.getElementById('reader-modal');
    if (!modal) return;
    var title = sleeve.querySelector('.sleeve-title');
    var quote = sleeve.querySelector('.inside-quote');
    var more = sleeve.querySelector('.sleeve-inside a');
    var record = sleeve.closest('.record');
    var t = modal.querySelector('.reader-title');
    var q = modal.querySelector('.reader-quote');
    var moreEl = modal.querySelector('.reader-more');
    if (t) t.textContent = title ? title.textContent : '';
    if (q) q.innerHTML = quote ? quote.innerHTML : '';
    if (moreEl) {
      if (more && !(record && record.classList.contains('record-long'))) {
        moreEl.href = more.getAttribute('href') || '#';
        moreEl.classList.remove('hidden');
      } else {
        moreEl.classList.add('hidden');
      }
    }
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('reader-open');
  }

  function closeReader() {
    var modal = document.getElementById('reader-modal');
    if (!modal || !modal.classList.contains('show')) return;
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('reader-open');
  }

  function activate(el) {
    if (!el) return;
    if (el.classList.contains('sleeve')) { openReader(el); return; }
    if (el.classList.contains('disc')) {
      putOn(el, el.getAttribute('data-song') || '', el.getAttribute('data-audio') || '');
    }
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-close]')) { closeReader(); return; }
    var sleeve = e.target.closest && e.target.closest('.sleeve');
    if (sleeve) { openReader(sleeve); return; }
    var btn = e.target.closest && e.target.closest('#stop-btn');
    if (btn) {
      if (!current) return;
      if (playing) pausePlayback(); else resumePlayback();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeReader(); return; }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var el = e.target;
    if (el && (el.classList.contains('sleeve') || el.classList.contains('disc'))) {
      e.preventDefault();
      activate(el);
    }
  });

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    var disc = e.target.closest && e.target.closest('.disc');
    var onPlatter = e.target.closest && e.target.closest('#platter-vinyl');
    var tt = getTurntable();
    var fromPlatter = false;

    /* 唱机上的唱片也能拿下来（播放中或暂停中都行）：找到它在唱片架上的原件 */
    if (onPlatter && loadedDisc) {
      disc = loadedDisc;
      fromPlatter = true;
    }
    if (!disc) return;
    e.preventDefault();

    /* 唱片立刻从原位消失；从唱机拿起则同时停掉播放、盘面清空 */
    disc.classList.add('is-lifted');
    if (fromPlatter) {
      pausePlayback();
      if (tt) tt.classList.remove('has-disc');
    }

    drag = {
      disc: disc,
      ghost: null,
      w: 0,
      h: 0,
      startX: e.clientX,
      startY: e.clientY,
      source: fromPlatter ? onPlatter : disc,
      song: disc.getAttribute('data-song') || '',
      src: disc.getAttribute('data-audio') || ''
    };
    document.body.classList.add('dragging-disc');
  });

  document.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
    if (!drag.ghost && dist > 5) {
      var r = drag.source.getBoundingClientRect();
      var ghost = drag.disc.cloneNode(true);
      ghost.classList.add('disc-ghost');
      ghost.style.width = r.width + 'px';
      ghost.style.height = r.height + 'px';
      document.body.appendChild(ghost);
      drag.ghost = ghost;
      drag.w = r.width;
      drag.h = r.height;
    }
    if (drag.ghost) {
      drag.ghost.style.left = (e.clientX - drag.w / 2) + 'px';
      drag.ghost.style.top = (e.clientY - drag.h / 2) + 'px';
    }
  });

  function finish(e, dropped) {
    if (!drag) return;
    var dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
    var isTap = dropped && dist <= 6;
    var hit = dropped && !isTap && document.elementFromPoint(e.clientX, e.clientY);
    var zone = hit && hit.closest && hit.closest('.turntable, .platter-drop');
    if (drag.ghost) drag.ghost.remove();
    document.body.classList.remove('dragging-disc');
    var song = drag.song, src = drag.src, original = drag.disc;
    drag = null;

    if (zone || isTap) {
      /* 放上唱机（或轻点唱片）：开始播放 */
      putOn(original, song, src);
    } else {
      /* 从唱机拿下来 / 没放上唱机：唱片回到唱片架 */
      putBack(original);
    }
  }

  document.addEventListener('pointerup', function (e) { finish(e, true); });
  document.addEventListener('pointercancel', function (e) { finish(e, false); });

  /* 页面打开后先悄悄预载有音频的唱片，拖上唱机就能马上响（不阻塞页面） */
  function warmAudio() {
    var discs = document.querySelectorAll('.disc[data-audio]');
    for (var i = 0; i < discs.length; i++) {
      var u = discs[i].getAttribute('data-audio');
      if (!u) continue;
      try {
        var a = document.createElement('audio');
        a.preload = 'auto';
        a.src = u;
        a.load();
      } catch (e) {}
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', warmAudio);
  else warmAudio();
})();
