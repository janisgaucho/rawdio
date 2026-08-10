"use client";

import { useMemo, use, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import { useAudio } from "@/components/audio/AudioContext";
import { Suspense } from "react";
import { ArrowLeft, Loader2, Music, Play, Pause, Users, Mic2, PenTool, KeyboardMusic, Sliders } from "lucide-react";

function ArtistContent({ params }: { params: Promise<{ name: string }> }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const clickedRole = searchParams.get("role");
  const { user } = useAuth();
  const { playlist, sharedPlaylist, playTrack, currentTrack, isPlaying, isLibraryLoaded } = useAudio();
  const unwrappedParams = use(params);
  const artistName = decodeURIComponent(unwrappedParams.name);

  const { artistTracks, roles, coverUrl } = useMemo(() => {
    const allTracks = [...playlist, ...sharedPlaylist];
    const rolesSet = new Set<string>();
    let firstCover: string | undefined = undefined;

    const filtered = allTracks.filter(track => {
      let isMatch = false;

      // Check Interprète
      if (track.interprete) {
        const interpretes = track.interprete.split(',').map(n => n.trim());
        if (interpretes.includes(artistName)) {
          isMatch = true;
          rolesSet.add("Interprète");
        }
      }

      // Check Auteur
      if (track.auteur) {
        const auteurs = track.auteur.split(',').map(n => n.trim());
        if (auteurs.includes(artistName)) {
          isMatch = true;
          rolesSet.add("Auteur");
        }
      }

      // Check Beatmaker
      if (track.beatmaker) {
        const beatmakers = track.beatmaker.split(',').map(n => n.trim());
        if (beatmakers.includes(artistName)) {
          isMatch = true;
          rolesSet.add("Beatmaker");
        }
      }

      // Check Ingénieur son
      if (track.soundEngineer) {
        const engineers = track.soundEngineer.split(',').map(n => n.trim());
        if (engineers.includes(artistName)) {
          isMatch = true;
          rolesSet.add("Ingénieur son");
        }
      }

      if (isMatch && !firstCover && track.coverUrl) {
        firstCover = track.coverUrl;
      }

      return isMatch;
    });

    return {
      artistTracks: filtered,
      roles: Array.from(rolesSet),
      coverUrl: firstCover
    };
  }, [playlist, sharedPlaylist, artistName]);

  if (!isLibraryLoaded) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin text-zinc-500" size={32} />
      </div>
    );
  }

  const roleToDisplay = useMemo(() => {
    if (clickedRole) {
      if (clickedRole === "interprete") return "Interprète";
      if (clickedRole === "auteur") return "Auteur";
      if (clickedRole === "beatmaker") return "Beatmaker";
      if (clickedRole === "engineer") return "Ingénieur son";
    }
    // Fallback: the first role they have
    return roles.length > 0 ? roles[0] : "Artiste";
  }, [clickedRole, roles]);

  return (
    <div className="min-h-full flex flex-col pb-32">
      {/* Header simplifié */}
      <div className="w-full px-6 md:px-10 pt-10 pb-8 shrink-0 flex items-center gap-6 max-w-7xl mx-auto">
        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden bg-[#111] border border-white/5 shrink-0 shadow-lg relative">
          {coverUrl ? (
            <Image src={coverUrl} alt={artistName} fill className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-zinc-800">
              <Users size={32} className="text-zinc-500" />
            </div>
          )}
        </div>
            
            <div className="pb-2 md:pb-4">
              <div className="flex flex-wrap items-center gap-2 mb-2 md:mb-3">
                {roleToDisplay === "Interprète" && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                    <Mic2 size={12} /> Interprète
                  </div>
                )}
                {roleToDisplay === "Auteur" && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                    <PenTool size={12} /> Auteur
                  </div>
                )}
                {roleToDisplay === "Beatmaker" && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                    <KeyboardMusic size={12} /> Beatmaker
                  </div>
                )}
                {roleToDisplay === "Ingénieur son" && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-[10px] md:text-xs font-bold uppercase tracking-wider">
                    <Sliders size={12} /> Ingénieur son
                  </div>
                )}
              </div>
              <h1 className="text-3xl md:text-6xl font-black text-white tracking-tight leading-none mb-2 drop-shadow-lg">
                {artistName}
              </h1>
              <p className="text-zinc-400 font-medium">
                {artistTracks.length} morceau{artistTracks.length > 1 ? 'x' : ''}
              </p>
            </div>
      </div>

      {/* Track Grid */}
      <div className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
        {artistTracks.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {artistTracks.map((track) => {
              const isThisTrackPlaying = currentTrack?.id === track.id && isPlaying;
              const isShared = user && track.userId !== user.uid;

              const handlePlayClick = (e: React.MouseEvent) => {
                e.preventDefault();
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

                    {isShared && (
                      <div
                        className="absolute top-2 left-2 z-30 bg-blue-500/80 backdrop-blur-md rounded-full p-1.5 shadow-lg"
                        title="Morceau partagé avec vous"
                      >
                        <Users size={14} className="text-white" />
                      </div>
                    )}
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
          <div className="text-center py-20 text-zinc-500">
            Aucun morceau trouvé pour cette personne.
          </div>
        )}
      </div>
    </div>
  );
}

export default function ArtistPage({ params }: { params: Promise<{ name: string }> }) {
  return (
    <Suspense fallback={<div className="flex-1 flex items-center justify-center min-h-screen"><Loader2 className="animate-spin text-zinc-500" size={32} /></div>}>
      <ArtistContent params={params} />
    </Suspense>
  );
}
