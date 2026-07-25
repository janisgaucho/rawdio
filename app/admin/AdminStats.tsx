"use client";

import React, { useState, useEffect } from 'react';
import { Users, HardDrive, User, FileAudio, FileImage, File } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, getCountFromServer, getDocs, query, orderBy, limit } from 'firebase/firestore';
import Link from 'next/link';

// Fonction utilitaire pour formater la taille des fichiers
function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

type StorageStatsProps = {
  storageUsed: string;
  storageLimit: string;
  storagePercentage: number;
  audioCount: number;
  imageCount: number;
  recentFiles: any[];
};

export default function AdminStats({ storageStats }: { storageStats: StorageStatsProps }) {
  const [totalUsers, setTotalUsers] = useState<number | null>(null);
  const [recentUsers, setRecentUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFirebaseStats() {
      try {
        const usersCol = collection(db, "users");
        const usersSnapshot = await getCountFromServer(usersCol);
        setTotalUsers(usersSnapshot.data().count);

        const usersRef = collection(db, "users");
        const q = query(usersRef, orderBy("lastSeen", "desc"), limit(5));
        const querySnapshot = await getDocs(q);
        setRecentUsers(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Erreur récupération stats Firebase:", error);
        setTotalUsers(0);
      } finally {
        setLoading(false);
      }
    }

    fetchFirebaseStats();
  }, []);

  return (
    <>
      {/* Grid des indicateurs clés (KPI) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/admin/users" className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex items-center justify-between hover:bg-zinc-800 transition-colors cursor-pointer">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">Utilisateurs inscrits</p>
            <p className="text-3xl font-bold">{loading ? '...' : totalUsers}</p>
          </div>
        </Link>

        <Link href="/admin/files" className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex items-center justify-between hover:bg-zinc-800 transition-colors cursor-pointer group">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">Fichiers Serveur</p>
            <div className="flex items-center gap-3">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold">{storageStats.audioCount}</span>
                <span className="text-xs font-medium text-zinc-500 uppercase">audios</span>
              </div>
              <span className="text-2xl text-zinc-800 font-light">/</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold">{storageStats.imageCount}</span>
                <span className="text-xs font-medium text-zinc-500 uppercase">images</span>
              </div>
            </div>
          </div>
        </Link>

        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl flex items-center justify-between">
          <div className="space-y-1 w-full mr-4">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">Stockage Global</p>
            <p className="text-3xl font-bold">{storageStats.storageUsed} <span className="text-sm font-normal text-zinc-500">/ {storageStats.storageLimit}</span></p>
            <div className="w-full bg-zinc-800 h-2 rounded-full mt-3 overflow-hidden">
              <div className="bg-white h-full rounded-full transition-all duration-500" style={{ width: `${storageStats.storagePercentage}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Section Contenu */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Derniers utilisateurs actifs</h2>
          {loading ? (
            <div className="text-zinc-500 text-sm py-8 text-center">Chargement des utilisateurs...</div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-zinc-500 uppercase">
                <tr>
                  <th scope="col" className="px-6 py-3">Utilisateur</th>
                  <th scope="col" className="px-6 py-3">Dernière visite</th>
                  <th scope="col" className="px-6 py-3">Plan</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((user: any) => (
                  <tr key={user.id} className="border-b border-zinc-800 hover:bg-zinc-800/50">
                    <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                      {user.photoURL ? <img src={user.photoURL} alt={user.displayName} className="w-8 h-8 rounded-full" /> : <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center"><User size={16}/></div>}
                      <div>
                        <div>{user.displayName}</div>
                        <div className="text-xs text-zinc-400">{user.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-400">
                      {/* C'est ici que se trouvait l'erreur fatale de la page noire. C'est maintenant sécurisé. */}
                      {user.lastSeen && typeof user.lastSeen.toDate === 'function' 
                        ? user.lastSeen.toDate().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) 
                        : 'Date inconnue'}
                    </td>
                    <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-bold rounded-full ${user.plan === 'premium' ? 'bg-green-500/20 text-green-300' : 'bg-zinc-700 text-zinc-300'}`}>{user.plan || 'free'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Fichiers serveurs récents</h2>
          <div className="space-y-3">
            {storageStats.recentFiles.map((file) => (
              <div key={file.id} className="flex items-center gap-4 p-3 bg-zinc-800/40 border border-zinc-800 rounded-lg">
                <div className="p-2 bg-zinc-900/50 rounded-md">
                  {file.category === 'audio' && <FileAudio className="w-5 h-5 text-blue-400" />}
                  {file.category === 'image' && <FileImage className="w-5 h-5 text-green-400" />}
                  {file.category !== 'audio' && file.category !== 'image' && <File className="w-5 h-5 text-zinc-500" />}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="text-sm font-medium text-white truncate">{file.name}</p>
                  <p className="text-xs text-zinc-400">{formatBytes(file.size)}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 text-right">
            <Link href="/admin/files" className="text-xs font-semibold text-zinc-400 hover:text-white transition-colors">
              Voir tous les fichiers &rarr;
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}