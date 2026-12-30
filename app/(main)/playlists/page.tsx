"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useAudio, Track, PLAYLIST_TYPES, PlaylistType } from "@/components/audio/AudioContext";
import CreatePlaylistModal from "@/components/playlists/CreatePlaylistModal";
import { ListMusic, Plus, Play, Pause, Loader2 } from "lucide-react";

export default function PlaylistsPage() {
  const {
    playlist,
    sharedPlaylist,
    customPlaylists,
    isPlaylistsLoaded,
    playTrack,
    currentTrack,
    isPlaying,
    createPlaylist,
  } = useAudio();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<"all" | PlaylistType>("all");

  const filteredPlaylists = useMemo(() => {
    if (selectedTypeFilter === "all") return customPlaylists;
    return customPlaylists.filter((pl) => (pl.type || "Playlist") === selectedTypeFilter);
  }, [customPlaylists, selectedTypeFilter]);

  const trackMap = useMemo(() => {
    const map = new Map<string, Track>();
    [...playlist, ...sharedPlaylist].forEach((t) => map.set(t.id, t));
    return map;
  }, [playlist, sharedPlaylist]);

  return (
    <div className="w-full px-4 py-6 md:px-8 md:py-8 text-white">
      {!isPlaylistsLoaded ? (
        <div className="text-center py-20 text-zinc-500">
          <Loader2 className="mx-auto animate-spin mb-4" size={32} />
          <p>Chargement de vos playlists...</p>
        </div>
      ) : customPlaylists.length > 0 ? (
        <>
          {/* Filtres par type + bouton de création */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedTypeFilter("all")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  selectedTypeFilter === "all"
                    ? "bg-white text-black border-white"
                    : "bg-[#111] text-zinc-400 border-[#222] hover:text-white hover:border-zinc-700"
                }`}
              >
                Tout ({customPlaylists.length})
              </button>
              {PLAYLIST_TYPES.map((typeOption) => {
                const count = customPlaylists.filter((p) => (p.type || "Playlist") === typeOption).length;
                const isSelected = selectedTypeFilter === typeOption;
                return (
                  <button
                    key={typeOption}
                    type="button"
                    onClick={() => setSelectedTypeFilter(typeOption)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-white text-black border-white"
                        : "bg-[#111] text-zinc-400 border-[#222] hover:text-white hover:border-zinc-700"
                    }`}
                  >
                    {typeOption} ({count})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-black text-sm font-semibold rounded-xl hover:bg-zinc-200 transition-colors cursor-pointer shrink-0"
            >
              <Plus size={16} />
              <span>Nouvelle playlist</span>
            </button>
          </div>

          {filteredPlaylists.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredPlaylists.map((pl) => {
            const tracks = pl.trackIds
              .map((id) => trackMap.get(id))
              .filter((t): t is Track => Boolean(t));
            const covers = tracks
              .map((t) => t.coverUrl)
              .filter((url): url is string => Boolean(url))
              .slice(0, 4);
            const firstTrack = tracks[0];
            const isPlayingThisPlaylist =
              Boolean(currentTrack && tracks.some((t) => t.id === currentTrack.id) && isPlaying);

            const handlePlayPlaylist = (e: React.MouseEvent) => {
              e.preventDefault();
              e.stopPropagation();
              if (firstTrack) playTrack(firstTrack);
            };

            return (
              <Link
                key={pl.id}
                href={`/playlists/${pl.id}`}
                className="group block"
              >
                <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#111] border border-white/5 shadow-lg transition-all duration-300 group-hover:shadow-2xl group-hover:border-white/15">
                  {covers.length >= 4 ? (
                    <div className="grid grid-cols-2 grid-rows-2 w-full h-full">
                      {covers.map((url, idx) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={idx}
                          src={url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ))}
                    </div>
                  ) : covers.length > 0 ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={covers[0]}
                      alt={pl.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-[#1a1a1a] to-black">
                      <ListMusic size={48} className="text-white/15" />
                    </div>
                  )}

                  {/* Overlay Play */}
                  {firstTrack && (
                    <div
                      className={`absolute inset-0 flex items-center justify-center bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 z-20 ${
                        isPlayingThisPlaylist ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={handlePlayPlaylist}
                        aria-label={isPlayingThisPlaylist ? "Mettre en pause" : "Lire la playlist"}
                        className="w-14 h-14 bg-white/95 text-black rounded-full flex items-center justify-center transition-transform hover:scale-105 shadow-xl cursor-pointer"
                      >
                        {isPlayingThisPlaylist ? (
                          <Pause size={22} fill="currentColor" />
                        ) : (
                          <Play size={22} fill="currentColor" className="ml-0.5" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-3 px-0.5">
                  <h3 className="font-bold text-white truncate group-hover:underline">
                    {pl.name}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5">
                    <span className="text-zinc-300 font-medium">{pl.type || "Playlist"}</span>
                    <span className="text-zinc-600">•</span>
                    <span>
                      {tracks.length} morceau{tracks.length > 1 ? "x" : ""}
                    </span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
          ) : (
            <div className="bg-[#0a0a0a] border border-[#222] rounded-2xl text-center py-14 px-6">
              <p className="text-sm text-zinc-500">
                Aucun projet de type <span className="text-white font-semibold">{selectedTypeFilter}</span> pour le moment.
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="bg-[#0a0a0a] border border-[#222] rounded-2xl text-center py-20 px-6">
          <ListMusic size={42} className="mx-auto text-zinc-600 mb-4" />
          <h3 className="text-lg font-bold text-zinc-200">Aucune playlist pour le moment</h3>
          <p className="text-zinc-500 mt-2 text-sm max-w-md mx-auto">
            Créez votre première playlist personnalisée pour regrouper vos morceaux, maquettes ou instrumentales.
          </p>
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black text-sm font-semibold rounded-xl hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            <Plus size={16} />
            <span>Créer une playlist</span>
          </button>
        </div>
      )}

      <CreatePlaylistModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={async (name, description, type) => {
          await createPlaylist(name, description, undefined, type);
        }}
      />
    </div>
  );
}

