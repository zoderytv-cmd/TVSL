import { useState } from 'react';
import { ArrowUpRight, Globe, Image, Languages, Newspaper, Search } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { PendingExternalRedirect } from '../types/tv';
import { buildGoogleSearchUrl } from '../utils/mediaLinks';
import { playModalOpen, playNavHover } from '../utils/tvSounds';

interface GoogleTabProps {
  onOpenExternal: (target: PendingExternalRedirect) => void;
  t: Translations['google'];
}

export function GoogleTab({ onOpenExternal, t }: GoogleTabProps) {
  const [googleQuery, setGoogleQuery] = useState('');

  const handleGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleQuery.trim()) return;
    window.location.href = buildGoogleSearchUrl(googleQuery);
  };

  const shortcuts = [
    {
      id: 'images',
      title: t.shortcuts.imagesTitle,
      desc: t.shortcuts.imagesDesc,
      url: 'https://images.google.com',
      icon: Image,
      color: '#38bdf8',
    },
    {
      id: 'news',
      title: t.shortcuts.newsTitle,
      desc: t.shortcuts.newsDesc,
      url: 'https://news.google.com',
      icon: Newspaper,
      color: '#60a5fa',
    },
    {
      id: 'translate',
      title: t.shortcuts.translateTitle,
      desc: t.shortcuts.translateDesc,
      url: 'https://translate.google.com',
      icon: Languages,
      color: '#818cf8',
    },
    {
      id: 'sl',
      title: t.shortcuts.slTitle,
      desc: t.shortcuts.slDesc,
      url: 'https://www.google.com/search?q=Second+Life+events+destinations',
      icon: Globe,
      color: '#34d399',
    },
  ];

  return (
    <div className="h-full flex flex-col justify-between gap-5 min-h-0 overflow-y-auto tv-scroll p-1">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/45 flex items-center justify-center text-blue-400 shrink-0 shadow-[0_0_24px_rgba(59,130,246,0.25)]">
            <Globe className="w-7 h-7" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white">
              {t.title}
            </h2>
            <p className="text-base text-blue-100/70">{t.subtitle}</p>
          </div>
        </div>

        <p className="text-sm text-sky-300 font-medium">{t.hint}</p>
      </div>

      {/* Caixa Central de Busca Google */}
      <div className="tv-glass rounded-3xl p-6 sm:p-8 border border-blue-500/30 bg-gradient-to-br from-blue-600/15 via-[#0a1326]/90 to-sky-500/10 flex flex-col items-center text-center gap-6">
        <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
          <span className="text-blue-400">G</span>
          <span className="text-rose-400">o</span>
          <span className="text-amber-400">o</span>
          <span className="text-blue-400">g</span>
          <span className="text-emerald-400">l</span>
          <span className="text-rose-400">e</span>
        </div>

        <form onSubmit={handleGoogleSubmit} className="w-full max-w-3xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-6 h-6 text-blue-400 absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={googleQuery}
              onChange={(e) => setGoogleQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-14 pr-5 py-4 rounded-2xl bg-black/60 border border-blue-400/35 text-lg text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-400 shadow-inner"
            />
          </div>

          <button
            type="submit"
            className="tv-tile px-8 py-4 rounded-2xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold text-lg whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-2.5 shadow-[0_0_28px_rgba(59,130,246,0.4)]"
          >
            <Search className="w-5 h-5" />
            <span>{t.searchBtn}</span>
          </button>
        </form>
      </div>

      {/* Atalhos Rápidos */}
      <div className="space-y-3 shrink-0">
        <h3 className="font-display text-lg font-bold text-blue-100">{t.shortcutsTitle}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={playNavHover}
                onClick={() => {
                  playModalOpen();
                  onOpenExternal({
                    title: item.title,
                    url: item.url,
                    subtitle: item.desc,
                  });
                }}
                className="tv-tile group text-left tv-glass hover:border-blue-400/60 rounded-2xl p-5 flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/15"
                    style={{ backgroundColor: `${item.color}22`, color: item.color }}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-blue-400 transition-colors" />
                </div>

                <div>
                  <h4 className="font-display text-lg font-bold text-white group-hover:text-blue-300 transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-sm text-slate-300 mt-1 leading-snug">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
