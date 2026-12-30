"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { trackFanlinkView, trackFanlinkClick } from "@/app/(public)/actions/fanlinkStats";
import { Music, AlertCircle, ExternalLink, PauseCircle, ArrowRight } from "lucide-react";
import { SiYoutube, SiSoundcloud, SiTidal, SiAudiomack, SiBandcamp } from "react-icons/si";

interface FanlinkData {
  title: string;
  status?: string;
  coverUrl: string;
  links: {
    spotify?: string;
    apple?: string;
    deezer?: string;
    youtube?: string;
    soundcloud?: string;
    tidal?: string;
    amazonMusic?: string;
    audiomack?: string;
    bandcamp?: string;
  };
}

export default function PublicFanlinkPage() {
  const { slug } = useParams();
  const [data, setData] = useState<FanlinkData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const countedSlugRef = useRef<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    const slugStr = slug as string;
    const docRef = doc(db, "fanlinks", slugStr);

    // onSnapshot permet d'avoir la donnée en temps réel et d'outrepasser le cache Next.js
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const fanlinkData = docSnap.data() as FanlinkData;
          setData(fanlinkData);
          setError(false);

          const isLive = !fanlinkData.status || fanlinkData.status === 'live' || fanlinkData.status === 'En ligne';
          if (isLive && countedSlugRef.current !== slugStr) {
            countedSlugRef.current = slugStr;
            const utmSource =
              typeof window !== "undefined"
                ? new URLSearchParams(window.location.search).get("utm_source")
                : null;
            const clientReferrer = typeof document !== "undefined" ? document.referrer : null;
            trackFanlinkView(slugStr, clientReferrer, utmSource);
          }
        } else {
          setError(true);
        }
        setLoading(false);
      },
      (err) => {
        console.error("Erreur de récupération :", err);
        setError(true);
        setLoading(false);
      }
    );

    // Nettoyage de l'écouteur quand on quitte la page
    return () => unsubscribe();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-zinc-400">
        <div className="w-12 h-12 border-4 border-t-indigo-500 border-zinc-800 rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-medium animate-pulse">Chargement de la page...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-center px-6">
        <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-full mb-4">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">Lien introuvable</h1>
        <p className="text-sm text-zinc-500 max-w-sm">
          Ce lien n'existe pas ou a été supprimé par son créateur.
        </p>
      </div>
    );
  }

  if (data.status && data.status !== 'live' && data.status !== 'En ligne') {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6">
        <div className="relative w-full max-w-sm bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/80 p-8 rounded-3xl shadow-2xl flex flex-col items-center text-center">
          
          <div className="bg-zinc-800/50 p-4 rounded-full mb-6">
            <PauseCircle className="w-10 h-10 text-zinc-400" />
          </div>
          
          <h1 className="text-xl font-bold text-white mb-2">Lien en pause</h1>
          <p className="text-sm text-zinc-400 mb-8">
            Ce lien est actuellement inactif ou a été mis en pause par son créateur.
          </p>

          <div className="w-full h-px bg-zinc-800/60 mb-8"></div>

          <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-4">
            Découvrez Rawdio
          </p>
          <a
            href="/"
            className="w-full bg-white text-black font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all active:scale-[0.98]"
          >
            Créer mes propres liens
            <ArrowRight className="w-4 h-4" />
          </a>
          
        </div>
      </div>
    );
  }

  // Liste des plateformes configurées avec leurs logos officiels et couleurs
  const platforms = [
    {
      id: "spotify",
      name: "Spotify",
      url: data.links?.spotify,
      color: "hover:bg-[#1DB954]/10 hover:border-[#1DB954]/30",
      icon: (
        <svg className="w-6 h-6 fill-[#1DB954]" viewBox="0 0 24 24">
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.894-.98-.336.075-.668-.135-.745-.47-.077-.337.135-.668.47-.745 3.856-.88 7.15-.51 9.822 1.13.295.178.387.563.207.858zm1.225-2.72c-.227.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.076-1.183-.413.125-.847-.107-.972-.52-.125-.413.107-.847.52-.972 3.665-1.112 8.237-.575 11.343 1.336.367.226.487.707.26 1.074zm.105-2.834C14.33 8.71 8.447 8.515 5.057 9.544c-.52.158-1.075-.143-1.233-.663-.158-.52.143-1.075.663-1.233 3.89-1.18 10.39-.958 14.502 1.484.47.28.624.89.345 1.36-.28.47-.89.625-1.36.345z" />
        </svg>
      ),
    },
    {
      id: "apple",
      name: "Apple Music",
      url: data.links?.apple,
      color: "hover:bg-[#FC3C44]/10 hover:border-[#FC3C44]/30",
      icon: (
        <svg className="w-6 h-6 fill-[#FC3C44]" viewBox="0 0 24 24">
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm3.322 13.064c-.392.355-1.066.604-1.921.604-1.571 0-2.585-1.03-2.585-2.748V9.123c0-.705.474-1.135 1.182-1.135.53 0 .973.344 1.054.84l.011.082v1.547c.108-.13.25-.245.414-.34.421-.246.947-.384 1.54-.384.887 0 1.527.24 1.944.608.483.424.717 1.026.717 1.904v2.795c0 .705-.474 1.135-1.182 1.135-.533 0-.97-.342-1.054-.84l-.01-.082V12.42c0-.525-.108-.853-.309-1.01-.157-.123-.396-.188-.696-.188-.415 0-.742.109-.98.328-.271.246-.419.645-.419 1.252v2.118c0 .705-.474 1.135-1.182 1.135-.533 0-.97-.342-1.054-.84l-.01-.082V12.42c0-.525-.108-.853-.309-1.01-.157-.123-.396-.188-.696-.188-.415 0-.742.109-.98.328-.271.246-.419.645-.419 1.252v2.118c0 .705-.474 1.135-1.182 1.135-.708 0-1.182-.43-1.182-1.135v-4.04c0-.705.474-1.135 1.182-1.135.708 0 1.182.43 1.182 1.135v.231c.29-.31.67-.54 1.13-.67.31-.09.65-.13 1.01-.13 1.03 0 1.83.33 2.37.93.5.55.72 1.29.72 2.22v1.472z" />
        </svg>
      ),
    },
    {
      id: "deezer",
      name: "Deezer",
      url: data.links?.deezer,
      color: "hover:bg-[#EF5466]/10 hover:border-[#EF5466]/30",
      icon: (
        <svg className="w-6 h-6 fill-white" viewBox="0 0 24 24">
          <path d="M16.5 18h4.5v3h-4.5zm-5.5 0h4.5v3H11zm-5.5 0H10v3H5.5zm11-4.5h4.5v3h-4.5zm-5.5 0h4.5v3H11zm-5.5 0H10v3H5.5zm11-4.5h4.5v3h-4.5zm-5.5 0h4.5v3H11zm-5.5 0H10v3H5.5zm11-4.5h4.5v3h-4.5zm-5.5 0h4.5v3H11z" />
        </svg>
      ),
    },
    {
      id: "youtube",
      name: "YouTube",
      url: data.links?.youtube,
      color: "hover:bg-[#FF0000]/10 hover:border-[#FF0000]/30",
      icon: <SiYoutube className="w-6 h-6 text-[#FF0000]" />,
    },
    {
      id: "soundcloud",
      name: "SoundCloud",
      url: data.links?.soundcloud,
      color: "hover:bg-[#FF5500]/10 hover:border-[#FF5500]/30",
      icon: <SiSoundcloud className="w-6 h-6 text-[#FF5500]" />,
    },
    {
      id: "tidal",
      name: "Tidal",
      url: data.links?.tidal,
      color: "hover:bg-white/10 hover:border-white/30",
      icon: <SiTidal className="w-6 h-6 text-white" />,
    },
    {
      id: "amazonMusic",
      name: "Amazon Music",
      url: data.links?.amazonMusic,
      color: "hover:bg-[#00A8E1]/10 hover:border-[#00A8E1]/30",
      icon: <Music className="w-6 h-6 text-[#00A8E1]" />,
    },
    {
      id: "audiomack",
      name: "Audiomack",
      url: data.links?.audiomack,
      color: "hover:bg-[#FFA200]/10 hover:border-[#FFA200]/30",
      icon: <SiAudiomack className="w-6 h-6 text-[#FFA200]" />,
    },
    {
      id: "bandcamp",
      name: "Bandcamp",
      url: data.links?.bandcamp,
      color: "hover:bg-[#1DA0C3]/10 hover:border-[#1DA0C3]/30",
      icon: <SiBandcamp className="w-6 h-6 text-[#1DA0C3]" />,
    },
  ];

  // On filtre pour ne garder que les plateformes dont l'utilisateur a rentré l'URL
  const activePlatforms = platforms.filter((p) => p.url);

  return (
    <div className="relative min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6 overflow-hidden">
      
      {/* 1. Background flouté dynamique basé sur la Cover */}
      {data.coverUrl && (
        <div 
          className="absolute inset-0 bg-cover bg-center scale-110 blur-3xl opacity-25 pointer-events-none transition-all duration-1000"
          style={{ backgroundImage: `url(${data.coverUrl})` }}
        />
      )}

      {/* 2. Conteneur principal (Effet de carte en lévitation) */}
      <div className="relative w-full max-w-md bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/80 p-8 rounded-3xl shadow-2xl flex flex-col items-center">
        
        {/* Pochette */}
        <div className="relative w-52 h-52 md:w-60 md:h-60 rounded-2xl overflow-hidden shadow-2xl border border-zinc-700/30 mb-6 group">
          {data.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img 
              src={data.coverUrl} 
              alt={data.title} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
              <Music className="w-16 h-16 text-zinc-600" />
            </div>
          )}
        </div>

        {/* Titre */}
        <h1 className="text-2xl font-bold text-center tracking-tight mb-2 px-2">
          {data.title}
        </h1>
        <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold mb-8">
          Disponible maintenant
        </p>

        {/* 3. Boutons de redirection */}
        <div className="w-full space-y-3.5">
          {activePlatforms.length > 0 ? (
            activePlatforms.map((platform) => (
              <a
                key={platform.id}
                href={platform.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (slug) trackFanlinkClick(slug as string, platform.id);
                }}
                className={`w-full bg-zinc-900/80 border border-zinc-800/80 rounded-2xl p-4 flex items-center justify-between transition-all duration-300 group ${platform.color} active:scale-[0.99]`}
              >
                <div className="flex items-center gap-4">
                  {platform.icon}
                  <span className="font-semibold text-sm tracking-wide text-zinc-200 group-hover:text-white transition-colors">
                    {platform.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-zinc-850 py-1.5 px-3.5 rounded-xl border border-zinc-800 group-hover:bg-white group-hover:text-black group-hover:border-white transition-all duration-300">
                  <span className="text-xs font-bold uppercase tracking-wider">Écouter</span>
                  <ExternalLink className="w-3 h-3" />
                </div>
              </a>
            ))
          ) : (
            <p className="text-center text-zinc-500 text-sm py-4">
              Aucun lien de streaming configuré pour le moment.
            </p>
          )}
        </div>

        {/* 4. Footer Branding */}
        <div className="mt-8 flex items-center gap-1.5 text-[10px] text-zinc-600 font-bold uppercase tracking-widest select-none">
          <span>Powered by</span>
          <span className="text-zinc-500 tracking-normal font-extrabold text-[11px]">RAWDIO</span>
        </div>

      </div>
    </div>
  );
}