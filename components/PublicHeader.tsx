"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthModal } from '@/components/auth/AuthModal';

export default function PublicHeader() {
  const { openModal } = useAuthModal();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/50 backdrop-blur-lg border-b border-zinc-800' : 'border-b'}`}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="/" className="shrink-0">
          <Image src="/logo.png" alt="Rawdio Logo" width={200} height={80} className="h-12 md:h-16 w-auto object-contain" priority />
        </Link>
        <button onClick={openModal} className="cursor-pointer px-5 py-2.5 text-sm font-semibold bg-white text-black rounded-lg transition-colors hover:bg-zinc-200">
          Se connecter
        </button>
      </div>
    </header>
  );
}
