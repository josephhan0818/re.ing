/* RE:TWIST Online Shop + Cart Drawer — Dual Gateway: Taiwan ECPay (TWD) & Europe/Intl Stripe (EUR) */
(function () {
  'use strict';

  var catalog = window.RETWIST_SHOP_CATALOG;
  if (!catalog || !Array.isArray(catalog.products)) return;

  var scriptEl = document.currentScript;
  var scriptSrc = scriptEl ? scriptEl.getAttribute('src') : 'shop.js';
  var retwistPrefix = scriptSrc.split('?')[0].replace(/shop\.js$/, '');
  var siteRoot = retwistPrefix + '../';
  var STORAGE_KEY = 'reing_retwist_cart_v1';
  var REGION_KEY = 'reing_retwist_region_v1';

  // Public ECPay official AIO staging credentials (ONLY for payment-stage.ecpay.com.tw test sandbox; live ddoott keys strictly live on Netlify server)
  var ECPAY_STAGE = {
    actionUrl: 'https://payment-stage.ecpay.com.tw/Cashier/AioCheckOut/V5',
    merchantId: '3002607',
    hashKey: 'pwFHCqoQZGmho4w6',
    hashIV: 'EkRm7iFT261dpevs'
  };

  var I18N = {
    zh: {
      kicker: 'ONLINE SHOP / ECPAY · STRIPE',
      title: '線上選購 RE:TWIST',
      seriesTitle: '收藏這個系列',
      noteTw: '台灣結帳（新台幣）：6 入 NT$900／12 入 NT$1,800，支援綠界信用卡、Apple Pay、ATM 與超商代碼；滿 NT$1,800 免台灣運費。',
      noteEu: '歐洲／國際結帳（歐元含稅）：由 Stripe Tax 自動計算稅金，支援信用卡、Apple Pay 與荷蘭 iDEAL；滿 €54 歐盟免運。',
      regionTw: '台灣 NT$（綠界）',
      regionEu: '歐洲 €（Stripe）',
      testBadgeTw: '綠界測試模式（卡號 4311-9522-2222-2222）',
      testBadgeEu: 'Stripe 測試模式（卡號 4242）',
      inclVat: '含稅價',
      addToCart: '加入購物車',
      added: '已加入 ✓',
      cart: '購物車',
      empty: '購物車目前是空的，挑選喜歡的 RE:TWIST 系列吧！',
      subtotal: '商品小計',
      shippingLine: '台灣運費',
      freeLabel: '免運',
      taxHintTw: '將前往綠界科技（ECPay）安全付款頁，支援信用卡、Apple Pay、ATM 與超商。',
      taxHintEu: '運費與稅金將於 Stripe 安全結帳頁面依收件地址自動計算。',
      checkoutTw: '前往綠界 ECPay 安全結帳',
      checkoutEu: '前往 Stripe 安全結帳',
      redirecting: '正在建立結帳頁面…',
      remove: '移除',
      freeShipRemainingTw: '再加 {amount} 即享台灣免運（未滿運費 NT$80）',
      freeShipUnlockedTw: '已達 NT$1,800，享有台灣免運！',
      freeShipRemainingEu: '再加 {amount} 即享荷蘭／歐盟免運',
      freeShipUnlockedEu: '已達 €54，享有荷蘭／歐盟免運！',
      paymentMethodsTw: '綠界科技 ECPay 安全結帳 · 信用卡 · Apple Pay · ATM · 超商',
      paymentMethodsEu: 'Stripe 安全結帳 · iDEAL · Apple Pay · Visa · Mastercard',
      errorFallback: '結帳連線失敗，請稍後再試。'
    },
    en: {
      kicker: 'ONLINE SHOP / STRIPE · ECPAY',
      title: 'Shop RE:TWIST',
      seriesTitle: 'Collect this series',
      noteTw: 'Taiwan checkout (TWD via ECPay): 6-pack NT$900 / 12-pack NT$1,800. Cards, Apple Pay, ATM & CVS supported. Free TW shipping over NT$1,800.',
      noteEu: 'Europe & Intl checkout (EUR, VAT inclusive): Stripe Tax calculates local tax automatically. Free NL & EU shipping over €54.',
      regionTw: 'Taiwan NT$ (ECPay)',
      regionEu: 'Europe € (Stripe)',
      testBadgeTw: 'ECPay Stage Test Mode',
      testBadgeEu: 'Stripe Test Mode',
      inclVat: 'incl. tax',
      addToCart: 'Add to cart',
      added: 'Added ✓',
      cart: 'Cart',
      empty: 'Your cart is empty. Pick a RE:TWIST blind box or full set to get started.',
      subtotal: 'Subtotal',
      shippingLine: 'Taiwan shipping',
      freeLabel: 'Free',
      taxHintTw: 'You will be redirected to ECPay secure checkout (Taiwan TWD).',
      taxHintEu: 'Shipping & taxes calculated securely on Stripe Checkout based on your delivery address.',
      checkoutTw: 'Checkout with ECPay (TWD)',
      checkoutEu: 'Checkout with Stripe (EUR)',
      redirecting: 'Opening checkout…',
      remove: 'Remove',
      freeShipRemainingTw: 'Add {amount} more for free Taiwan shipping (otherwise NT$80)',
      freeShipUnlockedTw: 'Unlocked free Taiwan shipping (NT$1,800+)!',
      freeShipRemainingEu: 'Add {amount} more for free NL & EU shipping',
      freeShipUnlockedEu: 'Unlocked free NL & EU shipping (€54+)!',
      paymentMethodsTw: 'Secured by ECPay · Visa · Mastercard · JCB · Apple Pay · ATM',
      paymentMethodsEu: 'Secured by Stripe · iDEAL · Apple Pay · Visa · Mastercard',
      errorFallback: 'Could not reach checkout server. Please try again in a moment.'
    },
    ja: {
      kicker: 'ONLINE SHOP / STRIPE · ECPAY',
      title: 'RE:TWIST オンラインストア',
      seriesTitle: 'このシリーズを購入',
      noteTw: '台湾決済（NT$・ECPay）：6個入 NT$900 / 12個入 NT$1,800。NT$1,800 以上で台湾送料無料。',
      noteEu: '欧州・国際決済（EUR 税込・Stripe）：Stripe Tax により税額を自動計算。€54 以上で EU 送料無料。',
      regionTw: '台湾 NT$（ECPay）',
      regionEu: '欧州 €（Stripe）',
      testBadgeTw: 'ECPay テストモード',
      testBadgeEu: 'Stripe テストモード',
      inclVat: '税込',
      addToCart: 'カートに入れる',
      added: '追加しました ✓',
      cart: 'カート',
      empty: 'カートは空です。お好みの RE:TWIST シリーズをお選びください。',
      subtotal: '小計',
      shippingLine: '台湾送料',
      freeLabel: '無料',
      taxHintTw: 'ECPay（緑界科技）の安全な決済画面へ移動します。',
      taxHintEu: '送料および税額は Stripe 決済画面でお届け先住所に応じて自動計算されます。',
      checkoutTw: 'ECPay で決済する（NT$）',
      checkoutEu: 'Stripe で決済する（EUR）',
      redirecting: '決済ページへ移動中…',
      remove: '削除',
      freeShipRemainingTw: 'あと {amount} で台湾送料無料',
      freeShipUnlockedTw: 'NT$1,800 以上で台湾送料無料！',
      freeShipRemainingEu: 'あと {amount} でオランダ・EU 送料無料',
      freeShipUnlockedEu: '€54 以上でオランダ・EU 送料無料！',
      paymentMethodsTw: 'ECPay 安全決済 · Visa · Mastercard · JCB · Apple Pay',
      paymentMethodsEu: 'Stripe 安全決済 · iDEAL · Apple Pay · Visa · Mastercard',
      errorFallback: '決済ページの生成に失敗しました。もう一度お試しください。'
    },
    nl: {
      kicker: 'ONLINE SHOP / STRIPE · ECPAY',
      title: 'Shop RE:TWIST',
      seriesTitle: 'Verzamel deze serie',
      noteTw: 'Taiwan afrekenen (TWD via ECPay): 6-pack NT$900 / 12-pack NT$1.800. Gratis verzending in Taiwan vanaf NT$1.800.',
      noteEu: 'Europa & Internationaal (EUR incl. btw): betaal veilig met iDEAL, Apple Pay of creditcard via Stripe. Gratis EU verzending vanaf €54.',
      regionTw: 'Taiwan NT$ (ECPay)',
      regionEu: 'Europa € (Stripe)',
      testBadgeTw: 'ECPay Testmodus',
      testBadgeEu: 'Stripe Testmodus',
      inclVat: 'incl. btw',
      addToCart: 'In winkelwagen',
      added: 'Toegevoegd ✓',
      cart: 'Winkelwagen',
      empty: 'Je winkelwagen is leeg. Kies een RE:TWIST blind box of complete set.',
      subtotal: 'Subtotaal',
      shippingLine: 'Verzending Taiwan',
      freeLabel: 'Gratis',
      taxHintTw: 'Je wordt doorgestuurd naar ECPay (Taiwan TWD).',
      taxHintEu: 'Verzendkosten en btw worden berekend in Stripe Checkout op basis van je bezorgadres.',
      checkoutTw: 'Afrekenen met ECPay (NT$)',
      checkoutEu: 'Afrekenen met Stripe (€)',
      redirecting: 'Betaalpagina openen…',
      remove: 'Verwijderen',
      freeShipRemainingTw: 'Nog {amount} voor gratis verzending in Taiwan',
      freeShipUnlockedTw: 'Gratis verzending in Taiwan (NT$1.800+)!',
      freeShipRemainingEu: 'Nog {amount} voor gratis NL & EU verzending',
      freeShipUnlockedEu: 'Gratis NL & EU verzending (€54+) geactiveerd!',
      paymentMethodsTw: 'Beveiligd door ECPay · Visa · Mastercard · Apple Pay',
      paymentMethodsEu: 'Beveiligd door Stripe · iDEAL · Apple Pay · Visa · Mastercard',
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
    checkoutError = '';
    renderShopMount();
    renderDrawer();
  }

  function formatEur(cents) {
    var euros = (cents / 100).toFixed(2).replace(/\.00$/, '');
    return '€' + euros;
  }

  function formatTwd(amount) {
    return 'NT$' + Number(amount || 0).toLocaleString('en-US');
  }

  function formatPrice(product, qty) {
    var n = qty || 1;
    return region === 'tw'
      ? formatTwd(product.twdAmount * n)
      : formatEur(product.unitAmount * n);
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

  function saveCart(nextCart) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCart)); } catch (e) {}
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

  function subtotalEurCents() {
    return cart.reduce(function (sum, item) {
      var p = findProduct(item.id);
      return sum + (p ? p.unitAmount * item.quantity : 0);
    }, 0);
  }

  function subtotalTwd() {
    return cart.reduce(function (sum, item) {
      var p = findProduct(item.id);
      return sum + (p ? p.twdAmount * item.quantity : 0);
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

  function submitPostForm(actionUrl, fields) {
    var form = document.createElement('form');
    form.method = 'POST';
    form.action = actionUrl;
    form.style.display = 'none';
    Object.keys(fields).forEach(function (k) {
      var input = document.createElement('input');
      input.type = 'hidden';
      input.name = k;
      input.value = fields[k];
      form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
  }

  function ecpayUrlEncode(str) {
    return encodeURIComponent(str)
      .toLowerCase()
      .replace(/%20/g, '+')
      .replace(/%2d/g, '-')
      .replace(/%5f/g, '_')
      .replace(/%2e/g, '.')
      .replace(/%21/g, '!')
      .replace(/%2a/g, '*')
      .replace(/%28/g, '(')
      .replace(/%29/g, ')');
  }

  async function sha256HexUpper(str) {
    var bytes = new TextEncoder().encode(str);
    var hashBuf = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hashBuf))
      .map(function (b) { return b.toString(16).padStart(2, '0'); })
      .join('')
      .toUpperCase();
  }

  function taiwanDateString() {
    var tw = new Date(Date.now() + 8 * 60 * 60 * 1000);
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return tw.getUTCFullYear() + '/' + pad(tw.getUTCMonth() + 1) + '/' + pad(tw.getUTCDate())
      + ' ' + pad(tw.getUTCHours()) + ':' + pad(tw.getUTCMinutes()) + ':' + pad(tw.getUTCSeconds());
  }

  async function buildStageEcpayFallback() {
    var sub = subtotalTwd();
    var ship = sub >= catalog.freeShippingThresholdTwd ? 0 : catalog.twShippingFeeTwd;
    var total = sub + ship;
    var names = cart.map(function (c) {
      var p = findProduct(c.id);
      return ((p.name.zh || p.name.en).replace(/#/g, '')) + ' x ' + c.quantity;
    });
    if (ship > 0) names.push('台灣運費 x 1');
    var tradeNo = 'REING' + String(Date.now()).slice(-11) + String(Math.floor(Math.random() * 900 + 100));
    var backUrl = 'https://www.reing365.com/retwist/checkout-success/?provider=ecpay&tradeNo='
      + encodeURIComponent(tradeNo) + '&amount=' + total;
    var fields = {
      MerchantID: ECPAY_STAGE.merchantId,
      MerchantTradeNo: tradeNo,
      MerchantTradeDate: taiwanDateString(),
      PaymentType: 'aio',
      TotalAmount: String(total),
      TradeDesc: 'RETWIST Online Store',
      ItemName: names.join('#').slice(0, 400),
      ReturnURL: 'https://reing-checkout.netlify.app/.netlify/functions/ecpay-notify',
      ClientBackURL: backUrl,
      ChoosePayment: 'ALL',
      EncryptType: '1',
      NeedExtraPaidInfo: 'Y'
    };
    var keys = Object.keys(fields).sort(function (a, b) {
      return a.toLowerCase().localeCompare(b.toLowerCase());
    });
    var raw = 'HashKey=' + ECPAY_STAGE.hashKey + '&'
      + keys.map(function (k) { return k + '=' + fields[k]; }).join('&')
      + '&HashIV=' + ECPAY_STAGE.hashIV;
    fields.CheckMacValue = await sha256HexUpper(ecpayUrlEncode(raw));
    return { actionUrl: ECPAY_STAGE.actionUrl, fields: fields };
  }

  async function startEcpayCheckout() {
    try {
      var res = await fetch(catalog.ecpayApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(function (c) { return { id: c.id, quantity: c.quantity }; }),
          lang: getLang()
        })
      });
      var data = await res.json();
      if (!res.ok || !data.actionUrl || !data.fields) {
        throw new Error((data && data.error) || 'ECPay checkout failed');
      }
      submitPostForm(data.actionUrl, data.fields);
      return;
    } catch (err) {
      // Only allow client-side public staging fallback when in test mode
      if (catalog.mode === 'test' && window.crypto && window.crypto.subtle) {
        var stageOrder = await buildStageEcpayFallback();
        submitPostForm(stageOrder.actionUrl, stageOrder.fields);
        return;
      }
      throw err;
    }
  }

  async function startStripeCheckout() {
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
        throw new Error((data && data.error) || 'Stripe checkout failed');
      }
      window.location.href = data.url;
      return;
    } catch (err) {
      if (cart.length === 1) {
        var single = findProduct(cart[0].id);
        if (single && single.paymentLink) {
          window.location.href = single.paymentLink;
          return;
        }
      }
      throw err;
    }
  }

  async function startCheckout() {
    if (isCheckingOut || cart.length === 0) return;
    isCheckingOut = true;
    checkoutError = '';
    renderDrawer();
    try {
      if (region === 'tw') {
        await startEcpayCheckout();
      } else {
        await startStripeCheckout();
      }
    } catch (err) {
      checkoutError = (err && err.message && err.message !== 'Failed to fetch')
        ? err.message
        : t('errorFallback');
      isCheckingOut = false;
      renderDrawer();
    }
  }

  function regionSwitchHTML() {
    return '<div class="rt-region-switch" role="group" aria-label="Checkout region">'
      + '<button type="button" class="rt-region-btn" data-set-region="tw" aria-pressed="' + String(region === 'tw') + '">' + t('regionTw') + '</button>'
      + '<button type="button" class="rt-region-btn" data-set-region="eu" aria-pressed="' + String(region === 'eu') + '">' + t('regionEu') + '</button>'
      + '</div>';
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
      + '      <p class="rt-shop-note">' + (region === 'tw' ? t('noteTw') : t('noteEu')) + '</p>'
      + '    </div>'
      + '    <div class="rt-shop-controls">'
      + regionSwitchHTML()
      + (catalog.mode === 'test' ? '<span class="rt-test-pill">TEST · ' + (region === 'tw' ? t('testBadgeTw') : t('testBadgeEu')) + '</span>' : '')
      + '    </div>'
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
            + '      <div class="rt-product-price">' + formatPrice(p, 1) + '<small>' + t('inclVat') + '</small></div>'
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
    mount.querySelectorAll('[data-set-region]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setRegion(btn.getAttribute('data-set-region'));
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
    var isTw = region === 'tw';
    var subTw = subtotalTwd();
    var subEu = subtotalEurCents();
    var twShipFee = (cart.length > 0 && subTw < catalog.freeShippingThresholdTwd) ? catalog.twShippingFeeTwd : 0;

    var fab = document.getElementById('rt-cart-fab');
    fab.innerHTML = '<span>' + t('cart') + '</span><span class="rt-cart-count">' + count + '</span>';
    fab.setAttribute('aria-label', t('cart') + ' (' + count + ')');

    var shippingText;
    if (isTw) {
      var remTw = catalog.freeShippingThresholdTwd - subTw;
      shippingText = remTw <= 0
        ? t('freeShipUnlockedTw')
        : t('freeShipRemainingTw').replace('{amount}', formatTwd(remTw));
    } else {
      var remEu = catalog.freeShippingThresholdCents - subEu;
      shippingText = remEu <= 0
        ? t('freeShipUnlockedEu')
        : t('freeShipRemainingEu').replace('{amount}', formatEur(remEu));
    }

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
            + '    <strong>' + formatPrice(p, entry.quantity) + '</strong>'
            + '    <button type="button" class="rt-remove-btn" data-remove-sku="' + p.id + '">' + t('remove') + '</button>'
            + '  </div>'
            + '</div>'
            + '</div>';
        }).join('');

    var summaryRows = isTw
      ? '<div class="rt-subtotal-row"><span>' + t('subtotal') + '</span><span>' + formatTwd(subTw) + '</span></div>'
        + (cart.length ? '<div class="rt-subtotal-row" style="font-size:.85rem;color:#555;"><span>' + t('shippingLine') + '</span><span>' + (twShipFee ? formatTwd(twShipFee) : t('freeLabel')) + '</span></div>' : '')
        + '<div class="rt-subtotal-row"><strong>Total</strong><strong>' + formatTwd(subTw + twShipFee) + '</strong></div>'
      : '<div class="rt-subtotal-row"><span>' + t('subtotal') + '</span><strong>' + formatEur(subEu) + '</strong></div>';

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
      + '  <p class="rt-tax-hint">' + (isTw ? t('taxHintTw') : t('taxHintEu')) + '</p>'
      + '  <button type="button" class="rt-checkout-btn" id="rt-checkout-btn"' + (cart.length === 0 || isCheckingOut ? ' disabled' : '') + '>'
      + (isCheckingOut ? t('redirecting') : (isTw ? t('checkoutTw') : t('checkoutEu')))
      + '  </button>'
      + (checkoutError ? '<div class="rt-checkout-error" role="alert">' + checkoutError + '</div>' : '')
      + '  <div class="rt-payment-badges">' + (isTw ? t('paymentMethodsTw') : t('paymentMethodsEu')) + '</div>'
      + '</div>';

    document.getElementById('rt-drawer-close').addEventListener('click', closeDrawer);
    document.getElementById('rt-checkout-btn').addEventListener('click', startCheckout);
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());
