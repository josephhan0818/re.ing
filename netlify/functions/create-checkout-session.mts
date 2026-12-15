import catalog from "../../retwist/products.js";

const ALLOWED_ORIGINS = new Set([
  "https://www.reing365.com",
  "https://reing365.com",
  "https://josephhan0818.github.io",
  "https://reing-checkout.netlify.app",
]);

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  const isLocal =
    origin === "null" ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  const allowOrigin =
    ALLOWED_ORIGINS.has(origin) || isLocal ? origin || "*" : "https://www.reing365.com";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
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

function safeReturnUrl(candidate: unknown, fallback: string): string {
  if (typeof candidate !== "string") return fallback;
  try {
    const u = new URL(candidate);
    if (ALLOWED_ORIGINS.has(u.origin)) return u.href;
  } catch {
    // ignore invalid URL
  }
  return fallback;
}

const LOCALE_MAP: Record<string, string> = {
  zh: "zh-TW",
  en: "en",
  ja: "ja",
  nl: "nl",
};

async function stripeRequest(
  secretKey: string,
  method: "GET" | "POST",
  path: string,
  params?: Record<string, string>
) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${secretKey}`,
  };
  let body: string | undefined;
  if (params) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    body = new URLSearchParams(params).toString();
  }
  const res = await fetch(`https://api.stripe.com${path}`, {
    method,
    headers,
    body,
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export default async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(req) });
  }

  const secretKey =
    (globalThis as unknown as { Netlify?: { env?: { get(k: string): string | undefined } } })
      .Netlify?.env?.get("STRIPE_SECRET_KEY") ?? process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    return json({ error: "Stripe is not configured on this server." }, 500, req);
  }

  // Read-only order summary lookup for checkout-success page
  if (req.method === "GET") {
    const url = new URL(req.url);
    const sessionId = url.searchParams.get("session_id") || "";
    if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
      return json({ error: "Invalid session_id" }, 400, req);
    }
    const result = await stripeRequest(
      secretKey,
      "GET",
      `/v1/checkout/sessions/${encodeURIComponent(sessionId)}?expand[]=line_items`
    );
    if (!result.ok) {
      return json({ error: "Session not found" }, 404, req);
    }
    const s = result.data;
    return json(
      {
        id: s.id,
        status: s.status,
        paymentStatus: s.payment_status,
        currency: s.currency,
        amountSubtotal: s.amount_subtotal,
        amountTotal: s.amount_total,
        taxAmount: s.total_details?.amount_tax ?? 0,
        shippingAmount: s.total_details?.amount_shipping ?? 0,
        customerEmail: s.customer_details?.email ?? null,
        customerName: s.customer_details?.name ?? null,
        items: (s.line_items?.data || []).map((li: { description: string; quantity: number; amount_total: number }) => ({
          name: li.description,
          quantity: li.quantity,
          amountTotal: li.amount_total,
        })),
      },
      200,
      req
    );
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405, req);
  }

  let payload: { items?: Array<{ id?: string; quantity?: number }>; lang?: string; cancelUrl?: string; successUrl?: string };
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400, req);
  }

  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0 || rawItems.length > 20) {
    return json({ error: "Cart must contain between 1 and 20 items." }, 400, req);
  }

  // Merge duplicate SKUs and validate strictly against server-side product catalog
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

  let subtotalCents = 0;
  const params: Record<string, string> = {
    mode: "payment",
    "automatic_tax[enabled]": "true",
    allow_promotion_codes: "true",
    "tax_id_collection[enabled]": "true",
    success_url: safeReturnUrl(
      payload.successUrl,
      "https://www.reing365.com/retwist/checkout-success/"
    ).replace(/(\?.*)?$/, "") + "?session_id={CHECKOUT_SESSION_ID}",
    cancel_url: safeReturnUrl(payload.cancelUrl, "https://www.reing365.com/retwist/"),
  };

  const lang = typeof payload.lang === "string" ? payload.lang.toLowerCase().split("-")[0] : "en";
  if (LOCALE_MAP[lang]) {
    params.locale = LOCALE_MAP[lang];
  }

  let lineIndex = 0;
  for (const [id, qty] of merged.entries()) {
    const product = byId.get(id)!;
    subtotalCents += product.unitAmount * qty;
    params[`line_items[${lineIndex}][price]`] = product.priceId;
    params[`line_items[${lineIndex}][quantity]`] = String(qty);
    params[`line_items[${lineIndex}][adjustable_quantity][enabled]`] = "true";
    params[`line_items[${lineIndex}][adjustable_quantity][minimum]`] = "1";
    params[`line_items[${lineIndex}][adjustable_quantity][maximum]`] = "20";
    lineIndex++;
  }

  catalog.shippingCountries.forEach((country, idx) => {
    params[`shipping_address_collection[allowed_countries][${idx}]`] = country;
  });

  const freeEligible = subtotalCents >= catalog.freeShippingThresholdCents;
  const shippingOptions = freeEligible
    ? [
        { amount: 0, label: "Free NL & EU Shipping (Orders €54+ · 2–6 business days)" },
        { amount: 1695, label: "International Shipping (7–14 business days)" },
      ]
    : [
        { amount: 495, label: "Netherlands Standard Shipping (2–4 business days)" },
        { amount: 995, label: "EU Standard Shipping (4–7 business days)" },
        { amount: 1695, label: "International Shipping (7–14 business days)" },
      ];

  shippingOptions.forEach((opt, idx) => {
    params[`shipping_options[${idx}][shipping_rate_data][type]`] = "fixed_amount";
    params[`shipping_options[${idx}][shipping_rate_data][fixed_amount][amount]`] = String(opt.amount);
    params[`shipping_options[${idx}][shipping_rate_data][fixed_amount][currency]`] = catalog.currency;
    params[`shipping_options[${idx}][shipping_rate_data][display_name]`] = opt.label;
    params[`shipping_options[${idx}][shipping_rate_data][tax_behavior]`] = "inclusive";
    params[`shipping_options[${idx}][shipping_rate_data][tax_code]`] = "txcd_92010001";
  });

  const session = await stripeRequest(secretKey, "POST", "/v1/checkout/sessions", params);
  if (!session.ok) {
    return json(
      { error: session.data?.error?.message || "Unable to create Stripe Checkout session." },
      502,
      req
    );
  }

  return json({ id: session.data.id, url: session.data.url }, 200, req);
};
