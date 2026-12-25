/**
 * 18+ self-declaration shown before any 'A'-rated content.
 * By default the gate covers the page on load. With data-mode="on-demand" on the
 * script tag it appears only when RaazAgeGate.require() is called, e.g. before
 * the landing page plays a preview.
 * Policy pages do not load this file, so they always stay readable.
 * The answer is kept only in this browser and is asked again after 30 days.
 */
(() => {
  const KEY = 'raaz_age_confirmed_at';
  const VALID_MS = 30 * 24 * 60 * 60 * 1000;
  const root = document.documentElement;

  const isConfirmed = () => {
    try {
      const at = Number(localStorage.getItem(KEY));
      return at > 0 && Date.now() - at < VALID_MS;
    } catch (_) {
      return false;
    }
  };

  const onDemand = document.currentScript.dataset.mode === 'on-demand';
  let resolveReady;
  let isOpen = false;
  const ready = new Promise((r) => { resolveReady = r; });
  window.RaazAgeGate = {
    ready,
    /** Shows the gate if needed; resolves once the visitor confirms 18+. */
    require() {
      if (isConfirmed()) resolveReady();
      else if (!isOpen) show();
      return ready;
    }
  };

  if (isConfirmed()) {
    resolveReady();
    return;
  }

  function show() {
    isOpen = true;
    root.classList.add('age-locked');
    const gate = document.createElement('div');
    gate.className = 'age-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'ageGateTitle');
    gate.innerHTML = `
      <div class="age-gate-card">
        <span class="age-gate-rating" aria-hidden="true">A 18+</span>
        <h2 id="ageGateTitle">Kya aap 18 saal ya usse bade hain?</h2>
        <p>RAAZ par adults ke liye fictional audio dramas hain, jinme suspense, violence aur mature themes ho sakte hain.</p>
        <button type="button" class="age-gate-yes">Haan, main 18+ hoon</button>
        <button type="button" class="age-gate-no">Nahi, main 18 se chhota/chhoti hoon</button>
        <p class="age-gate-links">Continue karke aap hamare <a href="terms.html">Terms</a> aur <a href="privacy.html">Privacy Policy</a> se sehmat hain.</p>
      </div>`;
    document.body.appendChild(gate);

    // Everything behind the gate is unreachable by keyboard and screen readers.
    const behind = [...document.body.children].filter((el) => el !== gate && !['SCRIPT', 'STYLE'].includes(el.tagName));
    behind.forEach((el) => { el.inert = true; });

    const yes = gate.querySelector('.age-gate-yes');
    yes.focus();
    yes.addEventListener('click', () => {
      try { localStorage.setItem(KEY, String(Date.now())); } catch (_) { /* private mode: ask again next visit */ }
      behind.forEach((el) => { el.inert = false; });
      root.classList.remove('age-locked');
      gate.remove();
      resolveReady();
    });
    gate.querySelector('.age-gate-no').addEventListener('click', () => {
      gate.querySelector('.age-gate-card').innerHTML = `
        <span class="age-gate-rating" aria-hidden="true">A 18+</span>
        <h2 id="ageGateTitle" tabindex="-1">RAAZ sirf adults ke liye hai</h2>
        <p>Aap 18 saal ke hone ke baad wapas aa sakte hain. Aap yeh tab band kar sakte hain.</p>`;
      gate.querySelector('h2').focus();
    });
  }

  if (onDemand) return;
  root.classList.add('age-locked');
  if (document.body) show();
  else document.addEventListener('DOMContentLoaded', show);
})();
