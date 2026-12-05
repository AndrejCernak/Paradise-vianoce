import { salon } from "./config";
import { esc } from "./email";

// Vianočná HTML šablóna e-mailov (rovnaký súbor v Relaxe aj v Paradise).
// Len tabuľky a inline štýly, aby to vyzeralo rovnako v Gmaile, Outlooku aj v mobile. Bez obrázkov a webfontov.

const c = {
  night: "#2A0D1B",
  pine: "#1C3529",
  wine: "#8C2F4B",
  ink: "#2B1E2F",
  muted: "#6B5A63",
  cream: "#F3EBDF",
  paper: "#FFFDF8",
  snow: "#FBF6EE",
  blush: "#F7E9EC",
  gold: "#C9A15E",
  goldLight: "#ECD7A4",
  goldDeep: "#8D6A2F",
  line: "#EADFD4",
};
const serif = "Georgia,'Times New Roman',serif";
const sans = "'Helvetica Neue',Helvetica,Arial,sans-serif";
const script = "'Snell Roundhand','Brush Script MT','Segoe Script',Georgia,cursive";
const mono = "'SFMono-Regular',Menlo,Consolas,'Courier New',monospace";

export type Ticket = {
  label: string;
  name: string;
  value?: string;
  recipient?: string;
  codes: string[];
  validUntil: string;
};

export type Note = { icon: string; title: string; html: string; tone?: "pine" | "blush" };

/** Ozdobný pás vločiek a hviezdičiek. */
const sparkles = (color: string) =>
  `<div style="font-size:13px;letter-spacing:10px;color:${color};line-height:1">&#10052; &#10022; &#10052; &#10022; &#10052;</div>`;

function shell(preheader: string, inner: string) {
  return `<!DOCTYPE html><html lang="sk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(salon.name)}</title></head>
<body style="margin:0;padding:0;background:${c.cream}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${c.cream}">${esc(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${c.cream}" style="background:${c.cream}">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;border-radius:18px;overflow:hidden;background:${c.paper}">
${inner}
</table>
</td></tr></table></body></html>`;
}

function header(kicker: string, title: string, wish = "Veselé Vianoce") {
  return `<tr><td bgcolor="${c.night}" align="center" style="background:${c.night};padding:30px 24px 26px">
  ${sparkles(c.gold)}
  <div style="font-family:${sans};font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${c.goldLight};margin-top:16px">${esc(salon.name)}</div>
  <div style="font-family:${serif};font-size:30px;line-height:1.2;color:#FFFFFF;margin-top:10px">${title}</div>
  <div style="font-family:${script};font-style:italic;font-size:26px;line-height:1.3;color:${c.gold};margin-top:6px">${esc(wish)}</div>
  ${kicker ? `<div style="font-family:${sans};font-size:14px;line-height:1.5;color:#E9DCDF;margin-top:10px">${kicker}</div>` : ""}
</td></tr>
<tr><td height="4" bgcolor="${c.gold}" style="background:${c.gold};font-size:0;line-height:0">&nbsp;</td></tr>`;
}

function ticket(t: Ticket) {
  const codes = t.codes
    .map(
      (code) =>
        `<div style="font-family:${mono};font-size:21px;font-weight:bold;letter-spacing:2px;color:${c.ink};margin-top:4px">${esc(code)}</div>`,
    )
    .join("");
  return `<tr><td style="padding:4px 24px 8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:2px dashed ${c.gold};border-radius:16px;background:${c.snow}">
<tr>
  <td valign="top" style="padding:18px 18px 14px">
    <div style="font-family:${sans};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${c.goldDeep}">&#127873; ${esc(t.label)}</div>
    <div style="font-family:${serif};font-size:22px;line-height:1.25;color:${c.wine};margin-top:6px">${esc(t.name)}</div>
    ${t.recipient ? `<div style="font-family:${sans};font-size:14px;color:${c.muted};margin-top:4px">Pre: <b style="color:${c.ink}">${esc(t.recipient)}</b></div>` : ""}
  </td>
  ${
    t.value
      ? `<td valign="top" align="right" width="96" style="padding:18px 18px 14px 0"><div style="display:inline-block;background:${c.wine};color:#FFFFFF;font-family:${serif};font-size:20px;font-weight:bold;padding:10px 12px;border-radius:12px;white-space:nowrap">${esc(t.value)}</div></td>`
      : ""
  }
</tr>
<tr><td colspan="2" style="padding:0 18px"><div style="border-top:1px solid ${c.line};font-size:0;line-height:0">&nbsp;</div></td></tr>
<tr><td colspan="2" style="padding:12px 18px 18px">
  <div style="font-family:${sans};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${c.muted}">${t.codes.length > 1 ? "Kódy poukážok" : "Kód poukážky"}</div>
  ${codes}
  <div style="font-family:${sans};font-size:14px;color:${c.muted};margin-top:10px">Platí do <b style="color:${c.ink}">${esc(t.validUntil)}</b></div>
</td></tr>
</table>
</td></tr>`;
}

function note(n: Note) {
  const pine = n.tone !== "blush";
  const bg = pine ? c.pine : c.blush;
  const title = pine ? c.goldLight : c.wine;
  const text = pine ? "#E6EEE9" : c.ink;
  return `<tr><td style="padding:8px 24px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${bg}" style="background:${bg};border-radius:14px">
<tr>
  <td valign="top" width="44" style="padding:16px 0 16px 16px;font-size:24px;line-height:1">${n.icon}</td>
  <td valign="top" style="padding:16px 16px 16px 10px;font-family:${sans};font-size:15px;line-height:1.55;color:${text}">
    <div style="font-family:${serif};font-size:17px;color:${title};margin-bottom:4px">${esc(n.title)}</div>
    ${n.html}
  </td>
</tr></table>
</td></tr>`;
}

