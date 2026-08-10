"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import Sidebar from "@/components/Sidebar";
import AudioPlayer from "@/components/audio/Player";
import { Menu, Home, UploadCloud, Users, Library, Link2, User, CreditCard, HardDrive, LogOut, MoreVertical, Bug, MicVocal, KeyboardMusic, SlidersVertical, SquarePen, PanelLeftClose } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetClose } from "@/components/ui/sheet";
import Image from "next/image";
import Link from "next/link";

const pageTitles: { [key: string]: { title: string; icon: React.ReactNode } } = {
  '/dashboard': { title: 'Accueil', icon: <Home size={28} /> },
  '/upload': { title: 'Uploader un son', icon: <UploadCloud size={28} /> },
  '/fanlink': { title: 'Fan Link', icon: <Link2 size={28} /> },
  '/shared': { title: 'Partagés avec vous', icon: <Users size={28} /> },
  '/library': { title: 'Bibliothèque', icon: <Library size={28} /> },
  '/artists': { title: 'Artistes', icon: <MicVocal size={28} /> },
  '/beatmakers': { title: 'Beatmakers', icon: <KeyboardMusic size={28} /> },
  '/engineers': { title: 'Ingénieurs son', icon: <SlidersVertical size={28} /> },
  '/storage': { title: 'Stockage', icon: <HardDrive size={28} /> },
  '/account': { title: 'Mon Compte', icon: <User size={28} /> },
  '/subscription': { title: 'Abonnement', icon: <CreditCard size={28} /> },
  '/contact': { title: 'Contact', icon: <SquarePen size={28} /> },
  '/legal': { title: 'Mentions légales', icon: null },
};

