"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useAudio } from "@/components/audio/AudioContext";
import { Music2, Loader2 } from "lucide-react";

export default function BeatmakersView() {
  const { playlist, sharedPlaylist, isLibraryLoaded } = useAudio();
  
  const allTracks = useMemo(() => [...playlist, ...sharedPlaylist], [playlist, sharedPlaylist]);

  const beatmakers = useMemo(() => {
    const map = new Map<string, { name: string; trackCount: number }>();
    allTracks.forEach(track => {
      if (track.beatmaker && track.beatmaker !== '-') {
        track.beatmaker.split(',').forEach(name => {
          const trimmedName = name.trim();
          if (trimmedName) {
            const existing = map.get(trimmedName);
            if (existing) {
              existing.trackCount++;
            } else {
              map.set(trimmedName, { name: trimmedName, trackCount: 1 });
            }
          }
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [allTracks]);

  if (!isLibraryLoaded) {
    return <div className="text-center py-20 text-zinc-500"><Loader2 className="mx-auto animate-spin mb-4" />Analyse de votre bibliothèque...</div>;
  }

  if (beatmakers.length === 0) {
    return <div className="text-center py-20 text-zinc-500">Aucun beatmaker trouvé dans votre bibliothèque.</div>;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
      {beatmakers.map((bm) => (
        <Link href={`/artist/${encodeURIComponent(bm.name)}?role=beatmaker`} key={bm.name} className="group cursor-pointer">
          <div className="relative aspect-square rounded-full overflow-hidden bg-[#111] border border-white/5 shadow-lg transition-all duration-300 ease-in-out group-hover:shadow-2xl group-hover:border-white/10">
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-indigo-600">
              <Music2 size={48} className="text-white/20" />
            </div>
          </div>
          <div className="mt-4 text-center">
            <h3 className="font-bold text-white truncate">{bm.name}</h3>
            <p className="text-sm text-zinc-400">{bm.trackCount} morceau{bm.trackCount > 1 ? 'x' : ''}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}