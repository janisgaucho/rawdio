"use client";

import { useMemo } from "react";
import { useAudio } from "@/components/audio/AudioContext";
import { Sliders, Loader2 } from "lucide-react";

export default function EngineersView() {
  const { playlist } = useAudio();

  const engineers = useMemo(() => {
    const engineerSet = new Set<string>();
    playlist.forEach(track => {
      if (track.soundEngineer && track.soundEngineer !== '-') {
        track.soundEngineer.split(',').forEach(name => {
          const trimmedName = name.trim();
          if (trimmedName) engineerSet.add(trimmedName);
        });
      }
    });
    return Array.from(engineerSet).sort();
  }, [playlist]);

  if (playlist.length === 0) {
    return <div className="text-center py-20 text-zinc-500"><Loader2 className="mx-auto animate-spin mb-4" />Analyse de votre bibliothèque...</div>;
  }

  if (engineers.length === 0) {
    return <div className="text-center py-20 text-zinc-500">Aucun ingénieur son trouvé dans votre bibliothèque.</div>;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {engineers.map((name) => (
        <div key={name} className="group cursor-pointer bg-[#111] border border-white/10 rounded-xl p-4 flex items-center gap-4 hover:bg-white/5 transition-colors">
          <div className="w-12 h-12 rounded-full bg-linear-to-br from-teal-500 to-cyan-600 flex items-center justify-center"><Sliders size={24} /></div>
          <div><h3 className="font-bold text-white truncate">{name}</h3></div>
        </div>
      ))}
    </div>
  );
}