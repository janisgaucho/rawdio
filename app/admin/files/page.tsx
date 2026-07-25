"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, File, Image as ImageIcon, Music } from "lucide-react";
import { listFiles } from "@/app/(main)/actions/storage";

// Type pour les fichiers R2
type R2File = {
  id: string;
  name: string;
  size: number;
  category: 'audio' | 'image' | string;
  type: string;
  url: string;
};

// Fonction utilitaire pour formater la taille des fichiers
function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export default function StorageExplorerPage() {
  const [files, setFiles] = useState<R2File[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'audio' | 'image'>('all');

  useEffect(() => {
    async function fetchFiles() {
      try {
        const r2Files = await listFiles();
        setFiles(r2Files as R2File[]);
      } catch (error) {
        console.error("Erreur lors de la récupération des fichiers R2:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchFiles();
  }, []);

  const filteredFiles = useMemo(() => {
    if (filter === 'all') return files;
    return files.filter(file => file.category === filter);
  }, [files, filter]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 text-white bg-[#0a0a0c]">
      {/* En-tête de la page */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="p-3 bg-zinc-900 border border-zinc-800 rounded-full hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-black tracking-tight">Explorateur de Stockage</h1>
            <p className="text-zinc-400 text-sm mt-1">
              Vue détaillée de tous les fichiers sur le bucket R2.
            </p>
          </div>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
          className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-white/20 focus:outline-none"
        >
          <option value="all">Tous les fichiers</option>
          <option value="audio">Audio seulement</option>
          <option value="image">Images seulement</option>
        </select>
      </div>

      {/* Conteneur du tableau */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="text-zinc-500 text-sm py-12 text-center flex items-center justify-center gap-3">
            <div className="w-4 h-4 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin"></div>
            Analyse du stockage R2...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-zinc-500 uppercase bg-zinc-900 border-b border-zinc-800">
                <tr>
                  <th scope="col" className="px-6 py-4">Nom du fichier</th>
                  <th scope="col" className="px-6 py-4">Type</th>
                  <th scope="col" className="px-6 py-4">Taille</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFiles.map((file) => (
                  <tr key={file.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                      {file.category === 'audio' ? <Music size={16} className="text-blue-400" /> : <ImageIcon size={16} className="text-purple-400" />}
                      <a href={file.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{file.name}</a>
                    </td>
                    <td className="px-6 py-4 text-zinc-400">
                      <span className="bg-zinc-800 text-zinc-300 border border-zinc-700 px-2 py-0.5 rounded text-xs">{file.type}</span>
                    </td>
                    <td className="px-6 py-4 text-zinc-400">{formatBytes(file.size)}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-xs text-zinc-600 cursor-not-allowed">Supprimer</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
