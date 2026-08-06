"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import WaveSurfer from "wavesurfer.js";
import { Play, Pause, Volume2, VolumeX, SkipBack, SkipForward, Repeat, Shuffle, AlertCircle, Music } from "lucide-react";
import { useAudio } from "./AudioContext";
import Link from "next/link";

export default function Player() {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoop, setIsLoop] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { currentTrack, playlist, playTrack, isPlaying, setIsPlaying, wavesurferRef } = useAudio();

  // Initialisation du moteur audio
  useEffect(() => {
    if (!containerRef.current) return;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "#525252",
      progressColor: "#ededed",
      cursorColor: "transparent",
      barWidth: 3,
      barGap: 3,
      height: 40,
      barRadius: 3,
      normalize: true,
    });

    wavesurfer.current = ws;
    wavesurferRef.current = ws;

    ws.setVolume(volume);

    ws.on("play", () => setIsPlaying(true));
    ws.on("pause", () => setIsPlaying(false));

    return () => ws.destroy();
  }, []);

  // Chargement de la piste quand elle change
  useEffect(() => {
    if (currentTrack && wavesurfer.current) {
      setError(null);
      wavesurfer.current.stop();

      const onReady = () => wavesurfer.current?.play();
      const onError = (err: any) => {
        console.error("Erreur lecture audio (Vérifiez URL/CORS):", err);
        setError("Erreur de lecture");
      };

      const readySub = wavesurfer.current.on("ready", onReady);
      const errorSub = wavesurfer.current.on("error", onError);

      let audioUrl = currentTrack.url;
      if (audioUrl.startsWith('/')) {
        const r2Domain = process.env.NEXT_PUBLIC_R2_DOMAIN;
        if (r2Domain) {
          audioUrl = `${r2Domain.replace(/\/$/, '')}${audioUrl}`;
        } else {
          console.error("⚠️ URL relative détectée mais NEXT_PUBLIC_R2_DOMAIN est manquant dans le .env !");
          setError("Config R2 manquante");
          return;
        }
      }

      wavesurfer.current.load(audioUrl);

      return () => {
        if (typeof readySub === 'function') readySub();
        else wavesurfer.current?.un("ready", onReady);

        if (typeof errorSub === 'function') errorSub();
        else wavesurfer.current?.un("error", onError);
      };
    }
  }, [currentTrack]);

  // Gestion de la navigation
  const handleNext = useCallback(() => {
    if (!currentTrack || playlist.length === 0) return;

    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * playlist.length);
      playTrack(playlist[randomIndex]);
    } else {
      const currentIndex = playlist.findIndex(t => t.id === currentTrack.id);
      const nextIndex = (currentIndex + 1) % playlist.length;
      playTrack(playlist[nextIndex]);
    }
  }, [currentTrack, playlist, isShuffle, playTrack]);

  const handlePrev = useCallback(() => {
    if (!currentTrack || playlist.length === 0) return;

    if (wavesurfer.current && wavesurfer.current.getCurrentTime() > 3) {
      wavesurfer.current.seekTo(0);
      wavesurfer.current.play();
      return;
    }

    const currentIndex = playlist.findIndex(t => t.id === currentTrack.id);
    const prevIndex = (currentIndex - 1 + playlist.length) % playlist.length;
    playTrack(playlist[prevIndex]);
  }, [currentTrack, playlist, playTrack]);

  // Fin du morceau
  useEffect(() => {
    if (!wavesurfer.current) return;

    const onFinish = () => {
      if (isLoop) {
        wavesurfer.current?.seekTo(0);
        wavesurfer.current?.play();
      } else {
        handleNext();
      }
    };

    wavesurfer.current.un("finish", onFinish);
    wavesurfer.current.on("finish", onFinish);

    return () => { wavesurfer.current?.un("finish", onFinish); };
  }, [isLoop, handleNext]);

  const togglePlay = () => {
    if (currentTrack) wavesurfer.current?.playPause();
  };

  const toggleMute = () => {
    if (!wavesurfer.current) return;
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    wavesurfer.current.setMuted(newMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (wavesurfer.current) {
      wavesurfer.current.setVolume(newVolume);
      if (isMuted && newVolume > 0) {
        setIsMuted(false);
        wavesurfer.current.setMuted(false);
      }
    }
  };

  return (
    <div className="w-full h-full flex flex-col md:flex-row md:items-center justify-between px-2 py-3 md:py-0 md:px-6 md:gap-4">

      {/* --- WAVEFORM (Visible partout : En haut sur mobile, au milieu sur desktop) --- */}
      <div
        ref={containerRef}
        className={`hidden md:block w-full md:flex-1 order-1 md:order-2 opacity-80 hover:opacity-100 transition-all duration-300 cursor-pointer overflow-hidden px-4 md:px-0 ${currentTrack ? 'h-10 mt-1 mb-2' : 'h-0'} md:h-12 md:mt-0 md:mb-0`}
      />

      {/* --- BLOC MOBILE --- */}
      <div className="w-full flex items-center justify-between md:hidden order-2 px-1 gap-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-md bg-zinc-800 flex-shrink-0 flex items-center justify-center overflow-hidden">
            {currentTrack?.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={currentTrack.coverUrl} alt={currentTrack.title} className="w-full h-full object-cover" />
            ) : (
              <Music size={20} className="text-zinc-500" />
            )}
          </div>
          <div className="flex flex-col overflow-hidden min-w-0">
            <span className="text-sm font-bold truncate text-white pr-2">
              {currentTrack ? (
                <Link href={`/track/${currentTrack.id}`} className="hover:underline hover:text-zinc-200 transition-colors cursor-pointer">
                  {currentTrack.title}
                </Link>
              ) : (
                "Aucune lecture"
              )}
            </span>
            <span className="text-xs text-gray-400 truncate">
              {currentTrack
                ? ((currentTrack.interprete && currentTrack.interprete !== '-') || (currentTrack.beatmaker && currentTrack.beatmaker !== '-')) ? (currentTrack.interprete || currentTrack.beatmaker) : "Artiste inconnu"
                : "Sélectionne une piste"}
            </span>
          </div>
        </div>
        <button
          onClick={togglePlay}
          disabled={!currentTrack}
          className={`w-10 h-10 flex items-center justify-center shrink-0 rounded-full transition ${currentTrack ? 'bg-white text-black hover:scale-105' : 'bg-[#222] text-gray-500 cursor-not-allowed'}`}
        >
          {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
        </button>
      </div>

      {/* --- BLOC DESKTOP --- */}
      <div className="hidden md:flex items-center gap-4 min-w-max order-1 md:order-1">
        {/* Cover Desktop */}
        <div className="w-14 h-14 bg-zinc-800 rounded-md shrink-0 flex items-center justify-center overflow-hidden">
          {currentTrack?.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={currentTrack.coverUrl} alt={currentTrack.title} className="w-full h-full object-cover" />
          ) : <Music size={28} className="text-zinc-500" />}
        </div>
        {/* Infos Desktop */}
        <div className="flex flex-col justify-center overflow-hidden w-32 xl:w-48 border-r">
          <span className="text-sm font-bold text-white truncate">
            {currentTrack ? (
              <Link href={`/track/${currentTrack.id}`} className="hover:underline hover:text-zinc-200 transition-colors cursor-pointer">
                {currentTrack.title}
              </Link>
            ) : (
              "Aucune lecture"
            )}
          </span>
          <span className="text-xs text-gray-400 truncate">{error ? <span className="text-red-400 flex items-center gap-1"><AlertCircle size={12} /> {error}</span> : (currentTrack ? (currentTrack.interprete || currentTrack.beatmaker) : "Sélectionne une piste")}</span>
        </div>
        {/* Contrôles Desktop */}
        <div className="flex items-center gap-3 mx-4">
          <button onClick={() => setIsShuffle(!isShuffle)} className={`cursor-pointer hover:text-white transition ${isShuffle ? 'text-green-400' : 'text-zinc-600'}`} title="Aléatoire"><Shuffle size={16} /></button>
          <button onClick={handlePrev} className="cursor-pointer text-zinc-400 hover:text-white transition" title="Précédent"><SkipBack size={20} fill="currentColor" /></button>
          <button onClick={togglePlay} disabled={!currentTrack} className={`cursor-pointer w-10 h-10 flex items-center justify-center rounded-full transition ${currentTrack ? 'bg-white text-black' : 'bg-[#222] text-gray-500 cursor-not-allowed'}`}>{isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}</button>
          <button onClick={handleNext} className="cursor-pointer text-zinc-400 hover:text-white transition" title="Suivant"><SkipForward size={20} fill="currentColor" /></button>
          <button onClick={() => setIsLoop(!isLoop)} className={`cursor-pointer hover:text-white transition ${isLoop ? 'text-green-400' : 'text-zinc-600'}`} title="En boucle"><Repeat size={16} /></button>
        </div>
      </div>

      {/* --- VOLUME DESKTOP --- */}
      <div className="hidden md:flex items-center gap-3 text-gray-400 min-w-32 justify-end order-3 md:order-3">
        <button onClick={toggleMute} className="cursor-pointer hover:text-white transition">
          {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={isMuted ? 0 : volume}
          onChange={handleVolumeChange}
          className="w-20 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white hover:accent-gray-200"
          style={{
            background: `linear-gradient(to right, white ${isMuted ? 0 : volume * 100}%, #3f3f46 ${isMuted ? 0 : volume * 100}%)`
          }}
        />
      </div>

    </div>
  );
}