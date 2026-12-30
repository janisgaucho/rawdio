"use client";

import React, { useMemo } from "react";
import { X, Eye, MousePointerClick, Percent, Globe, MapPin, Share2, Music, BarChart2 } from "lucide-react";
import { SiSpotify, SiApplemusic, SiDeezer, SiYoutube, SiSoundcloud, SiTidal, SiAudiomack, SiBandcamp } from "react-icons/si";

export interface FanLinkStatsData {
  id: string;
  title: string;
  slug: string;
  url: string;
  coverUrl?: string;
  views?: number;
  totalClicks?: number;
  links?: Record<string, string>;
  clicksByPlatform?: Record<string, number>;
  referrers?: Record<string, number>;
  countries?: Record<string, number>;
  cities?: Record<string, number>;
}

interface FanLinkStatsModalProps {
  fanLink: FanLinkStatsData | null;
  onClose: () => void;
}

const PLATFORM_META: Record<
  string,
  { label: string; color: string; barClass: string; icon: React.ReactNode }
> = {
  spotify: {
    label: "Spotify",
    color: "text-[#1DB954]",
    barClass: "bg-[#1DB954]",
    icon: <SiSpotify size={16} className="text-[#1DB954]" />,
  },
  apple: {
    label: "Apple Music",
    color: "text-[#FC3C44]",
    barClass: "bg-[#FC3C44]",
    icon: <SiApplemusic size={16} className="text-[#FC3C44]" />,
  },
  deezer: {
    label: "Deezer",
    color: "text-[#EF5466]",
    barClass: "bg-[#EF5466]",
    icon: <SiDeezer size={16} className="text-[#EF5466]" />,
  },
  youtube: {
    label: "YouTube",
    color: "text-[#FF0000]",
    barClass: "bg-[#FF0000]",
    icon: <SiYoutube size={16} className="text-[#FF0000]" />,
  },
  soundcloud: {
    label: "SoundCloud",
    color: "text-[#FF5500]",
    barClass: "bg-[#FF5500]",
    icon: <SiSoundcloud size={16} className="text-[#FF5500]" />,
  },
  tidal: {
    label: "Tidal",
    color: "text-white",
    barClass: "bg-white",
    icon: <SiTidal size={16} className="text-white" />,
  },
  amazonMusic: {
    label: "Amazon Music",
    color: "text-[#00A8E1]",
    barClass: "bg-[#00A8E1]",
    icon: <Music size={16} className="text-[#00A8E1]" />,
  },
  audiomack: {
    label: "Audiomack",
    color: "text-[#FFA200]",
    barClass: "bg-[#FFA200]",
    icon: <SiAudiomack size={16} className="text-[#FFA200]" />,
  },
  bandcamp: {
    label: "Bandcamp",
    color: "text-[#1DA0C3]",
    barClass: "bg-[#1DA0C3]",
    icon: <SiBandcamp size={16} className="text-[#1DA0C3]" />,
  },
};

const regionDisplay =
  typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function"
    ? new Intl.DisplayNames(["fr"], { type: "region" })
    : null;

function formatCountryName(code: string): string {
  if (/^[A-Z]{2}$/i.test(code) && regionDisplay) {
    try {
      return regionDisplay.of(code.toUpperCase()) || code;
    } catch {
      return code;
    }
  }
  return code;
}

function getSortedEntries(record?: Record<string, number>, limit?: number): [string, number][] {
  if (!record) return [];
  const entries = Object.entries(record)
    .filter(([, count]) => typeof count === "number" && count > 0)
    .sort((a, b) => b[1] - a[1]);
  return limit ? entries.slice(0, limit) : entries;
}

