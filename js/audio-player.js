/**
 * RAAZ LATE NIGHT AUDIO - UNIFIED AUDIO TEASER ENGINE
 * Plays the 16-second teaser clip with reactive mini-waveform,
 * synced Hinglish whisper subtitles, and automatic cliffhanger checkout handoff.
 */

class AudioTeaserPlayer {
  constructor() {
    this.audio = null;
    this.audioCtx = null;
    this.sourceNode = null;
    this.analyser = null;
    this.hasTriedFallback = false;
    this.isPlaying = false;
    this.isLocked = false;
    this.lockAt = 16.0;
    this.currentTime = 0;
    this.duration = 18.84;
    this.animFrameId = null;

    this.subtitles = [
      { start: 0, end: 4, text: "🌙 'Aadhi raat ke 1:30 baje... jab poori building so chuki thi...'" },
      { start: 4, end: 8, text: "🚪 'Darwaze par achanak 3 dheemi dastak hui...'" },
      { start: 8, end: 12.5, text: "🥀 'Samne Bhabhi khadi thi... haath mein ek purani diary...'" },
      { start: 12.5, end: 16, text: "✨ 'Unhone kaha: Kisi ko mat batana ki main yahan aayi thi...'" }
    ];

    this.initAudioElement();
    this.initElements();
    this.bindEvents();
    this.drawIdleWaveform();
  }

  initAudioElement() {
    const primarySrc = encodeURI('assets/audio/ऐसी-ऐसी कहानियाँ.mp3');
    const fallbackSrc = 'assets/audio/aisi-aisi-kahaniyan.mp3';

    this.audio = new Audio();
    this.audio.preload = 'metadata';
    this.audio.src = primarySrc;

    this.audio.addEventListener('error', () => {
      if (!this.hasTriedFallback) {
        this.hasTriedFallback = true;
        this.audio.src = fallbackSrc;
        this.audio.load();
      }
    });

    this.audio.addEventListener('loadedmetadata', () => {
      if (this.audio.duration && !isNaN(this.audio.duration)) {
        this.duration = this.audio.duration;
      }
    });

    this.audio.addEventListener('timeupdate', () => {
      this.currentTime = this.audio.currentTime;
      if (this.currentTime >= this.lockAt) {
        this.handlePreviewLock();
        return;
      }
      this.updateTimeAndProgress();
      this.updateSubtitle(this.currentTime);
    });

    this.audio.addEventListener('ended', () => {
      this.handlePreviewLock();
    });
  }

  initElements() {
    this.playBtn = document.getElementById('btnPlayTeaser');
    this.playIcon = document.getElementById('teaserPlayIcon');
    this.canvas = document.getElementById('waveformCanvas');
    this.canvasCtx = this.canvas ? this.canvas.getContext('2d') : null;
    this.timeCurrentEl = document.getElementById('teaserTimeCurrent');
    this.captionEl = document.getElementById('teaserCaptionText');
    this.progressOverlay = document.getElementById('progressSeekOverlay');
    this.seekContainer = document.getElementById('waveformSeekContainer');

    this.resizeCanvas();
  }

