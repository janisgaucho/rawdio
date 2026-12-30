"use client";

import React, { useState, useEffect } from "react";
import { X, ListMusic, Plus, Check, Loader2, Music } from "lucide-react";
import { PLAYLIST_TYPES, type Track, type CustomPlaylist, type PlaylistType } from "@/components/audio/AudioContext";

interface AddToPlaylistModalProps {
  track: Track | null;
  playlists: CustomPlaylist[];
  onClose: () => void;
  onAddTrack: (playlistId: string, trackId: string) => Promise<void>;
  onRemoveTrack: (playlistId: string, trackId: string) => Promise<void>;
  onCreatePlaylist: (name: string, description?: string, initialTrackId?: string, type?: PlaylistType) => Promise<string | null>;
}

export default function AddToPlaylistModal({
  track,
  playlists,
  onClose,
  onAddTrack,
  onRemoveTrack,
  onCreatePlaylist,
}: AddToPlaylistModalProps) {
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [newPlaylistType, setNewPlaylistType] = useState<PlaylistType>("Playlist");
  const [isCreating, setIsCreating] = useState(false);
  const [busyPlaylistId, setBusyPlaylistId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!track) {
      setNewPlaylistName("");
      setNewPlaylistType("Playlist");
      setIsCreating(false);
      setBusyPlaylistId(null);
      setError(null);
    }
  }, [track]);

  if (!track) return null;

  const handleTogglePlaylist = async (playlist: CustomPlaylist) => {
    setError(null);
    setBusyPlaylistId(playlist.id);
    try {
      const isInPlaylist = playlist.trackIds.includes(track.id);
      if (isInPlaylist) {
        await onRemoveTrack(playlist.id, track.id);
      } else {
        await onAddTrack(playlist.id, track.id);
      }
    } catch (err) {
      console.error("Erreur mise à jour playlist:", err);
      setError("Impossible de mettre à jour la playlist. Vérifiez vos permissions Firestore.");
    } finally {
      setBusyPlaylistId(null);
    }
  };

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPlaylistName.trim();
    if (!trimmed) return;
    setError(null);
    setIsCreating(true);
    try {
      await onCreatePlaylist(trimmed, "", track.id, newPlaylistType);
      setNewPlaylistName("");
      setNewPlaylistType("Playlist");
    } catch (err) {
      console.error("Erreur création playlist:", err);
      setError("Impossible de créer la playlist. Vérifiez vos permissions Firestore.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0a0a0a] border border-[#222] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in-0 zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#222]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden flex items-center justify-center shrink-0">
              {track.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
              ) : (
                <Music size={18} className="text-zinc-500" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-white">Ajouter à une playlist</h2>
              <p className="text-xs text-zinc-400 truncate">{track.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Liste des playlists existantes */}
        <div className="p-5 space-y-4">
          {error && (
            <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2.5">
              {error}
            </div>
          )}

          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
            {playlists.length > 0 ? (
              playlists.map((pl) => {
                const isInPlaylist = pl.trackIds.includes(track.id);
                const isBusy = busyPlaylistId === pl.id;
                return (
                  <button
                    key={pl.id}
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleTogglePlaylist(pl)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-all cursor-pointer text-left ${
                      isInPlaylist
                        ? "bg-white/10 border-white/25 text-white"
                        : "bg-[#111] border-[#222] text-zinc-300 hover:border-zinc-700 hover:bg-[#161616]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ListMusic size={18} className={isInPlaylist ? "text-white shrink-0" : "text-zinc-500 shrink-0"} />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{pl.name}</div>
                        <div className="text-xs text-zinc-500">
                          {pl.type || "Playlist"} • {pl.trackIds.length} morceau{pl.trackIds.length > 1 ? "x" : ""}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isInPlaylist ? "bg-white text-black" : "bg-white/5 text-zinc-400"
                      }`}
                    >
                      {isBusy ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : isInPlaylist ? (
                        <Check size={14} />
                      ) : (
                        <Plus size={14} />
                      )}
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="text-center py-6 text-sm text-zinc-500">
                Aucune playlist pour le moment. Créez-en une ci-dessous.
              </div>
            )}
          </div>

          {/* Création rapide */}
          <form onSubmit={handleQuickCreate} className="pt-3 border-t border-[#222] space-y-2.5">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">
              Nouvelle playlist
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {PLAYLIST_TYPES.map((option) => {
                const isSelected = newPlaylistType === option;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isCreating}
                    onClick={() => setNewPlaylistType(option)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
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
            <div className="flex gap-2">
              <input
                type="text"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                disabled={isCreating}
                placeholder="Nom de la playlist..."
                className="flex-1 bg-zinc-900/60 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
              />
              <button
                type="submit"
                disabled={!newPlaylistName.trim() || isCreating}
                className="px-4 py-2.5 bg-white text-black text-sm font-semibold rounded-xl hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {isCreating ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                <span>Créer</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

