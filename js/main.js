/* ============================================================
   FERREX — Lógica del sitio
   Catálogo, búsqueda, filtros y cotización (guardada localmente).
   ============================================================ */
(function () {
  'use strict';

  let products = window.JC_PRODUCTS || [];
  let categories = window.JC_CATEGORIES || [{ id: 'todos', label: 'Todos' }];
  const FACEBOOK_URL = window.JC_FACEBOOK_URL || '#';
  const WHATSAPP_NUMBER = window.JC_WHATSAPP_NUMBER || '51976691916';
  const STORAGE_KEY = 'ferrex-cotizacion-v1';
  const icons = new Set([
    'booklet', 'spiral', 'envelope', 'key', 'printer', 'card', 'flyer',
    'sticker', 'calendar', 'seal', 'photo', 'plot', 'credential', 'thesis',
    'banner', 'design', 'drill', 'hammer', 'wrench', 'ruler', 'bolt', 'plug', 'pipe', 'paint', 'screw', 'shield', 'box'
  ]);

  let byId = new Map(products.map((p) => [p.id, p]));
  let categoryLabel = new Map(categories.map((c) => [c.id, c.label]));

  function setCatalogData(newProducts, newCategories) {
    if (Array.isArray(newProducts) && newProducts.length) {
      products = newProducts.map(function(p){
        p = Object.assign({}, p);
        p.id = p.id || p.slug;
        p.price = Number(p.price) || 0;
        return p;
      });
      byId = new Map(products.map((p) => [p.id, p]));
    }
    if (Array.isArray(newCategories) && newCategories.length) {
      categories = newCategories;
      categoryLabel = new Map(categories.map((c) => [c.id, c.label]));
    }
  }

  const el = {
    grid: document.getElementById('productGrid'),
    chips: document.getElementById('categoryChips'),
    search: document.getElementById('productSearch'),
    clearSearch: document.getElementById('clearSearch'),
    resultCount: document.getElementById('resultCount'),
    emptyState: document.getElementById('emptyState'),
    resetSearch: document.getElementById('resetSearch'),
    quoteDialog: document.getElementById('quoteDialog'),
    openQuote: document.getElementById('openQuote'),
    closeQuote: document.getElementById('closeQuote'),
    quoteCount: document.getElementById('quoteCount'),
    quoteItems: document.getElementById('quoteItems'),
    quoteEmpty: document.getElementById('quoteEmpty'),
    quoteFoot: document.getElementById('quoteFoot'),
    quoteTotal: document.getElementById('quoteTotal'),
    sendQuote: document.getElementById('sendQuote'),
    copyQuote: document.getElementById('copyQuote'),
    sendWhatsApp: document.getElementById('sendWhatsApp'),
    toast: document.getElementById('toast'),
    navToggle: document.getElementById('navToggle'),
    siteNav: document.getElementById('siteNav'),
    header: document.querySelector('.site-header'),
    toTop: document.getElementById('toTop'),
    year: document.getElementById('year')
  };

  const state = {
    category: 'todos',
    query: '',
    quote: loadQuote()
  };

  let toastTimer = null;
  let searchTimer = null;

  /* ---------- Utilidades ---------- */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalize(text) {
    return String(text)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function money(amount) {
    const n = Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
    return 'S/ ' + n.toLocaleString('es-PE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function iconId(name) {
    return icons.has(name) ? name : 'booklet';
  }

  function categoryName(id) {
    return categoryLabel.get(id) || id;
  }

  /* ---------- Cotización guardada ---------- */
  function loadQuote() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};
      const clean = {};
      Object.keys(parsed).forEach((id) => {
        const qty = Number(parsed[id]);
        if (byId.has(id) && Number.isInteger(qty) && qty > 0) {
          clean[id] = Math.min(qty, 999);
        }
      });
      return clean;
    } catch (error) {
      return {};
    }
  }

  function saveQuote() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.quote));
    } catch (error) {
      /* Almacenamiento no disponible: la cotización sigue en memoria. */
    }
  }

  function quoteUnits() {
    return Object.values(state.quote).reduce((sum, qty) => sum + qty, 0);
  }

  function quoteTotal() {
    return Object.keys(state.quote).reduce((sum, id) => {
      const product = byId.get(id);
      return product ? sum + product.price * state.quote[id] : sum;
    }, 0);
  }

  /* ---------- Chips de categorías ---------- */
  function renderChips() {
    if (!el.chips) return;
    el.chips.innerHTML = categories.map((cat) => {
      const pressed = cat.id === state.category;
      return '<button class="chip" type="button" data-filter="' + cat.id + '" aria-pressed="' + pressed + '">' +
        escapeHtml(cat.label) + '</button>';
    }).join('');
  }

  /* ---------- Catálogo ---------- */
  function filteredProducts() {
    const query = normalize(state.query.trim());
    return products.filter((product) => {
      const matchCategory = state.category === 'todos' || product.category === state.category;
      if (!matchCategory) return false;
      if (!query) return true;
      const haystack = normalize([
        product.name,
        product.description,
        categoryName(product.category),
        product.unit
      ].join(' '));
      return query.split(/\s+/).every((word) => haystack.includes(word));
    });
  }

  function productCard(product, index) {
    const badge = product.badge
      ? '<span class="product-badge">' + escapeHtml(product.badge) + '</span>'
      : '';
    const delay = Math.min(index * 32, 260);
    return '' +
      '<article class="product-card" data-cat="' + escapeHtml(product.category) + '" style="animation-delay:' + delay + 'ms">' +
        '<div class="product-media">' +
          '<img src="' + escapeHtml(product.image || product.image_url || ('assets/products/' + product.id + '.webp')) + '" alt="" width="800" height="500" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">' +
          badge +
        '</div>' +
        '<div class="product-body">' +
          '<p class="product-cat">' + escapeHtml(categoryName(product.category)) + '</p>' +
          '<h3 class="product-name">' + escapeHtml(product.name) + '</h3>' +
          '<p class="product-desc">' + escapeHtml(product.description) + '</p>' +
          '<div class="product-foot">' +
            '<div class="price">' +
              '<span class="price-cur">S/</span>' +
              '<span class="price-num">' + product.price.toFixed(2) + '</span>' +
              '<span class="price-unit">/ ' + escapeHtml(product.unit) + '</span>' +
            '</div>' +
            '<button class="add-btn" type="button" data-add="' + escapeHtml(product.id) + '" ' +
              'aria-label="Agregar ' + escapeHtml(product.name) + ' a mi cotización">' +
              '<svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg><span>Agregar</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function renderProducts(animate) {
    if (!el.grid) return;
    const list = filteredProducts();

    if (animate === false) {
      el.grid.classList.add('no-animation');
    } else {
      el.grid.classList.remove('no-animation');
    }

    el.grid.innerHTML = list.map(productCard).join('');
    el.grid.hidden = list.length === 0;
    if (el.emptyState) el.emptyState.hidden = list.length !== 0;
    updateResultCount(list.length);

    if (el.clearSearch) el.clearSearch.hidden = state.query.length === 0;
  }

  function updateResultCount(count) {
    if (!el.resultCount) return;
    const suffix = count === 1 ? '' : 's';
    if (state.query.trim()) {
      el.resultCount.textContent = count + ' resultado' + suffix + ' para “' + state.query.trim() + '”';
    } else if (state.category !== 'todos') {
      el.resultCount.textContent = 'Mostrando ' + count + ' producto' + suffix + ' en ' + categoryName(state.category);
    } else {
      el.resultCount.textContent = 'Mostrando los ' + count + ' productos';
    }
  }

  function setCategory(id) {
    if (!categoryLabel.has(id)) id = 'todos';
    state.category = id;
    state.query = '';
    if (el.search) el.search.value = '';
    renderChips();
    renderProducts(true);
  }

  function resetFilters() {
    state.category = 'todos';
    state.query = '';
    if (el.search) el.search.value = '';
    renderChips();
    renderProducts(true);
  }

  /* ---------- Añadir a la cotización ---------- */
  function addToQuote(id, button) {
    const product = byId.get(id);
    if (!product) return;
    const current = state.quote[id] || 0;
    state.quote[id] = Math.min(current + 1, 999);
    saveQuote();
    renderQuote();
    updateQuoteBadge(true);
    showToast(product.name + ' se agregó a tu cotización.');
    if (button) {
      const label = button.querySelector('span');
      if (label) {
        button.classList.add('added');
        label.textContent = 'Agregado';
        window.setTimeout(() => {
          button.classList.remove('added');
          label.textContent = 'Agregar';
        }, 1300);
      }
    }
  }

  function updateQuoteBadge(bump) {
    if (!el.quoteCount) return;
    const count = quoteUnits();
    el.quoteCount.textContent = count > 99 ? '99+' : String(count);
    if (bump) {
      el.quoteCount.classList.remove('bump');
      void el.quoteCount.offsetWidth;
      el.quoteCount.classList.add('bump');
    }
  }

  /* ---------- Panel de cotización ---------- */
  function renderQuote(focus) {
    if (!el.quoteItems) return;
    const ids = Object.keys(state.quote);

    if (el.quoteEmpty) el.quoteEmpty.hidden = ids.length > 0;
    if (el.quoteFoot) el.quoteFoot.hidden = ids.length === 0;

    el.quoteItems.innerHTML = ids.map((id, index) => {
      const product = byId.get(id);
      const qty = state.quote[id];
      return '' +
        '<li class="quote-item" data-id="' + escapeHtml(id) + '" style="animation-delay:' + Math.min(index * 40, 200) + 'ms">' +
          '<div class="qi-top">' +
            '<div>' +
              '<p class="qi-cat">' + escapeHtml(categoryName(product.category)) + '</p>' +
              '<h3 class="qi-name">' + escapeHtml(product.name) + '</h3>' +
              '<p class="qi-unit">' + money(product.price) + ' / ' + escapeHtml(product.unit) + '</p>' +
            '</div>' +
            '<button class="qi-remove" type="button" data-remove="' + escapeHtml(id) + '" ' +
              'aria-label="Quitar ' + escapeHtml(product.name) + ' de la cotización">' +
              '<svg class="icon" aria-hidden="true"><use href="#i-close"/></svg>' +
            '</button>' +
          '</div>' +
          '<div class="qi-bottom">' +
            '<div class="qty">' +
              '<button type="button" data-dec="' + escapeHtml(id) + '" aria-label="Quitar una unidad de ' + escapeHtml(product.name) + '"' +
                (qty <= 1 ? ' disabled' : '') + '>' +
                '<svg class="icon" aria-hidden="true"><use href="#i-minus"/></svg>' +
              '</button>' +
              '<output aria-live="polite">' + qty + '</output>' +
              '<button type="button" data-inc="' + escapeHtml(id) + '" aria-label="Agregar una unidad de ' + escapeHtml(product.name) + '"' +
                (qty >= 999 ? ' disabled' : '') + '>' +
                '<svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg>' +
              '</button>' +
            '</div>' +
            '<strong class="qi-total">' + money(product.price * qty) + '</strong>' +
          '</div>' +
        '</li>';
    }).join('');

    if (el.quoteTotal) el.quoteTotal.textContent = money(quoteTotal());
    updateQuoteBadge(false);

    if (focus && el.quoteItems) {
      const target = el.quoteItems.querySelector('[data-' + focus.action + '="' + focus.id + '"]');
      if (target && !target.disabled) {
        target.focus();
      } else {
        const fallback = el.quoteItems.querySelector('[data-id="' + focus.id + '"] [data-inc], [data-id="' + focus.id + '"] [data-dec]');
        if (fallback) fallback.focus();
      }
    }
  }

  function changeQty(id, delta) {
    if (!state.quote[id]) return;
    const next = state.quote[id] + delta;
    if (next < 1) {
      delete state.quote[id];
      saveQuote();
      const remaining = Object.keys(state.quote);
      renderQuote(remaining.length ? { id: remaining[0], action: 'remove' } : null);
      showToast('Producto quitado de tu cotización.');
      return;
    }
    state.quote[id] = Math.min(next, 999);
    saveQuote();
    renderQuote({ id: id, action: delta > 0 ? 'inc' : 'dec' });
  }

  function removeItem(id) {
    if (!state.quote[id]) return;
    delete state.quote[id];
    saveQuote();
    const remaining = Object.keys(state.quote);
    if (remaining.length) {
      renderQuote({ id: remaining[0], action: 'remove' });
    } else {
      renderQuote();
      if (el.closeQuote) el.closeQuote.focus();
    }
    showToast('Producto quitado de tu cotización.');
  }

  function openQuote() {
    if (!el.quoteDialog) return;
    renderQuote();
    if (typeof el.quoteDialog.showModal === 'function') {
      el.quoteDialog.showModal();
    } else {
      el.quoteDialog.setAttribute('open', '');
    }
    document.documentElement.classList.add('dialog-open');
    // Enfoca el cierre en pantallas pequeñas solo si no hay ítems.
    if (el.closeQuote) el.closeQuote.focus({ preventScroll: true });
  }

  function closeQuote() {
    if (!el.quoteDialog) return;
    if (typeof el.quoteDialog.close === 'function') {
      el.quoteDialog.close();
    } else {
      el.quoteDialog.removeAttribute('open');
    }
  }

  function getDialogFocusables() {
    if (!el.quoteDialog) return [];
    return Array.from(el.quoteDialog.querySelectorAll(
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
    )).filter((node) => node.offsetWidth > 0 || node.offsetHeight > 0 || node === document.activeElement);
  }

  function summaryText() {
    const ids = Object.keys(state.quote);
    if (!ids.length) return '';
    const lines = ids.map((id) => {
      const product = byId.get(id);
      const qty = state.quote[id];
      return '• ' + qty + ' × ' + product.name + ' (' + product.unit + ') — ' + money(product.price * qty);
    });
    return [
      'Hola, FERREX. Quisiera cotizar:',
      '',
      ...lines,
      '',
      'Subtotal estimado: ' + money(quoteTotal()),
      'Precios referenciales, sujetos a confirmación de cantidad, material y acabado.'
    ].join('\n');
  }

  function copyText(text) {
    if (!text) return Promise.resolve(false);
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text)
        .then(() => true)
        .catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch (error) {
      return false;
    }
  }

  function copyQuote(openMessenger) {
    const text = summaryText();
    if (!text) {
      showToast('Agrega al menos un producto para cotizar.');
      return;
    }

    // Si se pide enviar, abrimos WhatsApp con el mensaje.
    if (openMessenger) {
      sendWhatsApp();
      return;
    }

    copyText(text).then((ok) => {
      if (ok) {
        showToast('Resumen copiado al portapapeles.');
      } else {
        showToast('No se pudo copiar. Selecciona el texto manualmente.');
      }
    });
  }


  function sendWhatsApp() {
    const text = summaryText();
    if (!text) {
      showToast('Agrega al menos un producto para cotizar.');
      return;
    }
    const url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  /* ---------- Toast ---------- */
  function showToast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      el.toast.classList.remove('is-visible');
    }, 3200);
  }

  /* ---------- Menú móvil ---------- */
  function closeMenu() {
    if (!el.siteNav || !el.navToggle) return;
    el.siteNav.classList.remove('is-open');
    el.navToggle.setAttribute('aria-expanded', 'false');
    el.navToggle.setAttribute('aria-label', 'Abrir menú');
  }

  function toggleMenu() {
    if (!el.siteNav || !el.navToggle) return;
    const open = !el.siteNav.classList.contains('is-open');
    el.siteNav.classList.toggle('is-open', open);
    el.navToggle.setAttribute('aria-expanded', String(open));
    el.navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }

  /* ---------- Eventos ---------- */
  function bindEvents() {
    if (el.chips) {
      el.chips.addEventListener('click', (event) => {
        const chip = event.target.closest('[data-filter]');
        if (!chip) return;
        setCategory(chip.dataset.filter);
      });
    }

    if (el.grid) {
      el.grid.addEventListener('click', (event) => {
        const button = event.target.closest('[data-add]');
        if (!button) return;
        addToQuote(button.dataset.add, button);
      });
    }

    if (el.search) {
      el.search.addEventListener('input', () => {
        state.query = el.search.value;
        // La búsqueda siempre recorre todo el catálogo.
        if (state.category !== 'todos') {
          state.category = 'todos';
          renderChips();
        }
        if (el.clearSearch) el.clearSearch.hidden = state.query.length === 0;
        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(() => renderProducts(false), 110);
      });

      el.search.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && el.search.value) {
          el.search.value = '';
          state.query = '';
          renderProducts(false);
        }
      });
    }

    if (el.clearSearch) {
      el.clearSearch.addEventListener('click', () => {
        if (!el.search) return;
        el.search.value = '';
        state.query = '';
        renderProducts(false);
        el.search.focus();
      });
    }

    if (el.resetSearch) {
      el.resetSearch.addEventListener('click', () => {
        resetFilters();
        const catalog = document.getElementById('catalogo');
        if (catalog) catalog.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // Accesos directos desde servicios o pie de página.
    document.querySelectorAll('[data-jump]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const id = link.dataset.jump;
        if (!categoryLabel.has(id)) return;
        event.preventDefault();
        setCategory(id);
        const catalog = document.getElementById('catalogo');
        if (catalog) {
          const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          catalog.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });

    if (el.openQuote) el.openQuote.addEventListener('click', openQuote);
    if (el.closeQuote) el.closeQuote.addEventListener('click', () => closeQuote());

    if (el.quoteDialog) {
      el.quoteDialog.addEventListener('click', (event) => {
        if (event.target === el.quoteDialog) closeQuote();
      });
      el.quoteDialog.addEventListener('close', () => {
        document.documentElement.classList.remove('dialog-open');
      });

      // Trampa de foco explícita (además del comportamiento nativo de <dialog>).
      el.quoteDialog.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') return;
        const focusables = getDialogFocusables();
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });
    }

    // Si algo fuera del diálogo recibe foco (p. ej. el enlace "saltar"),
    // lo devolvemos al interior mientras la cotización esté abierta.
    document.addEventListener('focusin', (event) => {
      if (!el.quoteDialog || !el.quoteDialog.open) return;
      if (el.quoteDialog.contains(event.target)) return;
      const focusables = getDialogFocusables();
      if (focusables.length) focusables[0].focus();
    });

    document.querySelectorAll('[data-close-quote]').forEach((link) => {
      link.addEventListener('click', () => closeQuote());
    });

    if (el.quoteItems) {
      el.quoteItems.addEventListener('click', (event) => {
        const inc = event.target.closest('[data-inc]');
        const dec = event.target.closest('[data-dec]');
        const remove = event.target.closest('[data-remove]');
        if (inc) changeQty(inc.dataset.inc, 1);
        else if (dec) changeQty(dec.dataset.dec, -1);
        else if (remove) removeItem(remove.dataset.remove);
      });
    }

    if (el.sendQuote) el.sendQuote.addEventListener('click', sendWhatsApp);
    if (el.copyQuote) el.copyQuote.addEventListener('click', () => copyQuote(false));
    if (el.sendWhatsApp) el.sendWhatsApp.addEventListener('click', sendWhatsApp);

    if (el.navToggle) el.navToggle.addEventListener('click', toggleMenu);
    document.querySelectorAll('#siteNav a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (event) => {
      if (!el.siteNav || !el.navToggle) return;
      if (!el.siteNav.classList.contains('is-open')) return;
      if (el.siteNav.contains(event.target) || el.navToggle.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeMenu();
    }, { passive: true });

    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (el.header) el.header.classList.toggle('is-scrolled', y > 8);
      if (el.toTop) el.toTop.classList.toggle('is-visible', y > 700);
    }, { passive: true });

    if (el.toTop) {
      el.toTop.addEventListener('click', () => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      });
    }

    // Cerrar sesión de búsqueda con Escape, aunque el foco esté fuera.
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && el.quoteDialog && el.quoteDialog.open) {
        document.documentElement.classList.remove('dialog-open');
      }
    });
  }

  /* ---------- Animaciones de aparición ---------- */
  function setupReveal() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const node = entry.target;
        node.classList.add('is-visible');
        observer.unobserve(node);
        window.setTimeout(() => {
          node.classList.remove('will-reveal', 'is-visible');
        }, 750);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    items.forEach((item) => {
      item.classList.add('will-reveal');
      observer.observe(item);
    });
  }

  /* ---------- Scroll spy ---------- */
  function setupScrollSpy() {
    if (!('IntersectionObserver' in window)) return;
    const links = Array.from(document.querySelectorAll('#siteNav a[href^="#"]'));
    const sections = links
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const active = link.getAttribute('href') === '#' + entry.target.id;
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    sections.forEach((section) => observer.observe(section));
  }


  /* ---------- Supabase (catálogo dinámico) ---------- */
  async function loadSupabaseProducts() {
    try {
      if (!window.supabase || !window.SUPABASE_URL || !window.SUPABASE_ANON_KEY) return false;
      if (window.SUPABASE_URL.indexOf('REEMPLAZA') !== -1) return false;
      var client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
      var res = await client.from('products').select('*').eq('active', true).order('sort_order', {ascending: true}).order('created_at', {ascending: true});
      if (res.error) { console.warn('Supabase productos:', res.error.message); return false; }
      if (Array.isArray(res.data) && res.data.length) {
        // build categories from data + defaults
        var baseCats = (window.JC_CATEGORIES || []).filter(function(c){return c.id!=='todos';});
        var seen = {};
        baseCats.forEach(function(c){ seen[c.id]=c.label; });
        res.data.forEach(function(p){ if(p.category && !seen[p.category]) seen[p.category]=p.category.charAt(0).toUpperCase()+p.category.slice(1); });
        var cats = [{id:'todos',label:'Todos'}].concat(Object.keys(seen).map(function(id){ return {id:id,label:seen[id]}; }));
        setCatalogData(res.data, cats);
        return true;
      }
    } catch (e) { console.warn('Supabase no disponible', e); }
    return false;
  }

  /* ---------- Inicio ---------- */
  async function init() {
    renderChips();
    renderProducts(true);
    renderQuote();
    updateQuoteBadge(false);
    bindEvents();
    setupReveal();
    setupScrollSpy();
    var loaded = await loadSupabaseProducts();
    if (loaded) {
      var prevCat = state.category;
      renderChips();
      if (!categoryLabel.has(state.category)) state.category = 'todos';
      // re-validate quote ids
      var clean = {};
      Object.keys(state.quote).forEach(function(id){ if(byId.has(id)) clean[id]=state.quote[id]; });
      state.quote = clean; saveQuote();
      renderProducts(true);
      renderQuote();
      updateQuoteBadge(false);
      setupReveal();
    }

    if (el.year) el.year.textContent = String(new Date().getFullYear());

    // Un solo origen de verdad para el enlace de Facebook.
    document.querySelectorAll('a[href*="facebook.com"]').forEach((link) => {
      link.href = FACEBOOK_URL;
    });

    // Estado inicial del header por si la página se abre con scroll.
    if (el.header) el.header.classList.toggle('is-scrolled', window.scrollY > 8);
    if (el.toTop) el.toTop.classList.toggle('is-visible', window.scrollY > 700);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
