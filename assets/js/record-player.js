/* 唱片页交互：点封套展开感悟；把唱片拖到俯视唱机上播放，也能从唱机拖回原位。
   没有音频文件时做可视化播放（转盘旋转 + 唱臂落下 + 计时）；
   文章的 front matter 里加了 audio: /assets/audio/xxx.mp3 就会真的播放。 */
(function () {
  'use strict';
  if (window.__recordPlayerReady) return;
  window.__recordPlayerReady = true;

  var drag = null, timer = null, seconds = 0, audio = null;
  var loadedDisc = null; // 当前放在唱机上的那张唱片（唱片架里的原件）

  function pad(n) { return String(n).padStart(2, '0'); }

  function setNow(title, sec) {
    var t = document.getElementById('np-title');
    var s = document.getElementById('np-time');
    if (t) t.textContent = title || '还没有放唱片';
    if (s) s.textContent = pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
  }

  function stopAudio() {
    if (audio) { try { audio.pause(); } catch (e) {} audio = null; }
  }

  function getTurntable() { return document.getElementById('turntable'); }

  function play(song, src) {
    var tt = getTurntable();
    if (!tt) return;
    var vinyl = document.getElementById('platter-vinyl');
    var label = vinyl && vinyl.querySelector('.platter-label');
    if (label) label.textContent = song ? song.charAt(0) : 'J';
    tt.classList.add('playing');
    setNow(song, 0);
    seconds = 0;
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      seconds += 1;
      setNow(song, seconds);
    }, 1000);
    stopAudio();
    if (src) {
      audio = new Audio(src);
      audio.loop = true;
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    }
  }

  function pausePlayback() {
    var tt = getTurntable();
    if (tt) tt.classList.remove('playing');
    if (timer) { clearInterval(timer); timer = null; }
    stopAudio();
  }

  function resetPlayer() {
    pausePlayback();
    setNow('还没有放唱片', 0);
    seconds = 0;
  }

  /* 把唱片放回唱片架 */
  function putBack(disc) {
    if (disc) disc.classList.remove('is-lifted');
    if (loadedDisc === disc) loadedDisc = null;
    resetPlayer();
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
    if (btn) putBack(loadedDisc);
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

    /* 唱机上的唱片也能拿下来：找到它在唱片架上的原件 */
    if (onPlatter && tt && tt.classList.contains('playing') && loadedDisc) {
      disc = loadedDisc;
      fromPlatter = true;
    }
    if (!disc) return;
    e.preventDefault();

    /* 唱片立刻从原位消失；从唱机拿起则同时停掉播放 */
    disc.classList.add('is-lifted');
    if (fromPlatter) pausePlayback();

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
})();
