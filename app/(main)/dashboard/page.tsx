"use client";

import { useAudio, Track } from "@/components/audio/AudioContext";
import TrackList from "@/components/library/TrackList";
import UploadZone from "@/components/library/UploadZone";
import { Heart, Users } from "lucide-react";

interface DashboardProps {
  initialPlaylist: Track[];
  initialFavorites: Track[];
}

function Dashboard({ initialPlaylist, initialFavorites }: DashboardProps) {
  const { playlist, sharedPlaylist } = useAudio();
  const favorites = playlist.filter((track: Track) => track.isFavorite);

  return (
    <div className="w-full px-4 pb-6 pt-0 md:px-8 md:pb-8 md:pt-4">
      <UploadZone />

      {(favorites.length > 0 ? favorites : initialFavorites).length > 0 && (
        <div className="mb-8">
          <TrackList
            title={
              <>
                <Heart size={18} className="text-red-500 fill-red-500" />
                <h2 className="text-lg font-bold text-white leading-none">Favoris</h2>
              </>
            }
            tracks={favorites.length > 0 ? favorites : initialFavorites}
          />
        </div>
      )}

      {(playlist.length > 0 || sharedPlaylist.length === 0) && (
        <div className="mb-8">
          <TrackList
            title={<h2 className="text-lg font-bold text-white leading-none">Récents</h2>}
            tracks={playlist.length > 0 ? playlist : initialPlaylist}
          />
        </div>
      )}

      {sharedPlaylist.length > 0 && (
        <TrackList
          title={
            <>
              <Users size={18} className="text-blue-500" />
              <h2 className="text-lg font-bold text-white leading-none">Partagés avec vous</h2>
            </>
          }
          tracks={sharedPlaylist}
        />
      )}
    </div>
  );
}

export default function DashboardPage() {
  // Note: This is a workaround for a limitation where useAudio can't be used in Server Components.
  // In a real-world scenario, you'd fetch this data from your database directly.
  // For now, we pass empty arrays to avoid breaking the client component.
  const initialPlaylist: Track[] = [];
  const initialFavorites: Track[] = [];

  return <Dashboard initialPlaylist={initialPlaylist} initialFavorites={initialFavorites} />;
}