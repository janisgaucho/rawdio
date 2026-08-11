// app/actions/storage.ts
"use server";

import { getPresignedUrlForUpload, deleteFileFromR2, listFilesFromR2 } from "@/lib/cloudflare";

/**
 * Crée une URL pré-signée pour l'upload d'un fichier.
 * Le client enverra le fichier directement à cette URL.
 */
export async function getUploadUrl(fileName: string, fileType: string, folder: string = "uploads", userId?: string) {
  if (!fileName || !fileType) {
    throw new Error("Nom de fichier ou type manquant.");
  }

  // On préserve les caractères originaux. R2/S3 gère l'encodage.
  const key = `${folder}/${Date.now()}-${fileName}`;

  // Génération de l'URL signée
  const { signedUrl, publicUrl } = await getPresignedUrlForUpload(key, fileType);

  return { signedUrl, publicUrl };
}

/**
 * Supprime un fichier de R2
 */
export async function deleteFile(fileUrl: string) {
  if (!fileUrl) return;

  // Extraction de la clé (chemin) depuis l'URL complète
  // Ex: https://mon-domaine.com/uploads/fichier.mp3 -> uploads/fichier.mp3
  const domain = process.env.NEXT_PUBLIC_R2_DOMAIN || "";
  
  // SÉCURITÉ : On vérifie si l'URL appartient bien à notre bucket R2
  if (!fileUrl.startsWith(domain)) {
    console.warn("Suppression ignorée : L'URL ne provient pas de ce bucket R2", fileUrl);
    return;
  }

  // On retire le domaine et le slash initial éventuel pour obtenir la clé S3
  const key = fileUrl.replace(domain, "").replace(/^\//, "");
  await deleteFileFromR2(key);
}

/**
 * Wrapper pour lister les fichiers depuis R2 via une Server Action.
 */
export async function listFiles() {
  return await listFilesFromR2();
}

/**
 * Récupère les métadonnées (utilisateurs et morceaux) côté serveur pour contourner les règles Firestore.
 */
export async function getStorageExplorerMetadataAction() {
  const { initializeApp, getApps, cert } = require('firebase-admin/app');
  const { getFirestore } = require('firebase-admin/firestore');
  const fs = require('fs');
  const path = require('path');

  if (getApps().length === 0) {
    let serviceAccount;
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    } else {
      const serviceAccountPath = path.join(process.cwd(), 'functions', 'serviceAccountKey.json');
      serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
    }
    initializeApp({ credential: cert(serviceAccount) });
  }

  const db = getFirestore();
  
  const tracksSnap = await db.collection("tracks").get();
  // Ne retourner que les champs simples nécessaires pour éviter les erreurs de sérialisation Next.js (ex: Timestamps)
  const tracks = tracksSnap.docs.map((doc: any) => {
    const data = doc.data();
    return {
      userId: data.userId || null,
      url: data.url || null,
      coverUrl: data.coverUrl || null
    };
  });
  
  const usersSnap = await db.collection("users").get();
  const users = usersSnap.docs.map((doc: any) => {
    const data = doc.data();
    return {
      id: doc.id,
      displayName: data.displayName || null,
      photoURL: data.photoURL || null
    };
  });
  
  return { tracks, users };
}
