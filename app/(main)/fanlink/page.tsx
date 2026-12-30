"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Plus, Link as LinkIcon, MoreVertical, BarChart2, ListMusic, ExternalLink, Trash2, Edit2, CheckCircle2, PauseCircle, Copy, Check } from 'lucide-react';
import CreateFanLinkModal from '@/components/fanlink/CreateFanLinkModal';
import FanLinkStatsModal from '@/components/fanlink/FanLinkStatsModal';
import { useAuth } from '@/components/auth/AuthContext';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';

type FanLink = {
  id: string;
  status: 'live' | 'paused' | 'draft' | 'archived';
  title: string;
  slug: string;
  url: string;
  coverUrl?: string;
  links?: Record<string, string>;
  views: number;
  totalClicks?: number;
  clicksByPlatform?: Record<string, number>;
  referrers?: Record<string, number>;
  countries?: Record<string, number>;
  cities?: Record<string, number>;
};

const StatusBadge = ({ status }: { status: string }) => {
  const styles = {
    live: 'bg-green-500/20 text-green-400 border-green-500/30',
    paused: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    draft: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    archived: 'bg-zinc-600/30 text-zinc-500 border-zinc-600/50',
  };
  const text = {
    live: 'En ligne',
    paused: 'En pause',
    draft: 'Brouillon',
    archived: 'Archivé',
  }
  // @ts-ignore
  return <span className={`px-2 py-0.5 text-xs font-bold rounded-full border ${styles[status] || styles.archived}`}>{text[status] || 'Inconnu'}</span>;
};

