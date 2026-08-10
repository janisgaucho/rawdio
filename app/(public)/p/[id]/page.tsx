"use client";

import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAudio, Track } from '@/components/audio/AudioContext';
import { useAuth } from '@/components/auth/AuthContext';
import AudioPlayer from '@/components/audio/Player';
import { Music, Play, Loader2, Disc, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function PublicTrackPage() {
  const { id } = useParams();
  const [track, setTrack] = useState<Track | null>(null);
  const [loading, setLoading] = useState(true);
  const { currentTrack, loadTrack } = useAudio();
  const { user } = useAuth();
  const ctaRef = useRef<HTMLDivElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const scrollToCta = () => {
    ctaRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchTrack = async () => {
      try {
        const docRef = doc(db, "tracks", id as string);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const trackData = { id: docSnap.id, ...docSnap.data() } as Track;
          setTrack(trackData);
          loadTrack(trackData); // Charge le son dans le lecteur sans auto-play
        } else {
          setTrack(null);
        }
      } catch (error) {
        console.error("Erreur lors de la récupération du morceau public:", error);
        setTrack(null);
      } finally {
        setLoading(false);
      }
    };

    fetchTrack();
  }, [id]);



  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-white/50" />
      </div>
    );
  }

  if (!track) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 space-y-4">
        <Disc size={48} className="text-white/20 mb-4" />
        <h1 className="text-2xl font-bold text-white">Morceau introuvable</h1>
        <p className="text-white/50">Ce lien est invalide ou le morceau a été supprimé.</p>
        <Link href="/" className="mt-8 px-6 py-3 bg-white text-black font-semibold rounded-xl hover:bg-gray-200 transition-colors">
          Découvrir Rawdio
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center">
      
      {/* Main Track Section - Centered Vertically */}
      <div className="w-full max-w-4xl mx-auto px-4 min-h-[85vh] flex flex-col items-center justify-center pt-8 pb-24">
        {/* Artwork & Infos */}
        <div className="flex flex-col items-center text-center space-y-6 mb-12 w-full">
          <div className="relative w-48 h-48 md:w-64 md:h-64 rounded-2xl border border-white/10 overflow-hidden shadow-2xl bg-[#111]">
            {track.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1a1a1a] to-black">
                <Music size={48} className="text-white/10" />
              </div>
            )}
          </div>

          <div className="space-y-2 max-w-2xl px-4">
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">{track.title}</h1>
            <p className="text-xl md:text-2xl text-white/60 font-light">{track.interprete || "Artiste inconnu"}</p>
          </div>
        </div>

        {/* Player Container */}
        <div className="w-full max-w-3xl bg-black border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative">
          <div className="w-full h-auto md:h-20 flex items-center p-2">
            <AudioPlayer minimal={true} />
          </div>
        </div>
      </div>

      {/* CTA Section - Peeking at the bottom */}
      {!user && (
        <div 
          ref={ctaRef}
          className="w-full max-w-2xl bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0c] border border-white/5 rounded-3xl p-8 md:p-12 text-center space-y-6 relative mt-auto mb-12"
        >
          {/* Flèche cliquable qui dépasse */}
          <button 
            onClick={scrollToCta}
            className={`absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-zinc-900 border border-white/10 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-zinc-800 transition-all shadow-xl cursor-pointer ${
              isScrolled ? 'opacity-0 pointer-events-none scale-75' : 'opacity-100 animate-bounce scale-100'
            }`}
          >
            <ChevronDown size={24} />
          </button>

          <div className="w-16 h-16 mx-auto relative mb-4 mt-4">
              <Image src="/logo.png" alt="Rawdio" fill className="object-contain opacity-80" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">Stockez et partagez votre musique en un instant.</h2>
          <p className="text-white/50 text-lg">
            Rawdio est la plateforme de référence pour les créateurs audio. Hébergement sécurisé, versions, fanlinks et bien plus encore.
          </p>
          <div className="pt-4 pb-8">
            <Link href="/dashboard" className="inline-block px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors shadow-lg hover:shadow-xl hover:-translate-y-0.5">
              Créer un compte gratuit
            </Link>
          </div>
        </div>
      )}

    </div>
  );
}
