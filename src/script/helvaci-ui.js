export function initHelvaciUi() {
  const toggle = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#nav');
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  const setMenu = (open) => {
    if (!toggle || !navigation) return;
    navigation.classList.toggle('open', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
  };

  navigation?.querySelectorAll('a[href]').forEach((link) => {
    const active = link.getAttribute('href') === currentPage;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
    link.addEventListener('click', () => setMenu(false));
  });

  toggle?.addEventListener('click', () => setMenu(!navigation?.classList.contains('open')));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigation?.classList.contains('open')) {
      setMenu(false);
      toggle?.focus();
    }
  });

  const heroVideo = document.querySelector('#hero-video');
  if (heroVideo && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !document.hidden) heroVideo.play().catch(() => {});
      else heroVideo.pause();
    }, { threshold: 0.05 });
    observer.observe(heroVideo);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) heroVideo.play().catch(() => {});
      else heroVideo.pause();
    });
  }

  const cards = [...document.querySelectorAll('[data-home-product]')];
  const tabs = [...document.querySelectorAll('[data-home-category]')];
  const setCategory = (category) => {
    cards.forEach((card) => { card.hidden = card.dataset.homeProduct !== category; });
    tabs.forEach((tab) => tab.setAttribute('aria-selected', String(tab.dataset.homeCategory === category)));
  };
  tabs.forEach((tab) => tab.addEventListener('click', () => setCategory(tab.dataset.homeCategory)));

  const menuSearch = document.querySelector('#menu-search');
  const menuFilters = [...document.querySelectorAll('[data-category-filter]')];
  let activeMenuCategory = 'all';
  const updateMenu = () => {
    if (!menuSearch) return;
    const query = menuSearch.value.trim().toLocaleLowerCase('tr');
    let visibleProducts = 0;
    document.querySelectorAll('.official-category').forEach((category) => {
      let categoryVisible = 0;
      category.querySelectorAll('.menu-product').forEach((product) => {
        const matches = product.dataset.search?.toLocaleLowerCase('tr').includes(query);
        product.hidden = !matches;
        if (matches) categoryVisible += 1;
      });
      category.hidden = (activeMenuCategory !== 'all' && category.dataset.category !== activeMenuCategory) || categoryVisible === 0;
      if (!category.hidden) visibleProducts += categoryVisible;
    });
    const empty = document.querySelector('#menu-empty');
    if (empty) empty.hidden = visibleProducts > 0;
  };
  menuSearch?.addEventListener('input', updateMenu);
  menuFilters.forEach((filter) => filter.addEventListener('click', () => {
    activeMenuCategory = filter.dataset.categoryFilter;
    menuFilters.forEach((item) => item.setAttribute('aria-pressed', String(item === filter)));
    updateMenu();
  }));

  const productDialog = document.querySelector('#product-dialog');
  if (productDialog) {
    let trigger;
    document.querySelectorAll('.menu-product[data-product]').forEach((product) => product.addEventListener('click', () => {
      trigger = product;
      const photo = productDialog.querySelector('.dialog-photo');
      const image = product.querySelector('img');
      if (photo && image) photo.replaceChildren(image.cloneNode());
      const name = product.querySelector('h3, h2, strong')?.textContent?.trim() || product.dataset.product;
      const description = product.dataset.search?.replace(name, '').trim() || '';
      productDialog.querySelector('#dialog-name').textContent = name;
      productDialog.querySelector('#dialog-description').textContent = description;
      productDialog.querySelector('#dialog-category').textContent = product.closest('[data-category]')?.querySelector('h2')?.textContent?.trim() || '';
      productDialog.querySelector('#dialog-price').textContent = product.querySelector('.menu-product-price, [data-price]')?.textContent?.trim() || '';
      productDialog.showModal();
    }));
    productDialog.addEventListener('close', () => trigger?.focus());
  }

  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.querySelectorAll('[data-dialog-close], .close').forEach((button) => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
}
