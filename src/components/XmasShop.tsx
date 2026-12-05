"use client";

import { useState } from "react";
import BuyButton from "./BuyButton";
import TrackView from "./TrackView";
import { useRolling } from "./BlackFridayShop";
import ShopArt, { type ArtKind } from "./ShopArt";
import { formatEur } from "@/lib/products";

export type ShopItem = {
  id: string;
  name: string;
  /** Krátky názov do nákupnej lišty */
  short: string;
  priceCents: number;
  includes: string[];
  bonus?: string;
  note?: string;
  flag?: string;
  donorBonusCents?: number;
  /** Obmedzený počet kusov a koľko z nich zostáva (null = nevieme zistiť) */
  stock?: number;
  remaining?: number | null;
  /** Kúpa zaradí do súťaže */
  contestEntry?: boolean;
  /** Trvanie, napr. „približne 2 h 30 min“ */
  duration?: string;
  /** Ilustrácia dlaždice */
  art?: ArtKind;
  /** Jeden krátky riadok pod názvom, napr. „2 procedúry · 70 min“ */
  meta?: string;
  /** Krátky štítok bonusu na dlaždici, napr. „Kolagén + parfum“ */
  tag?: string;
};

type Props = {
  /** Zvýraznený balík navrchu (Premium) */
  hero?: ShopItem;
  packages: ShopItem[];
  values: ShopItem[];
  defaultId: string;
  /** Súťaž pri zvýraznenom balíku (len ak má contestEntry) */
  contestPrize?: string;
  /** Štítok nad názvom zvýrazneného balíka */
  heroRibbon: string;
  /** Riadok písaným písmom pod názvom, napr. „Čas iba pre seba“ */
  heroLead?: string;
  /** Nadpis a podnadpis skupín */
  labels?: { packages?: string; packagesSub?: string; valuesSub?: string };
};

function GiftMini() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M3 10h18v4H3zM5 14h14v7H5zM12 10v11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 10c-2-4-6-5-6-2.5S10 10 12 10Zm0 0c2-4 6-5 6-2.5S14 10 12 10Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function Check() {
  return (
    <span className="xs-radio" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.2 4.2L19 7" />
      </svg>
    </span>
  );
}

function stockLabel(left: number, total: number) {
  if (left === 0) return "Vypredané";
  if (left === 1) return `Zostáva posledný kus z ${total}`;
  if (left <= 4) return `Zostávajú ${left} kusy z ${total}`;
  return `Zostáva ${left} z ${total} kusov`;
}

const soldOut = (i: ShopItem) => i.remaining === 0;

