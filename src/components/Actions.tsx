import React from 'react';
import './Actions.css';

interface ActionsProps {
  onGenerate: () => void;
}

const Actions: React.FC<ActionsProps> = ({ onGenerate }) => {
  return (
    <div className="actions-container">
      <button className="generate-button" onClick={onGenerate}>
        Generate Sign Language
        <span className="glow"></span>
      </button>
      <div className="export-buttons">
        <button className="export-button">Download Video</button>
        <button className="export-button">Download GIF</button>
      </div>
    </div>
  );
};

export default Actions;