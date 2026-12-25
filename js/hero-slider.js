/**
 * RAAZ LATE NIGHT AUDIO - HERO STORY REEL CONTROLLER
 * Cycles 3 story previews, supports tap & swipe navigation,
 * and syncs hero headline, curiosity hook, audio cover, and CTA target.
 */

class HeroImageSlider {
  constructor() {
    this.container = document.getElementById('heroSlidesContainer');
    this.slides = document.querySelectorAll('.hero-slide');
    this.progressBars = document.querySelectorAll('.progress-bar-fill');
    this.statusText = document.getElementById('slideStatusText');
    this.heroHeadline = document.getElementById('heroHeadline');
    this.heroHookCopy = document.getElementById('heroHookCopy');
    this.teaserCoverArt = document.getElementById('teaserCoverArt');
    this.heroCtaBtn = document.getElementById('heroCtaBtn');

    this.totalSlides = this.slides.length;
    this.currentIndex = 0;
    this.slideDuration = 5000;
    this.startTime = null;
    this.lastProgress = 0;
    this.animFrameId = null;
    this.isPaused = false;
    this.touchStartX = 0;

    this.slideData = [
      {
        title: 'Bhabhi Ne Aakhir Aisa Kya Kiya?',
        status: 'LATE NIGHT DRAMA • A 18+',
        headlinePrefix: 'Bhabhi Ne Aakhir ',
        headlineAccent: 'Aisa Kya Kiya?',
        hook: 'Raat 1:30 baje, barish mein, wo ek purani diary lekar darwaze par khadi thi. Usme chhupa sach poora ghar bikher sakta tha.',
        cover: 'assets/images/hero-slide-1.webp'
      },
      {
        title: 'Padosan Ka Raaz',
        status: 'THRILLER • A 18+',
        headlinePrefix: 'Flat 402 Ki Padosan — ',
        headlineAccent: 'Raat 2 Baje Ka Raaz',
        hook: 'Kaanch tootne ki aawaaz, ek dabi hui cheekh... aur us raat ke baad kuch bhi pehle jaisa nahi raha.',
        cover: 'assets/images/hero-slide-2.webp'
      },
      {
        title: 'Band Kamre Ka Kissa',
        status: 'SUSPENSE • A 18+',
        headlinePrefix: 'Band Kamre Ka Kissa — ',
        headlineAccent: 'Barish Ki Wo Raat',
        hook: 'Bijli gul, toofan ka shor, do ajnabee... aur sach bolne ka ek khatarnaak khel.',
        cover: 'assets/images/hero-slide-3.webp'
      }
    ];

    if (this.totalSlides > 0) {
      this.init();
    }
  }

  init() {
    this.showSlide(0);
    this.startProgressLoop();
    this.bindEvents();
  }

  bindEvents() {
    const btnPrev = document.getElementById('slideTapPrev');
    const btnNext = document.getElementById('slideTapNext');

    if (btnPrev) {
      btnPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        this.prevSlide();
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', (e) => {
        e.stopPropagation();
        this.nextSlide();
      });
    }

    document.querySelectorAll('.progress-bar-track').forEach(track => {
      track.addEventListener('click', (e) => {
        e.stopPropagation();
        const index = parseInt(track.getAttribute('data-slide-index'), 10);
        if (!isNaN(index)) {
          this.goToSlide(index);
        }
      });
    });

    if (this.container) {
      this.container.addEventListener('pointerdown', () => {
        this.isPaused = true;
        const curVid = this.slides[this.currentIndex]?.querySelector('video');
        if (curVid) curVid.pause();
      });

      const resume = () => {
        if (!this.isPaused) return;
        this.isPaused = false;
        this.startTime = performance.now() - this.lastProgress * this.slideDuration;
        const curVid = this.slides[this.currentIndex]?.querySelector('video');
        if (curVid) curVid.play().catch(() => {});
      };

      this.container.addEventListener('pointerup', resume);
      this.container.addEventListener('pointercancel', resume);

      // Horizontal swipe support on touch devices
      this.container.addEventListener('touchstart', (e) => {
        this.touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });

      this.container.addEventListener('touchend', (e) => {
        const diffX = e.changedTouches[0].clientX - this.touchStartX;
        if (Math.abs(diffX) > 45) {
          if (diffX < 0) {
            this.nextSlide();
          } else {
            this.prevSlide();
          }
        }
      }, { passive: true });
    }
  }

  showSlide(index) {
    this.currentIndex = (index + this.totalSlides) % this.totalSlides;

    this.slides.forEach((slide, idx) => {
      const vid = slide.querySelector('video');
      if (idx === this.currentIndex) {
        slide.classList.add('active');
        if (vid) {
          if (vid.preload === 'none') vid.preload = 'auto';
          vid.currentTime = 0;
          vid.play().catch(() => {});
        }
      } else {
        slide.classList.remove('active');
        if (vid) vid.pause();
      }
    });

    const data = this.slideData[this.currentIndex];
    if (data) {
      if (this.statusText) this.statusText.textContent = data.status;

      if (this.heroHeadline) {
        this.heroHeadline.textContent = '';
        this.heroHeadline.append(document.createTextNode(data.headlinePrefix));
        const span = document.createElement('span');
        span.className = 'accent-highlight';
        span.textContent = data.headlineAccent;
        this.heroHeadline.append(span);
      }

      if (this.heroHookCopy) this.heroHookCopy.textContent = data.hook;
      if (this.teaserCoverArt) this.teaserCoverArt.src = data.cover;
      if (this.heroCtaBtn) this.heroCtaBtn.setAttribute('data-story-title', data.title);
    }

    this.lastProgress = 0;
    this.startTime = performance.now();
  }

  nextSlide() {
    this.showSlide(this.currentIndex + 1);
  }

  prevSlide() {
    this.showSlide(this.currentIndex - 1);
  }

  goToSlide(index) {
    this.showSlide(index);
  }

  startProgressLoop() {
    this.startTime = performance.now();

    const update = (now) => {
      if (!this.isPaused) {
        const elapsed = now - this.startTime;
        const progress = Math.min(elapsed / this.slideDuration, 1);
        this.lastProgress = progress;

        this.progressBars.forEach((bar, idx) => {
          if (idx < this.currentIndex) {
            bar.style.width = '100%';
          } else if (idx === this.currentIndex) {
            bar.style.width = `${progress * 100}%`;
          } else {
            bar.style.width = '0%';
          }
        });

        if (elapsed >= this.slideDuration) {
          this.nextSlide();
        }
      }

      this.animFrameId = requestAnimationFrame(update);
    };

    this.animFrameId = requestAnimationFrame(update);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.heroSlider = new HeroImageSlider();
});
