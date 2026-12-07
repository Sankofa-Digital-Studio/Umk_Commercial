import React, { useState, useRef } from "react";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Shuffle,
  Repeat,
  Heart,
  Search,
  Volume2,
  VolumeX,
  BookOpen,
  ListMusic,
  DownloadCloud,
} from "lucide-react";

export interface WellOfChristKingsmenPlayerProps {
  onUnlockSafeHaven: () => void;
  onDuressTrigger?: () => void;
}

interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  genre: "Worship" | "Kingsmen" | "Gospel" | "Sermons";
  coverGradient: string;
}

const KINGSMEN_PLAYLIST: AudioTrack[] = [
  {
    id: "track-1",
    title: "Living Water at Dawn (Psalms 23)",
    artist: "Well of Christ · Kingsmen Choir",
    album: "Kingdom Manual Sessions Vol. 1",
    duration: "06:14",
    genre: "Kingsmen",
    coverGradient: "from-amber-500 via-yellow-600 to-slate-900",
  },
  {
    id: "track-2",
    title: "Siyabonga Baba (Praise Refrain)",
    artist: "Soweto Kingdom Gospel Choir",
    album: "Izwi Laphakade",
    duration: "05:32",
    genre: "Gospel",
    coverGradient: "from-sky-500 via-indigo-700 to-slate-950",
  },
  {
    id: "track-3",
    title: "Courage of the Watchman (Audio Devotion)",
    artist: "Elder T. Mokoena",
    album: "Kingsmen Brotherhood Notes",
    duration: "07:18",
    genre: "Sermons",
    coverGradient: "from-amber-400 via-amber-700 to-slate-950",
  },
  {
    id: "track-4",
    title: "Modimo O Re Bolokile (Evening Hymn)",
    artist: "Free State Worship Collective",
    album: "Sanctuary Acoustic",
    duration: "04:45",
    genre: "Worship",
    coverGradient: "from-emerald-500 via-teal-700 to-slate-950",
  },
  {
    id: "track-5",
    title: "Stillness Beside the Well",
    artist: "Kingsmen Instrumental Ensemble",
    album: "Midnight Prayer Watch",
    duration: "08:42",
    genre: "Kingsmen",
    coverGradient: "from-yellow-400 via-amber-600 to-slate-900",
  },
];

