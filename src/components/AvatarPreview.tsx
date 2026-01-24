import React from 'react';
import Avatar3D from './Avatar3D';
import './AvatarPreview.css';

interface AvatarPreviewProps {
  isLoading: boolean;
  isGenerated: boolean;
  error: string | null;
  signSequence?: any[]; // Using any for now to avoid extensive type imports in this file, or we can import SignDefinition
}

const AvatarPreview: React.FC<AvatarPreviewProps> = ({ isLoading, isGenerated, error, signSequence = [] }) => {
  return (
    <div className="avatar-preview-container glass-panel">
      <div className="avatar-display">
        {isLoading && (
          <div className="loading-animation">
            <div className="spinner"></div>
            <p>Generating Avatar...</p>
          </div>
        )}
        {!isLoading && !isGenerated && !error && (
          <div className="placeholder">
            <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zM8 14s1.5-2 4-2 4 2 4 2M9 9h.01M15 9h.01"></path>
            </svg>
            <p>Avatar will appear here</p>
          </div>
        )}
        {isGenerated && !isLoading && (
          <Avatar3D signSequence={signSequence} />
        )}
        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}
      </div>
      <div className="playback-controls">
        <button>Play</button>
        <button>Pause</button>
        <button>Replay</button>
        <div className="speed-control">
          <button>0.5x</button>
          <button className="active">1x</button>
          <button>1.25x</button>
        </div>
      </div>
    </div>
  );
};

export default AvatarPreview;