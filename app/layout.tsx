import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { AudioProvider } from "@/components/audio/AudioContext";
import { AuthProvider } from "@/components/auth/AuthContext";
import { AuthModalProvider } from "@/components/auth/AuthModal";
import { cn } from "@/lib/utils";
import React, { Suspense } from "react";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Rawdio",
  description: "Stockage audio brut",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={cn("dark", "font-sans", geist.variable)}>
      <body className={`${inter.className} bg-[#0a0a0c] text-zinc-400`} suppressHydrationWarning>
        <AuthProvider>
          <AudioProvider>
            <AuthModalProvider>
              {/* 
                Next.js insérera ici le layout de (public) ou (main) en fonction de l'URL.
              */}
              {children}
            </AuthModalProvider>
          </AudioProvider>
        </AuthProvider>
      </body>
    </html>
  );
}