export const WellOfChristKingsmenPlayer: React.FC<WellOfChristKingsmenPlayerProps> = ({
  onUnlockSafeHaven,
  onDuressTrigger,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(false);
  const [isRepeat, setIsRepeat] = useState<boolean>(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set(["track-1"]));
  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const [progressSec, setProgressSec] = useState<number>(145);

  const tapTimesRef = useRef<number[]>([]);
  const heartPressTimerRef = useRef<number | null>(null);

  const currentTrack = KINGSMEN_PLAYLIST[currentTrackIndex];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = searchQuery.trim();

    if (clean === "8426") {
      onUnlockSafeHaven();
      return;
    }

    if (clean === "9999") {
      if (onDuressTrigger) {
        onDuressTrigger();
      }
      setSearchFeedback("Loading offline audio cache for sermon channel #9999...");
      setTimeout(() => setSearchFeedback(null), 3000);
      setSearchQuery("");
      return;
    }

    if (clean.length > 0) {
      const matchIndex = KINGSMEN_PLAYLIST.findIndex(
        (t) =>
          t.title.toLowerCase().includes(clean.toLowerCase()) ||
          t.artist.toLowerCase().includes(clean.toLowerCase()) ||
          t.genre.toLowerCase().includes(clean.toLowerCase())
      );
      if (matchIndex !== -1) {
        setCurrentTrackIndex(matchIndex);
        setIsPlaying(true);
        setSearchFeedback(`Playing: ${KINGSMEN_PLAYLIST[matchIndex].title}`);
      } else {
        setSearchFeedback(`Searching Well of Christ library for "${clean}"...`);
      }
      setTimeout(() => setSearchFeedback(null), 3000);
    }
  };

  const handleAlbumArtClick = () => {
    const now = Date.now();
    tapTimesRef.current = [...tapTimesRef.current.filter((t) => now - t < 800), now];
    if (tapTimesRef.current.length >= 3) {
      tapTimesRef.current = [];
      onUnlockSafeHaven();
    }
  };

  const handleHeartPointerDown = () => {
    heartPressTimerRef.current = window.setTimeout(() => {
      if (onDuressTrigger) {
        onDuressTrigger();
      }
      setSearchFeedback("Added to Offline Kingdom Favorites");
      setTimeout(() => setSearchFeedback(null), 2500);
    }, 3500);
  };

  const handleHeartPointerUp = () => {
    if (heartPressTimerRef.current) {
      clearTimeout(heartPressTimerRef.current);
      heartPressTimerRef.current = null;
    }
  };

  const toggleFavorite = (trackId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(trackId)) next.delete(trackId);
      else next.add(trackId);
      return next;
    });
  };

  const handleNextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % KINGSMEN_PLAYLIST.length);
    setProgressSec(0);
    setIsPlaying(true);
  };

  const handlePrevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + KINGSMEN_PLAYLIST.length) % KINGSMEN_PLAYLIST.length);
    setProgressSec(0);
    setIsPlaying(true);
  };

  const filteredTracks =
    selectedGenre === "All"
      ? KINGSMEN_PLAYLIST
      : KINGSMEN_PLAYLIST.filter((t) => t.genre === selectedGenre);

  return (
    <div
      data-testid="well-of-christ-player-facade"
      className="min-h-screen bg-[#020617] text-slate-100 flex flex-col justify-between max-w-md mx-auto select-none border-x border-slate-800/80 font-sans pb-6"
    >
      {/* Royal Obsidian Header */}
      <header className="bg-slate-950/95 backdrop-blur-md border-b border-amber-500/20 p-4 sticky top-0 z-40 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-400">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-wide text-white flex items-center gap-1.5">
                <span>WELL OF CHRIST</span>
                <span className="text-[9px] bg-amber-500/20 text-amber-300 font-mono font-bold px-1.5 py-0.5 rounded border border-amber-500/30">
                  KINGSMEN
                </span>
              </h1>
              <span className="text-[10px] text-amber-200/70 block font-mono">
                Kingsmen Player • Kingdom Fellowship Audio
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] bg-slate-900 px-2.5 py-1 rounded-full text-amber-200 border border-amber-500/25">
            <DownloadCloud className="w-3 h-3 text-amber-400" aria-hidden="true" />
            <span>Offline Library</span>
          </div>
        </div>

        {/* Search Bar with Covert PIN Entry */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search worship, Kingsmen hymns, sermons..."
            aria-label="Search music catalog"
            className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-9 pr-12 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" aria-hidden="true" />
          {searchQuery && (
            <button
              type="submit"
              className="absolute right-2.5 top-2 text-[11px] font-bold text-amber-400 hover:text-amber-300"
            >
              Go
            </button>
          )}
        </form>

        {searchFeedback && (
          <div className="text-[11px] text-amber-300 bg-amber-950/50 border border-amber-700/50 p-2 rounded-lg text-center font-mono">
            {searchFeedback}
          </div>
        )}
      </header>

      {/* Main Audio Player View */}
      <main className="p-4 flex-1 space-y-4 overflow-y-auto">
        <div className="relative bg-gradient-to-b from-slate-900 via-slate-950 to-[#020617] rounded-2xl p-5 border border-amber-500/20 shadow-xl overflow-hidden text-center">
          <div
            data-testid="album-art-sensor"
            onClick={handleAlbumArtClick}
            className="relative mx-auto w-48 h-48 rounded-2xl shadow-2xl cursor-pointer group transition-transform active:scale-95 flex items-center justify-center overflow-hidden border-2 border-amber-500/30"
            title="Album Artwork"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${currentTrack.coverGradient} opacity-90`} />
            <div
              className={`w-36 h-36 rounded-full border-4 border-slate-950/80 bg-slate-950/90 flex items-center justify-center shadow-inner ${
                isPlaying ? "animate-spin motion-reduce:animate-none" : ""
              }`}
              style={{ animationDuration: "7s" }}
            >
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center border-2 border-white/20">
                <div className="w-3.5 h-3.5 rounded-full bg-slate-950" />
              </div>
            </div>
            <div className="absolute bottom-2 right-2 text-[9px] bg-slate-950/85 text-amber-300 px-2 py-0.5 rounded-md font-mono border border-amber-500/30">
              {currentTrack.genre}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="text-left flex-1 min-w-0 pr-2">
              <h2 className="text-sm font-bold text-white truncate">{currentTrack.title}</h2>
              <p className="text-xs text-amber-200/80 truncate">{currentTrack.artist}</p>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">{currentTrack.album}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                className="p-2.5 min-w-[44px] min-h-[44px] rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 flex items-center justify-center"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-amber-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                data-testid="favorite-heart-button"
                onClick={() => toggleFavorite(currentTrack.id)}
                onPointerDown={handleHeartPointerDown}
                onPointerUp={handleHeartPointerUp}
                onPointerLeave={handleHeartPointerUp}
                aria-label={favorites.has(currentTrack.id) ? "Unlike track" : "Like track"}
                className="p-2.5 min-w-[44px] min-h-[44px] rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 transition-colors flex items-center justify-center"
              >
                <Heart
                  className={`w-4 h-4 ${
                    favorites.has(currentTrack.id) ? "fill-amber-400 text-amber-400" : "text-slate-400"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Scrubber & Waveform */}
          <div className="mt-4 space-y-1.5">
            <div className="h-6 flex items-center justify-center gap-1 px-4 py-1">
              {[18, 32, 45, 20, 60, 80, 50, 30, 70, 95, 65, 40, 25, 55, 75, 45, 30, 20].map(
                (height, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full bg-amber-400 transition-all duration-150 ${
                      isPlaying ? "opacity-90" : "opacity-30"
                    }`}
                    style={{
                      height: isPlaying ? `${Math.max(12, height * (i % 2 === 0 ? 1 : 0.8))}%` : "20%",
                    }}
                  />
                )
              )}
            </div>

            <input
              type="range"
              min={0}
              max={300}
              value={progressSec}
              onChange={(e) => setProgressSec(Number(e.target.value))}
              aria-label="Track progress slider"
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />

            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
              <span>02:25</span>
              <button
                type="button"
                data-testid="secret-scrubber-timestamp"
                onClick={onUnlockSafeHaven}
                className="hover:text-amber-300 transition-colors"
                title="Total track duration"
              >
                {currentTrack.duration}
              </button>
            </div>
          </div>

          {/* Playback Controls */}
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setIsShuffle(!isShuffle)}
              aria-label="Toggle shuffle"
              className={`p-2 min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center transition-colors ${
                isShuffle ? "text-amber-400" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handlePrevTrack}
              aria-label="Previous track"
              className="p-2.5 min-w-[44px] min-h-[44px] rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-colors"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              data-testid="play-pause-button"
              onClick={() => setIsPlaying(!isPlaying)}
              aria-label={isPlaying ? "Pause music" : "Play music"}
              className="p-4 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold shadow-lg shadow-amber-500/25 transition-transform active:scale-95"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-slate-950" />
              ) : (
                <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleNextTrack}
              aria-label="Next track"
              className="p-2.5 min-w-[44px] min-h-[44px] rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-colors"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsRepeat(!isRepeat)}
              aria-label="Toggle repeat"
              className={`p-2 min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center transition-colors ${
                isRepeat ? "text-amber-400" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Repeat className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          {["All", "Kingsmen", "Worship", "Gospel", "Sermons"].map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => setSelectedGenre(genre)}
              className={`px-3 py-1.5 min-h-[36px] rounded-full font-medium transition-colors shrink-0 text-xs ${
                selectedGenre === genre
                  ? "bg-amber-400 text-slate-950 font-bold"
                  : "bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
              }`}
            >
              {genre}
            </button>
          ))}
        </div>

        {/* Playlist Queue */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            <span className="flex items-center gap-1.5">
              <ListMusic className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>Kingsmen Fellowship Queue</span>
            </span>
            <span className="font-mono text-[10px]">{filteredTracks.length} Audio Files</span>
          </div>

          <div className="space-y-1.5">
            {filteredTracks.map((track, idx) => {
              const isSelected = KINGSMEN_PLAYLIST[currentTrackIndex].id === track.id;
              return (
                <button
                  type="button"
                  key={track.id}
                  onClick={() => {
                    const globalIdx = KINGSMEN_PLAYLIST.findIndex((t) => t.id === track.id);
                    if (globalIdx !== -1) setCurrentTrackIndex(globalIdx);
                    setIsPlaying(true);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors text-xs ${
                    isSelected
                      ? "bg-amber-950/35 border-amber-500/50 text-white"
                      : "bg-slate-900/80 hover:bg-slate-800/80 border-slate-800 text-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <span className="text-[10px] font-mono text-slate-500 w-4 text-center">
                      {idx + 1}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${track.coverGradient} flex items-center justify-center shrink-0`}
                    >
                      {isSelected && isPlaying ? (
                        <div className="w-2.5 h-2.5 rounded-full bg-white animate-ping motion-reduce:animate-none" />
                      ) : (
                        <Play className="w-3 h-3 text-white fill-white ml-0.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate text-xs">{track.title}</div>
                      <div className="text-[10px] text-slate-400 truncate">{track.artist}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 shrink-0">{track.duration}</span>
                </button>
              );
            })}
          </div>
        </div>
      </main>

      <footer className="p-3 border-t border-slate-900 text-center text-[10px] text-slate-500">
        Well of Christ • Kingsmen Player v2.6.2
      </footer>
    </div>
  );
};

export default WellOfChristKingsmenPlayer;