function steps(items: string[]) {
  const rows = items
    .map(
      (s, i) => `<tr>
  <td valign="top" width="34" style="padding:6px 0"><div style="width:26px;height:26px;line-height:26px;border-radius:13px;background:${c.wine};color:#FFFFFF;text-align:center;font-family:${serif};font-size:14px;font-weight:bold">${i + 1}</div></td>
  <td valign="top" style="padding:8px 0 6px 8px;font-family:${sans};font-size:15px;line-height:1.5;color:${c.ink}">${s}</td>
</tr>`,
    )
    .join("");
  return `<tr><td style="padding:14px 24px 6px">
  <div style="font-family:${serif};font-size:19px;color:${c.ink};margin-bottom:6px">Ako poukážku použiť</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>
</td></tr>`;
}

function button(href: string, label: string) {
  return `<tr><td align="center" style="padding:18px 24px 6px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${c.wine}" style="border-radius:999px;background:${c.wine}">
<a href="${esc(href)}" style="display:inline-block;padding:14px 30px;font-family:${sans};font-size:16px;font-weight:bold;color:#FFFFFF;text-decoration:none;border-radius:999px">${esc(label)}</a>
</td></tr></table>
</td></tr>`;
}

function footer() {
  const links = [
    salon.instagram && `<a href="${esc(salon.instagram)}" style="color:${c.goldLight};text-decoration:none">Instagram</a>`,
    salon.facebook && `<a href="${esc(salon.facebook)}" style="color:${c.goldLight};text-decoration:none">Facebook</a>`,
  ]
    .filter(Boolean)
    .join(" &nbsp;·&nbsp; ");
  return `<tr><td bgcolor="${c.night}" align="center" style="background:${c.night};padding:26px 24px 28px;font-family:${sans};font-size:13px;line-height:1.6;color:#CDBBC2">
  ${sparkles(c.goldDeep)}
  <div style="font-family:${serif};font-size:18px;color:#FFFFFF;margin-top:14px">${esc(salon.fullName)}</div>
  <div>${esc(salon.address)}</div>
  <div><a href="${esc(salon.phoneHref)}" style="color:#FFFFFF;text-decoration:none">${esc(salon.phone)}</a> · ${esc(salon.hours)}</div>
  ${links ? `<div style="margin-top:8px">${links}</div>` : ""}
</td></tr>`;
}

const p = (html: string) =>
  `<tr><td style="padding:6px 24px;font-family:${sans};font-size:16px;line-height:1.6;color:${c.ink}">${html}</td></tr>`;

/** E-mail zákazníkovi s poukážkou. */
export function customerEmail(o: {
  preheader: string;
  title: string;
  kicker?: string;
  wish?: string;
  greeting: string;
  intro: string;
  ticket: Ticket;
  steps: string[];
  notes?: Note[];
  cta?: { href: string; label: string };
  invoice?: { url: string; label: string } | null;
}) {
  return shell(
    o.preheader,
    [
      header(o.kicker ?? "", o.title, o.wish),
      `<tr><td style="height:18px;font-size:0;line-height:0">&nbsp;</td></tr>`,
      p(o.greeting),
      p(o.intro),
      `<tr><td style="height:8px;font-size:0;line-height:0">&nbsp;</td></tr>`,
      ticket(o.ticket),
      ...(o.notes ?? []).map(note),
      steps(o.steps),
      o.cta ? button(o.cta.href, o.cta.label) : "",
      o.invoice
        ? `<tr><td align="center" style="padding:14px 24px 0;font-family:${sans};font-size:14px;color:${c.muted}">Faktúra: <a href="${esc(o.invoice.url)}" style="color:${c.wine}">${esc(o.invoice.label)}</a></td></tr>`
        : "",
      `<tr><td style="padding:22px 24px 26px;font-family:${sans};font-size:16px;line-height:1.6;color:${c.ink}">Tešíme sa na vás,<br/><span style="font-family:${script};font-style:italic;font-size:22px;color:${c.wine}">tím ${esc(salon.name)}</span></td></tr>`,
      footer(),
    ].join("\n"),
  );
}

/** Upozornenie pre salón: prehľadná tabuľka údajov. */
export function salonEmail(o: { title: string; amount: string; rows: [string, string][]; preheader?: string }) {
  const rows = o.rows
    .map(
      ([k, v]) => `<tr>
  <td valign="top" width="130" style="padding:9px 0;border-bottom:1px solid ${c.line};font-family:${sans};font-size:13px;color:${c.muted}">${esc(k)}</td>
  <td valign="top" style="padding:9px 0 9px 10px;border-bottom:1px solid ${c.line};font-family:${sans};font-size:15px;line-height:1.5;color:${c.ink}">${v}</td>
</tr>`,
    )
    .join("");
  return shell(
    o.preheader ?? `${o.title}, ${o.amount}`,
    `<tr><td bgcolor="${c.night}" style="background:${c.night};padding:22px 24px">
  <div style="font-family:${sans};font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${c.goldLight}">&#127873; Nový predaj · ${esc(salon.name)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px"><tr>
    <td style="font-family:${serif};font-size:22px;line-height:1.3;color:#FFFFFF">${esc(o.title)}</td>
    <td align="right" style="font-family:${serif};font-size:24px;font-weight:bold;color:${c.gold};white-space:nowrap;padding-left:12px">${esc(o.amount)}</td>
  </tr></table>
</td></tr>
<tr><td height="4" bgcolor="${c.gold}" style="background:${c.gold};font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:12px 24px 24px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table></td></tr>`,
  );
}