  resizeCanvas() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.max(rect.width || 240, 120) * 2;
    this.canvas.height = Math.max(rect.height || 18, 14) * 2;
  }

  bindEvents() {
    if (this.playBtn) {
      this.playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.togglePlay();
      });
    }

    if (this.seekContainer) {
      this.seekContainer.addEventListener('click', (e) => {
        if (this.isLocked) {
          this.openLockedCheckout();
          return;
        }
        const rect = this.seekContainer.getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (this.audio) {
          this.audio.currentTime = Math.min(pct * this.lockAt, this.lockAt - 0.5);
        }
      });
    }

    window.addEventListener('resize', () => {
      this.resizeCanvas();
      if (!this.isPlaying) {
        this.drawIdleWaveform();
      }
    });
  }

  async setupWebAudioAnalyser() {
    if (this.sourceNode || !this.audio) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }
      this.sourceNode = this.audioCtx.createMediaElementSource(this.audio);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 64;
      this.sourceNode.connect(this.analyser);
      this.analyser.connect(this.audioCtx.destination);
    } catch (_) {
      // Fallback animated waveform handles visualization when Web Audio is restricted
    }
  }

  async togglePlay() {
    if (this.isLocked) {
      this.openLockedCheckout();
      return;
    }
    if (this.isPlaying) {
      this.pause();
    } else {
      await this.play();
    }
  }

  async play() {
    if (!this.audio) return;

    try {
      await this.setupWebAudioAnalyser();
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }
      await this.audio.play();
      this.isPlaying = true;
      this.updatePlayingUI(true);
      this.renderWaveform();
    } catch (_) {
      this.audio.play().then(() => {
        this.isPlaying = true;
        this.updatePlayingUI(true);
        this.renderWaveform();
      }).catch(() => {});
    }
  }

  pause() {
    if (this.audio) {
      this.audio.pause();
    }
    this.isPlaying = false;
    this.updatePlayingUI(false);
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
    }
    this.drawIdleWaveform();
  }

  updatePlayingUI(isPlaying) {
    if (!this.playBtn) return;

    this.playBtn.classList.toggle('playing', isPlaying);
    this.playBtn.setAttribute('aria-label', isPlaying ? 'Pause Audio Preview' : 'Play 16s Audio Preview');

    if (this.playIcon) {
      this.playIcon.innerHTML = isPlaying
        ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    }
  }

  updateTimeAndProgress() {
    const secs = Math.floor(this.currentTime % 60);
    if (this.timeCurrentEl) {
      this.timeCurrentEl.textContent = `0:${secs < 10 ? '0' : ''}${secs} / 0:16`;
    }

    const pct = Math.min((this.currentTime / this.lockAt) * 100, 100);
    if (this.progressOverlay) {
      this.progressOverlay.style.width = `${pct}%`;
    }
  }

  updateSubtitle(time) {
    if (!this.captionEl) return;
    const match = this.subtitles.find(s => time >= s.start && time < s.end);
    if (match && this.captionEl.textContent !== match.text) {
      this.captionEl.style.opacity = '0';
      setTimeout(() => {
        if (!this.isLocked) {
          this.captionEl.textContent = match.text;
          this.captionEl.style.opacity = '1';
        }
      }, 120);
    }
  }

  handlePreviewLock() {
    if (this.isLocked) return;
    this.isLocked = true;
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = this.lockAt;
    }
    this.currentTime = this.lockAt;
    this.isPlaying = false;
    this.updatePlayingUI(false);

    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
    }
    this.drawIdleWaveform();

    if (this.timeCurrentEl) {
      this.timeCurrentEl.textContent = '0:16 / 0:16';
    }
    if (this.progressOverlay) {
      this.progressOverlay.style.width = '100%';
    }
    if (this.captionEl) {
      this.captionEl.innerHTML = `<span style="color:#fbbf24; font-weight:800;">🔒 Preview Locked:</span> <em>₹1 Trial mein poori kahani suniye...</em>`;
      this.captionEl.style.opacity = '1';
    }

    this.openLockedCheckout();
  }

  openLockedCheckout() {
    const ctaBtn = document.getElementById('heroCtaBtn');
    const storyTitle = ctaBtn ? ctaBtn.getAttribute('data-story-title') : 'Bhabhi Ne Aakhir Aisa Kya Kiya?';
    if (window.checkoutController) {
      window.checkoutController.open(storyTitle);
    }
  }

  drawBar(ctx, x, y, w, h) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, 3);
    } else {
      ctx.rect(x, y, w, h);
    }
    ctx.fill();
  }

  drawIdleWaveform() {
    if (!this.canvasCtx || !this.canvas) return;
    const ctx = this.canvasCtx;
    const width = this.canvas.width;
    const height = this.canvas.height;
    const barCount = 36;
    const barWidth = Math.max(2, width / barCount - 3);
    const midY = height / 2;

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < barCount; i++) {
      const amp = Math.sin((i / barCount) * Math.PI) * 0.72 + 0.18;
      const barHeight = Math.max(height * 0.2, height * amp * 0.72);
      const x = i * (barWidth + 3);
      const y = midY - barHeight / 2;

      ctx.fillStyle = i < 12 ? 'rgba(225, 29, 72, 0.5)' : 'rgba(255, 255, 255, 0.2)';
      this.drawBar(ctx, x, y, barWidth, barHeight);
    }
  }

  renderWaveform() {
    if (!this.isPlaying || !this.canvasCtx || !this.canvas) return;

    const ctx = this.canvasCtx;
    const width = this.canvas.width;
    const height = this.canvas.height;
    const midY = height / 2;

    let dataArray = null;
    if (this.analyser) {
      dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(dataArray);
    }

    ctx.clearRect(0, 0, width, height);

    const barCount = 36;
    const barWidth = Math.max(2, width / barCount - 3);

    for (let i = 0; i < barCount; i++) {
      let val = 45;
      if (dataArray && dataArray.length > 0) {
        const dataIndex = Math.floor((i / barCount) * dataArray.length);
        val = dataArray[dataIndex] || 45;
      } else {
        val = (Math.sin(Date.now() * 0.008 + i * 0.45) * 0.5 + 0.5) * 160 + 35;
      }

      const normalized = Math.min(Math.max(val / 255, 0.2), 0.95);
      const barHeight = height * normalized;
      const x = i * (barWidth + 3);
      const y = midY - barHeight / 2;

      if (i / barCount <= this.currentTime / this.lockAt) {
        const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
        grad.addColorStop(0, '#ff4d6d');
        grad.addColorStop(1, '#fbbf24');
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      }

      this.drawBar(ctx, x, y, barWidth, barHeight);
    }

    this.animFrameId = requestAnimationFrame(() => this.renderWaveform());
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.audioTeaser = new AudioTeaserPlayer();
});