/** Výber poukážky a nákupná lišta úvodnej stránky (vzor: Black Friday). */
export default function XmasShop({ hero, packages, values, defaultId, contestPrize, heroRibbon, heroLead, labels = {} }: Props) {
  const all = [...(hero ? [hero] : []), ...packages, ...values];
  const [selectedId, setSelectedId] = useState(defaultId);
  const sel = all.find((i) => i.id === selectedId && !soldOut(i)) ?? all.find((i) => !soldOut(i)) ?? all[0];
  const price = useRolling(Math.round(sel.priceCents / 100));

  const choose = (id: string) => {
    if (id === selectedId) return;
    setSelectedId(id);
    if ("vibrate" in navigator) navigator.vibrate(8);
  };

  const input = (i: ShopItem) => (
    <input
      className="sr-only"
      type="radio"
      name="xs-item"
      value={i.id}
      checked={i.id === sel.id}
      disabled={soldOut(i)}
      onChange={() => choose(i.id)}
      aria-label={`${i.name}, ${formatEur(i.priceCents)}`}
    />
  );

  /** Dlaždica balíka ako v e-shope: obrázok, názov, cena, štítok darčeka. */
  const tile = (i: ShopItem) => {
    const on = i.id === sel.id;
    return (
      <label key={i.id} className={`xp${on ? " is-on" : ""}`}>
        {input(i)}
        <ShopArt kind={i.art ?? "stones"} />
        <Check />
        {i.tag && (
          <span className="xp__tag">
            <GiftMini />
            {i.tag}
          </span>
        )}
        <span className="xp__body">
          {i.flag && <span className="xp__flag">{i.flag}</span>}
          <span className="xp__name">{i.short}</span>
          {i.meta && <span className="xp__meta">{i.meta}</span>}
          <span className="xp__price">{formatEur(i.priceCents)}</span>
        </span>
      </label>
    );
  };

  /** Hodnotová poukážka ako malá darčeková karta. */
  const gift = (i: ShopItem) => {
    const on = i.id === sel.id;
    return (
      <label key={i.id} className={`xv${on ? " is-on" : ""}`}>
        {input(i)}
        <span className="xv__card">
          <span className="xv__kicker">Poukážka</span>
          <span className="xv__value">{formatEur(i.priceCents)}</span>
          <span className="xv__notch" aria-hidden="true" />
        </span>
        {i.tag && <span className="xv__tag">+ {i.tag}</span>}
      </label>
    );
  };

  const detail = sel.id !== hero?.id && (
    <div className="xs-detail" aria-live="polite">
      <p className="xs-detail__title">
        {sel.name}
        <span>{formatEur(sel.priceCents)}</span>
      </p>
      <ul>
        {sel.includes.map((x) => (
          <li key={x}>{x}</li>
        ))}
        {sel.bonus && (
          <li className="is-bonus">
            <GiftMini />
            <span>
              <b>Zadarmo:</b> {sel.bonus}
            </span>
          </li>
        )}
      </ul>
      {sel.duration && <p className="xs-detail__note">Trvanie {sel.duration}</p>}
      {sel.note && <p className="xs-detail__note">{sel.note}</p>}
    </div>
  );

  return (
    <section className="xs" id="darceky">
      <TrackView productId={sel.id} productName={sel.name} priceCents={sel.priceCents} className="xs-pick">
        <div role="radiogroup" aria-label="Vyberte darček">
          {hero && (
            <label className={`xs-hero${hero.id === sel.id ? " is-on" : ""}${soldOut(hero) ? " is-soldout" : ""}`}>
              {input(hero)}
              <Check />
              <span className="xs-hero__ribbon">{heroRibbon}</span>
              <span className="xs-hero__name">{hero.name}</span>
              {heroLead && <span className="xs-hero__lead">{heroLead}</span>}
              <span className="xs-hero__steps">
                {hero.includes.map((s, n) => (
                  <span key={s}>
                    <i>{n + 1}</i>
                    {s}
                  </span>
                ))}
              </span>
              <span className="xs-hero__perks">
                {hero.bonus && (
                  <span>
                    <GiftMini />
                    <span>
                      <b>Zadarmo:</b> {hero.bonus}
                    </span>
                  </span>
                )}
                {hero.donorBonusCents && (
                  <span>
                    <GiftMini />
                    <span>
                      <b>Navyše:</b> poukážka {formatEur(hero.donorBonusCents)} pre vás ako darcu
                    </span>
                  </span>
                )}
                {hero.contestEntry && contestPrize && (
                  <span>
                    <GiftMini />
                    <span>
                      <b>Súťaž:</b> každý kupujúci je v hre o {contestPrize}
                    </span>
                  </span>
                )}
                {hero.duration && <span className="xs-hero__swap">Trvanie {hero.duration}</span>}
                {hero.note && (
                  <span className="xs-hero__swap">
                    <span>{hero.note}</span>
                  </span>
                )}
              </span>
              <span className="xs-hero__foot">
                <span className="xs-hero__price">{formatEur(hero.priceCents)}</span>
                {hero.stock !== undefined && hero.remaining !== null && hero.remaining !== undefined && (
                  <span className="xs-hero__stock">
                    <span className="xs-hero__meter" aria-hidden="true">
                      <span style={{ width: `${(hero.remaining / hero.stock) * 100}%` }} />
                    </span>
                    {stockLabel(hero.remaining, hero.stock)}
                  </span>
                )}
              </span>
            </label>
          )}

          <h2 className="xs-h">
            <span>{labels.packages ?? (hero ? "Ďalšie balíky" : "Balíky")}</span>
            {labels.packagesSub !== "" && <small>{labels.packagesSub ?? "s bonusom zadarmo"}</small>}
          </h2>
          <div className="xs-grid">{packages.map(tile)}</div>
          {packages.includes(sel) && detail}

          {values.length > 0 && (
            <>
              <h2 className="xs-h">
                <span>Hodnotové poukážky</span>
                <small>{labels.valuesSub ?? "na všetky služby"}</small>
              </h2>
              <div className="xs-gifts">{values.map(gift)}</div>
              {values.includes(sel) && detail}
            </>
          )}
        </div>
      </TrackView>

      <p className="xs-trust">Platba kartou, Apple Pay alebo Google Pay · poukážka v PDF príde hneď e-mailom</p>

      <div className="xs-bar">
        <div className="xs-bar__in">
          <p className="xs-bar__sum" aria-live="polite">
            <span className="xs-bar__name">{sel.short}</span>
            <span className="xs-bar__price">{price} €</span>
            {sel.bonus && <span className="xs-bar__bonus">+ darček zadarmo</span>}
          </p>
          <BuyButton productId={sel.id} productName={sel.name} priceCents={sel.priceCents} label="Kúpiť" className="xs-buy" />
        </div>
      </div>
    </section>
  );
}
