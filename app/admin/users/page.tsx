"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, User } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";

export default function UsersListAdminPage() {
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAllUsers() {
      try {
        const usersRef = collection(db, "users");
        // On récupère TOUT le monde, trié par dernière visite
        const q = query(usersRef, orderBy("lastSeen", "desc"));
        const querySnapshot = await getDocs(q);
        
        setAllUsers(
          querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
        );
      } catch (error) {
        console.error("Erreur lors de la récupération des utilisateurs:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchAllUsers();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 text-white">
      {/* En-tête avec bouton retour */}
      <div className="flex items-center gap-6">
        <Link 
          href="/admin" 
          className="p-3 bg-zinc-900 border border-zinc-800 rounded-full hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-black tracking-tight">Tous les utilisateurs</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Liste complète des membres inscrits sur la plateforme ({allUsers.length}).
          </p>
        </div>
      </div>

      {/* Conteneur du tableau */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="text-zinc-500 text-sm py-12 text-center flex items-center justify-center gap-3">
            <div className="w-4 h-4 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin"></div>
            Chargement de la base de données...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-zinc-500 uppercase bg-zinc-900 border-b border-zinc-800">
                <tr>
                  <th scope="col" className="px-6 py-4">Utilisateur</th>
                  <th scope="col" className="px-6 py-4">Dernière visite</th>
                  <th scope="col" className="px-6 py-4">Plan</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {allUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-zinc-500">
                      Aucun utilisateur trouvé.
                    </td>
                  </tr>
                ) : (
                  allUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                        {user.photoURL ? (
                          <img
                            src={user.photoURL}
                            alt={user.displayName}
                            className="w-10 h-10 rounded-full object-cover border border-zinc-700"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700">
                            <User size={18} className="text-zinc-400" />
                          </div>
                        )}
                        <div>
                          <div className="text-base">{user.displayName || "Utilisateur sans nom"}</div>
                          <div className="text-xs text-zinc-400 font-normal">
                            {user.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-zinc-400">
                        {user.lastSeen && typeof user.lastSeen.toDate === "function"
                          ? user.lastSeen.toDate().toLocaleDateString("fr-FR", {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Date inconnue"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 text-xs font-bold rounded-full ${
                            user.plan === "premium"
                              ? "bg-green-500/10 text-green-400 border border-green-500/20"
                              : "bg-zinc-800 text-zinc-300 border border-zinc-700"
                          }`}
                        >
                          {user.plan || "free"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                         <span className="text-xs text-zinc-600 cursor-not-allowed">Éditer</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}