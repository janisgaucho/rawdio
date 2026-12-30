"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Mic2, KeyboardMusic, Sliders, Music, Filter, PenTool, AudioLines, ListMusic } from "lucide-react";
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

  const getDrawerLinkClass = (view: string) => {
    const isActive = currentView === view;
    const baseClass = "flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-colors font-medium text-sm";

    if (isActive) {
      return `${baseClass} bg-white/10 text-white`;
    }

    return `${baseClass} text-zinc-400 hover:text-white hover:bg-white/5`;
  };

  const NavContent = () => (
    <nav className="space-y-2">
      <Link href="/library" className={getDrawerLinkClass("tracks")} onClick={() => setIsDrawerOpen(false)}>
        <div className="flex items-center gap-3">
          <Music size={18} /><span>Morceaux</span>
        </div>
        <div className={`w-5 h-5 rounded-full border-2 ${currentView === 'tracks' ? 'border-white' : 'border-zinc-600 group-hover:border-zinc-400'} flex items-center justify-center transition-colors`}><div className={`w-2 h-2 rounded-full ${currentView === 'tracks' ? 'bg-white' : ''} transition-colors`}></div></div>
      </Link>
      <Link href="/library?view=instrumentales" className={getDrawerLinkClass("instrumentales")} onClick={() => setIsDrawerOpen(false)}>
        <div className="flex items-center gap-3">
          <AudioLines size={18} /><span>Instrumentales</span>
        </div>
        <div className={`w-5 h-5 rounded-full border-2 ${currentView === 'instrumentales' ? 'border-white' : 'border-zinc-600 group-hover:border-zinc-400'} flex items-center justify-center transition-colors`}><div className={`w-2 h-2 rounded-full ${currentView === 'instrumentales' ? 'bg-white' : ''} transition-colors`}></div></div>
      </Link>
      <Link href="/library?view=auteurs" className={getDrawerLinkClass("auteurs")} onClick={() => setIsDrawerOpen(false)}>
        <div className="flex items-center gap-3">
          <PenTool size={18} /><span>Auteurs</span>
        </div>
        <div className={`w-5 h-5 rounded-full border-2 ${currentView === 'auteurs' ? 'border-white' : 'border-zinc-600 group-hover:border-zinc-400'} flex items-center justify-center transition-colors`}><div className={`w-2 h-2 rounded-full ${currentView === 'auteurs' ? 'bg-white' : ''} transition-colors`}></div></div>
      </Link>
      <Link href="/library?view=interpretes" className={getDrawerLinkClass("interpretes")} onClick={() => setIsDrawerOpen(false)}>
        <div className="flex items-center gap-3">
          <Mic2 size={18} /><span>Interprètes</span>
        </div>
        <div className={`w-5 h-5 rounded-full border-2 ${currentView === 'interpretes' ? 'border-white' : 'border-zinc-600 group-hover:border-zinc-400'} flex items-center justify-center transition-colors`}><div className={`w-2 h-2 rounded-full ${currentView === 'interpretes' ? 'bg-white' : ''} transition-colors`}></div></div>
      </Link>
      <Link href="/library?view=beatmakers" className={getDrawerLinkClass("beatmakers")} onClick={() => setIsDrawerOpen(false)}>
        <div className="flex items-center gap-3">
          <KeyboardMusic size={18} /><span>Beatmakers</span>
        </div>
        <div className={`w-5 h-5 rounded-full border-2 ${currentView === 'beatmakers' ? 'border-white' : 'border-zinc-600 group-hover:border-zinc-400'} flex items-center justify-center transition-colors`}><div className={`w-2 h-2 rounded-full ${currentView === 'beatmakers' ? 'bg-white' : ''} transition-colors`}></div></div>
      </Link>
      <Link href="/library?view=engineers" className={getDrawerLinkClass("engineers")} onClick={() => setIsDrawerOpen(false)}>
        <div className="flex items-center gap-3">
          <Sliders size={18} /><span>Ingénieurs son</span>
        </div>
        <div className={`w-5 h-5 rounded-full border-2 ${currentView === 'engineers' ? 'border-white' : 'border-zinc-600 group-hover:border-zinc-400'} flex items-center justify-center transition-colors`}><div className={`w-2 h-2 rounded-full ${currentView === 'engineers' ? 'bg-white' : ''} transition-colors`}></div></div>
      </Link>
      <Link href="/playlists" className={getDrawerLinkClass("playlists")} onClick={() => setIsDrawerOpen(false)}>
        <div className="flex items-center gap-3">
          <ListMusic size={18} /><span>Playlists</span>
        </div>
      </Link>
    </nav>
  );

  return (
    <div className="flex flex-col md:h-full md:overflow-hidden">
      {/* Barre de navigation flottante en haut (Desktop) */}
      <div className="hidden md:block shrink-0 pt-6 px-4 md:px-8 pb-2">
        <div className="w-full overflow-x-auto no-scrollbar pb-4">
          <nav className="inline-flex items-center gap-2 p-1.5 bg-[#111]/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
            <Link href="/library" className={getLinkClass("tracks")}>
              <Music size={16} /><span>Morceaux</span>
            </Link>
            <Link href="/library?view=instrumentales" className={getLinkClass("instrumentales")}>
              <AudioLines size={16} /><span>Instrumentales</span>
            </Link>
            <Link href="/library?view=auteurs" className={getLinkClass("auteurs")}>
              <PenTool size={16} /><span>Auteurs</span>
            </Link>
            <Link href="/library?view=interpretes" className={getLinkClass("interpretes")}>
              <Mic2 size={16} /><span>Interprètes</span>
            </Link>
            <Link href="/library?view=beatmakers" className={getLinkClass("beatmakers")}>
              <KeyboardMusic size={16} /><span>Beatmakers</span>
            </Link>
            <Link href="/library?view=engineers" className={getLinkClass("engineers")}>
              <Sliders size={16} /><span>Ingénieurs son</span>
            </Link>
            <Link href="/playlists" className={getLinkClass("playlists")}>
              <ListMusic size={16} /><span>Playlists</span>
            </Link>
          </nav>
        </div>
      </div>

      {/* Contenu principal en grille en dessous */}
      <main className="flex-1 md:overflow-y-auto px-4 md:px-8 pt-4 md:pt-0 pb-32">
        {/* Bouton de filtre pour Mobile (Flottant) */}
        <div className="md:hidden fixed bottom-[100px] left-1/2 -translate-x-1/2 z-40">
          <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
            <DrawerTrigger>
              <div className="flex items-center justify-center gap-2 px-5 py-3 bg-[#111]/90 backdrop-blur-xl border border-white/20 rounded-full text-sm font-bold text-white shadow-[0_10px_30px_rgba(0,0,0,0.8)] transition-transform active:scale-95 cursor-pointer">
                <Filter size={16} />
                <span>{currentView === 'tracks' ? 'Morceaux' : currentView === 'instrumentales' ? 'Instrumentales' : currentView === 'auteurs' ? 'Auteurs' : currentView === 'interpretes' ? 'Interprètes' : currentView === 'beatmakers' ? 'Beatmakers' : 'Ingénieurs son'}</span>
              </div>
            </DrawerTrigger>
            <DrawerContent className="bg-zinc-950/90 backdrop-blur-xl border border-zinc-800 text-white mx-5 mb-5 !rounded-3xl after:hidden shadow-2xl">
              <div className="mx-auto w-full max-w-sm p-4">
                <DrawerHeader className="text-left p-0 mb-4">
                  <DrawerTitle className="text-white text-lg font-bold">Filtrer la bibliothèque</DrawerTitle>
                </DrawerHeader>
                <NavContent />
              </div>
            </DrawerContent>
          </Drawer>
        </div>

        {children}
      </main>
    </div>
  );
}