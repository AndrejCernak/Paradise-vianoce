import "server-only";
import type Stripe from "stripe";
import { stripe } from "./stripe";
import { contest, getProduct, formatEur, isDeal } from "./products";
import { contestEntries } from "./stock";
import { appId, blackFriday, salon, siteUrl, voucherValidUntil } from "./config";
import { renderVouchersPdf, voucherCode, type VoucherInfo } from "./voucher";
import { sendEmail, esc } from "./email";
import { sendCapi, capiAllowed, buildFbc } from "./meta-capi";

export const purchaseEventId = (sessionId: string) => `purchase_${sessionId}`;

/**
 * Spracuje zaplatenú objednávku: Conversions API Purchase, PDF poukážky, e-maily, n8n.
 * Je bezpečné volať ju viackrát (Stripe webhook opakuje doručenie) – kódy sú deterministické
 * a po úspechu sa na platbu zapíše príznak, ktorý ďalšie spracovanie preskočí.
 */
export async function fulfillCheckout(sessionId: string) {
  const s = await stripe().checkout.sessions.retrieve(sessionId, {
    expand: ["line_items", "payment_intent", "invoice"],
  });
  // Ten istý Stripe účet používa rezervačný systém salónu a môže aj Relax Žilina (rovnaké ID balíkov). Cudzie platby preskočíme.
  if (s.metadata?.app !== appId) {
    console.log(`[fulfill] ${sessionId} nepatrí tejto stránke, preskakujem`);
    return;
  }
  if (s.payment_status !== "paid") {
    console.log(`[fulfill] ${sessionId} ešte nie je zaplatená (${s.payment_status})`);
    return;
  }
  const pi = s.payment_intent as Stripe.PaymentIntent | null;
  const md = s.metadata ?? {};
  if (pi?.metadata?.fulfilled === "1") {
    // Poukážka už odišla. Ak sa vtedy nákup do Mety neposlal (napr. zlý token), pošleme ho teraz – stačí webhook v Stripe znova odoslať (Resend).
    if (pi.metadata.capi_purchase !== "1" && (await sendPurchase(s))) {
      await stripe().paymentIntents.update(pi.id, { metadata: { capi_purchase: "1" } });
      console.log(`[fulfill] ${sessionId} už spracovaná, nákup dodatočne odoslaný do Mety`);
    } else {
      console.log(`[fulfill] ${sessionId} už spracovaná`);
    }
    return;
  }

  const product = getProduct(md.product_id ?? "");
  const qty = s.line_items?.data[0]?.quantity ?? 1;
  const amount = (s.amount_total ?? 0) / 100;
  const customer = s.customer_details;
  const recipient = s.custom_fields?.find((f) => f.key === "obdarovany")?.text?.value ?? undefined;
  const productName = product?.name ?? s.line_items?.data[0]?.description ?? "Darčeková poukážka";
  const unitLabel = formatEur((s.amount_total ?? 0) / qty);
  // Black Friday balík si zákazník kupuje väčšinou pre seba, preto iné texty a platnosť.
  const deal = isDeal(product);
  const label = deal ? "Black Friday poukážka" : "Darčeková poukážka";
  const validUntil = deal ? blackFriday.validUntil : voucherValidUntil;
  // Faktúru vystavil Stripe pri platbe (invoice_creation), odkaz pridáme do e-mailov.
  const invoice = s.invoice && typeof s.invoice === "object" ? s.invoice : null;
  const invoiceUrl = invoice?.hosted_invoice_url ?? null;
  const invoiceLabel = invoice?.number ? `faktúra č. ${invoice.number}` : "faktúra";

  // 1) Conversions API: Purchase so skutočnou sumou. Rovnaké event_id posiela ďakovacia stránka.
  const capiSent = await sendPurchase(s);

  // 2) PDF poukážky
  const codes = Array.from({ length: qty }, (_, i) => voucherCode(s.id, i));
  const vouchers: VoucherInfo[] = codes.map((code) => ({
    code,
    productName,
    includes: product?.includes ?? [],
    valueLabel: unitLabel,
    recipient,
    validUntil,
    bonus: product?.bonus,
    label,
  }));
  // Darček pre darcu: k balíku Premium dostane kupujúci za každý kus hodnotovú poukážku pre seba.
  // Pridá sa ako posledné strany toho istého PDF (n8n posiela len jednu prílohu).
  const donorCents = product?.donorBonusCents ?? 0;
  const donorCodes = donorCents ? Array.from({ length: qty }, (_, i) => voucherCode(s.id, 1000 + i)) : [];
  const donorVouchers: VoucherInfo[] = donorCodes.map((code) => ({
    code,
    productName: `Hodnotová poukážka ${formatEur(donorCents)}`,
    includes: ["Na ľubovoľnú službu v Paradise", "Poďakovanie za darček pre vás"],
    valueLabel: formatEur(donorCents),
    recipient: customer?.name ?? undefined,
    validUntil: voucherValidUntil,
    label: "Darček pre darcu",
  }));
  const pdf = Buffer.from(await renderVouchersPdf([...vouchers, ...donorVouchers])).toString("base64");
  const fileName = `Poukazka-Paradise-Martin-${codes[0]}.pdf`;
  const attachments = [{ name: fileName, content: pdf }];

  // 2c) Súťaž: kupujúci Premium (poradie podľa času zaplatenia v Stripe, max. 20).
  let contestPlace: number | null = null;
  if (product?.contestEntry) {
    try {
      const i = (await contestEntries()).findIndex((e) => e.id === s.id);
      if (i >= 0 && i < contest.spots) contestPlace = i + 1;
    } catch (err) {
      console.error("[fulfill] poradie v súťaži sa nepodarilo zistiť", err);
    }
  }

  // 3) E-mail zákazníkovi
  if (customer?.email) {
    await sendEmail({
      to: [{ email: customer.email, name: customer.name ?? undefined }],
      subject: qty > 1 ? `Vaše poukážky (${qty} ks): ${productName} – ${salon.name}` : `Vaša ${deal ? label : "darčeková poukážka"} – ${salon.name}`,
      replyTo: process.env.SALON_NOTIFY_EMAIL || undefined,
      attachments,
      html: `
        <div style="font-family:Arial,sans-serif;color:#2B1E2F;line-height:1.55;max-width:560px">
          <p>Dobrý deň${customer.name ? ` ${esc(customer.name.split(" ")[0])}` : ""},</p>
          <p>ďakujeme za nákup. V prílohe je ${qty > 1 ? "vašich " + qty + " poukážok" : "vaša poukážka"} <b>${esc(productName)}</b> v PDF. Môžete ju vytlačiť alebo poslať ďalej.</p>
          <p><b>Kód:</b> ${codes.map(esc).join(", ")}<br/>
          <b>Platí do:</b> ${esc(validUntil)}</p>
          <p>${deal ? "Termín si dohodnete" : "Termín si obdarovaná osoba dohodne"} na čísle ${salon.phone} a ${deal ? "uvediete" : "uvedie"} kód poukážky.</p>
          ${donorCodes.length ? `<p><b>Darček pre vás:</b> ako poďakovanie za darček dostávate aj ${donorCodes.length > 1 ? `${donorCodes.length} hodnotové poukážky` : "hodnotovú poukážku"} ${formatEur(donorCents)} pre seba (posledná strana PDF, kód ${donorCodes.map(esc).join(", ")}).</p>` : ""}
          ${contestPlace ? `<p><b>Súťaž:</b> kúpou balíka ste zaradený(-á) do súťaže o ${contest.prize}. Výhercu budeme kontaktovať.</p>` : ""}
          ${invoiceUrl ? `<p>Faktúru si môžete stiahnuť tu: <a href="${esc(invoiceUrl)}">${esc(invoiceLabel)}</a></p>` : ""}
          <p>Tešíme sa,<br/>tím ${esc(salon.fullName)}<br/>${esc(salon.address)}</p>
        </div>`,
    });
  }

  // 4) Upozornenie pre salón
  if (process.env.SALON_NOTIFY_EMAIL) {
    await sendEmail({
      to: [{ email: process.env.SALON_NOTIFY_EMAIL }],
      subject: `Nový predaj: ${productName} (${formatEur(s.amount_total ?? 0)})`,
      attachments,
      html: `
        <div style="font-family:Arial,sans-serif;color:#2B1E2F;line-height:1.55">
          <p><b>${esc(productName)}</b> × ${qty}, spolu <b>${formatEur(s.amount_total ?? 0)}</b></p>
          <p>Kódy: ${codes.map(esc).join(", ")}${donorCodes.length ? `<br/>Poukážka pre darcu ${formatEur(donorCents)}: ${donorCodes.map(esc).join(", ")}` : ""}${contestPlace ? `<br/>Súťaž o ${contest.prize}: ${contestPlace}. z ${contest.spots}` : ""}</p>
          <p>Kupujúci: ${esc(customer?.name ?? "")}, ${esc(customer?.email ?? "")}, ${esc(customer?.phone ?? "")}<br/>
          Obdarovaný: ${esc(recipient ?? "neuvedené")}</p>
          <p>Stripe: ${esc(s.id)}${invoiceUrl ? `<br/><a href="${esc(invoiceUrl)}">${esc(invoiceLabel)}</a>` : ""}</p>
        </div>`,
    });
  }

  // 5) Voliteľne n8n → NocoDB
  if (process.env.N8N_SALE_WEBHOOK_URL) {
    try {
      await fetch(process.env.N8N_SALE_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          created: new Date(s.created * 1000).toISOString(),
          session_id: s.id,
          product_id: md.product_id,
          product_name: productName,
          quantity: qty,
          amount_eur: amount,
          codes,
          donor_codes: donorCodes,
          contest_place: contestPlace,
          customer_name: customer?.name,
          customer_email: customer?.email,
          customer_phone: customer?.phone,
          recipient,
          source: "online",
        }),
      });
    } catch (err) {
      console.error("[fulfill] n8n webhook zlyhal", err);
    }
  }

  // 6) Príznak spracovania (ďalšie doručenie webhooku sa preskočí)
  if (pi) {
    await stripe().paymentIntents.update(pi.id, {
      metadata: {
        fulfilled: "1",
        capi_purchase: capiSent ? "1" : "0",
        voucher_codes: codes.join(",").slice(0, 500),
        donor_codes: donorCodes.join(",").slice(0, 500),
        contest_place: contestPlace ? String(contestPlace) : "",
        product_id: md.product_id ?? "",
      },
    });
  }
  console.log(`[fulfill] ${sessionId} hotovo: ${codes.join(", ")}`);
}

