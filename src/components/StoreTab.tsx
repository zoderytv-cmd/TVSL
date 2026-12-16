import { useMemo, useState } from 'react';
import { ArrowUpRight, ShoppingBag, Sparkles, Store, Tag } from 'lucide-react';
import { STORE_ITEMS } from '../data/defaultData';
import type { Translations } from '../i18n/translations';
import type { PendingExternalRedirect } from '../types/tv';
import { playActionClick, playModalOpen, playNavHover } from '../utils/tvSounds';

interface StoreTabProps {
  searchQuery: string;
  onOpenExternal: (target: PendingExternalRedirect) => void;
  t: Translations['store'];
}

export function StoreTab({ searchQuery, onOpenExternal, t }: StoreTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(STORE_ITEMS.map((item) => item.category).filter(Boolean)));
    return unique;
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STORE_ITEMS.filter((item) => {
      const matchesCat = selectedCategory === 'ALL' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  const slotPlaceholders = [
    { id: 'slot-1', num: '01', icon: Store },
    { id: 'slot-2', num: '02', icon: Tag },
    { id: 'slot-3', num: '03', icon: Sparkles },
  ];

  return (
    <div className="h-full flex flex-col gap-5 min-h-0 overflow-y-auto tv-scroll p-1">
      {/* Cabeçalho da Aba Loja */}
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            {t.title}
          </h2>
          <p className="text-base text-orange-100/70">{t.subtitle}</p>
        </div>

        <p className="text-sm text-orange-300 font-medium">{t.homeHint}</p>
      </div>

      {/* Hero Oficial: Second Life Marketplace */}
      <div className="tv-glass rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-orange-500/40 bg-gradient-to-br from-orange-500/20 via-[#240d04]/85 to-amber-500/10 shrink-0">
        <div className="flex items-start gap-5 max-w-2xl">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-orange-500/25 border border-orange-400/50 flex items-center justify-center text-orange-300 shrink-0 shadow-[0_0_26px_rgba(249,115,22,0.28)]">
            <ShoppingBag className="w-9 h-9" />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-orange-300">{t.featuredBadge}</p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {t.marketplaceTitle}
            </h3>
            <p className="text-base text-slate-200 leading-relaxed">{t.marketplaceDesc}</p>
          </div>
        </div>

        <button
          type="button"
          onMouseEnter={playNavHover}
          onClick={() => {
            playModalOpen();
            onOpenExternal({
              title: 'Second Life Marketplace',
              url: 'https://marketplace.secondlife.com',
              subtitle: t.marketplaceDesc,
            });
          }}
          className="tv-tile px-7 py-4 rounded-2xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold text-lg shadow-[0_0_28px_rgba(249,115,22,0.45)] flex items-center justify-center gap-3 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{t.openMarketplaceBtn}</span>
          <ArrowUpRight className="w-6 h-6" />
        </button>
      </div>

      {/* Grade de Links da Loja ou Slots Prontos */}
      {STORE_ITEMS.length > 0 ? (
        <div className="flex-1 min-h-0 flex flex-col gap-4">
          {categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onMouseEnter={playNavHover}
                onClick={() => {
                  playActionClick();
                  setSelectedCategory('ALL');
                }}
                className={`px-4 py-2 rounded-xl text-base font-semibold border transition-colors cursor-pointer ${
                  selectedCategory === 'ALL'
                    ? 'bg-orange-500 text-slate-950 border-orange-300'
                    : 'bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 border-white/10'
                }`}
              >
                {t.allCategories}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onMouseEnter={playNavHover}
                  onClick={() => {
                    playActionClick();
                    setSelectedCategory(cat);
                  }}
                  className={`px-4 py-2 rounded-xl text-base font-semibold border transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-orange-500 text-slate-950 border-orange-300'
                      : 'bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 border-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {filteredItems.length === 0 ? (
            <div className="tv-glass rounded-2xl p-8 text-center text-lg text-slate-300">
              {t.noResults} "{searchQuery}"
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 auto-rows-fr">
              {filteredItems.map((item) => {
                const accent = item.accentHex || '#f97316';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={playNavHover}
                    onClick={() => {
                      playModalOpen();
                      onOpenExternal({
                        title: item.name,
                        url: item.url,
                        subtitle: item.subtitle,
                      });
                    }}
                    className="tv-tile group text-left tv-glass hover:border-orange-400/70 rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-4">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-16 h-16 rounded-2xl object-cover border border-white/15 shrink-0"
                        />
                      ) : (
                        <div
                          className="w-14 h-14 rounded-2xl flex items-center justify-center border border-white/15 shrink-0"
                          style={{ backgroundColor: `${accent}24`, color: accent }}
                        >
                          <Store className="w-7 h-7" />
                        </div>
                      )}

                      <ArrowUpRight className="w-6 h-6 text-slate-400 group-hover:text-orange-300 transition-colors shrink-0" />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-orange-300">
                          {item.category}
                        </span>
                        {item.badge && (
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-orange-500/20 text-orange-200 border border-orange-400/30">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <h4 className="font-display text-2xl font-bold text-white group-hover:text-orange-300 transition-colors">
                        {item.name}
                      </h4>
                      <p className="text-base text-slate-300 leading-snug">{item.subtitle}</p>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between text-base font-semibold text-orange-300">
                      <span>{t.openLinkBtn}</span>
                      <ShoppingBag className="w-5 h-5 opacity-80" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col gap-4">
          <div className="rounded-2xl px-5 py-4 bg-orange-500/10 border border-orange-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
            <div>
              <h4 className="font-display text-xl font-bold text-white">{t.awaitingTitle}</h4>
              <p className="text-base text-orange-100/80">{t.awaitingDesc}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 min-h-0">
            {slotPlaceholders.map((slot) => {
              const Icon = slot.icon;
              return (
                <div
                  key={slot.id}
                  className="tv-glass rounded-2xl p-5 sm:p-6 border border-dashed border-orange-400/35 flex flex-col justify-between gap-4 bg-orange-950/20"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-13 h-13 rounded-2xl bg-orange-500/15 border border-orange-400/30 flex items-center justify-center text-orange-300">
                      <Icon className="w-7 h-7" />
                    </div>
                    <span className="font-mono-tabular text-sm font-bold text-orange-300/80 px-2.5 py-1 rounded-lg bg-orange-500/15 border border-orange-400/25">
                      {t.slotLabel} {slot.num}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-display text-xl font-bold text-white">{t.slotTitle}</h4>
                    <p className="text-base text-slate-300 leading-snug">{t.slotDesc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
