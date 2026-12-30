"use client";

import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import { useAudio } from "@/components/audio/AudioContext";
import { Loader2, Music, Play, Pause, Users, ListPlus } from "lucide-react";
import AuteursView from "./AuteursView";
import InterpretesView from "./InterpretesView";
import BeatmakersView from "./BeatmakersView";
import EngineersView from "./EngineersView";

function LibraryContent() {
  const { user } = useAuth();
  const { playlist, sharedPlaylist, playTrack, currentTrack, isPlaying, isLibraryLoaded, openAddToPlaylistModal } = useAudio();
  const searchParams = useSearchParams();
  const view = searchParams.get("view");

  // Affiche le contenu en fonction de la vue
  switch (view) {
    case "auteurs":
      return <AuteursView />;
    case "interpretes":
      return <InterpretesView />;
    case "beatmakers":
      return <BeatmakersView />;
    case "engineers":
      return <EngineersView />;
    default:
      // Vue par défaut : la liste des morceaux ou instrumentales
      let allTracks = [...playlist, ...sharedPlaylist];

      if (view === "instrumentales") {
        allTracks = allTracks.filter(track => track.type === "instrumentale");
      }
      return (
        <div>
          {allTracks.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
              {allTracks.map((track) => {
                const isThisTrackPlaying = currentTrack?.id === track.id && isPlaying;
                const isShared = user && track.userId !== user.uid;

                const handlePlayClick = (e: React.MouseEvent) => {
                  e.preventDefault(); // Empêche la navigation du Link parent
                  e.stopPropagation();
                  playTrack(track);
                };

                return (
                  <div key={track.id} className="group">
                    <Link href={`/track/${track.id}`} className="block relative aspect-square rounded-2xl overflow-hidden bg-[#111] border border-white/5 shadow-lg transition-all duration-300 ease-in-out group-hover:shadow-2xl group-hover:border-white/10">
                      {track.coverUrl ? (
                        <Image src={track.coverUrl} alt={track.title} fill sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-[#1a1a1a] to-black">
                          <Music size={48} className="text-white/10" />
                        </div>
                      )}

                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px]">
                        <button
                          onClick={handlePlayClick}
                          className="w-16 h-16 bg-white/90 text-black rounded-full flex items-center justify-center transform transition-all duration-300 hover:scale-110 hover:bg-white active:scale-100 shadow-[0_0_30px_rgba(255,255,255,0.3)]"
                          aria-label={isThisTrackPlaying ? "Mettre en pause" : "Lire"}
                        >
                          {isThisTrackPlaying ?
                            <Pause size={24} fill="currentColor" /> :
                            <Play size={24} fill="currentColor" className="ml-1" />}
                        </button>
                      </div>

                      {/* Badge Morceau partagé */}
                      {isShared && (
                        <div
                          className="absolute top-2 left-2 z-30 bg-blue-500/80 backdrop-blur-md rounded-full p-1.5 shadow-lg"
                          title="Morceau partagé avec vous"
                        >
                          <Users size={14} className="text-white" />
                        </div>
                      )}

                      {/* Bouton Ajouter à une playlist */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          openAddToPlaylistModal(track);
                        }}
                        title="Ajouter à une playlist"
                        className="absolute top-2 right-2 z-30 p-2 rounded-full bg-black/60 hover:bg-black/85 text-zinc-200 hover:text-white border border-white/10 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all shadow-lg cursor-pointer"
                      >
                        <ListPlus size={15} />
                      </button>
                    </Link>
                    <div className="mt-3">
                      <Link href={`/track/${track.id}`}>
                        <h3 className="font-bold text-white truncate hover:underline">{track.title}</h3>
                      </Link>
                      <p className="text-sm text-zinc-400 truncate">
                        {(track.interprete || track.beatmaker || '').split(',').map((name, index, arr) => {
                          const trimmedName = name.trim();
                          if (!trimmedName) return null;
                          return (
                            <span key={index}>
                              <Link href={`/artist/${encodeURIComponent(trimmedName)}`} className="hover:underline hover:text-zinc-300 transition-colors">
                                {trimmedName}
                              </Link>
                              {index < arr.length - 1 ? ', ' : ''}
                            </span>
                          );
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20">
              {user ? (
                !isLibraryLoaded ? (
                  <>
                    <Loader2 className="mx-auto animate-spin text-zinc-500 mb-4" size={32} />
                    <p className="text-zinc-500">Chargement de votre bibliothèque...</p>
                  </>
                ) : (
                  <p className="text-zinc-500">Vide pour le moment.</p>
                )
              ) : (
                <p className="text-zinc-500">Connectez-vous pour voir votre bibliothèque.</p>
              )}
            </div>
          )}
        </div>
      );
  }
}

export default function LibraryPage() {
  return (
    // Suspense est nécessaire car nous utilisons useSearchParams
    <Suspense fallback={<div className="text-center py-20"><Loader2 className="mx-auto animate-spin text-zinc-500" size={32} /></div>}>
      <LibraryContent />
    </Suspense>
  );
}