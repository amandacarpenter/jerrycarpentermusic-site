(function () {
  'use strict';

  /* Header state */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) header.classList.add('scrolled'); else onScroll();
  }
  menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  /* Videos */
  var VIDEOS = [
    ['FI3UveEMT6w', 'Lay Down Sally', '1:29'],
    ['90GW6RbOyxE', 'Brown Eyed Girl', '1:41'],
    ['ugQIPHQ_gmA', 'How Sweet it is to be Loved by You', '0:52'],
    ['z7ERxPp93jI', 'Tennessee Whiskey', '4:07'],
    ['-oFX3Xi3hfE', 'Fly Me To The Moon Frank Sinatra (Cover)', '2:36'],
    ['sPbceyzsGBU', 'Beyond The Sea', '0:40'],
    ['MOGY9CVSqHs', 'Dream', '0:56'],
    ['HmB5X_NChVc', 'Rock Me Baby', '0:35'],
    ['KbnDTGxrVb0', 'I Can\u2019t Help Falling in Love (Elvis)', '3:08'],
    ['1PeQQ19VoVk', 'Walk On By', '1:02'],
    ['SggGsHlfVck', 'Since I Fell for You', '1:39'],
    ['WVBA6c3KYpw', 'The Way You Look Tonight', '0:42'],
    ['A8rtG5rQzn4', 'Solitary Man', '0:36'],
    ['z74XMEmmW1I', "Jerry Carpenter ('As') (Stevie Wonder)", '2:39'],
    ['yGQUlW289mY', 'So Far Away', '0:38'],
    ['xSfDsurJZdk', 'Home', '0:36'],
    ['FIrPfMLFvhk', 'The Summer Wind, Frank Sinatra (Cover)', '0:41'],
    ['NRj13vuSr8I', 'On & On', '0:32']
  ];
  var INITIAL = 8;
  var grid = document.getElementById('video-grid');
  function durLabel(d) { var p = d.split(':'); var m = +p[0], s = +p[1]; return (m ? m + ' minute' + (m > 1 ? 's ' : ' ') : '') + s + ' seconds'; }
  VIDEOS.forEach(function (v, i) {
    var li = document.createElement('li');
    if (i >= INITIAL) li.hidden = true;
    var b = document.createElement('button');
    b.className = 'yt';
    b.dataset.id = v[0];
    b.dataset.title = v[1];
    b.setAttribute('aria-label', 'Play video: ' + v[1] + ', ' + durLabel(v[2]));
    b.innerHTML = '<img src="https://i.ytimg.com/vi/' + v[0] + '/hqdefault.jpg" alt="" loading="lazy" width="480" height="360">' +
      '<span class="yt-play" aria-hidden="true"></span>' +
      '<span class="yt-meta" aria-hidden="true"><span class="yt-title"></span><span class="yt-dur">' + v[2] + '</span></span>';
    b.querySelector('.yt-title').textContent = v[1];
    li.appendChild(b);
    grid.appendChild(li);
  });
  if (VIDEOS.length > INITIAL) {
    var wrap = document.createElement('div');
    wrap.className = 'more-wrap';
    var more = document.createElement('button');
    more.className = 'btn btn--ghost';
    more.type = 'button';
    more.setAttribute('aria-controls', 'video-grid');
    more.textContent = 'Show all ' + VIDEOS.length + ' videos';
    more.addEventListener('click', function () {
      var hidden = grid.querySelectorAll('li[hidden]');
      hidden.forEach(function (li) { li.hidden = false; });
      if (hidden[0]) hidden[0].querySelector('button').focus();
      wrap.remove();
    });
    wrap.appendChild(more);
    grid.after(wrap);
  }

  /* Video modal */
  var modal = document.getElementById('video-modal');
  var frame = document.getElementById('vm-frame');
  var vmTitle = document.getElementById('vm-title');
  var lastTrigger = null;
  function openVideo(id, title, trigger) {
    pauseAudio();
    lastTrigger = trigger;
    vmTitle.textContent = title;
    frame.innerHTML = '';
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1';
    f.title = title;
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true;
    frame.appendChild(f);
    if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
  }
  function closeVideo() { if (modal.open) modal.close(); }
  modal.addEventListener('close', function () { frame.innerHTML = ''; if (lastTrigger) lastTrigger.focus(); });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeVideo(); });
  document.getElementById('vm-close').addEventListener('click', closeVideo);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.yt');
    if (b) openVideo(b.dataset.id, b.dataset.title, b);
  });

  /* Audio player */
  var audio = new Audio();
  audio.preload = 'none';
  var tracks = Array.prototype.slice.call(document.querySelectorAll('.track'));
  var current = null;
  function fmt(t) { if (!isFinite(t)) return '--:--'; var m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + (s < 10 ? '0' : '') + s; }
  function titleOf(tr) { return tr.querySelector('.track-title').textContent; }
  function setUI(tr, playing) {
    tr.classList.toggle('is-playing', playing);
    tr.querySelector('.track-play').setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + titleOf(tr));
  }
  function pauseAudio() { if (!audio.paused) audio.pause(); }
  tracks.forEach(function (tr) {
    var btn = tr.querySelector('.track-play');
    var seek = tr.querySelector('.track-seek');
    btn.addEventListener('click', function () {
      if (current === tr) { if (audio.paused) audio.play(); else audio.pause(); return; }
      if (current) { setUI(current, false); current.classList.remove('is-active'); }
      current = tr;
      tr.classList.add('is-active');
      audio.src = tr.dataset.src;
      audio.play();
    });
    seek.addEventListener('input', function () {
      if (current !== tr) return;
      if (isFinite(audio.duration)) audio.currentTime = (seek.value / 100) * audio.duration;
    });
    // Load duration lazily
    var probe = new Audio();
    probe.preload = 'metadata';
    probe.src = tr.dataset.src;
    probe.addEventListener('loadedmetadata', function () { tr.querySelector('.track-time').textContent = fmt(probe.duration); probe.src = ''; });
  });
  audio.addEventListener('play', function () { if (current) setUI(current, true); });
  audio.addEventListener('pause', function () { if (current) setUI(current, false); });
  audio.addEventListener('timeupdate', function () {
    if (!current || !isFinite(audio.duration)) return;
    var p = (audio.currentTime / audio.duration) * 100;
    var seek = current.querySelector('.track-seek');
    seek.value = p;
    seek.style.setProperty('--p', p + '%');
    current.querySelector('.track-time').textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration);
  });
  audio.addEventListener('ended', function () {
    var i = tracks.indexOf(current);
    var s = current.querySelector('.track-seek'); s.value = 0; s.style.setProperty('--p', '0%');
    current.querySelector('.track-time').textContent = fmt(audio.duration);
    if (i > -1 && i < tracks.length - 1) tracks[i + 1].querySelector('.track-play').click();
  });

  /* Booking form */
  var form = document.getElementById('book-form');
  var note = document.getElementById('form-note');
  form.addEventListener('submit', function (e) {
    if (form.action.indexOf('REPLACE_WITH_EMAIL') !== -1) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      note.textContent = 'The form is not connected yet. Please call (714) 348-4065.';
    }
  });

  /* Reveal on scroll */
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var els = document.querySelectorAll('.section-title, .feature-video, .gallery, .listen-photo, .listen-body, .video-grid, .book-info, .book-form');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
