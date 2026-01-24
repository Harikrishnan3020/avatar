import { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import TextInput from './components/TextInput';
import Actions from './components/Actions';
import AvatarPreview from './components/AvatarPreview';
import Footer from './components/Footer';
import { SignLanguageProcessor } from './lib/SignLanguageProcessor';
import { SignDefinition } from './lib/types';

function App() {
  const [theme, setTheme] = useState('dark');
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerated, setIsGenerated] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState('Hello');
  const [language, setLanguage] = useState('ASL');
  const [signSequence, setSignSequence] = useState<SignDefinition[]>([]);

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  // Auto-generate on load for debugging
  useEffect(() => {
    handleGenerate();
  }, []);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleTextChange = (newText: string) => {
    setText(newText);
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
  };

  const handleGenerate = () => {
    console.log(`Generating avatar for text: "${text}" in language: ${language}`);
    setIsLoading(true);
    setIsGenerated(false);
    setError(null);

    try {
      const processor = new SignLanguageProcessor(language);
      const signs = processor.process(text);
      setSignSequence(signs);
      console.log("Generated Signs:", signs);

      // Simulate processing delay
      setTimeout(() => {
        setIsLoading(false);
        setIsGenerated(true);
        setError(null);
      }, 1000);
    } catch (e) {
      console.error(e);
      setError("Failed to generate signs.");
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      <Header />
      <main className="main-content">
        <div className="left-panel">
          <TextInput onTextChange={handleTextChange} onLanguageChange={handleLanguageChange} />
          <Actions onGenerate={handleGenerate} />
        </div>
        <div className="right-panel">
          <AvatarPreview isLoading={isLoading} isGenerated={isGenerated} error={error} signSequence={signSequence} />
        </div>
      </main>
      <Footer />
      <button onClick={toggleTheme} style={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 1000 }}>
        Toggle Theme
      </button>
    </div>
  )
}

export default App