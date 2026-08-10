"use client";

import { useAudio } from "@/components/audio/AudioContext";
import { Users, Play, Pause, Music2, Heart } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SharedPage() {
  const { sharedPlaylist, playTrack, toggleFavorite, currentTrack, isPlaying } = useAudio();
  const router = useRouter();

  return (
    <div className="max-w-7xl mx-auto px-4 pb-6 pt-0 md:px-8 md:pb-8 md:pt-4 mt-4">
      {sharedPlaylist.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {sharedPlaylist.map((track) => {
            const isThisPlaying = currentTrack?.id === track.id && isPlaying;
            const artistName = (track as any).artist || track.interprete || track.beatmaker || "Artiste inconnu";

            return (
              <div
                key={track.id}
                onClick={() => router.push(`/track/${track.id}`)}
                className="group relative flex flex-col w-full shrink-0 cursor-pointer"
              >
                {/* Carte Cover */}
                <div className="relative w-full aspect-square bg-zinc-900/90 border border-white/10 rounded-2xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.4)] group-hover:border-white/20 transition-colors flex items-center justify-center">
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

                  {/* Bouton Favoris au hover */}
                  <div className={`absolute top-3 inset-x-3 z-30 flex items-center justify-end pointer-events-none transition-opacity duration-300 ${
                    track.isFavorite ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}>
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

                  {/* Bouton Play/Pause */}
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

                {/* Infos */}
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
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
            <Users size={32} className="text-zinc-600" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Aucun morceau partagé</h2>
          <p className="text-zinc-500 max-w-sm">
            Les morceaux que d'autres artistes partagent avec vous apparaîtront ici.
          </p>
        </div>
      )}
    </div>
  );
}