/** Purchase do Conversions API. Vráti true, ak ho Meta prijala (false aj vtedy, keď bez súhlasu posielať nesmieme). */
async function sendPurchase(s: Stripe.Checkout.Session): Promise<boolean> {
  const md = s.metadata ?? {};
  if (!capiAllowed(md.consent === "1")) return false;
  const product = getProduct(md.product_id ?? "");
  const qty = s.line_items?.data[0]?.quantity ?? 1;
  const customer = s.customer_details;
  return sendCapi({
    eventName: "Purchase",
    eventId: purchaseEventId(s.id),
    eventTime: s.created,
    sourceUrl: md.source_url || siteUrl,
    user: {
      email: customer?.email,
      phone: customer?.phone,
      name: customer?.name,
      city: customer?.address?.city,
      zip: customer?.address?.postal_code,
      country: customer?.address?.country ?? "sk",
      // Metadáta platby obsahujú len to, čo checkout smel uložiť (pozri capiAllowed).
      ip: md.ip || undefined,
      userAgent: md.ua || undefined,
      fbp: md.fbp || undefined,
      fbc: buildFbc(md.fbc || undefined, md.fbclid || undefined),
    },
    custom: {
      currency: "EUR",
      value: (s.amount_total ?? 0) / 100,
      content_ids: [md.product_id],
      content_name: product?.name ?? s.line_items?.data[0]?.description ?? "Darčeková poukážka",
      content_type: "product",
      num_items: qty,
      order_id: s.id,
    },
  });
}
