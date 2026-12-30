"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAudio, Track } from "@/components/audio/AudioContext";
import CreatePlaylistModal from "@/components/playlists/CreatePlaylistModal";
import {
  ArrowLeft,
  ListMusic,
  Play,
  Pause,
  Edit2,
  Trash2,
  Plus,
  X,
  Music,
  Loader2,
  Check,
  Search,
} from "lucide-react";

export default function PlaylistDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const {
    playlist,
    sharedPlaylist,
    customPlaylists,
    isPlaylistsLoaded,
    playTrack,
    currentTrack,
    isPlaying,
    updatePlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
  } = useAudio();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddTracksOpen, setIsAddTracksOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [busyTrackId, setBusyTrackId] = useState<string | null>(null);

  const currentPlaylist = useMemo(
    () => customPlaylists.find((p) => p.id === id) || null,
    [customPlaylists, id]
  );

  const allLibraryTracks = useMemo(
    () => [...playlist, ...sharedPlaylist],
    [playlist, sharedPlaylist]
  );

  const trackMap = useMemo(() => {
    const map = new Map<string, Track>();
    allLibraryTracks.forEach((t) => map.set(t.id, t));
    return map;
  }, [allLibraryTracks]);

  const playlistTracks = useMemo(() => {
    if (!currentPlaylist) return [];
    return currentPlaylist.trackIds
      .map((trackId) => trackMap.get(trackId))
      .filter((t): t is Track => Boolean(t));
  }, [currentPlaylist, trackMap]);

  const filteredLibraryTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allLibraryTracks;
    return allLibraryTracks.filter((t) => {
      const title = (t.title || "").toLowerCase();
      const artist = (t.interprete || t.beatmaker || "").toLowerCase();
      return title.includes(q) || artist.includes(q);
    });
  }, [allLibraryTracks, searchQuery]);

  if (!isPlaylistsLoaded) {
    return (
      <div className="flex items-center justify-center h-[60vh] text-zinc-500">
        <Loader2 className="animate-spin mr-3" size={24} />
        <span>Chargement de la playlist...</span>
      </div>
    );
  }

  if (!currentPlaylist) {
    return (
      <div className="w-full px-4 py-16 text-center space-y-4">
        <ListMusic size={48} className="mx-auto text-zinc-600" />
        <h1 className="text-xl font-bold text-white">Playlist introuvable</h1>
        <p className="text-sm text-zinc-500">Cette playlist n&apos;existe pas ou a été supprimée.</p>
        <Link
          href="/playlists"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black text-sm font-semibold rounded-xl hover:bg-zinc-200 transition-colors"
        >
          <ArrowLeft size={16} />
          Retour aux playlists
        </Link>
      </div>
    );
  }

  const covers = playlistTracks
    .map((t) => t.coverUrl)
    .filter((url): url is string => Boolean(url))
    .slice(0, 4);

  const isPlayingThisPlaylist =
    Boolean(currentTrack && playlistTracks.some((t) => t.id === currentTrack.id) && isPlaying);

  const handlePlayAll = () => {
    if (playlistTracks.length === 0) return;
    if (currentTrack && playlistTracks.some((t) => t.id === currentTrack.id)) {
      playTrack(currentTrack);
    } else {
      playTrack(playlistTracks[0]);
    }
  };

  const handleDeletePlaylist = async () => {
    if (window.confirm(`Supprimer la playlist "${currentPlaylist.name}" ?`)) {
      try {
        await deletePlaylist(currentPlaylist.id);
        router.push("/playlists");
      } catch (err) {
        console.error("Erreur suppression playlist:", err);
        alert("Impossible de supprimer la playlist.");
      }
    }
  };

  const handleToggleTrackInPlaylist = async (trackId: string) => {
    setBusyTrackId(trackId);
    try {
      if (currentPlaylist.trackIds.includes(trackId)) {
        await removeTrackFromPlaylist(currentPlaylist.id, trackId);
      } else {
        await addTrackToPlaylist(currentPlaylist.id, trackId);
      }
    } catch (err) {
      console.error("Erreur mise à jour morceau dans playlist:", err);
    } finally {
      setBusyTrackId(null);
    }
  };

  return (
    <div className="w-full px-4 py-6 md:px-8 md:py-8 text-white max-w-6xl mx-auto space-y-8">
      {/* Retour */}
      <div>
        <Link
          href="/playlists"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Toutes les playlists</span>
        </Link>
      </div>

      {/* En-tête de la playlist */}
      <div className="flex flex-col md:flex-row items-center md:items-end gap-6 md:gap-8 bg-[#111] border border-white/5 p-6 md:p-8 rounded-3xl">
        <div className="w-48 h-48 md:w-52 md:h-52 shrink-0 rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl">
          {covers.length >= 4 ? (
            <div className="grid grid-cols-2 grid-rows-2 w-full h-full">
              {covers.map((url, idx) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={idx} src={url} alt="" className="w-full h-full object-cover" />
              ))}
            </div>
          ) : covers.length > 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={covers[0]} alt={currentPlaylist.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-[#1a1a1a] to-black">
              <ListMusic size={56} className="text-white/15" />
            </div>
          )}
        </div>

        <div className="flex flex-col flex-1 min-w-0 text-center md:text-left w-full">
          <span className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
            {currentPlaylist.type || "Playlist"}
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight truncate">
            {currentPlaylist.name}
          </h1>
          {currentPlaylist.description && (
            <p className="text-sm text-zinc-400 mt-2 max-w-2xl">
              {currentPlaylist.description}
            </p>
          )}
          <p className="text-xs text-zinc-500 mt-3">
            {playlistTracks.length} morceau{playlistTracks.length > 1 ? "x" : ""}
          </p>

          <div className="flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center gap-3 mt-6">
            {playlistTracks.length > 0 && (
              <button
                type="button"
                onClick={handlePlayAll}
                className="w-full md:w-auto px-5 py-2.5 bg-white text-black hover:bg-zinc-200 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isPlayingThisPlaylist ? (
                  <>
                    <Pause size={16} fill="currentColor" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play size={16} fill="currentColor" />
                    <span>Écouter</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsAddTracksOpen(true)}
              className="w-full md:w-auto px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-sm text-white font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Plus size={16} />
              <span>Ajouter des morceaux</span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="w-full md:w-auto px-5 py-2.5 bg-white/5 hover:bg-white/15 border border-white/10 rounded-xl text-sm text-zinc-200 font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Edit2 size={15} />
              <span>Modifier</span>
            </button>

            <button
              type="button"
              onClick={handleDeletePlaylist}
              className="w-full md:w-auto px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-sm text-red-400 font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Trash2 size={15} />
              <span>Supprimer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Liste des morceaux de la playlist */}
      <div className="bg-[#0a0a0a] border border-[#222] rounded-2xl overflow-hidden">
        {playlistTracks.length > 0 ? (
          <div className="divide-y divide-[#1e1e1e]">
            {playlistTracks.map((track, idx) => {
              const isThisPlaying = currentTrack?.id === track.id && isPlaying;
              const artistName = track.interprete || track.beatmaker || "Artiste inconnu";

              return (
                <div
                  key={track.id}
                  className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 hover:bg-[#141414] transition-colors group"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <span className="hidden sm:inline-block w-5 text-xs font-mono text-zinc-600 text-right shrink-0">
                      {idx + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => playTrack(track)}
                      className={`w-10 h-10 rounded-xl overflow-hidden relative shrink-0 border border-white/10 flex items-center justify-center bg-zinc-900 cursor-pointer`}
                      aria-label={isThisPlaying ? "Pause" : "Lire"}
                    >
                      {track.coverUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                      ) : (
                        <Music size={16} className="text-zinc-500" />
                      )}
                      <div
                        className={`absolute inset-0 bg-black/55 flex items-center justify-center transition-opacity ${
                          isThisPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                        }`}
                      >
                        {isThisPlaying ? (
                          <Pause size={16} fill="currentColor" className="text-white" />
                        ) : (
                          <Play size={16} fill="currentColor" className="text-white ml-0.5" />
                        )}
                      </div>
                    </button>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/track/${track.id}`}
                        className={`block text-sm font-semibold truncate hover:underline ${
                          isThisPlaying ? "text-emerald-400" : "text-white"
                        }`}
                      >
                        {track.title}
                      </Link>
                      <p className="text-xs text-zinc-400 truncate">{artistName}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="hidden sm:inline-block text-xs font-mono text-zinc-500">
                      {track.duration || "--:--"}
                    </span>
                    <button
                      type="button"
                      disabled={busyTrackId === track.id}
                      onClick={() => handleToggleTrackInPlaylist(track.id)}
                      title="Retirer de la playlist"
                      className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-colors cursor-pointer"
                    >
                      {busyTrackId === track.id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <X size={16} />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 px-6">
            <Music size={36} className="mx-auto text-zinc-600 mb-3" />
            <p className="text-sm font-semibold text-zinc-300">Cette playlist est vide</p>
            <p className="text-xs text-zinc-500 mt-1">
              Ajoutez des morceaux depuis votre bibliothèque ou depuis n&apos;importe quelle page morceau.
            </p>
            <button
              type="button"
              onClick={() => setIsAddTracksOpen(true)}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 bg-white text-black text-xs font-bold rounded-xl hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              <Plus size={14} />
              <span>Ajouter des morceaux</span>
            </button>
          </div>
        )}
      </div>

      {/* Modale d'édition */}
      <CreatePlaylistModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        mode="edit"
        initialName={currentPlaylist.name}
        initialDescription={currentPlaylist.description || ""}
        initialType={currentPlaylist.type || "Playlist"}
        onSubmit={async (name, description, type) => {
          await updatePlaylist(currentPlaylist.id, name, description, type);
        }}
      />

      {/* Modale de sélection de morceaux à ajouter */}
      {isAddTracksOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
          onClick={() => setIsAddTracksOpen(false)}
        >
          <div
            className="bg-[#0a0a0a] border border-[#222] rounded-2xl shadow-2xl w-full max-w-lg max-h-[82vh] flex flex-col overflow-hidden animate-in fade-in-0 zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#222] shrink-0">
              <div>
                <h2 className="text-base font-bold text-white">Ajouter des morceaux</h2>
                <p className="text-xs text-zinc-500 mt-0.5">{currentPlaylist.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddTracksOpen(false)}
                className="p-2 text-zinc-500 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 pt-4 pb-3 shrink-0">
              <div className="relative">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un morceau ou un artiste..."
                  className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-2">
              {filteredLibraryTracks.length > 0 ? (
                filteredLibraryTracks.map((track) => {
                  const isAdded = currentPlaylist.trackIds.includes(track.id);
                  const isBusy = busyTrackId === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleTrackInPlaylist(track.id)}
                      className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border transition-all cursor-pointer text-left ${
                        isAdded
                          ? "bg-white/10 border-white/25"
                          : "bg-[#111] border-[#222] hover:border-zinc-700"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                          {track.coverUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" />
                          ) : (
                            <Music size={16} className="text-zinc-500" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">{track.title}</div>
                          <div className="text-xs text-zinc-400 truncate">
                            {track.interprete || track.beatmaker || "Artiste inconnu"}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          isAdded ? "bg-white text-black" : "bg-white/5 text-zinc-400"
                        }`}
                      >
                        {isBusy ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : isAdded ? (
                          <Check size={14} />
                        ) : (
                          <Plus size={14} />
                        )}
                      </div>
                    </button>
                  );
                })
              ) : (
                <p className="text-center text-sm text-zinc-500 py-8">Aucun morceau trouvé.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

