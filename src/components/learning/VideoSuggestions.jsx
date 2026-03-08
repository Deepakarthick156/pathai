import React, { useState, useEffect } from 'react';
import { getYouTubeSuggestions, searchYouTubeVideos } from '../../services/aiServices';
import './VideoSuggestions.css';

const VideoSuggestions = ({ courseName, level, topic = '' }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);

  useEffect(() => {
    loadVideos();
  }, [courseName, level, topic]);

  const loadVideos = async () => {
    setLoading(true);
    const suggestions = await getYouTubeSuggestions(courseName, level, topic);
    setVideos(suggestions);
    setLoading(false);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    const results = await searchYouTubeVideos(courseName, searchQuery, 4);
    setSearchResults(results);
    setSearching(false);
  };

  const openVideo = (videoId) => {
    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank');
  };

  const formatNumber = (num) => {
    const n = parseInt(num);
    if (isNaN(n)) return num;
    
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  if (loading) {
    return (
      <div className="videos-loading">
        <div className="loading-spinner-small"></div>
        <p>Loading recommended videos...</p>
      </div>
    );
  }

  return (
    <div className="video-suggestions">
      <h2>📺 Recommended Videos</h2>
      
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="video-search-form">
        <input
          type="text"
          placeholder="Search for specific topics (e.g., React hooks, Python basics)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="video-search-input"
        />
        <button type="submit" className="video-search-btn" disabled={searching}>
          {searching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="search-results">
          <h3>Search Results</h3>
          <div className="videos-grid search-grid">
            {searchResults.map((video) => (
              <div key={video.id} className="video-card search-card">
                <div className="video-thumbnail" onClick={() => openVideo(video.id)}>
                  <img src={video.thumbnail} alt={video.title} />
                  <span className="play-icon">▶</span>
                </div>
                <h4 title={video.title}>
                  {video.title.length > 60 ? video.title.substring(0, 60) + '...' : video.title}
                </h4>
                <p className="video-channel">{video.channel}</p>
                <button 
                  onClick={() => openVideo(video.id)} 
                  className="watch-btn small"
                >
                  Watch
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Recommendations */}
      <div className="videos-grid">
        {videos.map((video, index) => (
          <div key={video.id || index} className="video-card">
            <div className="video-thumbnail" onClick={() => openVideo(video.id)}>
              <img src={video.thumbnail} alt={video.title} />
              <span className="play-icon">▶</span>
              {video.duration && video.duration !== 'N/A' && (
                <span className="video-duration-badge">{video.duration}</span>
              )}
            </div>
            
            <h4 title={video.title}>
              {video.title.length > 70 ? video.title.substring(0, 70) + '...' : video.title}
            </h4>
            
            <p className="video-channel">{video.channel}</p>
            
            <div className="video-stats">
              {video.views && video.views !== '0' && (
                <span className="video-views">👁️ {formatNumber(video.views)} views</span>
              )}
              {video.likes && video.likes !== '0' && (
                <span className="video-likes">❤️ {formatNumber(video.likes)}</span>
              )}
            </div>
            
            {video.description && (
              <p className="video-description">
                {video.description.length > 80 
                  ? video.description.substring(0, 80) + '...' 
                  : video.description}
              </p>
            )}
            
            <button 
              onClick={() => openVideo(video.id)} 
              className="watch-btn"
            >
              Watch Now
            </button>
          </div>
        ))}
      </div>

      {/* Refresh Button */}
      <div className="videos-footer">
        <button onClick={loadVideos} className="refresh-videos-btn">
          ↻ Refresh Recommendations
        </button>
      </div>
    </div>
  );
};

export default VideoSuggestions;