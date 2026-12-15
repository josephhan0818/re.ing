/* RE:TWIST Online Shop + Cart Drawer — Routes directly to custom re-ing TapPay Checkout (/retwist/checkout/) */
(function () {
  'use strict';

  var catalog = window.RETWIST_SHOP_CATALOG;
  if (!catalog || !Array.isArray(catalog.products)) return;

  var scriptEl = document.currentScript;
  var scriptSrc = scriptEl ? scriptEl.getAttribute('src') : 'shop.js';
  var retwistPrefix = scriptSrc.split('?')[0].replace(/shop\.js$/, '');
  var siteRoot = retwistPrefix + '../';
  var STORAGE_KEY = 'reing_retwist_cart_v1';
  var REGION_KEY = 'reing_retwist_region_v2';

  var I18N = {
    zh: {
      kicker: 'ONLINE SHOP / TAPPAY · VISA · APPLE PAY',
      title: '線上選購 RE:TWIST',
      seriesTitle: '收藏這個系列',
      noteTw: '台灣配送：6 入 NT$900／12 入 NT$1,800（滿 NT$1,800 免運），站內直接刷卡結帳（Visa / Mastercard / JCB / Apple Pay）。',
      noteEu: '歐洲／海外含運價：6 入 €36（NT$1,260）／12 入 €72（NT$2,520），已含國際運費！站內直接刷全球 Visa / Mastercard（以新台幣結帳）。',
      regionTw: '台灣配送（NT$）',
      regionEu: '歐洲／海外含運（€36 / €72）',
      qrBtn: '參展掃碼結帳 ↗',
      testBadge: 'TapPay 測試模式（卡號 4242）',
      subPriceTw: '含稅價',
      subPriceEu: '含海外運費 · 約 NT${twd}',
      addToCart: '加入購物車',
      added: '已加入 ✓',
      cart: '購物車',
      empty: '購物車目前是空的，挑選喜歡的 RE:TWIST 6 入或 12 入組吧！',
      subtotal: '商品小計',
      shippingLine: '台灣運費',
      intlShippingLine: '國際運費',
      includedLabel: '已含運',
      freeLabel: '免運',
      totalLabel: '結帳總計（TWD）',
      taxHintTw: '下一步將進入 re-ing 專屬站內結帳頁，填寫收件資料並直接輸入卡號完成付款。',
      taxHintEu: '歐洲價格已含國際運費；下一步將於 re-ing 站內結帳頁以 NT${twd} 完成刷卡。',
      checkoutBtn: '前往結帳（填寫資料與刷卡）',
      remove: '移除',
      freeShipRemainingTw: '再加 {amount} 即享台灣免運（未滿運費 NT$80）',
      freeShipUnlockedTw: '已達 NT$1,800，享有台灣免運！',
      freeShipUnlockedEu: '€36（6入）／€72（12入）皆已包含歐洲國際運費！',
      paymentMethods: 'TapPay 站內安全結帳 · PCI-DSS · Visa · Mastercard · JCB · Apple Pay'
    },
    en: {
      kicker: 'ONLINE SHOP / VISA · MASTERCARD · APPLE PAY',
      title: 'Shop RE:TWIST',
      seriesTitle: 'Collect this series',
      noteTw: 'Taiwan delivery: 6-pack NT$900 / 12-pack NT$1,800 (free TW shipping NT$1,800+). Pay directly on-site with Visa / Mastercard / JCB.',
      noteEu: 'Europe & Intl (shipping included): 6-pack €36 (NT$1,260) / 12-pack €72 (NT$2,520). On-site secure checkout charged in TWD.',
      regionTw: 'Taiwan (NT$)',
      regionEu: 'Europe / Intl (€36 · €72 incl. shipping)',
      qrBtn: 'Exhibition QR Pay ↗',
      testBadge: 'TapPay Sandbox Mode',
      subPriceTw: 'incl. tax',
      subPriceEu: 'incl. intl shipping · NT${twd}',
      addToCart: 'Add to cart',
      added: 'Added ✓',
      cart: 'Cart',
      empty: 'Your cart is empty. Choose a 6-pack or 12-pack RE:TWIST set.',
      subtotal: 'Subtotal',
      shippingLine: 'Taiwan shipping',
      intlShippingLine: 'International shipping',
      includedLabel: 'Included',
      freeLabel: 'Free',
      totalLabel: 'Checkout Total (TWD)',
      taxHintTw: 'Continue to re-ing on-site checkout to enter shipping & payment details.',
      taxHintEu: 'International shipping included. Charged in TWD (NT${twd}) on re-ing secure checkout.',
      checkoutBtn: 'Proceed to Checkout',
      remove: 'Remove',
      freeShipRemainingTw: 'Add {amount} more for free Taiwan shipping (otherwise NT$80)',
      freeShipUnlockedTw: 'Unlocked free Taiwan shipping (NT$1,800+)!',
      freeShipUnlockedEu: 'Europe & international shipping is included in €36 / €72!',
      paymentMethods: 'Secured by TapPay · PCI-DSS · Visa · Mastercard · JCB · Apple Pay'
    },
    ja: {
      kicker: 'ONLINE SHOP / VISA · MASTERCARD · APPLE PAY',
      title: 'RE:TWIST オンラインストア',
      seriesTitle: 'このシリーズを購入',
      noteTw: '台湾配送：6個入 NT$900 / 12個入 NT$1,800（NT$1,800以上で送料無料）。',
      noteEu: '海外・欧州配送（国際送料込み）：6個入 €36（NT$1,260）/ 12個入 €72（NT$2,520）。サイト内で直接カード決済（TWD）。',
      regionTw: '台湾配送（NT$）',
      regionEu: '海外・欧州送料込み（€36 / €72）',
      qrBtn: '展示会 QR 決済 ↗',
      testBadge: 'TapPay テストモード',
      subPriceTw: '税込',
      subPriceEu: '国際送料込・NT${twd}',
      addToCart: 'カートに入れる',
      added: '追加しました ✓',
      cart: 'カート',
      empty: 'カートは空です。6個入または12個入セットをお選びください。',
      subtotal: '小計',
      shippingLine: '台湾送料',
      intlShippingLine: '国際送料',
      includedLabel: '送料込み',
      freeLabel: '無料',
      totalLabel: 'お支払い合計（TWD）',
      taxHintTw: 're-ing 専用チェックアウト画面でお届け先とカード情報を入力します。',
      taxHintEu: '国際送料込み価格です。チェックアウト画面で NT${twd} として決済されます。',
      checkoutBtn: 'レジへ進む',
      remove: '削除',
      freeShipRemainingTw: 'あと {amount} で台湾送料無料',
      freeShipUnlockedTw: 'NT$1,800 以上で台湾送料無料！',
      freeShipUnlockedEu: '€36（6個入）/ €72（12個入）は国際送料込みです！',
      paymentMethods: 'TapPay 安全決済 · PCI-DSS · Visa · Mastercard · JCB'
    },
    nl: {
      kicker: 'ONLINE SHOP / VISA · MASTERCARD · APPLE PAY',
      title: 'Shop RE:TWIST',
      seriesTitle: 'Verzamel deze serie',
      noteTw: 'Levering Taiwan: 6-pack NT$900 / 12-pack NT$1.800 (gratis verzending vanaf NT$1.800).',
      noteEu: 'Europa (incl. internationale verzending): 6-pack €36 (NT$1.260) / 12-pack €72 (NT$2.520). Veilig direct op onze pagina afrekenen.',
      regionTw: 'Taiwan (NT$)',
      regionEu: 'Europa (€36 · €72 incl. verzending)',
      qrBtn: 'Beurs QR Betalen ↗',
      testBadge: 'TapPay Testmodus',
      subPriceTw: 'incl. btw',
      subPriceEu: 'incl. verzending · NT${twd}',
      addToCart: 'In winkelwagen',
      added: 'Toegevoegd ✓',
      cart: 'Winkelwagen',
      empty: 'Je winkelwagen is leeg. Kies een 6-pack of 12-pack.',
      subtotal: 'Subtotaal',
      shippingLine: 'Verzending Taiwan',
      intlShippingLine: 'Internationale verzending',
      includedLabel: 'Inbegrepen',
      freeLabel: 'Gratis',
      totalLabel: 'Totaal afrekenen (TWD)',
      taxHintTw: 'Ga verder naar de re-ing betaalpagina om gegevens en kaart in te vullen.',
      taxHintEu: 'Internationale verzending inbegrepen. Afrekening in TWD (NT${twd}).',
      checkoutBtn: 'Ga naar afrekenen',
      remove: 'Verwijderen',
      freeShipRemainingTw: 'Nog {amount} voor gratis verzending in Taiwan',
      freeShipUnlockedTw: 'Gratis verzending in Taiwan (NT$1.800+)!',
      freeShipUnlockedEu: 'Internationale verzending naar Europa zit in €36 / €72 inbegrepen!',
      paymentMethods: 'Beveiligd door TapPay · PCI-DSS · Visa · Mastercard · JCB'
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

  function loadRegion() {
    try {
      var saved = localStorage.getItem(REGION_KEY);
      if (saved === 'tw' || saved === 'eu') return saved;
    } catch (e) {}
    return getLang() === 'zh' ? 'tw' : 'eu';
  }

  var region = loadRegion();

  function setRegion(next) {
    if (next !== 'tw' && next !== 'eu') return;
    region = next;
    try { localStorage.setItem(REGION_KEY, next); } catch (e) {}
    renderShopMount();
    renderDrawer();
  }

  function formatTwd(amount) { return 'NT$' + Number(amount || 0).toLocaleString('en-US'); }
  function formatEur(eur) { return '€' + Number(eur || 0).toLocaleString('en-US'); }

  function findProduct(id) {
    for (var i = 0; i < catalog.products.length; i++) {
      if (catalog.products[i].id === id) return catalog.products[i];
    }
    return null;
  }

  function loadCart() {
    try {
      var parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (entry) {
        return entry && findProduct(entry.id) && Number.isInteger(entry.quantity) && entry.quantity > 0;
      });
    } catch (e) { return []; }
  }

  function saveCart(nextCart) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCart)); } catch (e) {}
  }

  var cart = loadCart();
  var isDrawerOpen = false;

  function totalCount() {
    return cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
  }

  function subtotalTwd() {
    return cart.reduce(function (sum, item) {
      var p = findProduct(item.id);
      if (!p) return sum;
      return sum + (region === 'eu' ? p.euTwdAmount : p.twdAmount) * item.quantity;
    }, 0);
  }

  function subtotalEur() {
    return cart.reduce(function (sum, item) {
      var p = findProduct(item.id);
      return sum + (p ? p.euEurAmount * item.quantity : 0);
    }, 0);
  }

  function shippingTwd() {
    if (cart.length === 0 || region === 'eu') return 0;
    return subtotalTwd() >= catalog.freeShippingThresholdTwd ? 0 : catalog.twShippingFeeTwd;
  }

  function addToCart(id, btnEl) {
    var p = findProduct(id);
    if (!p) return;
    var existing = null;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) { existing = cart[i]; break; }
    }
    if (existing) existing.quantity = Math.min(20, existing.quantity + 1);
    else cart.push({ id: id, quantity: 1 });
    saveCart(cart);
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
    renderDrawer();
  }

  function removeItem(id) {
    cart = cart.filter(function (c) { return c.id !== id; });
    saveCart(cart);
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

  function goToCustomCheckout() {
    if (cart.length === 0) return;
    saveCart(cart);
    try { localStorage.setItem(REGION_KEY, region); } catch (e) {}
    var suffix = window.location.protocol === 'file:' ? 'checkout/index.html' : 'checkout/';
    window.location.href = retwistPrefix + suffix + '?mode=' + encodeURIComponent(region);
  }

  function regionSwitchHTML() {
    return '<div class="rt-region-switch" role="group" aria-label="Delivery region">'
      + '<button type="button" class="rt-region-btn" data-set-region="tw" aria-pressed="' + String(region === 'tw') + '">' + t('regionTw') + '</button>'
      + '<button type="button" class="rt-region-btn" data-set-region="eu" aria-pressed="' + String(region === 'eu') + '">' + t('regionEu') + '</button>'
      + '</div>';
  }

  function escapeAttr(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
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
    var isEu = region === 'eu';
    var qrHref = retwistPrefix + (window.location.protocol === 'file:' ? 'pay/index.html' : 'pay/');

    mount.className = 'rt-shop-section' + (compact ? ' rt-shop-compact' : '');
    mount.innerHTML = ''
      + '<div class="rt-shop-inner">'
      + '  <div class="rt-shop-head">'
      + '    <div>'
      + '      <span class="rt-shop-kicker">' + t('kicker') + '</span>'
      + '      <h2 class="rt-shop-title">' + (compact ? t('seriesTitle') : t('title')) + '</h2>'
      + '      <p class="rt-shop-note">' + (isEu ? t('noteEu') : t('noteTw')) + '</p>'
      + '    </div>'
      + '    <div class="rt-shop-controls">'
      + regionSwitchHTML()
      + '      <a class="rt-qr-link" href="' + qrHref + '">' + t('qrBtn') + '</a>'
      + (catalog.mode === 'test' ? '<span class="rt-test-pill">TEST · ' + t('testBadge') + '</span>' : '')
      + '    </div>'
      + '  </div>'
      + '  <div class="rt-shop-grid">'
      + items.map(function (p) {
          var badge = (p.badge && (p.badge[lang] || p.badge.en)) || '';
          var name = (p.name && (p.name[lang] || p.name.en)) || p.id;
          var desc = (p.desc && (p.desc[lang] || p.desc.en)) || '';
          var mainPrice = isEu ? formatEur(p.euEurAmount) : formatTwd(p.twdAmount);
          var subPrice = isEu
            ? t('subPriceEu').replace('{twd}', Number(p.euTwdAmount).toLocaleString('en-US'))
            : t('subPriceTw');
          return '<article class="rt-product-card">'
            + '  <div class="rt-product-media"><img src="' + siteRoot + p.image + '" alt="' + escapeAttr(name) + '" loading="lazy"></div>'
            + '  <div class="rt-product-body">'
            + '    <span class="rt-product-badge">' + badge + '</span>'
            + '    <h3 class="rt-product-name">' + name + '</h3>'
            + '    <p class="rt-product-desc">' + desc + '</p>'
            + '    <div class="rt-product-footer">'
            + '      <div class="rt-product-price">' + mainPrice + '<small>' + subPrice + '</small></div>'
            + '      <button type="button" class="rt-add-btn" data-add-sku="' + p.id + '">' + t('addToCart') + '</button>'
            + '    </div>'
            + '  </div>'
            + '</article>';
        }).join('')
      + '  </div>'
      + '</div>';

    mount.querySelectorAll('[data-add-sku]').forEach(function (btn) {
      btn.addEventListener('click', function () { addToCart(btn.getAttribute('data-add-sku'), btn); });
    });
    mount.querySelectorAll('[data-set-region]').forEach(function (btn) {
      btn.addEventListener('click', function () { setRegion(btn.getAttribute('data-set-region')); });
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
    var isEu = region === 'eu';
    var subTw = subtotalTwd();
    var subEu = subtotalEur();
    var shipTw = shippingTwd();
    var grandTw = subTw + shipTw;

    var fab = document.getElementById('rt-cart-fab');
    fab.innerHTML = '<span>' + t('cart') + '</span><span class="rt-cart-count">' + count + '</span>';
    fab.setAttribute('aria-label', t('cart') + ' (' + count + ')');

    var shippingText = isEu
      ? t('freeShipUnlockedEu')
      : (catalog.freeShippingThresholdTwd - subTw <= 0
          ? t('freeShipUnlockedTw')
          : t('freeShipRemainingTw').replace('{amount}', formatTwd(catalog.freeShippingThresholdTwd - subTw)));

    var itemsHTML = cart.length === 0
      ? '<div class="rt-drawer-empty">' + t('empty') + '</div>'
      : cart.map(function (entry) {
          var p = findProduct(entry.id);
          if (!p) return '';
          var name = (p.name && (p.name[lang] || p.name.en)) || p.id;
          var linePrice = isEu
            ? formatEur(p.euEurAmount * entry.quantity)
            : formatTwd(p.twdAmount * entry.quantity);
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
            + '    <strong>' + linePrice + '</strong>'
            + '    <button type="button" class="rt-remove-btn" data-remove-sku="' + p.id + '">' + t('remove') + '</button>'
            + '  </div>'
            + '</div>'
            + '</div>';
        }).join('');

    var summaryRows = isEu
      ? '<div class="rt-subtotal-row"><span>' + t('subtotal') + '</span><span>' + formatEur(subEu) + '</span></div>'
        + (cart.length ? '<div class="rt-subtotal-row" style="font-size:.85rem;color:#555;"><span>' + t('intlShippingLine') + '</span><span>' + t('includedLabel') + '</span></div>' : '')
        + '<div class="rt-subtotal-row"><strong>' + t('totalLabel') + '</strong><strong>' + formatTwd(grandTw) + '</strong></div>'
      : '<div class="rt-subtotal-row"><span>' + t('subtotal') + '</span><span>' + formatTwd(subTw) + '</span></div>'
        + (cart.length ? '<div class="rt-subtotal-row" style="font-size:.85rem;color:#555;"><span>' + t('shippingLine') + '</span><span>' + (shipTw ? formatTwd(shipTw) : t('freeLabel')) + '</span></div>' : '')
        + '<div class="rt-subtotal-row"><strong>' + t('totalLabel') + '</strong><strong>' + formatTwd(grandTw) + '</strong></div>';

    var taxHint = isEu
      ? t('taxHintEu').replace('{twd}', Number(grandTw).toLocaleString('en-US'))
      : t('taxHintTw');

    var drawer = document.getElementById('rt-cart-drawer');
    drawer.innerHTML = ''
      + '<div class="rt-drawer-head">'
      + '  <h2>' + t('cart') + ' (' + count + ')</h2>'
      + '  <button type="button" class="rt-drawer-close" id="rt-drawer-close" aria-label="Close">&times;</button>'
      + '</div>'
      + '<div class="rt-drawer-region">' + regionSwitchHTML() + '</div>'
      + '<div class="rt-shipping-bar">' + shippingText + '</div>'
      + '<div class="rt-drawer-items">' + itemsHTML + '</div>'
      + '<div class="rt-drawer-foot">'
      + summaryRows
      + '  <p class="rt-tax-hint">' + taxHint + '</p>'
      + '  <button type="button" class="rt-checkout-btn" id="rt-checkout-btn"' + (cart.length === 0 ? ' disabled' : '') + '>' + t('checkoutBtn') + '</button>'
      + '  <div class="rt-payment-badges">' + t('paymentMethods') + '</div>'
      + '</div>';

    document.getElementById('rt-drawer-close').addEventListener('click', closeDrawer);
    document.getElementById('rt-checkout-btn').addEventListener('click', goToCustomCheckout);
    drawer.querySelectorAll('[data-set-region]').forEach(function (b) {
      b.addEventListener('click', function () { setRegion(b.getAttribute('data-set-region')); });
    });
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

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
