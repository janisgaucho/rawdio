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

// Icônes simples pour les plateformes
const SpotifyIcon = () => <svg role="img" width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Spotify</title><path fill="#1DB954" d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.839 16.88c-.225.36-.63.48-.99.255-2.955-1.815-6.6-2.115-11.01-.945-.405.12-.81-.12-.93-.525-.12-.405.12-.81.525-.93C10.5 13.575 14.535 13.92 17.85 15.96c.36.225.48.63.255.99l-.265.03zm1.245-2.79c-.27.435-.795.585-1.23.315-3.24-1.98-8.145-2.58-13.095-1.425-.495.12-.99-.195-1.11-.69-.12-.495.195-.99.69-1.11C9.345 9.99 14.79 10.65 18.45 12.885c.435.27.585.795.315 1.23l-.33.015zm.135-3.015c-3.84-2.34-10.14-2.55-15.015-1.395-.585.135-1.185-.225-1.32-.81-.135-.585.225-1.185.81-1.32C10.275 4.095 17.115 4.35 21.6 7.05c.525.315.705.945.39 1.47-.315.525-.945.705-1.47.39z" /></svg>;
const AppleMusicIcon = () => <svg role="img" width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Apple Music</title><path fill="#FF2D55" d="M17.42 6.958c-1.07-.01-2.15.48-2.85 1.25-.69.76-1.19 1.93-1.07 3.09.13 1.29.9 2.45 1.76 3.13.84.68 1.93 1.12 2.98 1.11 1.03.01 2.21-.45 2.96-1.23.76-.78 1.2-1.92 1.06-3.08-.13-1.28-.9-2.45-1.76-3.13-.85-.68-1.92-1.12-2.98-1.12h-.1zM12.007.01c-2.23-.08-4.38.8-5.93 2.34-2.9 2.9-3.3 7.5-1.01 10.9.9 1.34 2.1 2.42 3.5 3.15-1.33 1.05-2.2 2.58-2.38 4.26h.01c.01.08.01.16.02.23.04.28.1.55.18.81.09.3.2.59.33.87.33.7.76 1.33 1.28 1.9.5.55 1.08.99 1.73 1.32.43.21.88.37 1.35.48.45.1.92.16 1.39.16.47 0 .94-.05 1.39-.16.47-.11.92-.27 1.35-.48.65-.33 1.23-.77 1.73-1.32.52-.57.95-1.2 1.28-1.9.13-.28.24-.57.33-.87.08-.26.14-.53.18-.81.01-.07.01-.15.02-.23h.01c-.18-1.68-1.05-3.21-2.38-4.26 1.4-.73 2.6-1.81 3.5-3.15 2.29-3.4 1.89-8-1.01-10.9-1.55-1.54-3.7-2.42-5.93-2.34h-.007z" /></svg>;
const DeezerIcon = () => <svg role="img" width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Deezer</title><path fill="#FEAA2D" d="M2.401 6.84h4.802v2.4H2.401v-2.4zm0 4.08h4.802v2.4H2.401v-2.4zm0 4.08h4.802v2.4H2.401v-2.4zm6.002-8.16h4.802v2.4H8.403v-2.4zm0 4.08h4.802v2.4H8.403v-2.4zm0 4.08h4.802v2.4H8.403v-2.4zm6.003-8.16H19.2v2.4h-4.795v-2.4zm0 4.08H19.2v2.4h-4.795v-2.4zm0 4.08H19.2v2.4h-4.795v-2.4z" /></svg>;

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
            <SpotifyIcon />
            <AppleMusicIcon />
            <DeezerIcon />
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