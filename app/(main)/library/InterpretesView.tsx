"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAudio } from "@/components/audio/AudioContext";
import { Mic2, Loader2 } from "lucide-react";

export default function InterpretesView() {
  const { playlist, sharedPlaylist, isLibraryLoaded } = useAudio();
  
  const allTracks = useMemo(() => [...playlist, ...sharedPlaylist], [playlist, sharedPlaylist]);

  const interpretes = useMemo(() => {
    const interpreteMap = new Map<string, { name: string; coverUrl?: string | null; trackCount: number }>();

    allTracks.forEach(track => {
      const contributors: string[] = [];
      if (track.interprete && track.interprete !== "-") {
        track.interprete.split(',').forEach(name => contributors.push(name.trim()));
      }

      new Set(contributors).forEach(name => {
        if (interpreteMap.has(name)) {
          const existing = interpreteMap.get(name)!;
          interpreteMap.set(name, { ...existing, trackCount: existing.trackCount + 1 });
        } else {
          interpreteMap.set(name, { name, coverUrl: track.coverUrl, trackCount: 1 });
        }
      });
    });

    return Array.from(interpreteMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [allTracks]);

  if (!isLibraryLoaded) {
    return <div className="text-center py-20 text-zinc-500"><Loader2 className="mx-auto animate-spin mb-4" />Analyse de votre bibliothèque...</div>;
  }

  if (interpretes.length === 0) {
    return <div className="text-center py-20 text-zinc-500">Aucun interprète trouvé dans votre bibliothèque.</div>;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
      {interpretes.map((interprete) => (
        <Link href={`/artist/${encodeURIComponent(interprete.name)}?role=interprete`} key={interprete.name} className="group cursor-pointer">
          <div className="relative aspect-square rounded-full overflow-hidden bg-[#111] border border-white/5 shadow-lg transition-all duration-300 ease-in-out group-hover:shadow-2xl group-hover:border-white/10">
            {interprete.coverUrl ? <Image src={interprete.coverUrl} alt={interprete.name} fill sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw" className="object-cover" /> : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pink-500 to-rose-600"><Mic2 size={48} className="text-white/20" /></div>}
          </div>
          <div className="mt-4 text-center"><h3 className="font-bold text-white truncate">{interprete.name}</h3><p className="text-sm text-zinc-400">{interprete.trackCount} morceau{interprete.trackCount > 1 ? 'x' : ''}</p></div>
        </Link>
      ))}
    </div>
  );
}
