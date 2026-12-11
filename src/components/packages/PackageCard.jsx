import { useEffect, useRef, useState } from 'react';
import { ShoppingBag, Gift, Check, Star, Gem } from 'lucide-react';
import { atorsData, comboPackages } from '../../data/ators';

const REGULAR_TIER_PRICE = 330;
const PREMIUM_TIER_PRICE = 350;
// Elite tier costs the same as the ready-made Elite Package, so the two never drift apart
const ELITE_TIER_PRICE = comboPackages.find((p) => p.id === 'pkg-4')?.price ?? 450;
const ELITE_MIN = 3;
const SLOTS = 5;

// Custom-package choices come straight from the shop data, so they never drift out of sync.
const premiumNames = atorsData.filter((a) => a.isPremium).map((a) => a.name);
const eliteNames = atorsData.filter((a) => a.isElite).map((a) => a.name);

export default function PackageCard({ pkg, onAddToCart }) {
  const [customPicks, setCustomPicks] = useState(() =>
    Array.from({ length: SLOTS }, (_, i) => atorsData[i % atorsData.length].name)
  );
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handlePick = (index, value) => {
    setCustomPicks((prev) => prev.map((name, i) => (i === index ? value : name)));
  };

  // 3 or more Elite attars makes the custom set an Elite set (Elite Package price).
  // Otherwise 4 or 5 premium attars (Elite ones count as premium too) unlocks the premium price.
  const eliteCount = customPicks.filter((name) => eliteNames.includes(name)).length;
  const premiumCount = customPicks.filter((name) => premiumNames.includes(name)).length;
  const isEliteTier = Boolean(pkg.isCustom) && eliteCount >= ELITE_MIN;
  const isPremiumTier = Boolean(pkg.isCustom) && !isEliteTier && premiumCount > 3;
  const tier = isEliteTier ? 'Elite' : isPremiumTier ? 'Premium' : null;
  const price = pkg.isCustom
    ? isEliteTier
      ? ELITE_TIER_PRICE
      : isPremiumTier
        ? PREMIUM_TIER_PRICE
        : REGULAR_TIER_PRICE
    : pkg.price;
  // An Elite custom set gets the same gift as the ready-made Elite Package
  const gift = isEliteTier ? 'Free Premium Tasbih' : pkg.gift;

  const handleAddClick = () => {
    const contents = pkg.isCustom ? customPicks : pkg.items;
    const details = pkg.isCustom
      ? `Custom set: ${customPicks.join(', ')}${isEliteTier ? ' + Free Premium Tasbih' : ''}`
      : `${pkg.items.join(', ')}`;

    onAddToCart?.({
      // Custom sets with different picks must be separate cart lines
      id: pkg.isCustom ? `${pkg.id}-${customPicks.join('|')}` : pkg.id,
      name: pkg.isCustom && tier ? `Customized Package (${tier} Tier)` : pkg.name,
      finalPrice: price,
      selectedSize: details,
      contents,
      image: pkg.image,
      isCombo: true,
    });

    setJustAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group bg-white border border-brand-primary/10 rounded-2xl overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:border-brand-accent/60 transition-all duration-300">
      <div className="relative aspect-[16/10] overflow-hidden bg-brand-sage">
        <img
          src={pkg.image}
          alt={pkg.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </div>

      <div className="p-6 flex flex-col flex-1 gap-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-brand-primary leading-tight">{pkg.name}</h3>
            <p className="text-xs text-brand-accent font-semibold mt-0.5">{pkg.bnName}</p>
          </div>
          <span className="shrink-0 font-serif text-2xl font-bold text-brand-primary">
            {price} <span className="text-xs font-sans font-bold text-zinc-400">BDT</span>
          </span>
        </div>

        {gift && (
          <div className="flex items-center gap-2 bg-brand-sage border border-brand-accent/40 rounded-xl px-3 py-2">
            <Gift className="w-4 h-4 text-brand-primary shrink-0" />
            <span className="text-xs font-bold text-brand-primary">{gift}</span>
          </div>
        )}

        <div className="bg-brand-light border border-brand-primary/10 rounded-xl p-4 flex-1">
          {pkg.isCustom ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] uppercase tracking-wider font-black text-zinc-500">
                  Choose your {SLOTS} attars
                </p>
                {tier && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                      isEliteTier ? 'bg-brand-primary text-brand-accent-soft' : 'bg-brand-accent/20 text-brand-primary'
                    }`}
                  >
                    {tier} tier
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-500 leading-relaxed flex items-start gap-1">
                <Star className="w-3 h-3 mt-0.5 fill-brand-accent text-brand-accent shrink-0" />
                Pick more than 3 premium attars (marked ★) and the set becomes Premium ({PREMIUM_TIER_PRICE} BDT).
              </p>
              <p className="text-[11px] text-zinc-500 leading-relaxed flex items-start gap-1">
                <Gem className="w-3 h-3 mt-0.5 text-brand-primary shrink-0" />
                Pick {ELITE_MIN} or more Elite attars (marked ♦) and the set becomes an Elite Package ({ELITE_TIER_PRICE} BDT).
              </p>
              {customPicks.map((pick, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-xs font-bold text-brand-accent w-4">{i + 1}.</span>
                  <select
                    value={pick}
                    onChange={(e) => handlePick(i, e.target.value)}
                    aria-label={`Attar ${i + 1}`}
                    className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs font-medium text-zinc-900 focus:outline-none focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30 cursor-pointer"
                  >
                    {atorsData.map((ator) => (
                      <option key={ator.id} value={ator.name}>
                        {ator.name} ({ator.bnName}){ator.isElite ? ' ♦' : ator.isPremium ? ' ★' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          ) : (
            <>
              <p className="text-[11px] uppercase tracking-wider font-black text-zinc-500 mb-3">What’s inside</p>
              <ul className="space-y-2">
                {pkg.items?.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-zinc-700">
                    <span className="w-1.5 h-1.5 rotate-45 bg-brand-accent shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <button
          onClick={handleAddClick}
          type="button"
          className={`w-full font-bold text-xs uppercase tracking-widest py-3.5 rounded-full flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] ${
            justAdded ? 'bg-brand-accent text-brand-deep' : 'bg-brand-primary hover:bg-brand-emerald text-white'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4" /> Added to cart
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" /> Add set to cart
            </>
          )}
        </button>
      </div>
    </article>
  );
}
