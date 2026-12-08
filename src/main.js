import Collapse from 'bootstrap/js/dist/collapse';
import Modal from 'bootstrap/js/dist/modal';
import ScrollReveal from 'scrollreveal';
import { initHelvaciUi } from './script/helvaci-ui.js';

window.bootstrap = { Collapse, Modal };

document.addEventListener('DOMContentLoaded', () => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const reveal = ScrollReveal({
      duration: 850,
      distance: '2rem',
      easing: 'cubic-bezier(.16,1,.3,1)',
      reset: false,
    });

    reveal.reveal('.scroll-reveal');
    reveal.reveal('.scroll-reveal-left', { origin: 'left' });
    reveal.reveal('.scroll-reveal-right', { origin: 'right' });
    reveal.reveal('.scroll-reveal-bottom', { origin: 'bottom' });
    reveal.reveal('.scroll-reveal-3d', {
      origin: 'bottom',
      distance: '2.5rem',
      rotate: { x: 8, y: 0, z: 0 },
      scale: 0.96,
    });
  }

  initHelvaciUi();
});
