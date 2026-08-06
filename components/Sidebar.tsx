"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from 'next/navigation';
import { Home, Library, Users, UploadCloud, Link2 } from 'lucide-react';
import { useAudio } from "@/components/audio/AudioContext";

export default function Sidebar() {
  const pathname = usePathname();

  // Fonction pour déterminer les classes CSS du lien
  const getLinkClass = (path: string) => {
    const isActive = pathname === path;
    const baseClass = "flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all font-medium text-sm";
    
    if (isActive) {
      // Style actif : Fond clair, texte blanc, bordure visible
      return `${baseClass} bg-[#1a1a1a] text-white border border-[#333] hover:border-white/20`;
    }
    
    // Style inactif : Texte gris, hover blanc, fond transparent
    return `${baseClass} text-zinc-400 hover:text-white hover:bg-[#111] border border-transparent`;
  };

  return (
    <aside className="w-full md:w-70 bg-[#050505] border-r border-[#222] flex flex-col z-20 shrink-0 hidden md:flex h-full pb-24">
      
      {/* LOGO */}
      <div className="h-32 flex items-center justify-center border-b border-transparent">
         <div className="relative w-48 h-24">
            <Image 
              src="/logo.png" 
              alt="Rawdio Logo" 
              fill 
              sizes="192px"
              priority
              className="object-contain" 
            />
         </div>
      </div>
      
      {/* MENU */}
      <nav className="p-4 flex-1 overflow-y-auto">
        
        <div className="space-y-2">
          <Link href="/dashboard" className={getLinkClass("/dashboard")}>
            <div className="flex items-center gap-3">
                <Home size={20} />
                <span>Accueil</span>
            </div>
          </Link>
          <Link href="/upload" className={getLinkClass("/upload")}>
            <div className="flex items-center gap-3">
                <UploadCloud size={20} />
                <span>Uploader un son</span>
            </div>
          </Link>
          <Link href="/shared" className={getLinkClass("/shared")}>
            <div className="flex items-center gap-3">
                <Users size={20} />
                <span>Partagés avec vous</span>
            </div>
          </Link>
          <Link href="/library" className={getLinkClass("/library")}>
            <div className="flex items-center gap-3">
                <Library size={20} />
                <span>Bibliothèque</span>
            </div>
          </Link>
          <Link href="/fanlink" className={getLinkClass('/fanlink')}>
            <div className="flex items-center gap-3">
              <Link2 size={20} />
              <span>Fan Link</span>
            </div>
            <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 font-bold px-2 py-0.5 rounded-full">Nouveau</span>
          </Link>
        </div>
      </nav>

      {/* VERSION */}
      <div className="text-xs text-zinc-700 font-mono text-center mt-auto">
        v1.1.1 | <Link href="/legal" className="hover:text-zinc-300 transition-colors">Mentions légales</Link>
      </div> 
    </aside>
  );
}
