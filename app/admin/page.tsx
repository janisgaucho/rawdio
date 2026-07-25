import React from "react";
import { ShieldAlert } from "lucide-react";
import AdminStats from "./AdminStats";
import { listFiles } from "@/app/(main)/actions/storage";

function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export default async function AdminDashboard() {
  // RÉCUPÉRATION & CALCUL DES STATS CÔTÉ SERVEUR
  const files = await listFiles();
  const audioCount = files.filter((f: any) => f.category === "audio").length;
  const imageCount = files.filter((f: any) => f.category === "image").length;
  const totalSize = files.reduce((acc: number, file: any) => acc + file.size, 0);
  const recentFiles = files
    .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const storageLimitBytes = 10 * 1024 * 1024 * 1024; // 10 GB

  const storageStats = {
    storageUsed: formatBytes(totalSize),
    storageLimit: "10 GB",
    storagePercentage: (totalSize / storageLimitBytes) * 100,
    audioCount,
    imageCount,
    recentFiles,
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 text-white bg-[#0a0a0c]">
      {/* Le composant client reçoit les stats pré-calculées */}
      <AdminStats storageStats={storageStats} />
    </div>
  );
}