"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from 'next/link';
import { useAuth } from "@/components/auth/AuthContext";
import { useAudio, Track, TrackVersion } from "@/components/audio/AudioContext";
import { FileAudio, Image as ImageIcon, Trash2, Loader2, Eye, Play, X, Music2, MoreVertical, Calendar, HardDrive } from 'lucide-react';
import { UploadButton } from "@/UploadButton";
import { deleteFile as deleteFileAction } from "@/app/(main)/actions/storage";
import { getPlanLimit, PLANS, PlanType } from "@/lib/plans";

// Helper pour extraire la clé (le chemin) depuis une URL R2
const getStoragePathFromUrl = (url: string) => {
    if (!url) return null;
    try {
        const urlObj = new URL(url);
        // La clé est simplement le chemin, sans le slash initial
        return urlObj.pathname.substring(1);
    } catch (e) {
        console.warn("URL invalide pour extraction du chemin:", url);
        return null;
    }
};

export default function StoragePage() {
  const { playlist, userPlan, storageUsed, deleteTrack } = useAudio();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number; openUp: boolean } | null>(null);
  const [previewFile, setPreviewFile] = useState<any | null>(null);

  // La source de vérité est maintenant la playlist de l'utilisateur, pas un scan de R2.
  const processedFiles = useMemo(() => {
    if (!user) return [];
    setLoading(true);

    const filesMap = new Map<string, any>();

    // On ne parcourt que la playlist de l'utilisateur
    playlist.forEach((track: Track) => {
      const trackTimestamp = (track as any).createdAt?.seconds ? (track as any).createdAt.seconds * 1000 : 0;

      // Ajoute la cover
      if (track.coverUrl) {
        const path = getStoragePathFromUrl(track.coverUrl);
        if (path && !filesMap.has(path)) {
          filesMap.set(path, {
            id: path,
            url: track.coverUrl,
            fullPath: path,
            name: path.split('/').pop() || '',
            size: 0, 
            date: track.date,
            timestamp: trackTimestamp,
            category: 'image',
            trackId: track.id,
            associatedTitle: track.title,
            associatedArtist: track.interprete || track.beatmaker,
          });
        }
      }
      // 1. Ajoute d'abord chaque version audio (qui contient la vraie taille 'size')
      track.versions?.forEach((version: TrackVersion) => {
        const path = getStoragePathFromUrl(version.url);
        if (path && !filesMap.has(path)) {
          filesMap.set(path, {
            id: path,
            url: version.url,
            fullPath: path,
            name: path.split('/').pop() || '',
            size: version.size || 0,
            date: version.createdAt,
            timestamp: new Date(version.createdAt).getTime(),
            category: 'audio',
            type: version.fileType,
            trackId: track.id,
            associatedTitle: `${track.title} (${version.name})`,
            associatedArtist: track.interprete || track.beatmaker,
          });
        }
      });

      // 2. Ensuite, ajoute le fichier audio principal (uniquement si ce n'est pas déjà ajouté)
      // Cela sert de fallback pour les anciens tracks qui n'ont pas de 'versions'
      if (track.url) {
        const path = getStoragePathFromUrl(track.url);
        if (path && !filesMap.has(path)) {
          filesMap.set(path, {
            id: path,
            url: track.url,
            fullPath: path,
            name: path.split('/').pop() || '',
            size: 0,
            date: track.date,
            timestamp: trackTimestamp,
            category: 'audio',
            type: track.type || 'audio/mpeg',
            trackId: track.id,
            associatedTitle: track.title,
            associatedArtist: track.interprete || track.beatmaker,
          });
        }
      }
    });

    const files = Array.from(filesMap.values());
    files.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    
    setLoading(false);
    return files;

  }, [playlist, user]);

  // Hook pour fermer le menu en cliquant à l'extérieur ou en scrollant
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest('[data-menu-trigger], [data-menu-content]')) {
        setOpenMenuId(null);
      }
    };
    const handleScroll = () => setOpenMenuId(null);

    if (openMenuId) {
      document.addEventListener('mousedown', handleOutsideClick);
      window.addEventListener('scroll', handleScroll, true);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [openMenuId]);

  const handleToggleMenu = (fileId: string, e: React.MouseEvent<HTMLButtonElement>) => {
    if (openMenuId === fileId) {
      setOpenMenuId(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const openUp = window.innerHeight - rect.bottom < 220;
    setMenuPosition({
      top: openUp ? rect.top - 8 : rect.bottom + 8,
      right: Math.max(12, window.innerWidth - rect.right),
      openUp,
    });
    setOpenMenuId(fileId);
  };

  const totalUsed = storageUsed;
  const maxStorage = getPlanLimit(userPlan);
  const usagePercent = maxStorage > 0 ? Math.min(100, (totalUsed / maxStorage) * 100) : 0;

  const formatSize = (bytes: number) => {
    if (!bytes || bytes === 0) return "--";
    const k = 1024;
    const sizes = ["B", "Ko", "Mo", "Go", "To"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatType = (mime?: string, name?: string) => {
    if (!mime) return "MP3";
    if (mime.startsWith("image/")) {
        if (name && name.includes('.')) {
            return name.split('.').pop()?.toUpperCase() || "IMG";
        }
        return mime.split('/')[1]?.toUpperCase() || "IMG";
    }
    if (mime.includes("wav")) return "WAV";
    if (mime.includes("mpeg") || mime.includes("mp3")) return "MP3";
    if (mime.includes("aiff")) return "AIFF";
    if (mime.includes("flac")) return "FLAC";
    if (mime.includes("ogg")) return "OGG";
    if (mime.includes("m4a") || mime.includes("mp4")) return "M4A";
    return "AUDIO";
  };

  const handleDeleteFile = async (file: any) => {
      if (confirm(`Attention : La suppression de ce fichier entraînera la suppression complète du morceau "${file.associatedTitle}" et de toutes ses versions. Êtes-vous sûr de vouloir continuer ?`)) {
        try {
            await deleteTrack(file.trackId, file.url);
        } catch (error) {
            console.error("Erreur lors de la suppression du morceau depuis la page stockage:", error);
        }
      }
  };
  
  // Récupération du nom d'affichage du plan (ex: "free" -> "Free")
  const currentPlanName = PLANS[userPlan as PlanType]?.name || "Free";

  return (
      <div className="mt-8 pl-6 pr-6">

          {/* BARRE DE PROGRESSION */}
          <div className="bg-[#111] border border-[#222] rounded-2xl p-6 mb-8">
              <div className="flex justify-between items-end mb-2">
                  <div>
                      <span className="text-2xl font-bold text-white">{formatSize(totalUsed)}</span>
                      <span className="text-zinc-500 text-sm ml-2">utilisés sur {formatSize(maxStorage)}</span>
                  </div>
                  <div className="text-right">
                      <span className="text-white font-bold">{usagePercent.toFixed(1)}%</span>
                  </div>
              </div>
              <div className="w-full bg-[#333] rounded-full h-4 overflow-hidden">
                  <div 
                      className={`h-full rounded-full transition-all duration-500 ${usagePercent > 90 ? 'bg-red-500' : 'bg-white'}`} 
                      style={{ width: `${usagePercent}%` }}
                  />
              </div>
              <p className="text-xs text-zinc-500 mt-3">
                  Offre actuelle : <span className="text-white font-medium">{currentPlanName} ({formatSize(maxStorage)})</span>. 
                  <a href="/subscription" className="ml-1 underline hover:text-white">Augmenter mon stockage</a>
              </p>
          </div>

          {/* LISTE DES FICHIERS */}
          <div className="bg-[#111] border border-[#222] rounded-2xl">
              <table className="w-full text-left text-sm text-zinc-400">
                  <thead className="bg-[#1a1a1a] text-xs uppercase font-bold text-zinc-500">
                      <tr>
                          <th className="px-4 md:px-6 py-4 rounded-tl-2xl">Fichier / Morceau</th>
                          <th className="hidden md:table-cell px-6 py-4 text-center">Type</th>
                          <th className="hidden md:table-cell px-6 py-4 text-right">Taille</th>
                          <th className="hidden md:table-cell px-6 py-4 text-right">Date</th>
                          <th className="px-4 md:px-6 py-4 text-right rounded-tr-2xl">Action</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-[#222]">
                      {loading ? (
                          <tr>
                              <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                                  <div className="flex flex-col items-center gap-2">
                                      <Loader2 size={24} className="animate-spin" />
                                      <span>Analyse du stockage...</span>
                                  </div>
                              </td>
                          </tr>
                      ) : processedFiles.map((file) => (
                          <tr key={file.id} className="hover:bg-[#1a1a1a] transition-colors">
                              <td className="px-4 md:px-6 py-4">
                                  <div className="flex items-center gap-3">
                                      <div className={`rounded text-zinc-300 flex items-center justify-center ${file.category === 'image' ? 'w-10 h-10 overflow-hidden bg-black border border-white/10' : 'p-2 bg-[#222]'}`}>
                                          {file.category === 'image' && !file.error && file.url.startsWith('http') ? (
                                              <img src={file.url} alt="Cover" className="w-full h-full object-cover" />
                                          ) : (
                                              file.category === 'image'
                                                  ? <ImageIcon size={16} /> 
                                                  : <FileAudio size={16} />
                                          )}
                                      </div>
                                      <div>
                                          <div className="font-medium flex items-center gap-2 text-white">
                                              <Link href={`/track/${file.trackId}`} className="hover:underline">
                                              {file.associatedTitle}
                                              </Link>
                                          </div>
                                          <div className="text-xs">{file.associatedArtist}</div>
                                      </div>
                                  </div>
                              </td>
                              <td className="hidden md:table-cell px-6 py-4 text-center">
                                  {file.error ? (
                                      <span className="text-[10px] font-bold bg-red-500/20 text-red-400 px-2 py-1 rounded border border-red-500/30">ERREUR</span>
                                  ) : (
                                      <span className="text-[10px] font-bold bg-[#333] text-zinc-300 px-2 py-1 rounded border border-[#444]">{formatType(file.type, file.name)}</span>
                                  )}
                              </td>
                              <td className="hidden md:table-cell px-6 py-4 text-right font-mono text-white">{formatSize(file.size)}</td>
                              <td className="hidden md:table-cell px-6 py-4 text-right text-xs">
                                  {file.timestamp ? new Date(file.timestamp).toLocaleDateString() : file.date}
                              </td>
                              <td className="px-4 md:px-6 py-4 text-right">
                                  <div className="relative flex items-center justify-end gap-2">
                                      {/* Actions visibles sur Desktop */}
                                      <button 
                                          onClick={() => setPreviewFile(file)}
                                          disabled={!!file.error}
                                          className="hidden md:block p-2 text-zinc-500 hover:text-white hover:bg-white/10 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                          title="Prévisualiser"
                                      >
                                          {file.category === 'image' ? <Eye size={16} /> : <Play size={16} />}
                                      </button>
                                      <button 
                                          onClick={() => handleDeleteFile(file)} 
                                          className="hidden md:block p-2 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-full transition-colors" 
                                          title="Supprimer le morceau associé pour libérer l'espace">
                                          <Trash2 size={16} />
                                      </button>

                                      {/* Bouton de menu pour Mobile */}
                                      <button
                                        type="button"
                                        data-menu-trigger
                                        onClick={(e) => handleToggleMenu(file.id, e)}
                                        className="md:hidden p-2 text-zinc-500 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                                      >
                                        <MoreVertical size={18} />
                                      </button>

                                      {/* Dropdown Menu pour Mobile */}
                                      {openMenuId === file.id && menuPosition && (
                                        <div
                                          data-menu-content
                                          style={{
                                            top: `${menuPosition.top}px`,
                                            right: `${menuPosition.right}px`,
                                            transform: menuPosition.openUp ? 'translateY(-100%)' : undefined,
                                          }}
                                          className="md:hidden fixed w-56 bg-[#181818] border border-[#2a2a2a] rounded-xl shadow-2xl z-[9999] py-1.5 text-left"
                                        >
                                            <div className="px-3 py-1.5 text-xs text-zinc-500 border-b border-zinc-700/50 mb-1 space-y-0.5">
                                                <div className="flex justify-between"><span>Type:</span> <span className="font-mono text-zinc-300">{formatType(file.type, file.name)}</span></div>
                                                <div className="flex justify-between"><span>Taille:</span> <span className="font-mono text-zinc-300">{formatSize(file.size)}</span></div>
                                                <div className="flex justify-between"><span>Date:</span> <span className="font-mono text-zinc-300">{file.timestamp ? new Date(file.timestamp).toLocaleDateString() : file.date}</span></div>
                                            </div>
                                            <button type="button" onClick={() => { setPreviewFile(file); setOpenMenuId(null); }} className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 cursor-pointer">
                                                {file.category === 'image' ? <Eye size={14} /> : <Play size={14} />} Prévisualiser
                                            </button>
                                            <button type="button" onClick={() => { handleDeleteFile(file); setOpenMenuId(null); }} className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 cursor-pointer">
                                                <Trash2 size={14} /> Supprimer
                                            </button>
                                        </div>
                                      )}
                                  </div>
                              </td>
                          </tr>
                      ))}
                      {!loading && processedFiles.length === 0 && (
                          <tr>
                              <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">
                                  Aucun fichier trouvé.
                              </td>
                          </tr>
                      )}
                  </tbody>
              </table>
          </div>

          {/* MODALE DE PREVIEW */}
          {previewFile && (
              <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 cursor-pointer" onClick={() => setPreviewFile(null)}>
                  <div className="bg-[#111] border border-white/10 rounded-2xl p-6 w-full max-w-3xl relative flex flex-col items-center shadow-2xl" onClick={e => e.stopPropagation()}>
                      <button 
                          onClick={() => setPreviewFile(null)}
                          className="absolute top-4 right-4 p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                      >
                          <X size={24} />
                      </button>

                      <h3 className="text-lg font-bold text-white mb-6 text-center w-full truncate px-8">{previewFile.name}</h3>

                      {previewFile.category === 'image' ? (
                          <div className="relative w-full h-[50vh] flex items-center justify-center bg-black/50 rounded-xl overflow-hidden border border-white/5">
                                  <img src={previewFile.url} alt={previewFile.name} className="w-full h-full object-contain" />
                          </div>
                      ) : (
                          <div className="w-full py-8 flex flex-col items-center gap-8">
                              <div className="w-32 h-32 bg-[#222] rounded-full flex items-center justify-center text-white/20 shadow-inner">
                                  <Music2 size={64} />
                              </div>
                              <audio controls autoPlay src={previewFile.url} className="w-full" />
                          </div>
                      )}
                      
                      <div className="mt-6 flex gap-4 text-sm text-zinc-500 font-mono">
                          <span>{formatType(previewFile.type, previewFile.name)}</span>
                          <span>•</span>
                          <span>{formatSize(previewFile.size)}</span>
                      </div>
                  </div>
              </div>
          )}

          </div>
  );
}
