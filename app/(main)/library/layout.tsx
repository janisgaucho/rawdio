"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Mic2, KeyboardMusic, Sliders, Music, Filter, X } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerClose } from "@/components/ui/drawer";

export default function LibraryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const searchParams = useSearchParams();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const currentView = searchParams.get("view") || "tracks";

  const getLinkClass = (view: string) => {
    const isActive = currentView === view;
    const baseClass = "flex items-center gap-2 px-5 py-2.5 rounded-xl cursor-pointer transition-all font-medium text-sm whitespace-nowrap";
    
    if (isActive) {
      return `${baseClass} bg-white text-black shadow-md scale-105`;
    }
    
    return `${baseClass} text-zinc-400 hover:text-white hover:bg-white/10`;
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Barre de navigation flottante en haut */}
      <div className="shrink-0 pt-6 px-4 md:px-8 pb-2">
        <div className="w-full overflow-x-auto no-scrollbar pb-4">
          <nav className="inline-flex items-center gap-2 p-1.5 bg-[#111]/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
            <Link href="/library" className={getLinkClass("tracks")}>
              <Music size={16} /><span>Morceaux</span>
            </Link>
            <Link href="/library?view=artists" className={getLinkClass("artists")}>
              <Mic2 size={16} /><span>Artistes</span>
            </Link>
            <Link href="/library?view=beatmakers" className={getLinkClass("beatmakers")}>
              <KeyboardMusic size={16} /><span>Beatmakers</span>
            </Link>
            <Link href="/library?view=engineers" className={getLinkClass("engineers")}>
              <Sliders size={16} /><span>Ingénieurs son</span>
            </Link>
          </nav>
        </div>
      </div>

      {/* Contenu principal en grille en dessous */}
      <main className="flex-1 overflow-y-auto px-4 md:px-8 pb-32">
        {children}
      </main>
    </div>
  );
}