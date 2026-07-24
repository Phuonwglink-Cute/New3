
document.addEventListener('DOMContentLoaded', () => {
  const loader = document.getElementById('loader');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const copyBtn = document.getElementById('copyBtn');
  const zoomBtn = document.getElementById('zoomBtn');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const closeBtn = document.querySelector('.lightbox-close');

  const audio = document.getElementById('audio');
  const coverImg = document.getElementById('coverImg');
  const trackTitle = document.getElementById('trackTitle');
  const trackArtist = document.getElementById('trackArtist');
  const currentTime = document.getElementById('currentTime');
  const duration = document.getElementById('duration');
  const progress = document.getElementById('progress');
  const playBtn = document.getElementById('playBtn');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const muteBtn = document.getElementById('muteBtn');
  const repeatBtn = document.getElementById('repeatBtn');
  const trackCount = document.getElementById('trackCount');
  const playlistItems = document.getElementById('playlistItems');

  const tracks = [
    {
      title: 'Blue Pulse',
      artist: 'Trần Bá Hiếu',
      src: 'assets/music/01.wav',
      cover: 'assets/music/covers/01.svg',
      accent: '#38bdf8',
      accent2: '#8b5cf6'
    },
    {
      title: 'Neon Drift',
      artist: 'Trần Bá Hiếu',
      src: 'assets/music/02.wav',
      cover: 'assets/music/covers/02.svg',
      accent: '#60a5fa',
      accent2: '#a855f7'
    },
    {
      title: 'Midnight Echo',
      artist: 'Trần Bá Hiếu',
      src: 'assets/music/03.wav',
      cover: 'assets/music/covers/03.svg',
      accent: '#22d3ee',
      accent2: '#3b82f6'
    },
    {
      title: 'Aurora Lane',
      artist: 'Trần Bá Hiếu',
      src: 'assets/music/04.wav',
      cover: 'assets/music/covers/04.svg',
      accent: '#8b5cf6',
      accent2: '#38bdf8'
    }
  ];

  let currentIndex = 0;
  let repeatOn = false;
  let isMuted = false;

  const formatTime = (secs) => {
    if (!isFinite(secs)) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const setTheme = (track) => {
    document.documentElement.style.setProperty('--accent', track.accent);
    document.documentElement.style.setProperty('--accent2', track.accent2);
    document.documentElement.style.setProperty('--theme-glow', `${track.accent}33`);
  };

  const updatePlayerUI = () => {
    const t = tracks[currentIndex];
    coverImg.src = t.cover;
    coverImg.alt = t.title;
    trackTitle.textContent = t.title;
    trackArtist.textContent = t.artist;
    trackCount.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(tracks.length).padStart(2, '0')}`;
    setTheme(t);
    playlistItems.querySelectorAll('.play-item').forEach((item, i) => item.classList.toggle('active', i === currentIndex));
  };

  const loadTrack = (index, autoplay = false) => {
    currentIndex = (index + tracks.length) % tracks.length;
    audio.src = tracks[currentIndex].src;
    audio.load();
    updatePlayerUI();
    if (autoplay) {
      audio.play().then(() => {
        playBtn.innerHTML = '<svg viewBox="0 0 24 24"><use href="#icon-pause"></use></svg>';
        document.querySelector('.music-shell').classList.add('playing');
      }).catch(() => {});
    }
  };

  const renderPlaylist = () => {
    playlistItems.innerHTML = tracks.map((track, i) => `
      <button class="play-item ${i === 0 ? 'active' : ''}" type="button" data-index="${i}">
        <img src="${track.cover}" alt="${track.title}">
        <div class="meta">
          <strong>${track.title}</strong>
          <p>${track.artist}</p>
        </div>
        <span>${String(i + 1).padStart(2, '0')}</span>
      </button>
    `).join('');
  };

  renderPlaylist();
  loadTrack(0, false);

  playlistItems.addEventListener('click', (e) => {
    const btn = e.target.closest('.play-item');
    if (!btn) return;
    const idx = Number(btn.dataset.index);
    loadTrack(idx, true);
  });

  playBtn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().then(() => {
        playBtn.innerHTML = '<svg viewBox="0 0 24 24"><use href="#icon-pause"></use></svg>';
        document.querySelector('.music-shell').classList.add('playing');
      }).catch(() => {});
    } else {
      audio.pause();
      playBtn.innerHTML = '<svg viewBox="0 0 24 24"><use href="#icon-play"></use></svg>';
      document.querySelector('.music-shell').classList.remove('playing');
    }
  });

  const nextTrack = () => loadTrack(currentIndex + 1, true);
  const prevTrack = () => loadTrack(currentIndex - 1, true);

  nextBtn.addEventListener('click', nextTrack);
  prevBtn.addEventListener('click', prevTrack);

  repeatBtn.addEventListener('click', () => {
    repeatOn = !repeatOn;
    repeatBtn.classList.toggle('active', repeatOn);
  });

  muteBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    audio.muted = isMuted;
    muteBtn.innerHTML = isMuted
      ? '<svg viewBox="0 0 24 24"><use href="#icon-mute"></use></svg>'
      : '<svg viewBox="0 0 24 24"><use href="#icon-volume"></use></svg>';
    muteBtn.classList.toggle('active', isMuted);
  });

  audio.addEventListener('loadedmetadata', () => {
    duration.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('timeupdate', () => {
    currentTime.textContent = formatTime(audio.currentTime);
    if (audio.duration) progress.value = (audio.currentTime / audio.duration) * 100;
  });

  progress.addEventListener('input', () => {
    if (!audio.duration) return;
    audio.currentTime = (progress.value / 100) * audio.duration;
  });

  audio.addEventListener('play', () => {
    playBtn.innerHTML = '<svg viewBox="0 0 24 24"><use href="#icon-pause"></use></svg>';
    document.querySelector('.music-shell').classList.add('playing');
  });

  audio.addEventListener('pause', () => {
    playBtn.innerHTML = '<svg viewBox="0 0 24 24"><use href="#icon-play"></use></svg>';
    document.querySelector('.music-shell').classList.remove('playing');
  });

  audio.addEventListener('ended', () => {
    if (repeatOn) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }
    nextTrack();
  });

  // Loader
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hide'), 1200);
  });

  // Nav
  navToggle?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  navLinks?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle?.setAttribute('aria-expanded', 'false');
  }));

  // Reveal
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: .14 });
  revealEls.forEach(el => io.observe(el));

  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');
  const scrollSpy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { threshold: .48 });
  sections.forEach(s => scrollSpy.observe(s));

  // QR lightbox
  const openLightbox = (src) => {
    lightboxImg.src = src;
    lightbox.classList.add('show');
    lightbox.setAttribute('aria-hidden', 'false');
  };
  const closeLightbox = () => {
    lightbox.classList.remove('show');
    lightbox.setAttribute('aria-hidden', 'true');
  };
  closeBtn?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  zoomBtn?.addEventListener('click', () => openLightbox('assets/qr.svg'));

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('123456789990');
      copyBtn.textContent = 'Đã sao chép';
      setTimeout(() => copyBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#icon-contact"></use></svg>Sao chép STK', 1400);
    } catch {
      alert('Sao chép thất bại');
    }
  });

  // Smooth anchors
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
});
