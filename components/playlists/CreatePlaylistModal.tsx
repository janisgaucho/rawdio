"use client";

import React, { useState, useEffect } from "react";
import { X, ListMusic, Loader2 } from "lucide-react";
import { PLAYLIST_TYPES, type PlaylistType } from "@/components/audio/AudioContext";

interface CreatePlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, description: string, type: PlaylistType) => Promise<void>;
  initialName?: string;
  initialDescription?: string;
  initialType?: PlaylistType;
  mode?: "create" | "edit";
}

export default function CreatePlaylistModal({
  isOpen,
  onClose,
  onSubmit,
  initialName = "",
  initialDescription = "",
  initialType = "Playlist",
  mode = "create",
}: CreatePlaylistModalProps) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [type, setType] = useState<PlaylistType>(initialType);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setDescription(initialDescription);
      setType(initialType);
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen, initialName, initialDescription, initialType]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(trimmedName, description.trim(), type);
      onClose();
    } catch (err) {
      console.error("Erreur sauvegarde playlist:", err);
      setError("Impossible d'enregistrer la playlist. Vérifiez vos permissions Firestore.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0a0a0a] border border-[#222] rounded-2xl shadow-2xl w-full max-w-md p-6 sm:p-8 animate-in fade-in-0 zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white">
              <ListMusic size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {mode === "edit" ? "Modifier la playlist" : "Nouvelle playlist"}
              </h2>
              <p className="text-xs text-zinc-400">
                {mode === "edit"
                  ? "Mettez à jour le nom ou la description."
                  : "Regroupez vos morceaux par projet, ambiance ou album."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Type
            </label>
            <div className="grid grid-cols-4 gap-2">
              {PLAYLIST_TYPES.map((option) => {
                const isSelected = type === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setType(option)}
                    disabled={isSubmitting}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-white text-black border-white"
                        : "bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Nom
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSubmitting}
              placeholder="Ex: Maquettes Album 2026, Sélection Club..."
              className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
              Description <span className="text-zinc-600 normal-case font-normal">(optionnel)</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              placeholder="Notes, ambiance ou contexte du projet..."
              className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors resize-none"
            />
          </div>

          {error && (
            <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2.5">
              {error}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={!name.trim() || isSubmitting}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white text-black text-sm font-semibold rounded-xl hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <span>{mode === "edit" ? "Enregistrer les modifications" : "Créer la playlist"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

