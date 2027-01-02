import React, { useRef, useState, useEffect } from 'react';
import ReactPlayer from 'react-player';

const isSafeVideoUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const VideoPlayer = ({ video, onProgressUpdate }) => {
  const playerRef = useRef(null);
  const lastSentSecRef = useRef(0);
  const [playing, setPlaying] = useState(false);

  const url = video?.videoUrl;

  useEffect(() => {
    lastSentSecRef.current = 0;
    setPlaying(false);
  }, [url]);

  if (!isSafeVideoUrl(url)) {
    return (
      <div className="w-full aspect-video bg-gray-900 text-white rounded-xl flex items-center justify-center text-sm font-medium">
        {url ? 'Video source URL is invalid or unsupported.' : 'No video available'}
      </div>
    );
  }

  const handleTimeUpdate = (e) => {
    const rawTime = e?.currentTarget?.currentTime ?? playerRef.current?.currentTime ?? 0;
    const currentSec = Number(rawTime);
    if (!Number.isFinite(currentSec) || currentSec <= 0) return;

    if (onProgressUpdate && currentSec - lastSentSecRef.current >= 10) {
      lastSentSecRef.current = currentSec;
      onProgressUpdate({
        watchedDuration: currentSec,
        lastPosition: currentSec,
      });
    }
  };

  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-lg">
      <ReactPlayer
        ref={playerRef}
        src={url}
        width="100%"
        height="100%"
        controls
        controlsList="nodownload"
        playing={playing}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
      />
    </div>
  );
};

export default VideoPlayer;
