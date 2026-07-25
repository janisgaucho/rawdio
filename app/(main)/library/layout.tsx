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
    const baseClass = "flex items-center justify-between px-4 py-2.5 rounded-lg cursor-pointer transition-colors font-medium text-sm";
    
    if (isActive) {
      return `${baseClass} bg-white/10 text-white`;
    }
    
    return `${baseClass} text-zinc-400 hover:text-white hover:bg-white/5`;
  };

  const NavContent = ({ showRadioButtons = true }: { showRadioButtons?: boolean }) => (
    <nav className="space-y-2">
      <Link href="/library" className={getLinkClass("tracks")} onClick={() => setIsDrawerOpen(false)}>
        <div className="flex items-center gap-3">
          <Music size={18} /><span>Morceaux</span>
        </div>
        {showRadioButtons && (
          <div className={`w-5 h-5 rounded-full border-2 ${currentView === 'tracks' ? 'border-white' : 'border-zinc-600 group-hover:border-zinc-400'} flex items-center justify-center transition-colors`}><div className={`w-2 h-2 rounded-full ${currentView === 'tracks' ? 'bg-white' : ''} transition-colors`}></div></div>
        )}
      </Link>
      <Link href="/library?view=artists" className={getLinkClass("artists")} onClick={() => setIsDrawerOpen(false)}>
        <div className="flex items-center gap-3">
          <Mic2 size={18} /><span>Artistes</span>
        </div>
        {showRadioButtons && (
          <div className={`w-5 h-5 rounded-full border-2 ${currentView === 'artists' ? 'border-white' : 'border-zinc-600 group-hover:border-zinc-400'} flex items-center justify-center transition-colors`}><div className={`w-2 h-2 rounded-full ${currentView === 'artists' ? 'bg-white' : ''} transition-colors`}></div></div>
        )}
      </Link>
      <Link href="/library?view=beatmakers" className={getLinkClass("beatmakers")} onClick={() => setIsDrawerOpen(false)}>
        <div className="flex items-center gap-3">
          <KeyboardMusic size={18} /><span>Beatmakers</span>
        </div>
        {showRadioButtons && (
          <div className={`w-5 h-5 rounded-full border-2 ${currentView === 'beatmakers' ? 'border-white' : 'border-zinc-600 group-hover:border-zinc-400'} flex items-center justify-center transition-colors`}><div className={`w-2 h-2 rounded-full ${currentView === 'beatmakers' ? 'bg-white' : ''} transition-colors`}></div></div>
        )}
      </Link>
      <Link href="/library?view=engineers" className={getLinkClass("engineers")} onClick={() => setIsDrawerOpen(false)}>
        <div className="flex items-center gap-3">
          <Sliders size={18} /><span>Ingénieurs son</span>
        </div>
        {showRadioButtons && (
          <div className={`w-5 h-5 rounded-full border-2 ${currentView === 'engineers' ? 'border-white' : 'border-zinc-600 group-hover:border-zinc-400'} flex items-center justify-center transition-colors`}><div className={`w-2 h-2 rounded-full ${currentView === 'engineers' ? 'bg-white' : ''} transition-colors`}></div></div>
        )}
      </Link>
    </nav>
  );

  return (
    <div className="flex flex-col md:flex-row h-full">
      {/* Sidebar pour Desktop */}
      <aside className="hidden md:flex w-64 shrink-0 bg-[#050505] border-r border-[#222] p-4">
        <NavContent showRadioButtons={false} />
      </aside>

      {/* Contenu principal */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        {/* Bouton de filtre pour Mobile, maintenant dans le contenu principal */}
        <div className="md:hidden mb-6">
          <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
            <DrawerTrigger>
              <button className="flex items-center gap-2 px-4 py-2 bg-zinc-800/50 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300">
                <Filter size={16} />
                <span>Filtrer par : {currentView.charAt(0).toUpperCase() + currentView.slice(1)}</span>
              </button>
            </DrawerTrigger>
            <DrawerContent className="bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-800 text-white ml-5 mr-5">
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