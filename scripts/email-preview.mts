// Náhľad vianočných e-mailov: npx tsx --conditions react-server scripts/email-preview.mts
import { writeFileSync } from "node:fs";
import { customerEmail, salonEmail } from "../src/lib/email-template.ts";

const out = process.argv[2] ?? ".";
writeFileSync(
  `${out}/email-zakaznik.html`,
  customerEmail({
    preheader: "Vianočný Paradise Premium: poukážka je v prílohe v PDF.",
    title: "Váš darček je pripravený",
    kicker: "Ďakujeme za nákup",
    greeting: "Dobrý deň Daniel,",
    intro: "v prílohe je vaša poukážka v PDF. Môžete ju vytlačiť alebo poslať ďalej, napríklad priamo pod stromček.",
    ticket: { label: "Darčeková poukážka", name: "Vianočný Paradise Premium", value: "96 €", recipient: "Alexandra Buchelová", codes: ["PAR-GZMM-YNQT"], validUntil: "31. 3. 2027" },
    notes: [
      { icon: "&#127873;", title: "Darček zadarmo k poukážke", html: "Kolagénové ošetrenie a sprchová pena Treatments", tone: "blush" },
      { icon: "&#11088;", title: "Darček aj pre vás", html: 'Ako poďakovanie dostávate hodnotovú poukážku <b style="color:#FFFFFF">10 €</b> pre seba. Nájdete ju na poslednej strane PDF, kód <b style="color:#FFFFFF">PAR-3DF5-G5EJ</b>.' },
      { icon: "&#127942;", title: "Ste v súťaži", html: "Kúpou balíka ste v hre o balíček luxusnej kozmetiky Treatments. Výhercu budeme kontaktovať.", tone: "blush" },
    ],
    steps: ["Vytlačte PDF alebo ho pošlite obdarovanej osobe.", 'Obdarovaná osoba si termín dohodne na čísle <a href="tel:+421907565190" style="color:#8C2F4B;font-weight:bold;text-decoration:none">+421 907 565 190</a>.', "V salóne stačí povedať kód poukážky."],
    cta: { href: "tel:+421907565190", label: "Zavolať a dohodnúť termín" },
    invoice: { url: "https://example.com", label: "faktúra č. LMOESBBU-0005" },
  }),
);
writeFileSync(
  `${out}/email-salon.html`,
  salonEmail({
    title: "Vianočný Paradise Premium",
    amount: "96 €",
    rows: [
      ["Balík", "<b>Vianočný Paradise Premium</b> × 1"],
      ["Kódy", "PAR-GZMM-YNQT"],
      ["Pre darcu 10 €", "PAR-3DF5-G5EJ"],
      ["Súťaž", "2. z 20"],
      ["Kupujúci", "Daniel K.<br/>daniel@example.sk<br/>+421 900 000 000"],
      ["Obdarovaný", "Alexandra B."],
    ],
  }),
);
console.log("ok");
