import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, Volume2, Music, Disc } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Track {
  title: string;
  artist: string;
  url: string;
}

const PLAYLIST: Track[] = [
  {
    title: "Sweet Sister's Serenade",
    artist: "Acoustic Piano & Soft Strings",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    title: "Golden Birthday Breeze",
    artist: "Lo-Fi Vintage Guitar",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    title: "Celestial Memory Dance",
    artist: "Warm Dreamy Ambient Piano",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const track = PLAYLIST[currentTrackIndex];

  // Initialize and sync audio ref
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = new Audio(track.url);
      audioRef.current.volume = volume;
      audioRef.current.loop = true;
      
      if (isPlaying) {
        audioRef.current.play().catch(err => {
          console.log("Audio play prevented by browser autoplay policy:", err);
          setIsPlaying(false);
        });
      }
    } else {
      audioRef.current = new Audio(track.url);
      audioRef.current.volume = volume;
      audioRef.current.loop = true;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [currentTrackIndex]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(err => {
        console.log("Autoplay block:", err);
      });
      setIsPlaying(true);
    }
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % PLAYLIST.length);
    setIsPlaying(true);
  };

  return (
    <div id="aesthetic-music-player" className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-4 max-w-sm w-full shadow-md">
      {/* Vinyl record spinning animation */}
      <div className="relative flex-shrink-0 w-14 h-14 bg-neutral-900 rounded-full flex items-center justify-center overflow-hidden border-2 border-amber-100 shadow">
        <motion.div
          animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
          transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {/* Vinyl grooves */}
          <div className="absolute inset-1 rounded-full border border-neutral-800 opacity-40"></div>
          <div className="absolute inset-3 rounded-full border border-neutral-800 opacity-40"></div>
          <div className="absolute inset-5 rounded-full border border-neutral-800 opacity-40"></div>
          {/* Cover Art Center */}
          <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center border-2 border-neutral-900">
            <Disc className="w-3 h-3 text-white opacity-80" />
          </div>
        </motion.div>
        {/* Arm stylus overlay */}
        <div className="absolute top-1 right-1 w-4 h-4 origin-top-right transform -rotate-12 pointer-events-none opacity-80">
          <div className="w-1 h-4 bg-pink-300 transform rotate-45 rounded"></div>
        </div>
      </div>

      {/* Track Info */}
      <div className="flex-1 min-w-0">
        <h4 className="font-sans font-black text-gray-800 text-sm truncate">{track.title}</h4>
        <p className="font-sans text-xs text-neutral-500 font-semibold truncate">{track.artist}</p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {/* Volume Button */}
        <div className="relative flex items-center">
          <button 
            id="volume-btn"
            onClick={() => setShowVolumeSlider(!showVolumeSlider)}
            className="p-2 text-neutral-600 hover:text-pink-600 transition-colors cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          
          <AnimatePresence>
            {showVolumeSlider && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 60 }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden flex items-center h-8"
              >
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-12 h-1 bg-pink-200 rounded-lg appearance-none cursor-pointer accent-pink-500"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Play/Pause Button */}
        <button
          id="play-pause-btn"
          onClick={togglePlay}
          className="p-2 bg-pink-500 hover:bg-pink-600 text-white rounded-full transition-colors shadow flex items-center justify-center cursor-pointer"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        {/* Skip Forward Button */}
        <button
          id="skip-btn"
          onClick={handleNext}
          className="p-2 text-neutral-600 hover:text-pink-600 transition-colors cursor-pointer"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