export default function FanLinkPage() {
  const [fanLinks, setFanLinks] = useState<FanLink[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [statsLinkId, setStatsLinkId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [copiedUrlId, setCopiedUrlId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setFanLinks([]);
      return;
    }

    const q = query(
      collection(db, "fanlinks"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const linksData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        url: `rawdio.fr/${doc.data().slug}`
      })) as FanLink[];
      setFanLinks(linksData);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    if (openMenuId) {
      document.addEventListener('mousedown', handleOutsideClick);
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [openMenuId]);

  const handleDelete = async (id: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce Fanlink ? Cette action est irréversible.")) {
      try {
        await deleteDoc(doc(db, "fanlinks", id));
        setOpenMenuId(null);
      } catch (error) {
        console.error("Erreur lors de la suppression :", error);
        alert("Une erreur est survenue lors de la suppression.");
      }
    }
  };

  const handleCopy = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrlId(id);
    setTimeout(() => {
      setCopiedUrlId(null);
    }, 2000); // L'icône de confirmation disparaît après 2 secondes
  };

  const handleStatusChange = async (linkId: string, newStatus: 'live' | 'paused') => {
    const linkRef = doc(db, "fanlinks", linkId);
    try {
      await updateDoc(linkRef, { status: newStatus });
    } catch (error) {
      console.error("Erreur lors de la mise à jour du statut:", error);
      alert("Impossible de changer le statut. Veuillez réessayer.");
    }
  };

  return (
    <div className="p-8 text-white">

      <div className="bg-[#0a0a0a] border border-[#222] rounded-xl">
        {fanLinks.length > 0 ? (
          <div>
            <div className="grid grid-cols-9 md:grid-cols-12 gap-4 px-6 py-3 border-b border-[#222] text-xs font-medium text-zinc-500 uppercase tracking-wider">
              <div className="col-span-3 md:col-span-1">Statut</div>
              <div className="col-span-5 md:col-span-5">Nom</div>
              <div className="hidden md:block col-span-4">URL</div>
              <div className="hidden md:flex col-span-1 text-right items-center justify-end gap-1"><BarChart2 size={14} /> Vues</div>
              <div className="col-span-1 md:col-span-1"></div>
            </div>

            {fanLinks.map((link) => (
              <div key={link.id} className="grid grid-cols-9 md:grid-cols-12 gap-4 px-6 py-4 items-center border-b border-[#222] last:border-b-0 hover:bg-[#111]/50 transition-colors group">
                <div className="col-span-3 md:col-span-1">
                  <div className="relative inline-block text-left">
                    <button onClick={() => setOpenMenuId(openMenuId === `status-${link.id}` ? null : `status-${link.id}`)} className="cursor-pointer">
                      <StatusBadge status={link.status} />
                    </button>
                    {openMenuId === `status-${link.id}` && (
                      <div ref={menuRef} className="absolute top-full left-0 mt-2 w-40 bg-[#181818] border border-[#2a2a2a] rounded-lg shadow-lg z-50 py-1.5 animate-in fade-in-0 zoom-in-95">
                        <button onClick={() => { handleStatusChange(link.id, 'live'); setOpenMenuId(null); }} className="flex items-center gap-2 w-full text-left px-3 py-1.5 text-sm text-zinc-300 hover:bg-white/5 cursor-pointer">
                          <CheckCircle2 size={14} className="text-green-400" /> En ligne
                        </button>
                        <button onClick={() => { handleStatusChange(link.id, 'paused'); setOpenMenuId(null); }} className="flex items-center gap-2 w-full text-left px-3 py-1.5 text-sm text-zinc-300 hover:bg-white/5 cursor-pointer">
                          <PauseCircle size={14} className="text-blue-400" /> En pause
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="col-span-5 md:col-span-5 font-medium text-white truncate">{link.title}</div>
                <div className="hidden md:flex col-span-4 text-zinc-400 font-mono text-sm items-center gap-3">
                  <span className="truncate">{link.url || `rawdio.fr/${link.slug}`}</span>
                  <button
                    onClick={() => handleCopy(`https://${link.url || `rawdio.fr/${link.slug}`}`, link.id)}
                    className="text-zinc-500 hover:text-white transition-colors"
                    title="Copier le lien"
                  >
                    {copiedUrlId === link.id
                      ? <Check size={14} className="text-green-500" />
                      : <Copy size={14} />
                    }
                  </button>
                </div>
                <div className="hidden md:block col-span-1 text-right font-mono text-sm text-zinc-300">{(link.views || 0).toLocaleString('fr-FR')}</div>
                <div className="relative col-span-1 md:col-span-1 flex justify-end">
                  <button
                    onClick={() => setOpenMenuId(openMenuId === link.id ? null : link.id)}
                    /* AJOUT ICI : cursor-pointer */
                    className="p-2 text-zinc-500 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                  >
                    <MoreVertical size={18} />
                  </button>
                  {openMenuId === link.id && (
                    /* PASSAGE EN z-50 au lieu de z-10 */
                    <div ref={menuRef} className="absolute top-full right-0 mt-2 w-48 bg-[#181818] border border-[#2a2a2a] rounded-lg shadow-lg z-50 py-1.5 animate-in fade-in-0 zoom-in-95">
                      <button
                        onClick={() => { setStatsLinkId(link.id); setOpenMenuId(null); }}
                        className="flex items-center gap-2 w-full text-left px-3 py-1.5 text-sm text-zinc-300 hover:bg-white/5 cursor-pointer"
                      >
                        <BarChart2 size={14} />
                        Statistiques
                      </button>
                      <button
                        onClick={() => { handleCopy(`https://${link.url || `rawdio.fr/${link.slug}`}`, link.id); setOpenMenuId(null); }}
                        className="md:hidden flex items-center gap-2 w-full text-left px-3 py-1.5 text-sm text-zinc-300 hover:bg-white/5 cursor-pointer"
                      >
                        <Copy size={14} />
                        Copier l'URL
                      </button>
                      <Link
                        href={`/fanlink/create?edit=${link.slug}`}
                        className="flex items-center gap-2 w-full text-left px-3 py-1.5 text-sm text-zinc-300 hover:bg-white/5 cursor-pointer"
                      >
                        <Edit2 size={14} />
                        Éditer
                      </Link>
                      <Link
                        href={`/${link.slug}`}
                        target="_blank"
                        /* AJOUT ICI : cursor-pointer */
                        className="flex items-center gap-2 w-full text-left px-3 py-1.5 text-sm text-zinc-300 hover:bg-white/5 cursor-pointer"
                      >
                        <ExternalLink size={14} />
                        Consulter
                      </Link>
                      <button
                        onClick={() => handleDelete(link.id)}
                        /* AJOUT ICI : cursor-pointer */
                        className="flex items-center gap-2 w-full text-left px-3 py-1.5 text-sm text-red-400 hover:bg-white/5 cursor-pointer"
                      >
                        <Trash2 size={14} />
                        Supprimer
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 px-6">
            <ListMusic size={40} className="mx-auto text-zinc-600 mb-4" />
            <h3 className="text-lg font-bold text-zinc-300">Aucun Fan Link pour le moment</h3>
            <p className="text-zinc-500 mt-2 text-sm">Cliquez sur "Créer un lien" pour configurer votre première page de promotion.</p>
          </div>
        )}
      </div>

      {/* Bouton "Créer un lien" déplacé en bas */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 bg-white text-black font-semibold rounded-lg hover:bg-zinc-200 transition-colors cursor-pointer"
        >
          <Plus size={16} />
          Créer un nouveau lien
        </button>
      </div>

      <CreateFanLinkModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      <FanLinkStatsModal
        fanLink={fanLinks.find((l) => l.id === statsLinkId) || null}
        onClose={() => setStatsLinkId(null)}
      />
    </div>
  );
}