import catalog from "../../retwist/products.js";

const ALLOWED_ORIGINS = new Set([
  "https://www.reing365.com",
  "https://reing365.com",
  "https://josephhan0818.github.io",
  "https://reing-checkout.netlify.app",
]);

// Official TapPay public sandbox credentials (never used when TAPPAY_ENV=production)
const SANDBOX_DEFAULTS = {
  partnerKey: "partner_6ID1DoDlaPrfHw6HBZsULfTYtDmWs0q0ZZGKMBpp4YICWBxgK97eK3RM",
  merchantId: "GlobalTesting_CTBC",
  endpoint: "https://sandbox.tappaysdk.com/tpc/payment/pay-by-prime",
};

function getEnv(key: string): string | undefined {
  return (
    (globalThis as unknown as { Netlify?: { env?: { get(k: string): string | undefined } } })
      .Netlify?.env?.get(key) ?? process.env[key]
  );
}

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  const isLocal =
    origin === "null" ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  const allowOrigin =
    ALLOWED_ORIGINS.has(origin) || isLocal ? origin || "*" : "https://www.reing365.com";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

function json(data: unknown, status: number, req: Request): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(req),
    },
  });
}

function cleanStr(val: unknown, maxLen: number): string {
  return String(val ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, maxLen);
}

export default async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(req) });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405, req);
  }

  let payload: {
    prime?: string;
    items?: Array<{ id?: string; quantity?: number }>;
    region?: string;
    customer?: {
      name?: string;
      email?: string;
      phone?: string;
      country?: string;
      zipCode?: string;
      address?: string;
      recipientName?: string;
      recipientPhone?: string;
    };
    note?: string;
  };
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400, req);
  }

  const prime = typeof payload.prime === "string" ? payload.prime.trim() : "";
  if (!prime || prime.length < 16) {
    return json({ error: "Invalid payment prime token." }, 400, req);
  }

  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0 || rawItems.length > 20) {
    return json({ error: "Cart must contain between 1 and 20 items." }, 400, req);
  }

  const region =
    payload.region === "eu" || payload.region === "pickup" ? payload.region : "tw";

  const byId = new Map(catalog.products.map((p) => [p.id, p]));
  const merged = new Map<string, number>();
  for (const item of rawItems) {
    const id = typeof item?.id === "string" ? item.id : "";
    const qty = Number(item?.quantity);
    if (!byId.has(id) || !Number.isInteger(qty) || qty < 1 || qty > 20) {
      return json({ error: `Invalid cart item: ${id || "unknown"}` }, 400, req);
    }
    merged.set(id, Math.min(20, (merged.get(id) || 0) + qty));
  }

  const isProd = (getEnv("TAPPAY_ENV") || "sandbox").toLowerCase() === "production";
  const partnerKey = isProd
    ? getEnv("TAPPAY_PARTNER_KEY")
    : getEnv("TAPPAY_PARTNER_KEY") || SANDBOX_DEFAULTS.partnerKey;
  const merchantId = isProd
    ? getEnv("TAPPAY_MERCHANT_ID")
    : getEnv("TAPPAY_MERCHANT_ID") || SANDBOX_DEFAULTS.merchantId;
  const endpoint = isProd
    ? "https://prod.tappaysdk.com/tpc/payment/pay-by-prime"
    : SANDBOX_DEFAULTS.endpoint;

  if (!partnerKey || !merchantId) {
    return json({ error: "TapPay production credentials are not configured." }, 500, req);
  }

  let subtotalTwd = 0;
  const itemSummaries: string[] = [];
  for (const [id, qty] of merged.entries()) {
    const p = byId.get(id)!;
    const unitTwd = region === "eu" ? p.euTwdAmount : p.twdAmount;
    subtotalTwd += unitTwd * qty;
    itemSummaries.push(`${p.name.zh} x${qty}`);
  }
  const shippingFee =
    region === "tw" && subtotalTwd < catalog.freeShippingThresholdTwd
      ? catalog.twShippingFeeTwd
      : 0;
  const amount = subtotalTwd + shippingFee;

  const cust = payload.customer || {};
  const customerName = cleanStr(cust.name || "RE:TWIST Customer", 60);
  const customerEmail = cleanStr(cust.email || "", 100);
  const customerPhone = cleanStr(cust.phone || "+886900000000", 30);
  if (!customerEmail) {
    return json({ error: "Customer email is required." }, 400, req);
  }

  const orderNumber = `REING-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 900 + 100)}`;
  const fullAddress = cleanStr(
    region === "pickup"
      ? "Exhibition Booth Pickup"
      : [cust.country, cust.zipCode, cust.address].filter(Boolean).join(" "),
    200
  );

  const details = cleanStr(
    `${itemSummaries.join(", ")}${payload.note ? ` | Note: ${payload.note}` : ""}`,
    100
  );

  const tappayBody: Record<string, unknown> = {
    prime,
    partner_key: partnerKey,
    merchant_id: merchantId,
    amount,
    currency: "TWD",
    order_number: orderNumber,
    details,
    cardholder: {
      phone_number: customerPhone,
      name: customerName,
      email: customerEmail,
      zip_code: cleanStr(cust.zipCode || "", 16),
      address: fullAddress,
    },
    remember: false,
  };

  if (isProd) {
    tappayBody.three_domain_secure = true;
    tappayBody.result_url = {
      frontend_redirect_url: `https://www.reing365.com/retwist/checkout-success/?provider=tappay&order=${encodeURIComponent(orderNumber)}&amount=${amount}&region=${region}`,
      backend_notify_url: "https://reing-checkout.netlify.app/.netlify/functions/tappay-notify",
    };
  }

  const tpRes = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": partnerKey,
    },
    body: JSON.stringify(tappayBody),
  });
  const tpData = await tpRes.json();

  if (!tpRes.ok || tpData.status !== 0) {
    return json(
      {
        error: tpData.msg || "Payment authorization declined.",
        status: tpData.status,
      },
      402,
      req
    );
  }

  console.log("[TapPay Paid]", {
    env: isProd ? "production" : "sandbox",
    orderNumber,
    recTradeId: tpData.rec_trade_id,
    amount,
    region,
    customerName,
    customerEmail,
    fullAddress,
    items: itemSummaries,
    note: cleanStr(payload.note || "", 200),
  });

  return json(
    {
      ok: true,
      env: isProd ? "production" : "sandbox",
      orderNumber,
      recTradeId: tpData.rec_trade_id,
      amount,
      region,
      paymentUrl: tpData.payment_url || null,
      lastFour: tpData.card_info?.last_four || null,
    },
    200,
    req
  );
};
