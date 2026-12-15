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
    freeShippingThresholdCents: 5400,
    freeShippingThresholdTwd: 1800,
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
        id: 'retwist-2026-6pack',
        series: 'designer_2026',
        unitAmount: 2700,
        twdAmount: 900,
        priceId: 'price_1Umnqd4kXhFnvlZy7R38NmBu',
        paymentLink: 'https://buy.stripe.com/test_cNieV6gtwbpPebpbPf5AQ06',
        image: 'assets/retwist-cover/poster-2026.jpg',
        badge: { zh: '2026 亞歐系列 · 6 入組', en: '2026 ASIA × EUROPE · 6-PACK', ja: '2026 アジア×欧州 · 6個入', nl: '2026 AZIË × EUROPA · 6-PACK' },
        name: {
          zh: 'RE:TWIST 2026 亞歐合作系列（6 入組）',
          en: 'RE:TWIST 2026 Asia × Europe — 6-Pack',
          ja: 'RE:TWIST 2026 アジア×ヨーロッパ（6個セット）',
          nl: 'RE:TWIST 2026 Azië × Europa — 6-Pack'
        },
        desc: {
          zh: '精選 6 入海廢與再生玩具設計師公仔組（平均每顆 NT$150）。',
          en: '6 collectible designer figures crafted from recycled marine waste & upcycled toys.',
          ja: '海洋廃棄物と再生玩具から生まれたデザイナーフィギュア 6 個セット。',
          nl: '6 verzamelfiguren van gerecycled zeeplastic en speelgoed.'
        }
      },
      {
        id: 'retwist-2026-12pack',
        series: 'designer_2026',
        unitAmount: 5400,
        twdAmount: 1800,
        priceId: 'price_1Umnqe4kXhFnvlZyXDfbpenP',
        paymentLink: 'https://buy.stripe.com/test_7sYbIUcdg51r3wL8D35AQ07',
        image: 'assets/retwist-cover/poster-2026.jpg',
        badge: { zh: '2026 亞歐系列 · 12 入全套', en: '2026 ASIA × EUROPE · 12-PACK SET', ja: '2026 アジア×欧州 · 12個全種', nl: '2026 AZIË × EUROPA · 12-PACK SET' },
        name: {
          zh: 'RE:TWIST 2026 亞歐合作系列（12 入全套組）',
          en: 'RE:TWIST 2026 Asia × Europe — 12-Pack Full Set',
          ja: 'RE:TWIST 2026 アジア×ヨーロッパ（12個全種セット）',
          nl: 'RE:TWIST 2026 Azië × Europa — 12-Pack Complete Set'
        },
        desc: {
          zh: '一次收藏全部 12 位台灣、荷蘭、西班牙設計師作品（單組即享台灣免運）。',
          en: 'Complete collector box with all 12 Taiwanese, Dutch & Spanish designer figures.',
          ja: '台湾・オランダ・スペインのデザイナー全12作品をコンプリート。',
          nl: 'Complete collectie met alle 12 ontwerpen uit Taiwan, Nederland en Spanje.'
        }
      },
      {
        id: 'retwist-2025-6pack',
        series: 'designers_2025',
        unitAmount: 2700,
        twdAmount: 900,
        priceId: 'price_1Umnqf4kXhFnvlZy5SUtnBac',
        paymentLink: 'https://buy.stripe.com/test_aFa7sE5OS1Pf8R506x5AQ08',
        image: 'assets/retwist-cover/poster-2025.png',
        badge: { zh: '2025 台日系列 · 6 入組', en: '2025 TAIWAN × JAPAN · 6-PACK', ja: '2025 台日コラボ · 6個入', nl: '2025 TAIWAN × JAPAN · 6-PACK' },
        name: {
          zh: 'RE:TWIST 2025 台日合作招財貓（6 入組）',
          en: 'RE:TWIST 2025 Taiwan × Japan — 6-Pack',
          ja: 'RE:TWIST 2025 台日コラボ招き猫（6個セット）',
          nl: 'RE:TWIST 2025 Taiwan × Japan — 6-Pack'
        },
        desc: {
          zh: '6 入 100% 海洋回收保麗龍製作的台日設計師招財貓公仔組。',
          en: '6 Lucky Cat figures molded from 100% recycled marine styrofoam.',
          ja: '100%海洋発泡スチロール再生素材の招き猫フィギュア 6 個セット。',
          nl: '6 Gelukskatten van 100% gerecycled maritiem piepschuim.'
        }
      },
      {
        id: 'retwist-2025-12pack',
        series: 'designers_2025',
        unitAmount: 5400,
        twdAmount: 1800,
        priceId: 'price_1Umnqh4kXhFnvlZy3H43Oj4b',
        paymentLink: 'https://buy.stripe.com/test_9B628k6SWdxX8R5cTj5AQ09',
        image: 'assets/retwist-cover/poster-2025.png',
        badge: { zh: '2025 台日系列 · 12 入盒裝', en: '2025 TAIWAN × JAPAN · 12-PACK BOX', ja: '2025 台日コラボ · 12個入', nl: '2025 TAIWAN × JAPAN · 12-PACK BOX' },
        name: {
          zh: 'RE:TWIST 2025 台日合作招財貓（12 入盒裝組）',
          en: 'RE:TWIST 2025 Taiwan × Japan — 12-Pack Box',
          ja: 'RE:TWIST 2025 台日コラボ招き猫（12個ボックス）',
          nl: 'RE:TWIST 2025 Taiwan × Japan — 12-Pack Box'
        },
        desc: {
          zh: '完整收錄台日 10 位設計師全系列＋2 入隨機驚喜款（單組即享台灣免運）。',
          en: 'All 10 Taiwanese & Japanese designer Lucky Cat editions plus 2 bonus figures.',
          ja: '台日デザイナー全10種＋ランダム2個の合計12個入りボックス。',
          nl: 'Alle 10 Taiwanese en Japanse designer-Gelukskatten plus 2 extra figuren.'
        }
      },
      {
        id: 'retwist-luckybang-6pack',
        series: 'lucky_bang',
        unitAmount: 2700,
        twdAmount: 900,
        priceId: 'price_1Umnqi4kXhFnvlZya74GYWWI',
        paymentLink: 'https://buy.stripe.com/test_4gMcMY1yCctTgjx9H75AQ0a',
        image: 'assets/images/banner_luckybang_1.jpg',
        badge: { zh: 'LUCKY BANG · 6 入組', en: 'LUCKY BANG · 6-PACK', ja: 'LUCKY BANG · 6個入', nl: 'LUCKY BANG · 6-PACK' },
        name: {
          zh: 'RE:TWIST Lucky Bang 占卜公仔（6 入組）',
          en: 'RE:TWIST Lucky Bang — 6-Pack',
          ja: 'RE:TWIST Lucky Bang 占いフィギュア（6個セット）',
          nl: 'RE:TWIST Lucky Bang — 6-Pack'
        },
        desc: {
          zh: '6 入互動占卜扭蛋組（含囍八朗、歐巴司、8財貓、保寶唄全 4 款＋2 款隨機）。',
          en: '6 interactive fortune figures (includes all 4 Lucky Bang characters + 2 random).',
          ja: 'Lucky Bang 全4種＋ランダム2個の合計6個セット。',
          nl: '6 interactieve geluksfiguren (alle 4 karakters + 2 willekeurige).'
        }
      },
      {
        id: 'retwist-luckybang-12pack',
        series: 'lucky_bang',
        unitAmount: 5400,
        twdAmount: 1800,
        priceId: 'price_1Umnqj4kXhFnvlZy12P3XQ0N',
        paymentLink: 'https://buy.stripe.com/test_bJe7sEcdgeC16IX3iJ5AQ0b',
        image: 'assets/images/banner_luckybang_1.jpg',
        badge: { zh: 'LUCKY BANG · 12 入盒裝', en: 'LUCKY BANG · 12-PACK BOX', ja: 'LUCKY BANG · 12個入', nl: 'LUCKY BANG · 12-PACK BOX' },
        name: {
          zh: 'RE:TWIST Lucky Bang 占卜公仔（12 入盒裝組）',
          en: 'RE:TWIST Lucky Bang — 12-Pack Box',
          ja: 'RE:TWIST Lucky Bang 占いフィギュア（12個ボックス）',
          nl: 'RE:TWIST Lucky Bang — 12-Pack Box'
        },
        desc: {
          zh: '4 款互動開運公仔各 3 入（共 12 入分享盒裝，單組即享台灣免運）。',
          en: 'Party collector box with 12 Lucky Bang figures (3 of each of the 4 designs).',
          ja: 'Lucky Bang 全4種×各3個（計12個）のコンプリートボックス。',
          nl: 'Verzamelbox met 12 Lucky Bang geluksfiguren (3 van elk ontwerp).'
        }
      }
    ]
  };
}));