export default function MainAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const currentPage = pageTitles[pathname] || { title: 'Rawdio', icon: null };

  // Ce layout est pour la partie connectée, donc `user` est supposé exister.
  // La protection des routes se fera via un middleware.
  if (!user) {
    // Affiche un loader ou rien en attendant la redirection
    return <div className="h-screen w-screen bg-black flex items-center justify-center text-white">Chargement...</div>;
  }

  // Fonction pour déterminer les classes CSS du lien
  const getLinkClass = (path: string) => {
    const isActive = pathname === path;
    const baseClass = "flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all font-medium text-sm";
    if (isActive) {
      return `${baseClass} bg-[#1a1a1a] text-white border border-[#333]`;
    }
    return `${baseClass} text-zinc-400 hover:text-white hover:bg-[#111] border border-transparent`;
  };

  // Composant interne pour le contenu de la sidebar mobile
  const MobileSidebar = () => (
    <div className="flex flex-col h-full">
      <div className="h-32 flex items-center justify-center shrink-0">
        <div className="relative w-40 h-20">
          <Image src="/logo.png" alt="Rawdio Logo" fill sizes="160px" className="object-contain" />
        </div>
      </div>
      <nav className="p-4 flex-1 overflow-y-auto flex flex-col gap-4">
        <Link href="/dashboard" className={getLinkClass("/dashboard")} onClick={() => setIsMobileMenuOpen(false)}><div className="flex items-center gap-3"><Home size={20} /><span>Accueil</span></div></Link>
        <Link href="/upload" className={getLinkClass("/upload")} onClick={() => setIsMobileMenuOpen(false)}><div className="flex items-center gap-3"><UploadCloud size={20} /><span>Uploader un son</span></div></Link>
        <Link href="/shared" className={getLinkClass("/shared")} onClick={() => setIsMobileMenuOpen(false)}><div className="flex items-center gap-3"><Users size={20} /><span>Partagés avec vous</span></div></Link>
        <Link href="/library" className={getLinkClass("/library")} onClick={() => setIsMobileMenuOpen(false)}><div className="flex items-center gap-3"><Library size={20} /><span>Bibliothèque</span></div></Link>
        <Link href="/fanlink" className={getLinkClass('/fanlink')} onClick={() => setIsMobileMenuOpen(false)}><div className="flex items-center gap-3"><Link2 size={20} /><span>Fan Link</span></div><span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 font-bold px-2 py-0.5 rounded-full">Nouveau</span></Link>
      </nav>

      <div className="p-4">
        <Link href="/contact?type=bug" className="w-full group flex items-center justify-center gap-2 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-3 py-3 text-xs font-medium text-yellow-300 transition-colors hover:bg-yellow-500/20 hover:border-yellow-500/50">
          <Bug size={14} /><span>Signaler un bug</span></Link>
      </div>

      <div className="relative p-4 border-t border-[#222]">
        {isUserMenuOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsUserMenuOpen(false)}></div>
            <div className="absolute bottom-full left-4 right-4 mb-2 bg-[#111] border border-[#333] rounded-xl shadow-2xl z-50 overflow-hidden py-1">
              <Link href="/account" onClick={() => { setIsUserMenuOpen(false); setIsMobileMenuOpen(false); }} className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
                <User size={16} /> <span>Mon compte</span>
              </Link>
              <Link href="/subscription" onClick={() => { setIsUserMenuOpen(false); setIsMobileMenuOpen(false); }} className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
                <CreditCard size={16} /> <span>Abonnement</span>
              </Link>
              <Link href="/storage" onClick={() => { setIsUserMenuOpen(false); setIsMobileMenuOpen(false); }} className="w-full px-4 py-2.5 text-left text-sm text-gray-300 hover:text-white hover:bg-white/5 flex items-center gap-2 transition-colors">
                <HardDrive size={16} /> <span>Stockage</span>
              </Link>
              <div className="h-px bg-[#222] my-1"></div>
              <button onClick={() => { logout(); setIsUserMenuOpen(false); setIsMobileMenuOpen(false); }} className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2 transition-colors">
                <LogOut size={16} /> <span>Se déconnecter</span>
              </button>
            </div>
          </>
        )}

        <button onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="flex items-center justify-between w-full p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
          <div className="text-left">
            <div className="text-sm font-bold text-white">{user.displayName}</div>
            <div className="text-xs text-zinc-400">{user.email}</div>
          </div>
          <MoreVertical size={20} className="text-zinc-400" />
        </button>
      </div>

      <div className="p-4 text-xs text-zinc-700 font-mono text-center"><Link href="/legal" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-zinc-300 transition-colors">Mentions légales</Link></div>
    </div>
  );

  const hidePlayerOnRoutes = ['/fanlink'];
  const isPlayerHidden = hidePlayerOnRoutes.includes(pathname);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col">
      <header className="md:hidden flex items-center justify-between p-4 bg-black border-b border-[#222] fixed top-0 left-0 right-0 z-40">
        <div className="flex items-end gap-1.5 overflow-hidden">
          <div className="relative w-16 h-10 shrink-0">
            <Image src="/logo.png" alt="Rawdio Logo" fill sizes="64px" className="object-contain" />
          </div>
          {currentPage.title !== 'Rawdio' && (
            <div className="flex items-center gap-1.5 overflow-hidden">
              <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-white/90 to-white/40 truncate text-3xl leading-none">
                {currentPage.title}
              </span>
            </div>
          )}
        </div>
        <button onClick={() => setIsMobileMenuOpen(true)} className="text-white p-2">
          <Menu size={24} />
        </button>
      </header>

      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent showCloseButton={false} side="left" className="w-72 p-0 bg-black/80 backdrop-blur-xl border-r border-zinc-800 text-white flex flex-col">
          <SheetClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary">
            <PanelLeftClose className="h-5 w-5" />
            <span className="sr-only">Fermer</span>
          </SheetClose>
          <SheetTitle className="sr-only">Menu de navigation Rawdio</SheetTitle>
          <MobileSidebar />
        </SheetContent>
      </Sheet>

      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar />
        <main className="flex-1 bg-black relative overflow-hidden w-full flex flex-col pt-20 md:pt-0">
          <div className="flex-1 overflow-y-auto pb-32">
            <div className="max-w-7xl mx-auto w-full h-full flex flex-col">
              {children}
            </div>
          </div>
          {!isPlayerHidden && (
            <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 w-[95%] md:w-[70%] lg:w-1/2 md:min-w-[700px] max-w-4xl h-auto md:h-[72px] bg-[#0a0a0a]/90 backdrop-blur-xl z-50 border border-[#222] rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] overflow-hidden transition-all duration-300">
              <AudioPlayer />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}