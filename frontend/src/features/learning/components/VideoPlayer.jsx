import React, { useRef, useState, useEffect } from 'react';
import ReactPlayer from 'react-player';
import apiClient from '../../../services/apiClient';

const VideoPlayer = ({ video, lessonId, onProgressUpdate }) => {
  const playerRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [playedSeconds, setPlayedSeconds] = useState(0);

  
  let url = video?.videoUrl;
  if (!url) return <div className="w-full aspect-video bg-gray-900 text-white flex items-center justify-center">No video available</div>;

  const handleProgress = (state) => {
    setPlayedSeconds(state.playedSeconds);
    
    if (Math.floor(state.playedSeconds) % 10 === 0 && onProgressUpdate) {
      onProgressUpdate({
        watchedDuration: state.playedSeconds,
        lastPosition: state.playedSeconds
      });
    }
  };

  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-lg">
      <ReactPlayer
        ref={playerRef}
        url={url}
        width="100%"
        height="100%"
        controls
        playing={playing}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onProgress={handleProgress}
        config={{
          file: {
            attributes: {
              controlsList: 'nodownload'
            }
          }
        }}
      />
    </div>
  );
};

export default VideoPlayer;
