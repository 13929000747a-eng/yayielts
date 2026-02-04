import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner@2.0.3';
import { Volume2, Heart, HeartIcon } from 'lucide-react';

interface InteractiveTextProps {
  text: string;
  className?: string;
  onWordFavorite?: (word: string) => void;
  favoriteWords?: Set<string>;
}

interface WordPosition {
  word: string;
  start: number;
  end: number;
  element?: HTMLSpanElement;
}

export function InteractiveText({ 
  text, 
  className = '', 
  onWordFavorite,
  favoriteWords = new Set()
}: InteractiveTextProps) {
  const [hoveredWord, setHoveredWord] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Parse text into words with positions
  const parseWords = (text: string): WordPosition[] => {
    const words: WordPosition[] = [];
    // Match words (including contractions like "don't", "it's")
    const wordRegex = /\b[\w']+\b/g;
    let match;
    
    while ((match = wordRegex.exec(text)) !== null) {
      words.push({
        word: match[0].toLowerCase(),
        start: match.index,
        end: match.index + match[0].length
      });
    }
    
    return words;
  };

  const speakWord = (word: string) => {
    if ('speechSynthesis' in window) {
      // Stop any current speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 0.9;
      
      // Use English voice for better pronunciation
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(voice => 
        voice.lang.includes('en-US') || voice.lang.includes('en-GB')
      ) || voices.find(voice => voice.lang.includes('en')) || voices[0];
      
      if (englishVoice) {
        utterance.voice = englishVoice;
      }

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => {
        setIsPlaying(false);
        toast.error('语音播放失败 / Speech playback failed');
      };

      speechRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } else {
      toast.error('您的浏览器不支持语音功能 / Speech not supported');
    }
  };

  const handleWordClick = (word: string) => {
    speakWord(word);
    // Show visual feedback
    toast.success(`🔊 "${word}"`, {
      duration: 1000,
      position: 'top-center'
    });
  };

  const handleWordDoubleClick = (word: string) => {
    if (onWordFavorite) {
      onWordFavorite(word);
      const isAlreadyFavorited = favoriteWords.has(word);
      
      if (isAlreadyFavorited) {
        toast.success(`💔 已取消收藏 "${word}" / Unfavorited "${word}"`, {
          duration: 2000
        });
      } else {
        toast.success(`💝 已收藏单词 "${word}" / Favorited "${word}"`, {
          duration: 2000
        });
      }
    }
  };

  const renderInteractiveText = () => {
    const words = parseWords(text);
    if (words.length === 0) {
      return <span>{text}</span>;
    }

    const elements: React.ReactNode[] = [];
    let currentIndex = 0;

    words.forEach((wordInfo, index) => {
      // Add text before the word
      if (wordInfo.start > currentIndex) {
        elements.push(
          <span key={`text-${index}`}>
            {text.slice(currentIndex, wordInfo.start)}
          </span>
        );
      }

      // Add the interactive word
      const originalWord = text.slice(wordInfo.start, wordInfo.end);
      const isFavorited = favoriteWords.has(wordInfo.word);
      const isHovered = hoveredWord === wordInfo.word;

      elements.push(
        <span
          key={`word-${index}`}
          className={`
            inline-block relative cursor-pointer transition-all duration-200 rounded-sm px-0.5
            ${isHovered ? 'bg-yellow-200 text-yellow-900 scale-105 shadow-sm' : ''}
            ${isFavorited ? 'text-red-500 font-medium' : ''}
            hover:bg-yellow-100 hover:text-yellow-800
          `}
          onMouseEnter={() => setHoveredWord(wordInfo.word)}
          onMouseLeave={() => setHoveredWord(null)}
          onClick={() => handleWordClick(wordInfo.word)}
          onDoubleClick={() => handleWordDoubleClick(wordInfo.word)}
          title={`单击朗读 "${originalWord}" | 双击收藏 / Click to pronounce | Double-click to favorite`}
        >
          {originalWord}
          {isFavorited && (
            <Heart className="inline-block w-3 h-3 ml-0.5 text-red-400 fill-current" />
          )}
          {isHovered && !isPlaying && (
            <Volume2 className="inline-block w-3 h-3 ml-0.5 text-blue-400 opacity-70" />
          )}
        </span>
      );

      currentIndex = wordInfo.end;
    });

    // Add remaining text after the last word
    if (currentIndex < text.length) {
      elements.push(
        <span key="text-end">
          {text.slice(currentIndex)}
        </span>
      );
    }

    return elements;
  };

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (speechRef.current) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className={`select-text ${className}`}
      style={{ userSelect: 'text' }}
    >
      {renderInteractiveText()}
    </div>
  );
}

// Hook for managing favorite words
export function useFavoriteWords() {
  const [favoriteWords, setFavoriteWords] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('psyduck_favorite_words');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const toggleFavorite = (word: string) => {
    const normalizedWord = word.toLowerCase();
    const newFavorites = new Set(favoriteWords);
    
    if (newFavorites.has(normalizedWord)) {
      newFavorites.delete(normalizedWord);
    } else {
      newFavorites.add(normalizedWord);
    }
    
    setFavoriteWords(newFavorites);
    
    // Save to localStorage
    try {
      localStorage.setItem('psyduck_favorite_words', JSON.stringify([...newFavorites]));
    } catch (error) {
      console.warn('Failed to save favorite words:', error);
    }
  };

  const getFavoriteWordsList = () => [...favoriteWords].sort();

  const clearAllFavorites = () => {
    setFavoriteWords(new Set());
    localStorage.removeItem('psyduck_favorite_words');
  };

  return {
    favoriteWords,
    toggleFavorite,
    getFavoriteWordsList,
    clearAllFavorites
  };
}