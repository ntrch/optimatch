/* ============================================================
   OPTIMATCH – splash.js
   Micro-interactions for the splash screen
   ============================================================ */

(function () {
  'use strict';

  // ── Touch ripple on hero button ────────────────────────────
  const cta = document.getElementById('cta-analyze');
  if (cta) {
    cta.addEventListener('pointerdown', (e) => {
      const ripple = document.createElement('span');
      const rect = cta.getBoundingClientRect();

      ripple.style.cssText = `
        position: absolute;
        border-radius: 50%;
        background: rgba(255,255,255,0.25);
        width: 8px; height: 8px;
        left: ${e.clientX - rect.left - 4}px;
        top:  ${e.clientY - rect.top  - 4}px;
        transform: scale(0);
        pointer-events: none;
        animation: ripple-out 500ms cubic-bezier(0.4,0,0.2,1) forwards;
      `;
      cta.style.position = 'relative';
      cta.style.overflow = 'hidden';
      cta.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  }

  // ── Inject ripple keyframe once ────────────────────────────
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ripple-out {
      to { transform: scale(30); opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  // ── Smooth scroll for "how it works" ──────────────────────
  const howto = document.getElementById('cta-howto');
  if (howto) {
    howto.addEventListener('click', (e) => {
      const target = document.querySelector('#how-it-works');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

})();
