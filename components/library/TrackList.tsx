"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Play, Pause, Music2, Heart, ChevronLeft, ChevronRight, ListPlus } from "lucide-react";
import { useAudio } from "@/components/audio/AudioContext";

interface TrackListProps {
  tracks?: any[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (column: string) => void;
  title?: React.ReactNode;
}

export default function TrackList({ tracks, sortBy, sortOrder, onSort, title }: TrackListProps) {
  const { playlist: allTracks, playTrack, toggleFavorite, openAddToPlaylistModal, currentTrack, isPlaying } = useAudio();
  const playlist = tracks || allTracks;
  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -320, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 320, behavior: "smooth" });
    }
  };

  if (playlist.length === 0) {
    return (
      <div className="text-center text-zinc-500 py-16 bg-white/[0.02] border border-white/5 rounded-3xl backdrop-blur-sm my-4">
        <Music2 size={48} className="mx-auto text-zinc-600 mb-3 animate-pulse" />
        <p className="text-lg font-medium text-zinc-400">Aucune piste trouvée.</p>
        <p className="text-sm text-zinc-600 mt-1">Uploadez votre premier morceau pour alimenter votre bibliothèque !</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      {/* --- En-tête : Titre & Boutons de navigation --- */}
      <div className="flex items-center justify-between gap-4 px-1 border-b pb-4">
        <div className="flex items-center gap-2 self-end">
          {title}
        </div>
        {/* --- Boutons de navigation du Carousel --- */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={scrollLeft}
            aria-label="Défiler vers la gauche"
            className="size-10 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={scrollRight}
            aria-label="Défiler vers la droite"
            className="size-10 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* --- Conteneur Carousel --- */}
      <div
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto pb-6 pt-2 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden select-none"
      >
        {playlist.map((track) => {
          const isThisPlaying = currentTrack?.id === track.id && isPlaying;
          const artistName = track.artist || track.interprete || track.beatmaker || "Artiste inconnu";

          return (
            <div
              key={track.id}
              onClick={() => router.push(`/track/${track.id}`)}
              className="group relative flex flex-col w-52 sm:w-56 shrink-0 snap-start cursor-pointer"
            >
              {/* Carte Cover */}
              <div className="relative w-52 h-52 sm:w-56 sm:h-56 bg-zinc-900/90 border border-white/10 rounded-2xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.4)] group-hover:border-white/20 transition-colors flex items-center justify-center">
                {track.coverUrl ? (
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-linear-to-br from-[#202024] to-[#101012] flex items-center justify-center relative p-4 text-center">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-25"></div>
                    <Music2 size={48} className="text-zinc-600" />
                  </div>
                )}

                {/* Actions en haut dans la pochette au hover (playlist + favoris) */}
                <div className={`absolute top-3 inset-x-3 z-30 flex items-center justify-end gap-2 pointer-events-none transition-opacity duration-300 ${
                  track.isFavorite ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openAddToPlaylistModal(track);
                    }}
                    className={`size-9 bg-black/60 hover:bg-black/80 text-zinc-300 hover:text-white rounded-full flex items-center justify-center border border-white/10 backdrop-blur-md transition-all shadow-lg cursor-pointer pointer-events-auto hover:scale-105 active:scale-95 ${
                      track.isFavorite ? "opacity-0 group-hover:opacity-100" : ""
                    }`}
                    title="Ajouter à une playlist"
                  >
                    <ListPlus size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(track);
                    }}
                    className="size-9 bg-black/60 hover:bg-black/80 text-zinc-300 hover:text-white rounded-full flex items-center justify-center border border-white/10 backdrop-blur-md transition-all shadow-lg cursor-pointer pointer-events-auto hover:scale-105 active:scale-95"
                    title={track.isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                  >
                    <Heart size={16} className={track.isFavorite ? "fill-red-500 text-red-500" : "text-zinc-300 hover:text-white"} />
                  </button>
                </div>

                {/* Overlay Play / Pause au survol ou si le morceau joue */}
                <div
                  className={`absolute inset-0 z-20 bg-black/40 backdrop-blur-[2px] flex items-center justify-center transition-opacity duration-300 pointer-events-none ${isThisPlaying ? "opacity-100 bg-black/30" : "opacity-0 group-hover:opacity-100"
                    }`}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playTrack(track);
                    }}
                    className="size-14 bg-white text-black rounded-full flex items-center justify-center shadow-2xl transition-colors hover:bg-neutral-100 cursor-pointer pointer-events-auto"
                    title={isThisPlaying ? "Pause" : "Lire"}
                  >
                    {isThisPlaying ? (
                      <Pause size={24} fill="currentColor" />
                    ) : (
                      <Play size={24} fill="currentColor" className="ml-1" />
                    )}
                  </button>
                </div>

              </div>


              {/* Titre & Artiste en dessous de la pochette */}
              <div className="mt-3.5 px-1 flex flex-col min-w-0">
                <span className="text-base font-bold text-white group-hover:text-zinc-100 transition-colors truncate">
                  {track.title || "Sans titre"}
                </span>
                <span className="text-sm font-medium text-zinc-400 truncate mt-0.5">
                  {artistName}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div >
  );
}