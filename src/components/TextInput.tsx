import React, { useState } from 'react';
import './TextInput.css';

interface TextInputProps {
  onTextChange: (text: string) => void;
  onLanguageChange: (language: string) => void;
}

const TextInput: React.FC<TextInputProps> = ({ onTextChange, onLanguageChange }) => {
  const [text, setText] = useState('');
  const [language, setLanguage] = useState('ASL');

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    onTextChange(e.target.value);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value);
    onLanguageChange(e.target.value);
  };

  return (
    <div className="text-input-container glass-panel">
      <div className="text-input-header">
        <label htmlFor="text-input">Your Text</label>
        <div className="language-selector-wrapper">
          <select id="language-selector" className="language-selector" value={language} onChange={handleLanguageChange}>
            <option value="ASL">ASL</option>
            <option value="ISL">ISL</option>
            <option value="BSL">BSL</option>
            <option value="JSL">JSL</option>
          </select>
        </div>
      </div>
      <textarea
        id="text-input"
        className="text-input-area"
        placeholder="Enter text to translate into sign language..."
        value={text}
        onChange={handleTextChange}
      ></textarea>
    </div>
  );
};

export default TextInput;