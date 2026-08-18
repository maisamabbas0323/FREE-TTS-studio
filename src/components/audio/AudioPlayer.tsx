/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Download, Disc, Trash2 } from 'lucide-react';

interface AudioPlayerProps {
  audioUrl: string | null;
  title?: string;
  metadata?: string;
  isStale?: boolean;
  autoPlay?: boolean;
  defaultSpeed?: number;
  onDelete?: () => void;
  onRegenerate?: () => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  audioUrl,
  title = 'Generated Audio',
  metadata = '',
  isStale = false,
  autoPlay = false,
  defaultSpeed = 1.0,
  onDelete,
  onRegenerate
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(defaultSpeed);
  const [showSpeedSelector, setShowSpeedSelector] = useState(false);

  const [playbackError, setPlaybackError] = useState<string | null>(null);

  // Generate standard decorative heights for our cinematic sound wave
  const waveBarsCount = 60;
  const waveHeights = useRef<number[]>(
    Array.from({ length: waveBarsCount }, () => Math.floor(Math.random() * 24) + 6)
  );

  // Reset states when audioUrl changes
  useEffect(() => {
    setPlaybackError(null);
    if (audioRef.current) {
      audioRef.current.load();
      setIsPlaying(false);
      setCurrentTime(0);
      setPlaybackSpeed(defaultSpeed);
      if (audioRef.current) {
        audioRef.current.playbackRate = defaultSpeed;
      }
      
      // Auto-play if configured
      if (autoPlay && audioUrl) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setIsPlaying(true))
            .catch((e) => console.log('Autoplay was prevented by browser:', e));
        }
      }
    }
  }, [audioUrl, autoPlay, defaultSpeed]);

  // Sync volume state
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Handle time update
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      const d = audioRef.current.duration;
      if (d && d !== Infinity && !isNaN(d) && d !== duration) {
        setDuration(d);
      }
    }
  };

  // Handle loaded metadata
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      const d = audioRef.current.duration;
      if (d && d !== Infinity && !isNaN(d)) {
        setDuration(d);
      }
    }
  };

  // Handle duration changes as audio streams/buffers
  const handleDurationChange = () => {
    if (audioRef.current) {
      const d = audioRef.current.duration;
      if (d && d !== Infinity && !isNaN(d)) {
        setDuration(d);
      }
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleAudioError = (e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
    const target = e.currentTarget;
    console.warn('Audio playback error encountered:', target.error);
    setIsPlaying(false);
    setPlaybackError('The audio track format could not be played by your browser. Click "Regenerate Speech" to re-synthesize.');
  };

  // Play / Pause toggle
  const togglePlay = () => {
    if (!audioUrl || !audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.warn('Audio playback catch error:', err);
          setIsPlaying(false);
          setPlaybackError('Unable to start audio playback. Please check audio device or click "Regenerate".');
        });
    }
  };

  // Skip backwards 10s
  const skipBackward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
    }
  };

  // Skip forwards 10s
  const skipForward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(duration, audioRef.current.currentTime + 10);
    }
  };

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Seek timeline click
  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || duration === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const newPercentage = clickX / width;
    const newTime = newPercentage * duration;
    
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Volume slider change
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (val > 0) setIsMuted(false);
  };

  // Change playback rate
  const handleSpeedChange = (speedVal: number) => {
    setPlaybackSpeed(speedVal);
    if (audioRef.current) {
      audioRef.current.playbackRate = speedVal;
    }
    setShowSpeedSelector(false);
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex flex-col gap-2 w-full">
      {playbackError && (
        <div className="px-4 py-2 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-between gap-3 text-xs text-rose-300">
          <span>{playbackError}</span>
          {onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 rounded-xl text-[11px] font-semibold transition-colors shrink-0 cursor-pointer"
            >
              Regenerate
            </button>
          )}
        </div>
      )}
      <div className="glass rounded-3xl p-4 flex flex-col md:flex-row items-center gap-4 md:gap-6 w-full">
        {/* Invisible HTML5 Audio Tag */}
        {audioUrl && (
          <audio
            ref={audioRef}
            src={audioUrl}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onDurationChange={handleDurationChange}
            onEnded={handleAudioEnded}
            onError={handleAudioError}
          />
        )}

      {/* Left Block - Player controls and Metadata */}
      <div className="flex items-center gap-4 w-full md:w-auto md:border-r border-white/10 md:pr-6 justify-between md:justify-start">
        <button
          onClick={togglePlay}
          disabled={!audioUrl}
          type="button"
          className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-white transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="h-5 w-5 fill-current text-white" />
          ) : (
            <Play className="h-5 w-5 fill-current text-white ml-0.5" />
          )}
        </button>
        <div className="min-w-0 flex-grow md:flex-grow-0 flex flex-col justify-center">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-white tracking-wide truncate max-w-[220px]">
              {title}
            </span>
            {isStale && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[9px] font-mono font-bold uppercase shrink-0">
                Outdated
              </span>
            )}
          </div>
          <div className="text-[10px] text-emerald-400/90 font-mono tracking-wide mt-0.5 truncate max-w-[280px]">
            {metadata || 'High Fidelity Audio'}
          </div>
          {isStale && (
            <div className="text-[9px] text-amber-400/70 mt-0.5 font-medium truncate max-w-[280px]">
              Settings changed — click 'Generate Speech' to apply
            </div>
          )}
        </div>
      </div>

      {/* Center Block - Interactive sound timeline & Progress */}
      <div className="flex-1 flex flex-col gap-2 w-full">
        <div className="flex justify-between items-center px-1">
          <span className="text-[10px] font-mono text-white/40">{formatTime(currentTime)}</span>
          
          {/* Subtle decoration wave in center */}
          <div className="flex gap-[2px] h-3 items-end opacity-20">
            <div className="w-[1.5px] bg-white h-1.5"></div>
            <div className="w-[1.5px] bg-white h-3"></div>
            <div className="w-[1.5px] bg-white h-2"></div>
            <div className="w-[1.5px] bg-white h-4"></div>
            <div className="w-[1.5px] bg-white h-1"></div>
            <div className="w-[1.5px] bg-white h-2.5"></div>
          </div>
          
          <span className="text-[10px] font-mono text-white/40">{formatTime(duration)}</span>
        </div>

        {/* Clickable progress seek bar */}
        <div
          onClick={handleTimelineClick}
          className={`h-2 w-full bg-white/5 rounded-full overflow-hidden cursor-pointer relative ${
            !audioUrl ? 'opacity-30 cursor-not-allowed' : ''
          }`}
        >
          <div
            className="h-full bg-white rounded-full transition-all duration-100"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Right Block - speed, volume, and download triggers */}
      <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto md:pl-6 md:border-l border-white/10">
        {/* Speed Option */}
        <div className="relative">
          <button
            onClick={() => audioUrl && setShowSpeedSelector(!showSpeedSelector)}
            disabled={!audioUrl}
            type="button"
            className="px-3 py-1.5 bg-white/5 text-xs font-semibold text-white/70 rounded-xl hover:text-white hover:bg-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {playbackSpeed.toFixed(2)}x
          </button>
          {showSpeedSelector && (
            <div className="absolute bottom-10 right-0 w-24 bg-[#121212] border border-white/10 rounded-2xl shadow-2xl z-50 p-1.5 backdrop-blur-md">
              {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((speedVal) => (
                <button
                  key={speedVal}
                  onClick={() => handleSpeedChange(speedVal)}
                  type="button"
                  className={`w-full text-center px-2 py-1.5 text-xs rounded-lg transition-colors hover:bg-white/5 ${
                    playbackSpeed === speedVal ? 'text-white font-bold' : 'text-white/45'
                  }`}
                >
                  {speedVal.toFixed(2)}x
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Volume */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => audioUrl && setIsMuted(!isMuted)}
            disabled={!audioUrl}
            type="button"
            className="p-1.5 text-white/40 hover:text-white transition-colors disabled:opacity-30"
          >
            {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            disabled={!audioUrl}
            className="w-16 h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-white disabled:opacity-30"
            title="Volume Slider"
          />
        </div>

        {/* Download */}
        <a
          href={audioUrl || undefined}
          download={`sonora-speech-${Date.now()}.mp3`}
          onClick={(e) => {
            if (!audioUrl) e.preventDefault();
          }}
          className={`p-2 text-white/40 hover:text-white transition-colors ${
            !audioUrl ? 'opacity-30 cursor-not-allowed' : ''
          }`}
          title="Download Audio"
        >
          <Download className="h-4.5 w-4.5" />
        </a>

        {/* Delete Active Track */}
        {onDelete && (
          <button
            onClick={() => {
              if (audioUrl) {
                onDelete();
              }
            }}
            disabled={!audioUrl}
            className={`p-2 text-white/40 hover:text-rose-500 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed`}
            title="Delete Audio from Player"
            type="button"
          >
            <Trash2 className="h-4.5 w-4.5" />
          </button>
        )}
      </div>
    </div>
  </div>
);
};
