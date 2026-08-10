"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAudio } from "@/components/audio/AudioContext";
import { PenTool, Loader2 } from "lucide-react";

export default function AuteursView() {
  const { playlist, sharedPlaylist, isLibraryLoaded } = useAudio();
  
  const allTracks = useMemo(() => [...playlist, ...sharedPlaylist], [playlist, sharedPlaylist]);

  const auteurs = useMemo(() => {
    const auteurMap = new Map<string, { name: string; coverUrl?: string | null; trackCount: number }>();

    allTracks.forEach(track => {
      const contributors: string[] = [];
      if (track.auteur && track.auteur !== "-") {
        track.auteur.split(',').forEach(name => contributors.push(name.trim()));
      }

      new Set(contributors).forEach(name => {
        if (auteurMap.has(name)) {
          const existing = auteurMap.get(name)!;
          auteurMap.set(name, { ...existing, trackCount: existing.trackCount + 1 });
        } else {
          auteurMap.set(name, { name, coverUrl: track.coverUrl, trackCount: 1 });
        }
      });
    });

    return Array.from(auteurMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [allTracks]);

  if (!isLibraryLoaded) {
    return <div className="text-center py-20 text-zinc-500"><Loader2 className="mx-auto animate-spin mb-4" />Analyse de votre bibliothèque...</div>;
  }

  if (auteurs.length === 0) {
    return <div className="text-center py-20 text-zinc-500">Aucun auteur trouvé dans votre bibliothèque.</div>;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
      {auteurs.map((auteur) => (
        <Link href={`/artist/${encodeURIComponent(auteur.name)}?role=auteur`} key={auteur.name} className="group cursor-pointer">
          <div className="relative aspect-square rounded-full overflow-hidden bg-[#111] border border-white/5 shadow-lg transition-all duration-300 ease-in-out group-hover:shadow-2xl group-hover:border-white/10">
            {auteur.coverUrl ? <Image src={auteur.coverUrl} alt={auteur.name} fill sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw" className="object-cover" /> : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-500 to-amber-600"><PenTool size={48} className="text-white/20" /></div>}
          </div>
          <div className="mt-4 text-center"><h3 className="font-bold text-white truncate">{auteur.name}</h3><p className="text-sm text-zinc-400">{auteur.trackCount} morceau{auteur.trackCount > 1 ? 'x' : ''}</p></div>
        </Link>
      ))}
    </div>
  );
}
