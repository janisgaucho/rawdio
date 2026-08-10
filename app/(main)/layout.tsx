"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import Sidebar from "@/components/Sidebar";
import AudioPlayer from "@/components/audio/Player";

export default function MainAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const pathname = usePathname();

  // Ce layout est pour la partie connectée, donc `user` est supposé exister.
  // La protection des routes se fera via un middleware.
  if (!user) {
    // Affiche un loader ou rien en attendant la redirection
    return <div className="h-screen w-screen bg-black flex items-center justify-center text-white">Chargement...</div>;
  }

  const hidePlayerOnRoutes: string[] = []; // Ajoute ici les routes où tu veux cacher le player
  const isPlayerHidden = hidePlayerOnRoutes.includes(pathname) || pathname.startsWith('/p/');

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col">
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar />
        <main className="flex-1 bg-black relative overflow-hidden w-full flex flex-col">
          <div className="flex-1 overflow-y-auto pt-20 md:pt-0">
            <div className={`max-w-7xl mx-auto w-full min-h-full flex flex-col ${isPlayerHidden ? 'pb-8' : 'pb-48 md:pb-40'}`}>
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