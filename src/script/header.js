import { $, $$ } from './dom.js';

export function initHeader() {
  const header = $('#siteHeader');
  const toggle = $('#menuToggle');
  const menu = $('#siteNav');
  const progress = $('#scrollProgress');
  const background = [$('#main'), $('.site-footer')].filter(Boolean);
  const desktopItems = $$('.desktop-nav .has-submenu');
  const mobileSubmenuToggles = $$('.mobile-submenu-toggle', menu);

  function setDesktopSubmenu(item, open) {
    const button = item.querySelector('.submenu-toggle');
    item.classList.toggle('is-open', open);
    button?.setAttribute('aria-expanded', String(open));
    button?.setAttribute('aria-label', `${item.querySelector('a')?.textContent?.trim() || 'Alt menü'} alt menüsünü ${open ? 'kapat' : 'aç'}`);
  }

  function closeDesktopSubmenus(except = null) {
    desktopItems.forEach((item) => {
      if (item !== except) setDesktopSubmenu(item, false);
    });
  }

  function setMobileSubmenu(button, open) {
    const submenu = button.getAttribute('aria-controls') ? document.getElementById(button.getAttribute('aria-controls')) : null;
    const label = button.closest('.mobile-nav-item')?.querySelector('.mobile-nav-parent a')?.textContent?.trim() || 'Alt menü';
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', `${label} alt menüsünü ${open ? 'kapat' : 'aç'}`);
    if (submenu) submenu.hidden = !open;
  }

  function updateScrollUi() {
    header?.classList.toggle('is-scrolled', window.scrollY > 30);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = max > 0 ? `${Math.min(100, (window.scrollY / max) * 100)}%` : '0%';
  }

  function closeMenu() {
    toggle?.classList.remove('is-open');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-label', 'Menüyü aç');
    menu?.classList.remove('is-open');
    menu?.setAttribute('aria-hidden', 'true');
    mobileSubmenuToggles.forEach((button) => setMobileSubmenu(button, false));
    background.forEach((element) => { element.inert = false; });
    document.body.style.overflow = '';
  }

  menu && (menu.inert = false);

  desktopItems.forEach((item) => {
    const button = item.querySelector('.submenu-toggle');
    button?.addEventListener('click', (event) => {
      event.preventDefault();
      const opening = !item.classList.contains('is-open');
      closeDesktopSubmenus(item);
      setDesktopSubmenu(item, opening);
    });
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.desktop-nav')) closeDesktopSubmenus();
  });

  mobileSubmenuToggles.forEach((button) => {
    button.addEventListener('click', () => {
      const opening = button.getAttribute('aria-expanded') !== 'true';
      mobileSubmenuToggles.forEach((otherButton) => setMobileSubmenu(otherButton, otherButton === button && opening));
    });
  });

  toggle?.addEventListener('click', () => {
    const opening = !menu?.classList.contains('is-open');
    toggle.classList.toggle('is-open', opening);
    toggle.setAttribute('aria-expanded', String(opening));
    toggle.setAttribute('aria-label', opening ? 'Menüyü kapat' : 'Menüyü aç');
    menu?.classList.toggle('is-open', opening);
    menu?.setAttribute('aria-hidden', String(!opening));
    if (menu) menu.inert = false;
    background.forEach((element) => { element.inert = opening; });
    document.body.style.overflow = opening ? 'hidden' : '';
    if (opening) menu?.querySelector('a')?.focus();
  });

  $$('#siteNav a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDesktopSubmenus();
    if (event.key === 'Escape' && menu?.classList.contains('is-open')) {
      closeMenu();
      toggle?.focus();
    }
  });
  window.addEventListener('scroll', updateScrollUi, { passive: true });
  window.addEventListener('resize', updateScrollUi);
  updateScrollUi();
}
