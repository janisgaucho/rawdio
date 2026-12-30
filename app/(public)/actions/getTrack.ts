"use server";

import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';
import { Track } from '@/components/audio/AudioContext';

function getFirebaseAdmin() {
  if (getApps().length === 0) {
    let serviceAccount;
    
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    } else {
      const serviceAccountPath = path.join(process.cwd(), 'functions', 'serviceAccountKey.json');
      serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
    }

    initializeApp({
      credential: cert(serviceAccount)
    });
  }
}

export async function getPublicTrack(id: string): Promise<Track | null> {
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    const docRef = db.collection('tracks').doc(id);
    const docSnap = await docRef.get();
    
    if (docSnap.exists) {
      const data = docSnap.data();
      // Serialization pour éviter les erreurs avec Next.js Server Actions (ex: Firestore Timestamps)
      return JSON.parse(JSON.stringify({ id: docSnap.id, ...data })) as Track;
    }
    return null;
  } catch (error) {
    console.error("Erreur lors de la récupération du morceau public via Admin:", error);
    return null;
  }
}

export async function incrementTrackPlays(trackId: string): Promise<void> {
  if (!trackId) return;
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    await db.collection('tracks').doc(trackId).update({
      plays: FieldValue.increment(1),
    });
  } catch (error) {
    console.error("Erreur lors de l'incrémentation du compteur de lectures:", error);
  }
}

export async function incrementFanlinkViews(slug: string): Promise<void> {
  if (!slug) return;
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    await db.collection('fanlinks').doc(slug).update({
      views: FieldValue.increment(1),
    });
  } catch (error) {
    console.error("Erreur lors de l'incrémentation des vues du fanlink:", error);
  }
}
