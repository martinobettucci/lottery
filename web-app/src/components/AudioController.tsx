"use client";
import { AUDIO_LAYERS } from "@/constants/audio";
import { Play, Volume2 } from "lucide-react";
import { Pause } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

interface AudioControllerProps {
  raceEnded?: boolean;
}

const AudioController = ({ raceEnded = false }) => {
  const [audioLayer, setAudioLayer] = useState(AUDIO_LAYERS.jingle);
  const [isPlaying, setIsPlaying] = useState(true);
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (!audioRef.current) return;

    if (raceEnded) {
      audioRef.current.pause();
      setAudioLayer(AUDIO_LAYERS.wow);
      audioRef.current.load();

      const playAudio = () => {
        if (audioRef.current) {
          audioRef.current
            .play()
            .catch((error) =>
              console.error("Erreur lors de la lecture:", error)
            );
        }
      };

      audioRef.current.addEventListener("canplaythrough", playAudio, {
        once: true,
      });

      return () => {
        if (audioRef.current) {
          audioRef.current.removeEventListener("canplaythrough", playAudio);
        }
      };
    }
  }, [raceEnded]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  return (
    <div className="absolute top-0 right-50 w-48 flex items-center gap-4 p-2 rounded-lg shadow-sm z-50">
      <button
        onClick={togglePlay}
        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? (
          <Pause className="w-6 h-6 text-gray-700" />
        ) : (
          <Play className="w-6 h-6 text-gray-700" />
        )}
      </button>

      <div className="flex items-center gap-2">
        <Volume2 className="w-5 h-5 text-gray-700" />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={handleVolumeChange}
          className="w-24 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
      </div>

      <audio ref={audioRef} className="hidden" autoPlay loop={!raceEnded}>
        <source src={audioLayer} type="audio/mpeg" />
      </audio>
    </div>
  );
};

export default AudioController;
