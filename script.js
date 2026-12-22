/* ============================================================
       1. Web Audio API Romantic Wedding Music Synthesizer
    ============================================================ */
    let audioCtx = null;
    let isMusicPlaying = false;
    let musicTimer = null;
    let chordStep = 0;

    const chords = [
      [293.66, 369.99, 440.00, 587.33],
      [220.00, 277.18, 329.63, 440.00],
      [246.94, 293.66, 369.99, 493.88],
      [196.00, 246.94, 293.66, 392.00]
    ];

    function playNote(freq, startTime, duration, volume) {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.06);
    }

    function scheduleChord() {
      if (!isMusicPlaying || !audioCtx) return;
      const now = audioCtx.currentTime;
      const chord = chords[chordStep % chords.length];
      chordStep++;

      chord.forEach((freq, idx) => {
        playNote(freq, now + idx * 0.42, 2.3, idx === 0 ? 0.045 : 0.03);
      });

      musicTimer = setTimeout(scheduleChord, 2100);
    }

    function startMusic() {
      try {
        if (!audioCtx) {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
        if (!isMusicPlaying) {
          isMusicPlaying = true;
          scheduleChord();
          updateMusicButton();
        }
      } catch (err) {
        // Ignore audio errors on restricted devices
      }
    }

    function stopMusic() {
      isMusicPlaying = false;
      if (musicTimer) {
        clearTimeout(musicTimer);
        musicTimer = null;
      }
      updateMusicButton();
    }

    function toggleMusic() {
      if (isMusicPlaying) {
        stopMusic();
      } else {
        startMusic();
      }
    }

    function updateMusicButton() {
      const btn = document.getElementById('music-btn');
      const playIcon = document.getElementById('music-icon-play');
      const pauseIcon = document.getElementById('music-icon-pause');
      btn.classList.toggle('playing', isMusicPlaying);
      playIcon.classList.toggle('hidden', isMusicPlaying);
      pauseIcon.classList.toggle('hidden', !isMusicPlaying);
    }

    /* ============================================================
       2. Multi-Layer Gold Particle & Confetti Canvas
    ============================================================ */
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let bursts = [];
    let trails = [];
    let shootingStars = [];
    const goldPalette = ['#d4af37', '#f3d778', '#fff0b8', '#b68c1d', '#f5efe2'];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function initParticles() {
      resizeCanvas();
      const count = reducedMotion ? 12 : Math.min(Math.floor(window.innerWidth / 16), 72);
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 3.5 + 1.4,
        vy: -(Math.random() * 0.55 + 0.18),
        vx: (Math.random() - 0.5) * 0.55,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.03,
        kind: idx % 3 === 0 ? 'petal' : idx % 3 === 1 ? 'blossom' : 'sparkle',
        color: goldPalette[Math.floor(Math.random() * goldPalette.length)]
      }));
    }

    function burstGoldSparkles(x, y, amount = 95) {
      for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 7.8 + 2.2;
        bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.6,
          gravity: 0.12,
          size: Math.random() * 6 + 3,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.18,
          isPetal: i % 2 === 0,
          alpha: 1,
          color: goldPalette[Math.floor(Math.random() * goldPalette.length)]
        });
      }
    }

    function spawnFloralTrail(x, y) {
      if (reducedMotion) return;
      trails.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -(Math.random() * 0.8 + 0.25),
        size: Math.random() * 5 + 3,
        rot: Math.random() * Math.PI * 2,
        alpha: 0.9,
        color: goldPalette[Math.floor(Math.random() * goldPalette.length)]
      });
      if (trails.length > 65) trails.shift();
    }

    function drawPetal(ctx, size, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(size * 0.85, -size * 0.2, 0, size);
      ctx.quadraticCurveTo(-size * 0.85, -size * 0.2, 0, -size);
      ctx.fill();
    }

    function drawBlossom(ctx, radius, color) {
      ctx.fillStyle = color;
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -radius * 0.72, radius * 0.45, radius * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#fff0b8';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx + Math.sin(p.phase) * 0.22;
        p.y += p.vy;
        p.phase += 0.028;
        p.rot += p.vRot;
        if (p.y < -20) {
          p.y = canvas.height + 16;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = 0.38 + Math.sin(p.phase) * 0.26;
        if (p.kind === 'petal') {
          drawPetal(ctx, p.r * 2.1, p.color);
        } else if (p.kind === 'blossom') {
          drawBlossom(ctx, p.r * 1.9, p.color);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      if (!reducedMotion && Math.random() < 0.006 && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * canvas.width * 0.8,
          y: Math.random() * canvas.height * 0.35,
          vx: 8 + Math.random() * 4,
          vy: 3.5 + Math.random() * 2,
          life: 1
        });
      }

      shootingStars = shootingStars.filter((s) => s.life > 0);
      shootingStars.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.028;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 240, 184, ${s.life})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 5, s.y - s.vy * 5);
        ctx.stroke();
        ctx.restore();
      });

      trails = trails.filter((t) => t.alpha > 0);
      trails.forEach((t) => {
        t.x += t.vx;
        t.y += t.vy;
        t.rot += 0.08;
        t.alpha -= 0.03;
        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.rotate(t.rot);
        ctx.globalAlpha = Math.max(0, t.alpha);
        drawPetal(ctx, t.size, t.color);
        ctx.restore();
      });

      bursts = bursts.filter((b) => b.alpha > 0);
      bursts.forEach((b) => {
        b.vy += b.gravity;
        b.x += b.vx;
        b.y += b.vy;
        b.rot += b.vRot;
        b.alpha -= 0.012;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.globalAlpha = Math.max(0, b.alpha);
        if (b.isPetal) {
          drawPetal(ctx, b.size * 1.35, b.color);
        } else {
          ctx.fillStyle = b.color;
          ctx.fillRect(-b.size / 2, -b.size / 3, b.size, b.size * 0.6);
        }
        ctx.restore();
      });

      requestAnimationFrame(animateParticles);
    }

    window.addEventListener('mousemove', (e) => {
      if (Math.random() < 0.35) spawnFloralTrail(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      const touch = e.touches && e.touches[0];
      if (touch) spawnFloralTrail(touch.clientX, touch.clientY);
    }, { passive: true });

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('load', () => {
      initParticles();
      animateParticles();
      updateMusicButton();
    });

    /* ============================================================
       3. Interactive 3D Envelope Opening
    ============================================================ */
    let envelopeOpened = false;
    function openEnvelope() {
      if (envelopeOpened) return;
      envelopeOpened = true;

      document.getElementById('envelope-box').classList.add('open');
      burstGoldSparkles(canvas.width / 2, canvas.height / 2, 110);
      startMusic();

      setTimeout(() => {
        document.getElementById('envelope-overlay').classList.add('opened');
        document.body.classList.remove('locked');
      }, 1150);
    }

    /* ============================================================
       4. Countdown Timer (28 Dec 2026 20:00 WIB)
    ============================================================ */
    const weddingDate = new Date('December 28, 2026 20:00:00 GMT+0700').getTime();

    function setDigitWithPop(id, value) {
      const el = document.getElementById(id);
      if (!el) return;
      if (el.textContent !== value) {
        el.textContent = value;
        el.classList.remove('digit-pop');
        void el.offsetWidth;
        el.classList.add('digit-pop');
      }
    }

    function updateCountdown() {
      const diff = Math.max(0, weddingDate - Date.now());
      setDigitWithPop('cd-days', String(Math.floor(diff / 86400000)).padStart(2, '0'));
      setDigitWithPop('cd-hours', String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0'));
      setDigitWithPop('cd-minutes', String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'));
      setDigitWithPop('cd-seconds', String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'));
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    /* ============================================================
       4b. Romantic Quotes Showcase Controls
    ============================================================ */
    const romanticQuotes = [
      {
        text: '“Di antara jutaan bintang malam, matamu adalah langit tempatku selalu pulang.”',
        author: '— Big Smoke untuk Ennesa'
      },
      {
        text: '“Cinta bukan sekadar menemukan yang sempurna, melainkan memilih untuk saling menjaga di setiap musim.”',
        author: '— Ennesa Dickson'
      },
      {
        text: '“Dari senja pertama hingga janji suci di Lapangan Golf, setiap detik bersamamu adalah mahakarya.”',
        author: '— Big Smoke & Ennesa'
      },
      {
        text: '“Biarlah waktu terus berjalan; genggamanku di tanganmu akan tetap menjadi rumah yang paling teduh.”',
        author: '— Janji Abadi B & E'
      }
    ];
    let currentQuoteIdx = 0;

    function renderQuote() {
      const stage = document.getElementById('quote-stage');
      const textEl = document.getElementById('quote-text');
      const authorEl = document.getElementById('quote-author');
      const indicatorEl = document.getElementById('quote-indicator');
      if (!stage || !textEl || !authorEl || !indicatorEl) return;

      const item = romanticQuotes[currentQuoteIdx];
      textEl.textContent = item.text;
      authorEl.textContent = item.author;
      indicatorEl.textContent = `${currentQuoteIdx + 1} / ${romanticQuotes.length}`;

      stage.classList.remove('quote-swap');
      void stage.offsetWidth;
      stage.classList.add('quote-swap');
    }

    function nextQuote() {
      currentQuoteIdx = (currentQuoteIdx + 1) % romanticQuotes.length;
      renderQuote();
    }

    function prevQuote() {
      currentQuoteIdx = (currentQuoteIdx - 1 + romanticQuotes.length) % romanticQuotes.length;
      renderQuote();
    }

    /* ============================================================
       5. Scroll Reveal Observer & 3D Tilt Cards
    ============================================================ */
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        if (reducedMotion) return;
        const rect = card.getBoundingClientRect();
        const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
        const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    /* ============================================================
       6. Local Photo Picker & Lightbox
    ============================================================ */
    function handlePhotoUpload(event) {
      const files = Array.from(event.target.files || []).slice(0, 4);
      files.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          document.querySelectorAll(`[data-slot="${index}"]`).forEach((img) => {
            img.src = e.target.result;
          });
        };
        reader.readAsDataURL(file);
      });
    }

    function openLightbox(slot, caption) {
      const img = document.querySelector(`[data-slot="${slot}"]`);
      document.getElementById('lightbox-img').src = img ? img.src : '';
      document.getElementById('lightbox-caption').textContent = caption;
      const lb = document.getElementById('lightbox');
      lb.classList.remove('hidden');
      lb.classList.add('flex');
    }

    function closeLightbox(event) {
      if (event && event.target.id !== 'lightbox') return;
      const lb = document.getElementById('lightbox');
      lb.classList.add('hidden');
      lb.classList.remove('flex');
    }

    /* ============================================================
       7. Calendar (.ICS) Download & RSVP Guestbook
    ============================================================ */
    function downloadICS() {
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'BEGIN:VEVENT',
        'DTSTART:20261228T130000Z',
        'DTEND:20261228T160000Z',
        'SUMMARY:Pernikahan Big Smoke & Ennesa Dickson',
        'LOCATION:Lapangan Golf',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Pernikahan-BigSmoke-Ennesa.ics';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    document.getElementById('rsvp-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('rsvp-name').value.trim();
      const status = document.getElementById('rsvp-status').value;
      const message = document.getElementById('rsvp-message').value.trim();
      if (!name || !message) return;

      const card = document.createElement('div');
      card.className = 'royal-card rounded-2xl p-5 reveal visible';

      const header = document.createElement('div');
      header.className = 'flex items-center justify-between mb-1.5';

      const title = document.createElement('h4');
      title.className = 'font-serif-luxury text-lg font-semibold text-[#f5f2eb]';
      title.textContent = name;

      const badge = document.createElement('span');
      badge.className = 'text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#d4af37]/15 text-[#f3d778] border border-[#d4af37]/40';
      badge.textContent = status;

      const text = document.createElement('p');
      text.className = 'text-xs sm:text-sm text-[#c7beab]';
      text.textContent = message;

      header.append(title, badge);
      card.append(header, text);

      document.getElementById('guestbook-list').prepend(card);
      e.target.reset();
      burstGoldSparkles(canvas.width / 2, canvas.height * 0.55, 65);

      const statusMsg = document.getElementById('rsvp-status-msg');
      statusMsg.textContent = 'Terima kasih! Konfirmasi dan ucapan Anda telah tercatat.';
      setTimeout(() => {
        statusMsg.textContent = '';
      }, 3200);
    });
