/* Shared RE:TWIST product catalog — single source of truth for browser (including file://) and Netlify Functions. */
(function (root, factory) {
  var data = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = data;
  } else {
    root.RETWIST_SHOP_CATALOG = data;
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  return {
    mode: 'test',
    currency: 'eur',
    freeShippingThresholdCents: 8000,
    freeShippingThresholdTwd: 2500,
    twShippingFeeTwd: 80,
    checkoutApiUrl: 'https://reing-checkout.netlify.app/.netlify/functions/create-checkout-session',
    ecpayApiUrl: 'https://reing-checkout.netlify.app/.netlify/functions/create-ecpay-order',
    shippingCountries: [
      'NL', 'BE', 'DE', 'FR', 'ES', 'IT', 'AT', 'LU', 'PT', 'IE',
      'DK', 'SE', 'FI', 'PL', 'CZ', 'GB', 'CH', 'NO',
      'TW', 'JP', 'SG', 'HK', 'KR', 'US', 'CA', 'AU', 'NZ'
    ],
    products: [
      {
        id: 'retwist-2026-blindbox',
        series: 'designer_2026',
        unitAmount: 1500,
        twdAmount: 490,
        priceId: 'price_1UmnDy4kXhFnvlZyKGJUylh3',
        paymentLink: 'https://buy.stripe.com/test_3cI14ga58bpP0kz7yZ5AQ00',
        image: 'assets/retwist-cover/poster-2026.jpg',
        badge: { zh: '2026 亞歐系列 · 盲盒', en: '2026 ASIA × EUROPE · BLIND BOX', ja: '2026 アジア×欧州 · 単品', nl: '2026 AZIË × EUROPA · BLIND BOX' },
        name: {
          zh: 'RE:TWIST 2026 亞歐合作系列（單抽盲盒）',
          en: 'RE:TWIST 2026 Asia × Europe — Blind Box',
          ja: 'RE:TWIST 2026 アジア×ヨーロッパ（ブラインドボックス）',
          nl: 'RE:TWIST 2026 Azië × Europa — Blind Box'
        },
        desc: {
          zh: '隨機 1 款回收海廢與再生玩具設計師公仔（共 12 位台荷西設計師作品）。',
          en: '1 random collectible figure crafted from recycled marine waste & upcycled toys.',
          ja: '海洋廃棄物と再生玩具から生まれたデザイナーフィギュア 1 点（ランダム）。',
          nl: '1 willekeurig verzamelfiguur van gerecycled zeeplastic en speelgoed.'
        }
      },
      {
        id: 'retwist-2026-set',
        series: 'designer_2026',
        unitAmount: 16000,
        twdAmount: 5200,
        priceId: 'price_1UmnE04kXhFnvlZyxtchDsPM',
        paymentLink: 'https://buy.stripe.com/test_7sY14g1yCfG51oD9H75AQ01',
        image: 'assets/retwist-cover/poster-2026.jpg',
        badge: { zh: '2026 亞歐系列 · 收藏全套', en: '2026 ASIA × EUROPE · FULL SET', ja: '2026 アジア×欧州 · 全12種', nl: '2026 AZIË × EUROPA · COMPLETE SET' },
        name: {
          zh: 'RE:TWIST 2026 亞歐合作系列（12 款全套組）',
          en: 'RE:TWIST 2026 Asia × Europe — Complete Set (12)',
          ja: 'RE:TWIST 2026 アジア×ヨーロッパ（全12種セット）',
          nl: 'RE:TWIST 2026 Azië × Europa — Complete Set (12)'
        },
        desc: {
          zh: '一次收藏全部 12 位台灣、荷蘭、西班牙設計師作品，免重複抽盒。',
          en: 'Complete collector edition with all 12 Taiwanese, Dutch & Spanish designer figures.',
          ja: '台湾・オランダ・スペインのデザイナー全12作品をコンプリート。',
          nl: 'Complete collectie met alle 12 ontwerpen uit Taiwan, Nederland en Spanje.'
        }
      },
      {
        id: 'retwist-2025-blindbox',
        series: 'designers_2025',
        unitAmount: 1500,
        twdAmount: 490,
        priceId: 'price_1UmnE14kXhFnvlZy9B9QyKXE',
        paymentLink: 'https://buy.stripe.com/test_5kQ5kw0uy8dD6IX3iJ5AQ02',
        image: 'assets/retwist-cover/poster-2025.png',
        badge: { zh: '2025 台日系列 · 盲盒', en: '2025 TAIWAN × JAPAN · BLIND BOX', ja: '2025 台日コラボ · 単品', nl: '2025 TAIWAN × JAPAN · BLIND BOX' },
        name: {
          zh: 'RE:TWIST 2025 台日合作招財貓（單抽盲盒）',
          en: 'RE:TWIST 2025 Taiwan × Japan — Lucky Cat Blind Box',
          ja: 'RE:TWIST 2025 台日コラボ招き猫（ブラインドボックス）',
          nl: 'RE:TWIST 2025 Taiwan × Japan — Gelukskat Blind Box'
        },
        desc: {
          zh: '隨機 1 款 100% 海洋回收保麗龍製作的台日設計師招財貓公仔。',
          en: '1 random Lucky Cat figure molded from 100% recycled marine styrofoam.',
          ja: '100%海洋発泡スチロール再生素材の招き猫フィギュア 1 点（ランダム）。',
          nl: '1 willekeurige Gelukskat van 100% gerecycled maritiem piepschuim.'
        }
      },
      {
        id: 'retwist-2025-set',
        series: 'designers_2025',
        unitAmount: 13500,
        twdAmount: 4500,
        priceId: 'price_1UmnE24kXhFnvlZyONZSqXz8',
        paymentLink: 'https://buy.stripe.com/test_4gM28k4KO1Pfd7lbPf5AQ03',
        image: 'assets/retwist-cover/poster-2025.png',
        badge: { zh: '2025 台日系列 · 收藏全套', en: '2025 TAIWAN × JAPAN · FULL SET', ja: '2025 台日コラボ · 全10種', nl: '2025 TAIWAN × JAPAN · COMPLETE SET' },
        name: {
          zh: 'RE:TWIST 2025 台日合作招財貓（10 款全套組）',
          en: 'RE:TWIST 2025 Taiwan × Japan — Complete Set (10)',
          ja: 'RE:TWIST 2025 台日コラボ招き猫（全10種セット）',
          nl: 'RE:TWIST 2025 Taiwan × Japan — Complete Set (10)'
        },
        desc: {
          zh: '完整收錄台日 10 位設計師跨文化詮釋的再生海廢招財貓全系列。',
          en: 'All 10 Taiwanese & Japanese designer Lucky Cat editions in one collector set.',
          ja: '台湾と日本のデザイナー10名による招き猫シリーズ全10種セット。',
          nl: 'Alle 10 Taiwanese en Japanse designer-Gelukskatten in één verzamelset.'
        }
      },
      {
        id: 'retwist-luckybang-blindbox',
        series: 'lucky_bang',
        unitAmount: 1200,
        twdAmount: 390,
        priceId: 'price_1UmnE34kXhFnvlZymnOruLj4',
        paymentLink: 'https://buy.stripe.com/test_aFafZadhkctT6IX2eF5AQ04',
        image: 'assets/images/banner_luckybang_1.jpg',
        badge: { zh: 'LUCKY BANG · 盲盒', en: 'LUCKY BANG · BLIND BOX', ja: 'LUCKY BANG · 単品', nl: 'LUCKY BANG · BLIND BOX' },
        name: {
          zh: 'RE:TWIST Lucky Bang 占卜公仔（單抽盲盒）',
          en: 'RE:TWIST Lucky Bang — Blind Box (1 Figure)',
          ja: 'RE:TWIST Lucky Bang 占いフィギュア（単品）',
          nl: 'RE:TWIST Lucky Bang — Blind Box (1 Figuur)'
        },
        desc: {
          zh: '隨機 1 款互動占卜扭蛋：囍八朗、歐巴司、8財貓或保寶唄。',
          en: '1 random interactive fortune capsule toy: Rocky Roll, Owl Pass, Lucky Kitty, or BaoBao Go.',
          ja: 'ロッキーロール、オウルパス、ラッキーキティ、バオバオからランダム 1 点。',
          nl: '1 willekeurig interactief geluksfiguur: Rocky Roll, Owl Pass, Lucky Kitty of BaoBao Go.'
        }
      },
      {
        id: 'retwist-luckybang-set',
        series: 'lucky_bang',
        unitAmount: 4500,
        twdAmount: 1480,
        priceId: 'price_1UmnE44kXhFnvlZyJNHFuotc',
        paymentLink: 'https://buy.stripe.com/test_8x228kdhkfG58R52eF5AQ05',
        image: 'assets/images/banner_luckybang_1.jpg',
        badge: { zh: 'LUCKY BANG · 四款全套', en: 'LUCKY BANG · 4-FIGURE SET', ja: 'LUCKY BANG · 全4種セット', nl: 'LUCKY BANG · SET VAN 4' },
        name: {
          zh: 'RE:TWIST Lucky Bang 占卜公仔（4 款全套組）',
          en: 'RE:TWIST Lucky Bang — Complete Set (4 Figures)',
          ja: 'RE:TWIST Lucky Bang 占いフィギュア（全4種セット）',
          nl: 'RE:TWIST Lucky Bang — Complete Set (4 Figuren)'
        },
        desc: {
          zh: '一次擁有囍八朗、歐巴司、8財貓與保寶唄 4 款互動開運公仔。',
          en: 'All 4 Lucky Bang fortune figures together: Rocky Roll, Owl Pass, Lucky Kitty & BaoBao Go.',
          ja: 'Lucky Bang シリーズのインタラクティブ占いフィギュア全4種コンプリート。',
          nl: 'Alle 4 Lucky Bang geluksfiguren samen in één set.'
        }
      }
    ]
  };
}));
