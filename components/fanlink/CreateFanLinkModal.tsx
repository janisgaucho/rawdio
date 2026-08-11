"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, Link as LinkIcon, Loader2, AlertTriangle } from 'lucide-react';

interface CreateFanLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  // La prop onCreate n'est plus nécessaire car la redirection est gérée ici
  // onCreate: (url: string) => void;
}

import { SiSpotify, SiApplemusic, SiDeezer } from "react-icons/si";

export default function CreateFanLinkModal({ isOpen, onClose }: CreateFanLinkModalProps) {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setUrl('');
      setIsLoading(false);
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCreateClick = async () => {
    if (!url) return;
    setError(null);
    setIsLoading(true);

    // Validation de l'URL côté client
    const isValidUrl = /spotify|apple|music\.apple|deezer/.test(url);
    if (!isValidUrl) {
      setError("Veuillez entrer un lien Spotify, Apple Music ou Deezer valide.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`/api/metadata?url=${encodeURIComponent(url)}`);

      if (!response.ok) {
        // Si la réponse n'est pas OK, on essaie de lire le message d'erreur en JSON.
        // Si ça échoue (car la réponse est du HTML), on affiche un message générique.
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || "Impossible de récupérer les informations de ce lien.");
        } catch (jsonError) {
          throw new Error("Le serveur a retourné une erreur inattendue. Vérifiez la console du serveur.");
        }
      }

      const data = await response.json();

      // Construction de l'URL de redirection avec les paramètres
      const queryParams = new URLSearchParams({
        url: url,
        title: data.title,
        description: data.description, // On passe la description
        image: data.image, // On utilise la bonne clé "image"
      });

      // Redirection vers la page de création
      router.push(`/fanlink/create?${queryParams.toString()}`);
      onClose();

    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-[#0a0a0a] border border-[#222] rounded-xl shadow-2xl w-full max-w-md p-8 animate-in fade-in-0 zoom-in-95" onClick={(e) => e.stopPropagation()}>

        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-white">Créer un nouveau Fan Link</h2>
            <p className="text-zinc-400 mt-1 text-sm">Collez un lien Spotify, Apple Music ou Deezer pour commencer.</p>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-500 hover:text-white hover:bg-white/10 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <div className="relative">
            <LinkIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isLoading}
              placeholder="Colle ton lien Spotify, Apple Music ou Deezer..."
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-colors disabled:opacity-50"
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}
          <div className="flex items-center justify-center gap-4 py-2">
            <SiSpotify size={20} className="text-[#1DB954]" />
            <SiApplemusic size={20} className="text-[#FC3C44]" />
            <SiDeezer size={20} className="text-[#EF5466]" />
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-4">
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-zinc-300 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer">
            Annuler
          </button>
          <button
            onClick={handleCreateClick}
            disabled={!url || isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-white text-black text-sm font-semibold rounded-lg hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? <><Loader2 size={16} className="animate-spin" /> Analyse en cours...</> : 'Créer le lien'}
          </button>
        </div>

      </div>
    </div>
  );
}

declare global {
  interface URLSearchParams {
    constructor(init?: Record<string, string>): void;
  }
}