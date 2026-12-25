/**
 * RAAZ LATE NIGHT AUDIO - CORE APP CONTROLLER
 * Manages discreet privacy mode, story card keyboard accessibility,
 * and smart scroll-triggered floating CTA visibility (1 CTA visible at a time).
 */

document.addEventListener('DOMContentLoaded', () => {
  const DEFAULT_TITLE = 'Bhabhi Ne Aakhir Aisa Kya Kiya? | RAAZ Late Night Audio — First 1 Day @ ₹1';

  // 1. Discreet Mode Toggle
  const discreetToggle = document.getElementById('btnDiscreetMode');
  let isDiscreet = false;

  if (discreetToggle) {
    discreetToggle.addEventListener('click', () => {
      isDiscreet = !isDiscreet;
      document.body.classList.toggle('discreet-active', isDiscreet);
      document.title = isDiscreet ? 'Personal Audio Notes' : DEFAULT_TITLE;
      discreetToggle.innerHTML = isDiscreet ? '<span>👁️ Normal</span>' : '<span>🔒 Discreet</span>';
    });
  }

  // 2. Story Cards (Click + Keyboard) Sync Slide & Open Checkout
  document.querySelectorAll('.story-card-compact').forEach(card => {
    const activateCard = () => {
      const storyTitle = card.getAttribute('data-story-title') || 'All 23+ VIP Stories';
      const slideIndex = card.getAttribute('data-slide-index');
      if (window.heroSlider && slideIndex !== null) {
        window.heroSlider.goToSlide(parseInt(slideIndex, 10));
      }
      if (window.checkoutController) {
        window.checkoutController.open(storyTitle);
      }
    };

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateCard();
      }
    });
  });

  // 3. Smart Sticky CTA Bar (Shows ONLY after Hero CTA scrolls out of viewport)
  const heroCtaWrap = document.getElementById('heroCtaWrap');
  const stickyCtaBar = document.getElementById('stickyCtaBar');

  if (heroCtaWrap && stickyCtaBar && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const scrolledPastHeroCta = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
        stickyCtaBar.classList.toggle('visible', scrolledPastHeroCta);
        stickyCtaBar.setAttribute('aria-hidden', scrolledPastHeroCta ? 'false' : 'true');
      },
      { threshold: 0 }
    );
    observer.observe(heroCtaWrap);
  }
});
