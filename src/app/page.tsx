import Link from "next/link";
import "./shop.css";
import { ConsentSettingsLink } from "@/components/ConsentBanner";
import Snowfall from "@/components/Snowfall";
import Countdown from "@/components/Countdown";
import XmasShop, { type ShopItem } from "@/components/XmasShop";
import type { ArtKind } from "@/components/ShopArt";
import { PhoneIcon, Star } from "@/components/Decor";
import { contest, groups, products, isAvailable, valueVoucherIds, type Product } from "@/lib/products";
import { salon, voucherValidUntil } from "@/lib/config";
import { remainingUnits } from "@/lib/stock";

// Zostávajúce kusy Premium sa rátajú zo Stripe, preto stránku obnovujeme každú minútu.
export const revalidate = 60;

const faqs = [
  {
    q: "Ako sa poukážka uplatní?",
    a: `Obdarovaná si dohodne termín na čísle ${salon.phone} a uvedie kód poukážky. Poukážku ukáže v salóne v mobile alebo vytlačenú.`,
  },
  { q: "Dokedy poukážka platí?", a: `Do ${voucherValidUntil}.` },
  {
    q: "Čo ak neviem, čo by sa jej páčilo?",
    a: "Vyberte hodnotovú poukážku. Platí na všetky služby v Paradise a obdarovaná si vyberie sama.",
  },
  { q: "Čo ak procedúra obdarovanej nesadne?", a: "Pri balíku Premium ju vymeníte za inú procedúru. Pri ostatných poukážkach sa dohodnite so salónom." },
  { q: "Je platba bezpečná?", a: "Platba prebieha cez platobnú bránu Stripe. Údaje z vašej karty salón ani my nevidíme." },
  { q: "Môžem kúpiť viac poukážok naraz?", a: "Áno. Pri platbe zmeníte počet kusov a každá poukážka dostane vlastný kód." },
  { q: "Potrebujem poukážky pre firmu alebo celý tím.", a: `Zavolajte do salónu na ${salon.phone} a dohodneme sa.` },
];

const steps = [
  { title: "Vyberte darček", text: "Ku každému dostanete bonus zadarmo." },
  { title: "Zaplaťte", text: "Kartou, Apple Pay alebo Google Pay." },
  { title: "Poukážka príde e-mailom", text: "V PDF, hneď po zaplatení. Termín si obdarovaná dohodne sama." },
];

const shortName = (p: Product) => p.name.replace("Vianočný Paradise ", "").replace("Hodnotová poukážka ", "Poukážka ");

// Ilustrácia a krátky štítok darčeka na dlaždiciach balíkov.
const art: Record<string, ArtKind> = {
  "vianocny-paradise-mini": "lotus",
  "vianocny-paradise-klasik": "stones",
  "zimna-ziara": "sun",
  "uvolnenie-chrbta": "back",
};
const tags: Record<string, string> = {
  "hodnotova-30": "parfum Yodeyma",
  "hodnotova-50": "sprchová pena",
};

/** „2 procedúry · 85 min“, pri permanentkách „2 permanentky“. */
function meta(p: Product) {
  const n = p.includes.length;
  if (p.includes.some((i) => i.startsWith("Permanentka"))) return `${n} ${n < 5 ? "permanentky" : "permanentiek"}`;
  const min = p.includes.reduce((sum, i) => sum + Number(i.match(/(\d+) min/)?.[1] ?? 0), 0);
  return `${n} ${n < 5 ? "procedúry" : "procedúr"}${min ? ` · ${min} min` : ""}`;
}

function item(p: Product, flag?: string): ShopItem {
  return {
    id: p.id,
    name: p.name,
    short: shortName(p),
    priceCents: p.priceCents,
    includes: valueVoucherIds.includes(p.id) ? [] : p.includes,
    bonus: p.bonus,
    note: p.note,
    flag,
    donorBonusCents: p.donorBonusCents,
    stock: p.stock,
    contestEntry: p.contestEntry,
    duration: p.duration,
    art: art[p.id],
    meta: valueVoucherIds.includes(p.id) ? undefined : meta(p),
    tag: tags[p.id] ?? (p.bonus?.startsWith("Kolagénové ošetrenie a parfum") ? "Kolagén + parfum" : undefined),
  };
}

export default async function Home() {
  const now = new Date();
  const visible = products.filter((p) => isAvailable(p, now) && p.group !== "black-friday");
  const groupTitle = (id: string) => (id === "pre-nu" ? undefined : groups.find((g) => g.id === id)?.title);
  const heroProduct = visible.find((p) => p.contestEntry);
  const hero = heroProduct ? { ...item(heroProduct), remaining: await remainingUnits(heroProduct) } : undefined;
  const packages = visible.filter((p) => p !== heroProduct && !valueVoucherIds.includes(p.id)).map((p) => item(p, groupTitle(p.group)));
  const values = visible.filter((p) => valueVoucherIds.includes(p.id)).map((p) => item(p));
  const defaultId = hero && hero.remaining !== 0 ? hero.id : (visible.find((p) => p.featured) ?? visible[0]).id;

  return (
    <div className="xs-page">
      <header className="xs-top">
        <span className="brand">
          <Star />
          {salon.name}
        </span>
        <a className="xs-call" href={salon.phoneHref} aria-label={`Zavolať do salónu ${salon.phone}`}>
          <PhoneIcon />
          <span>{salon.phone}</span>
        </a>
      </header>

      <main>
        <section className="xs-intro">
          <Snowfall className="xs-intro__snow" density={0.5} />
          <div className="xs-intro__in">
            <Countdown />
            <h1>
              Vianočné poukážky <em>s darčekom navyše</em>
            </h1>
            <p>Vyberte, zaplaťte a poukážka v PDF vám hneď príde do e-mailu.</p>
          </div>
        </section>

        <XmasShop
          hero={hero}
          packages={packages}
          values={values}
          defaultId={defaultId}
          contestPrize={contest.prize}
          heroRibbon={`Darček do 100 € · len ${heroProduct?.stock ?? 20} kusov`}
          heroLead="Čas iba pre seba"
        />

        <section className="xs-sec" id="ako">
          <h2>Ako to funguje</h2>
          <ol className="xs-steps">
            {steps.map((st) => (
              <li key={st.title}>
                <b>{st.title}.</b> {st.text}
              </li>
            ))}
          </ol>
        </section>

        <section className="xs-sec">
          <h2>Časté otázky</h2>
          <div className="xs-faq">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="xs-sec xs-contact">
          <p className="brand">{salon.fullName}</p>
          <p>
            {salon.address}
            <br />
            {salon.hours}
          </p>
          <a className="btn btn--outline" href={salon.phoneHref}>
            <PhoneIcon />
            {salon.phone}
          </a>
          <p className="xs-contact__wish">
            <span className="script">Krásne sviatky</span> vám praje tím {salon.name}
          </p>
        </section>
      </main>

      <footer className="xs-foot">
        <Link href="/obchodne-podmienky">Obchodné podmienky</Link>
        <Link href="/ochrana-osobnych-udajov">Ochrana osobných údajov</Link>
        <ConsentSettingsLink />
      </footer>
    </div>
  );
}
