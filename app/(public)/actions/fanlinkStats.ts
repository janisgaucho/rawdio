"use server";

import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore, FieldValue, FieldPath } from "firebase-admin/firestore";
import { headers } from "next/headers";
import fs from "fs";
import path from "path";

function getFirebaseAdmin() {
  if (getApps().length === 0) {
    let serviceAccount;

    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    } else {
      const serviceAccountPath = path.join(process.cwd(), "functions", "serviceAccountKey.json");
      serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
    }

    initializeApp({
      credential: cert(serviceAccount),
    });
  }
}

function normalizeTrafficSource(rawReferrer?: string | null, utmSource?: string | null): string {
  if (utmSource && utmSource.trim()) {
    const cleanUtm = utmSource.trim().toLowerCase();
    if (cleanUtm.includes("insta") || cleanUtm === "ig") return "Instagram";
    if (cleanUtm.includes("tiktok")) return "TikTok";
    if (cleanUtm.includes("youtube") || cleanUtm === "yt") return "YouTube";
    if (cleanUtm.includes("twitter") || cleanUtm === "x") return "X (Twitter)";
    if (cleanUtm.includes("facebook") || cleanUtm === "fb") return "Facebook";
    if (cleanUtm.includes("snap")) return "Snapchat";
    if (cleanUtm.includes("whatsapp")) return "WhatsApp";
    if (cleanUtm.includes("discord")) return "Discord";
    if (cleanUtm.includes("linkedin")) return "LinkedIn";
    return utmSource.trim().slice(0, 40);
  }

  if (!rawReferrer || !rawReferrer.trim()) {
    return "Accès direct";
  }

  try {
    const url = new URL(rawReferrer);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");

    if (!host || host === "localhost" || host === "127.0.0.1" || host.endsWith("rawdio.fr")) {
      return "Accès direct";
    }
    if (host.includes("instagram.com")) return "Instagram";
    if (host.includes("tiktok.com")) return "TikTok";
    if (host.includes("youtube.com") || host === "youtu.be") return "YouTube";
    if (host.includes("twitter.com") || host === "t.co" || host === "x.com") return "X (Twitter)";
    if (host.includes("facebook.com") || host === "fb.me") return "Facebook";
    if (host.includes("snapchat.com")) return "Snapchat";
    if (host.includes("linkedin.com") || host === "lnkd.in") return "LinkedIn";
    if (host.includes("whatsapp.com")) return "WhatsApp";
    if (host.includes("discord.com") || host === "discord.gg") return "Discord";
    if (host.includes("spotify.com")) return "Spotify";
    if (host.includes("google.")) return "Google";

    return host.slice(0, 50);
  } catch {
    return "Accès direct";
  }
}

function decodeGeoHeader(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase() === "unknown") return null;
  try {
    return decodeURIComponent(trimmed).slice(0, 60);
  } catch {
    return trimmed.slice(0, 60);
  }
}

export async function trackFanlinkView(
  slug: string,
  clientReferrer?: string | null,
  utmSource?: string | null
): Promise<void> {
  if (!slug) return;
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    const reqHeaders = await headers();

    const source = normalizeTrafficSource(
      clientReferrer || reqHeaders.get("referer"),
      utmSource
    );

    const countryRaw = reqHeaders.get("x-vercel-ip-country") || reqHeaders.get("cf-ipcountry");
    const country = countryRaw && /^[A-Z]{2}$/i.test(countryRaw.trim())
      ? countryRaw.trim().toUpperCase()
      : null;

    const city = decodeGeoHeader(reqHeaders.get("x-vercel-ip-city"));

    const docRef = db.collection("fanlinks").doc(slug);
    const updates: [FieldPath | string, unknown][] = [
      ["views", FieldValue.increment(1)],
      [new FieldPath("referrers", source), FieldValue.increment(1)],
    ];

    if (country) {
      updates.push([new FieldPath("countries", country), FieldValue.increment(1)]);
    }
    if (city) {
      updates.push([new FieldPath("cities", city), FieldValue.increment(1)]);
    }

    const [firstField, firstValue, ...rest] = updates.flat();
    await docRef.update(firstField as FieldPath | string, firstValue, ...rest);
  } catch (error) {
    console.error("Erreur lors du tracking de vue du fanlink:", error);
  }
}

export async function trackFanlinkClick(slug: string, platform: string): Promise<void> {
  if (!slug || !platform) return;
  try {
    getFirebaseAdmin();
    const db = getFirestore();
    const cleanPlatform = platform.trim().slice(0, 40);
    if (!cleanPlatform) return;

    await db
      .collection("fanlinks")
      .doc(slug)
      .update(
        "totalClicks",
        FieldValue.increment(1),
        new FieldPath("clicksByPlatform", cleanPlatform),
        FieldValue.increment(1)
      );
  } catch (error) {
    console.error("Erreur lors du tracking de clic du fanlink:", error);
  }
}

