"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAudio, Track } from '@/components/audio/AudioContext';
import AudioPlayer from '@/components/audio/Player';
import { Music, Play, Loader2, Disc } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function PublicTrackPage() {
  const { id } = useParams();
  const [track, setTrack] = useState<Track | null>(null);
  const [loading, setLoading] = useState(true);
  const { playTrack, currentTrack } = useAudio();
  const [hasStartedPlaying, setHasStartedPlaying] = useState(false);

  useEffect(() => {
    const fetchTrack = async () => {
      try {
        const docRef = doc(db, "tracks", id as string);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setTrack({ id: docSnap.id, ...docSnap.data() } as Track);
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

  const handleInitialPlay = () => {
    if (track) {
      playTrack(track);
      setHasStartedPlaying(true);
    }
  };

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
    <div className="w-full max-w-4xl mx-auto px-4 py-12 md:py-20 flex flex-col items-center">
      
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
      <div className="w-full max-w-3xl bg-black border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative mb-20">
        {!hasStartedPlaying && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm">
             <button 
                onClick={handleInitialPlay}
                className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-black hover:scale-105 transition-transform shadow-2xl cursor-pointer hover:bg-neutral-100"
             >
                <Play size={32} fill="currentColor" className="ml-2" />
             </button>
          </div>
        )}
        
        <div className="w-full h-auto md:h-20 flex items-center p-2">
          {/* We reuse the global AudioPlayer, it will expand in this container */}
          <AudioPlayer minimal={true} />
        </div>
      </div>

      {/* CTA Section */}
      <div className="w-full max-w-2xl bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0c] border border-white/5 rounded-3xl p-8 md:p-12 text-center space-y-6">
        <div className="w-16 h-16 mx-auto relative mb-4">
            <Image src="/logo.png" alt="Rawdio" fill className="object-contain opacity-80" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-white">Stockez et partagez votre musique en un instant.</h2>
        <p className="text-white/50 text-lg">
          Rawdio est la plateforme de référence pour les créateurs audio. Hébergement sécurisé, versions, fanlinks et bien plus encore.
        </p>
        <div className="pt-4">
          <Link href="/dashboard" className="inline-block px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors shadow-lg hover:shadow-xl hover:-translate-y-0.5">
            Créer un compte gratuit
          </Link>
        </div>
      </div>

    </div>
  );
}
