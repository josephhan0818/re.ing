/* RE:TWIST Online Shop + Cart Drawer + Stripe Checkout */
(function () {
  'use strict';

  var catalog = window.RETWIST_SHOP_CATALOG;
  if (!catalog || !Array.isArray(catalog.products)) return;

  var scriptEl = document.currentScript;
  var scriptSrc = scriptEl ? scriptEl.getAttribute('src') : 'shop.js';
  var retwistPrefix = scriptSrc.split('?')[0].replace(/shop\.js$/, '');
  var siteRoot = retwistPrefix + '../';
  var STORAGE_KEY = 'reing_retwist_cart_v1';

  var I18N = {
    zh: {
      kicker: 'ONLINE SHOP / STRIPE CHECKOUT',
      title: '線上選購 RE:TWIST',
      seriesTitle: '收藏這個系列',
      note: '歐元含稅標價，結帳時依配送國家由 Stripe Tax 自動計算稅金，支援信用卡、Apple Pay 與荷蘭 iDEAL。',
      testBadge: 'Stripe 測試模式（可用 4242 測試卡試刷）',
      inclVat: '含稅參考價',
      addToCart: '加入購物車',
      added: '已加入 ✓',
      cart: '購物車',
      empty: '購物車目前是空的，挑選喜歡的 RE:TWIST 系列吧！',
      subtotal: '小計',
      taxHint: '運費與稅金將於 Stripe 安全結帳頁面依收件地址自動計算。',
      checkout: '前往 Stripe 安全結帳',
      redirecting: '正在建立結帳頁面…',
      remove: '移除',
      freeShipRemaining: '再加 {amount} 即享荷蘭／歐盟免運',
      freeShipUnlocked: '已達 €80，享有荷蘭／歐盟免運！',
      paymentMethods: 'Stripe 安全結帳 · iDEAL · Apple Pay · Visa · Mastercard',
      errorFallback: '結帳連線失敗，請稍後再試或改用單品結帳。'
    },
    en: {
      kicker: 'ONLINE SHOP / STRIPE CHECKOUT',
      title: 'Shop RE:TWIST',
      seriesTitle: 'Collect this series',
      note: 'Prices shown in EUR (VAT inclusive). Stripe Tax calculates local tax at checkout. Cards, Apple Pay & iDEAL supported.',
      testBadge: 'Stripe Test Mode',
      inclVat: 'incl. VAT',
      addToCart: 'Add to cart',
      added: 'Added ✓',
      cart: 'Cart',
      empty: 'Your cart is empty. Pick a RE:TWIST blind box or full set to get started.',
      subtotal: 'Subtotal',
      taxHint: 'Shipping & taxes calculated securely on Stripe Checkout based on your delivery address.',
      checkout: 'Checkout with Stripe',
      redirecting: 'Opening Stripe Checkout…',
      remove: 'Remove',
      freeShipRemaining: 'Add {amount} more for free NL & EU shipping',
      freeShipUnlocked: 'Unlocked free NL & EU shipping (€80+)!',
      paymentMethods: 'Secured by Stripe · iDEAL · Apple Pay · Visa · Mastercard',
      errorFallback: 'Could not reach checkout server. Please try again in a moment.'
    },
    ja: {
      kicker: 'ONLINE SHOP / STRIPE CHECKOUT',
      title: 'RE:TWIST オンラインストア',
      seriesTitle: 'このシリーズを購入',
      note: '価格はユーロ（税込）表示です。Stripe Tax により配送先に応じた税額が自動計算されます。',
      testBadge: 'Stripe テストモード',
      inclVat: '税込',
      addToCart: 'カートに入れる',
      added: '追加しました ✓',
      cart: 'カート',
      empty: 'カートは空です。お好みの RE:TWIST シリーズをお選びください。',
      subtotal: '小計',
      taxHint: '送料および税額は Stripe 決済画面でお届け先住所に応じて自動計算されます。',
      checkout: 'Stripe で安全に決済する',
      redirecting: '決済ページへ移動中…',
      remove: '削除',
      freeShipRemaining: 'あと {amount} でオランダ・EU 送料無料',
      freeShipUnlocked: '€80 以上でオランダ・EU 送料無料が適用されます！',
      paymentMethods: 'Stripe 安全決済 · iDEAL · Apple Pay · Visa · Mastercard',
      errorFallback: '決済ページの生成に失敗しました。もう一度お試しください。'
    },
    nl: {
      kicker: 'ONLINE SHOP / STRIPE CHECKOUT',
      title: 'Shop RE:TWIST',
      seriesTitle: 'Verzamel deze serie',
      note: 'Prijzen in EUR inclusief btw. Betaal veilig met iDEAL, Apple Pay of creditcard via Stripe.',
      testBadge: 'Stripe Testmodus',
      inclVat: 'incl. btw',
      addToCart: 'In winkelwagen',
      added: 'Toegevoegd ✓',
      cart: 'Winkelwagen',
      empty: 'Je winkelwagen is leeg. Kies een RE:TWIST blind box of complete set.',
      subtotal: 'Subtotaal',
      taxHint: 'Verzendkosten en btw worden berekend in Stripe Checkout op basis van je bezorgadres.',
      checkout: 'Afrekenen met Stripe',
      redirecting: 'Stripe Checkout openen…',
      remove: 'Verwijderen',
      freeShipRemaining: 'Nog {amount} voor gratis NL & EU verzending',
      freeShipUnlocked: 'Gratis NL & EU verzending (€80+) geactiveerd!',
      paymentMethods: 'Beveiligd door Stripe · iDEAL · Apple Pay · Visa · Mastercard',
      errorFallback: 'Kon de betaalpagina niet openen. Probeer het opnieuw.'
    }
  };

  function getLang() {
    var raw = document.documentElement.dataset.lang || document.documentElement.lang || localStorage.getItem('language') || 'en';
    var code = raw.toLowerCase().split('-')[0];
    return I18N[code] ? code : 'en';
  }

  function t(key) {
    var lang = getLang();
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

  function formatEur(cents) {
    var euros = (cents / 100).toFixed(2).replace(/\.00$/, '');
    return '€' + euros;
  }

  function loadCart() {
    try {
      var parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (entry) {
        return entry && findProduct(entry.id) && Number.isInteger(entry.quantity) && entry.quantity > 0;
      });
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) {}
  }

  function findProduct(id) {
    for (var i = 0; i < catalog.products.length; i++) {
      if (catalog.products[i].id === id) return catalog.products[i];
    }
    return null;
  }

  var cart = loadCart();
  var isDrawerOpen = false;
  var isCheckingOut = false;
  var checkoutError = '';

  function totalCount() {
    return cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
  }

  function subtotalCents() {
    return cart.reduce(function (sum, item) {
      var p = findProduct(item.id);
      return sum + (p ? p.unitAmount * item.quantity : 0);
    }, 0);
  }

  function addToCart(id, btnEl) {
    var p = findProduct(id);
    if (!p) return;
    var existing = null;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) { existing = cart[i]; break; }
    }
    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + 1);
    } else {
      cart.push({ id: id, quantity: 1 });
    }
    saveCart(cart);
    checkoutError = '';
    renderDrawer();
    if (btnEl) {
      var orig = t('addToCart');
      btnEl.textContent = t('added');
      setTimeout(function () { btnEl.textContent = orig; }, 900);
    }
    openDrawer();
  }

  function updateQty(id, delta) {
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) {
        cart[i].quantity += delta;
        if (cart[i].quantity <= 0) cart.splice(i, 1);
        else if (cart[i].quantity > 20) cart[i].quantity = 20;
        break;
      }
    }
    saveCart(cart);
    checkoutError = '';
    renderDrawer();
  }

  function removeItem(id) {
    cart = cart.filter(function (c) { return c.id !== id; });
    saveCart(cart);
    checkoutError = '';
    renderDrawer();
  }

  function openDrawer() {
    isDrawerOpen = true;
    var backdrop = document.getElementById('rt-cart-backdrop');
    var drawer = document.getElementById('rt-cart-drawer');
    if (backdrop) backdrop.classList.add('is-open');
    if (drawer) {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    isDrawerOpen = false;
    var backdrop = document.getElementById('rt-cart-backdrop');
    var drawer = document.getElementById('rt-cart-drawer');
    if (backdrop) backdrop.classList.remove('is-open');
    if (drawer) {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = '';
  }

  async function startCheckout() {
    if (isCheckingOut || cart.length === 0) return;
    isCheckingOut = true;
    checkoutError = '';
    renderDrawer();

    var lang = getLang();
    var cancelUrl = window.location.protocol === 'file:'
      ? 'https://www.reing365.com/retwist/'
      : window.location.href;
    var successUrl = window.location.protocol === 'file:'
      ? 'https://www.reing365.com/retwist/checkout-success/'
      : new URL(retwistPrefix + 'checkout-success/', window.location.href).href;

    try {
      var res = await fetch(catalog.checkoutApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(function (c) { return { id: c.id, quantity: c.quantity }; }),
          lang: lang,
          cancelUrl: cancelUrl,
          successUrl: successUrl
        })
      });
      var data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error((data && data.error) || 'Checkout failed');
      }
      window.location.href = data.url;
      return;
    } catch (err) {
      // Fallback: if single SKU with quantity 1, allow direct Stripe Payment Link
      if (cart.length === 1 && cart[0].quantity === 1) {
        var single = findProduct(cart[0].id);
        if (single && single.paymentLink) {
          window.location.href = single.paymentLink;
          return;
        }
      }
      checkoutError = (err && err.message && err.message !== 'Failed to fetch')
        ? err.message
        : t('errorFallback');
    } finally {
      isCheckingOut = false;
      renderDrawer();
    }
  }

  function renderShopMount() {
    var mount = document.getElementById('retwist-shop-mount');
    if (!mount) return;
    var filterSeries = mount.getAttribute('data-series') || 'all';
    var compact = filterSeries !== 'all';
    var items = catalog.products.filter(function (p) {
      return filterSeries === 'all' || p.series === filterSeries;
    });
    var lang = getLang();

    mount.className = 'rt-shop-section' + (compact ? ' rt-shop-compact' : '');
    mount.innerHTML = ''
      + '<div class="rt-shop-inner">'
      + '  <div class="rt-shop-head">'
      + '    <div>'
      + '      <span class="rt-shop-kicker">' + t('kicker') + '</span>'
      + '      <h2 class="rt-shop-title">' + (compact ? t('seriesTitle') : t('title')) + '</h2>'
      + '      <p class="rt-shop-note">' + t('note') + '</p>'
      + '    </div>'
      + (catalog.mode === 'test' ? '    <span class="rt-test-pill">TEST · ' + t('testBadge') + '</span>' : '')
      + '  </div>'
      + '  <div class="rt-shop-grid">'
      + items.map(function (p) {
          var badge = (p.badge && (p.badge[lang] || p.badge.en)) || '';
          var name = (p.name && (p.name[lang] || p.name.en)) || p.id;
          var desc = (p.desc && (p.desc[lang] || p.desc.en)) || '';
          return '<article class="rt-product-card">'
            + '  <div class="rt-product-media"><img src="' + siteRoot + p.image + '" alt="' + name.replace(/"/g, '&quot;') + '" loading="lazy"></div>'
            + '  <div class="rt-product-body">'
            + '    <span class="rt-product-badge">' + badge + '</span>'
            + '    <h3 class="rt-product-name">' + name + '</h3>'
            + '    <p class="rt-product-desc">' + desc + '</p>'
            + '    <div class="rt-product-footer">'
            + '      <div class="rt-product-price">' + formatEur(p.unitAmount) + '<small>' + t('inclVat') + '</small></div>'
            + '      <button type="button" class="rt-add-btn" data-add-sku="' + p.id + '">' + t('addToCart') + '</button>'
            + '    </div>'
            + '  </div>'
            + '</article>';
        }).join('')
      + '  </div>'
      + '</div>';

    mount.querySelectorAll('[data-add-sku]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        addToCart(btn.getAttribute('data-add-sku'), btn);
      });
    });
  }

  function ensureDrawerElements() {
    if (document.getElementById('rt-cart-fab')) return;

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'rt-cart-fab';
    fab.className = 'rt-cart-fab';
    fab.addEventListener('click', openDrawer);
    document.body.appendChild(fab);

    var backdrop = document.createElement('div');
    backdrop.id = 'rt-cart-backdrop';
    backdrop.className = 'rt-cart-backdrop';
    backdrop.addEventListener('click', closeDrawer);
    document.body.appendChild(backdrop);

    var drawer = document.createElement('aside');
    drawer.id = 'rt-cart-drawer';
    drawer.className = 'rt-cart-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(drawer);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isDrawerOpen) closeDrawer();
    });
  }

  function renderDrawer() {
    ensureDrawerElements();
    var lang = getLang();
    var count = totalCount();
    var sub = subtotalCents();
    var remaining = catalog.freeShippingThresholdCents - sub;

    var fab = document.getElementById('rt-cart-fab');
    fab.innerHTML = '<span>' + t('cart') + '</span><span class="rt-cart-count">' + count + '</span>';
    fab.setAttribute('aria-label', t('cart') + ' (' + count + ')');

    var shippingText = remaining <= 0
      ? t('freeShipUnlocked')
      : t('freeShipRemaining').replace('{amount}', formatEur(remaining));

    var itemsHTML = cart.length === 0
      ? '<div class="rt-drawer-empty">' + t('empty') + '</div>'
      : cart.map(function (entry) {
          var p = findProduct(entry.id);
          if (!p) return '';
          var name = (p.name && (p.name[lang] || p.name.en)) || p.id;
          return '<div class="rt-cart-item">'
            + '<img src="' + siteRoot + p.image + '" alt="">'
            + '<div>'
            + '  <div class="rt-cart-item-title">' + name + '</div>'
            + '  <div class="rt-cart-item-row">'
            + '    <div class="rt-qty-group">'
            + '      <button type="button" data-qty-dec="' + p.id + '" aria-label="Decrease">−</button>'
            + '      <span>' + entry.quantity + '</span>'
            + '      <button type="button" data-qty-inc="' + p.id + '" aria-label="Increase">+</button>'
            + '    </div>'
            + '    <strong>' + formatEur(p.unitAmount * entry.quantity) + '</strong>'
            + '    <button type="button" class="rt-remove-btn" data-remove-sku="' + p.id + '">' + t('remove') + '</button>'
            + '  </div>'
            + '</div>'
            + '</div>';
        }).join('');

    var drawer = document.getElementById('rt-cart-drawer');
    drawer.innerHTML = ''
      + '<div class="rt-drawer-head">'
      + '  <h2>' + t('cart') + ' (' + count + ')</h2>'
      + '  <button type="button" class="rt-drawer-close" id="rt-drawer-close" aria-label="Close">&times;</button>'
      + '</div>'
      + '<div class="rt-shipping-bar">' + shippingText + '</div>'
      + '<div class="rt-drawer-items">' + itemsHTML + '</div>'
      + '<div class="rt-drawer-foot">'
      + '  <div class="rt-subtotal-row"><span>' + t('subtotal') + '</span><strong>' + formatEur(sub) + '</strong></div>'
      + '  <p class="rt-tax-hint">' + t('taxHint') + '</p>'
      + '  <button type="button" class="rt-checkout-btn" id="rt-checkout-btn"' + (cart.length === 0 || isCheckingOut ? ' disabled' : '') + '>'
      + (isCheckingOut ? t('redirecting') : t('checkout'))
      + '  </button>'
      + (checkoutError ? '<div class="rt-checkout-error" role="alert">' + checkoutError + '</div>' : '')
      + '  <div class="rt-payment-badges">' + t('paymentMethods') + '</div>'
      + '</div>';

    document.getElementById('rt-drawer-close').addEventListener('click', closeDrawer);
    document.getElementById('rt-checkout-btn').addEventListener('click', startCheckout);
    drawer.querySelectorAll('[data-qty-dec]').forEach(function (b) {
      b.addEventListener('click', function () { updateQty(b.getAttribute('data-qty-dec'), -1); });
    });
    drawer.querySelectorAll('[data-qty-inc]').forEach(function (b) {
      b.addEventListener('click', function () { updateQty(b.getAttribute('data-qty-inc'), 1); });
    });
    drawer.querySelectorAll('[data-remove-sku]').forEach(function (b) {
      b.addEventListener('click', function () { removeItem(b.getAttribute('data-remove-sku')); });
    });
  }

  function init() {
    renderShopMount();
    renderDrawer();
    new MutationObserver(function () {
      renderShopMount();
      renderDrawer();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-lang'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());