export default function FanLinkStatsModal({ fanLink, onClose }: FanLinkStatsModalProps) {
  const platformRows = useMemo(() => {
    if (!fanLink) return [];
    const clicksMap = fanLink.clicksByPlatform || {};
    const keys = new Set<string>(Object.keys(clicksMap));

    // Inclut aussi les plateformes configurées sur le lien (même à 0 clic)
    if (fanLink.links) {
      Object.entries(fanLink.links).forEach(([key, url]) => {
        if (url) keys.add(key);
      });
    }

    return Array.from(keys)
      .map((key) => ({
        key,
        count: clicksMap[key] || 0,
        meta: PLATFORM_META[key] || {
          label: key,
          color: "text-zinc-300",
          barClass: "bg-zinc-400",
          icon: <Music size={16} className="text-zinc-400" />,
        },
      }))
      .sort((a, b) => b.count - a.count);
  }, [fanLink]);

  const referrers = useMemo(() => getSortedEntries(fanLink?.referrers, 8), [fanLink]);
  const topCountries = useMemo(() => getSortedEntries(fanLink?.countries, 10), [fanLink]);
  const topCities = useMemo(() => getSortedEntries(fanLink?.cities, 10), [fanLink]);

  if (!fanLink) return null;

  const views = fanLink.views || 0;
  const computedClicksFromMap = Object.values(fanLink.clicksByPlatform || {}).reduce(
    (sum, n) => sum + (typeof n === "number" ? n : 0),
    0
  );
  const totalClicks = fanLink.totalClicks ?? computedClicksFromMap;
  const ctr = views > 0 ? Math.min(100, (totalClicks / views) * 100) : 0;

  const totalReferrerHits = referrers.reduce((sum, [, n]) => sum + n, 0);
  const maxCountryHits = topCountries[0]?.[1] || 1;
  const maxCityHits = topCities[0]?.[1] || 1;

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0a0a0a] border border-[#222] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden animate-in fade-in-0 zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#222] shrink-0">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden flex items-center justify-center shrink-0">
              {fanLink.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fanLink.coverUrl} alt={fanLink.title} className="w-full h-full object-cover" />
              ) : (
                <BarChart2 size={20} className="text-zinc-500" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-white truncate">{fanLink.title}</h2>
              <p className="text-xs text-zinc-500 font-mono truncate">
                {fanLink.url || `rawdio.fr/${fanLink.slug}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-[#111] border border-[#222] rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1.5">
                <Eye size={14} />
                <span>Vues</span>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-white font-mono">
                {views.toLocaleString("fr-FR")}
              </div>
            </div>

            <div className="bg-[#111] border border-[#222] rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1.5">
                <MousePointerClick size={14} />
                <span>Clics</span>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-white font-mono">
                {totalClicks.toLocaleString("fr-FR")}
              </div>
            </div>

            <div className="bg-[#111] border border-[#222] rounded-xl p-4">
              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1.5">
                <Percent size={14} />
                <span>CTR</span>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono">
                {ctr.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Clics par plateforme */}
          <div className="bg-[#111] border border-[#222] rounded-xl p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2 mb-4">
              <MousePointerClick size={14} />
              Clics par plateforme
            </h3>

            {platformRows.length > 0 ? (
              <div className="space-y-3.5">
                {platformRows.map(({ key, count, meta }) => {
                  const pct = totalClicks > 0 ? (count / totalClicks) * 100 : 0;
                  return (
                    <div key={key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2.5 text-zinc-200 font-medium">
                          {meta.icon}
                          <span>{meta.label}</span>
                        </div>
                        <div className="flex items-center gap-3 font-mono text-xs">
                          <span className="text-zinc-500">{pct.toFixed(0)}%</span>
                          <span className="text-white font-semibold min-w-[2.5rem] text-right">
                            {count.toLocaleString("fr-FR")}
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-800/80 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${meta.barClass}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-zinc-500 italic">Aucun clic enregistré pour le moment.</p>
            )}
          </div>

          {/* Sources de trafic */}
          <div className="bg-[#111] border border-[#222] rounded-xl p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2 mb-4">
              <Share2 size={14} />
              Sources de trafic
            </h3>

            {referrers.length > 0 ? (
              <div className="space-y-3">
                {referrers.map(([source, count]) => {
                  const pct = totalReferrerHits > 0 ? (count / totalReferrerHits) * 100 : 0;
                  return (
                    <div key={source} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-zinc-200 truncate pr-4">{source}</span>
                        <div className="flex items-center gap-3 font-mono text-xs shrink-0">
                          <span className="text-zinc-500">{pct.toFixed(0)}%</span>
                          <span className="text-white font-semibold min-w-[2.5rem] text-right">
                            {count.toLocaleString("fr-FR")}
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-800/80 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-white/80 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-zinc-500 italic">Aucune source de trafic enregistrée pour le moment.</p>
            )}
          </div>

          {/* Top 10 Pays & Top 10 Villes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Top 10 Pays */}
            <div className="bg-[#111] border border-[#222] rounded-xl p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2 mb-4">
                <Globe size={14} />
                Top 10 Pays
              </h3>

              {topCountries.length > 0 ? (
                <div className="space-y-3">
                  {topCountries.map(([code, count], idx) => {
                    const widthPct = (count / maxCountryHits) * 100;
                    return (
                      <div key={code} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-zinc-200 truncate pr-3">
                            <span className="text-zinc-600 font-mono text-xs mr-2">{idx + 1}.</span>
                            {formatCountryName(code)}
                          </span>
                          <span className="font-mono text-xs text-white font-semibold shrink-0">
                            {count.toLocaleString("fr-FR")}
                          </span>
                        </div>
                        <div className="w-full h-1 bg-zinc-800/80 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-400 rounded-full transition-all duration-500"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 italic leading-relaxed">
                  Aucune donnée de pays pour le moment (détectée automatiquement en production sur Vercel).
                </p>
              )}
            </div>

            {/* Top 10 Villes */}
            <div className="bg-[#111] border border-[#222] rounded-xl p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2 mb-4">
                <MapPin size={14} />
                Top 10 Villes
              </h3>

              {topCities.length > 0 ? (
                <div className="space-y-3">
                  {topCities.map(([city, count], idx) => {
                    const widthPct = (count / maxCityHits) * 100;
                    return (
                      <div key={city} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-zinc-200 truncate pr-3">
                            <span className="text-zinc-600 font-mono text-xs mr-2">{idx + 1}.</span>
                            {city}
                          </span>
                          <span className="font-mono text-xs text-white font-semibold shrink-0">
                            {count.toLocaleString("fr-FR")}
                          </span>
                        </div>
                        <div className="w-full h-1 bg-zinc-800/80 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-zinc-500 italic leading-relaxed">
                  Aucune donnée de ville pour le moment (détectée automatiquement en production sur Vercel).
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
