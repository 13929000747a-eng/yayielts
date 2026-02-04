import { useState, useEffect, useRef } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import { Slider } from "./ui/slider";
import { Music, Play, Pause, ExternalLink, Volume2, Star, Clock, Users, SkipBack, SkipForward, VolumeX } from "lucide-react";

interface Song {
  id: string;
  title: string;
  artist: string;
  genre: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  practiceAreas: string[];
  lyrics: string;
  spotifyUrl?: string;
  youtubeUrl?: string;
  audioUrl?: string;
  pronunciation: {
    focusWords: string[];
    rhythmPattern: string;
    speechRate: 'slow' | 'medium' | 'fast';
  };
  ieltsRelevance: {
    vocabulary: string[];
    topics: string[];
    expressions: string[];
  };
  popularity: number;
  duration: string;
  lyricTimestamps?: {
    time: number;
    text: string;
  }[];
}



const SAMPLE_SONGS: Song[] = [
  {
    id: "1",
    title: "Imagine",
    artist: "John Lennon",
    genre: "Pop/Rock",
    difficulty: "intermediate",
    practiceAreas: ["Clear pronunciation", "Connected speech", "Emotional expression"],
    lyrics: "Imagine there's no heaven\nIt's easy if you try\nNo hell below us\nAbove us only sky\nImagine all the people living for today...",
    pronunciation: {
      focusWords: ["imagine", "heaven", "people", "living"],
      rhythmPattern: "Slow and contemplative",
      speechRate: "slow"
    },
    ieltsRelevance: {
      vocabulary: ["imagine", "society", "peace", "harmony", "dreams"],
      topics: ["Society", "Dreams", "Philosophy", "Peace"],
      expressions: ["living for today", "imagine all the people"]
    },
    popularity: 95,
    duration: "3:03",
    youtubeUrl: "https://www.youtube.com/watch?v=YkgkThdzX-8",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", // Demo audio URL
    lyricTimestamps: [
      { time: 0, text: "Imagine there's no heaven" },
      { time: 4, text: "It's easy if you try" },
      { time: 8, text: "No hell below us" },
      { time: 12, text: "Above us only sky" },
      { time: 16, text: "Imagine all the people living for today..." }
    ]
  },
  {
    id: "2",
    title: "Count on Me",
    artist: "Bruno Mars",
    genre: "Pop",
    difficulty: "beginner",
    practiceAreas: ["Simple vocabulary", "Clear articulation", "Friendship expressions"],
    lyrics: "If you ever find yourself stuck in the middle of the sea\nI'll sail the world to find you\nIf you ever find yourself lost in the dark and you can't see\nI'll be the light to guide you...",
    pronunciation: {
      focusWords: ["count", "friend", "always", "there"],
      rhythmPattern: "Upbeat and cheerful",
      speechRate: "medium"
    },
    ieltsRelevance: {
      vocabulary: ["friendship", "support", "loyalty", "promise", "help"],
      topics: ["Friendship", "Relationships", "Support", "Trust"],
      expressions: ["count on me", "be there for you", "find yourself"]
    },
    popularity: 88,
    duration: "3:17",
    youtubeUrl: "https://www.youtube.com/watch?v=1q-1-YaNGNg",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", // Demo audio URL
    lyricTimestamps: [
      { time: 0, text: "If you ever find yourself stuck in the middle of the sea" },
      { time: 6, text: "I'll sail the world to find you" },
      { time: 10, text: "If you ever find yourself lost in the dark and you can't see" },
      { time: 16, text: "I'll be the light to guide you..." }
    ]
  },
  {
    id: "3",
    title: "What a Wonderful World",
    artist: "Louis Armstrong",
    genre: "Jazz",
    difficulty: "intermediate",
    practiceAreas: ["Descriptive language", "Emotional tone", "Nature vocabulary"],
    lyrics: "I see trees of green, red roses too\nI see them bloom for me and you\nAnd I think to myself\nWhat a wonderful world...",
    pronunciation: {
      focusWords: ["wonderful", "beautiful", "colors", "nature"],
      rhythmPattern: "Gentle and flowing",
      speechRate: "slow"
    },
    ieltsRelevance: {
      vocabulary: ["nature", "beauty", "colors", "world", "environment"],
      topics: ["Nature", "Environment", "Beauty", "World"],
      expressions: ["what a wonderful world", "think to myself"]
    },
    popularity: 92,
    duration: "2:20",
    youtubeUrl: "https://www.youtube.com/watch?v=CWzrABouyeE",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", // Demo audio URL
    lyricTimestamps: [
      { time: 0, text: "I see trees of green, red roses too" },
      { time: 4, text: "I see them bloom for me and you" },
      { time: 8, text: "And I think to myself" },
      { time: 12, text: "What a wonderful world..." }
    ]
  },
  {
    id: "4",
    title: "Perfect",
    artist: "Ed Sheeran",
    genre: "Pop",
    difficulty: "intermediate",
    practiceAreas: ["Romance vocabulary", "Descriptive language", "Emotional expression"],
    lyrics: "I found a love for me\nDarling, just dive right in and follow my lead\nWell, I found a girl, beautiful and sweet\nOh, I never knew you were the someone waiting for me...",
    pronunciation: {
      focusWords: ["perfect", "beautiful", "dancing", "love"],
      rhythmPattern: "Romantic and flowing",
      speechRate: "medium"
    },
    ieltsRelevance: {
      vocabulary: ["love", "relationship", "beauty", "perfect", "future"],
      topics: ["Love", "Relationships", "Future Plans", "Emotions"],
      expressions: ["dive right in", "follow my lead", "waiting for me"]
    },
    popularity: 96,
    duration: "4:23",
    youtubeUrl: "https://www.youtube.com/watch?v=2Vv-BfVoq4g",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", // Demo audio URL
    lyricTimestamps: [
      { time: 0, text: "I found a love for me" },
      { time: 3, text: "Darling, just dive right in and follow my lead" },
      { time: 8, text: "Well, I found a girl, beautiful and sweet" },
      { time: 12, text: "Oh, I never knew you were the someone waiting for me..." }
    ]
  },
  {
    id: "5",
    title: "Don't Stop Believin'",
    artist: "Journey",
    genre: "Rock",
    difficulty: "advanced",
    practiceAreas: ["Motivation vocabulary", "Strong rhythm", "Powerful delivery"],
    lyrics: "Just a small town girl, livin' in a lonely world\nShe took the midnight train goin' anywhere\nJust a city boy, born and raised in South Detroit\nHe took the midnight train goin' anywhere...",
    pronunciation: {
      focusWords: ["believin'", "journey", "dreams", "anywhere"],
      rhythmPattern: "Strong and energetic",
      speechRate: "fast"
    },
    ieltsRelevance: {
      vocabulary: ["dreams", "journey", "ambition", "perseverance", "hope"],
      topics: ["Dreams", "Ambition", "Travel", "Life Journey", "Hope"],
      expressions: ["don't stop believin'", "small town girl", "goin' anywhere"]
    },
    popularity: 94,
    duration: "4:11",
    youtubeUrl: "https://www.youtube.com/watch?v=1k8craCGpgs",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3", // Demo audio URL
    lyricTimestamps: [
      { time: 0, text: "Just a small town girl, livin' in a lonely world" },
      { time: 5, text: "She took the midnight train goin' anywhere" },
      { time: 10, text: "Just a city boy, born and raised in South Detroit" },
      { time: 15, text: "He took the midnight train goin' anywhere..." }
    ]
  }
];

interface SongRecommendationProps {
  userResponse?: string;
  topic?: string;
  difficulty?: string;
  studentProfile?: any;
  accessToken?: string | null;
  onSongSelect?: (song: Song) => void;
}

export function SongRecommendation({ userResponse, topic, difficulty, studentProfile, accessToken, onSongSelect }: SongRecommendationProps) {
  const [recommendedSongs, setRecommendedSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [showLyrics, setShowLyrics] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playingSongId, setPlayingSongId] = useState<string | null>(null);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    generateRecommendations();
  }, [userResponse, topic, difficulty, studentProfile, accessToken]);

  const generateRecommendations = async () => {
    if (!accessToken) {
      // Fallback to sample songs if no access token
      setRecommendedSongs(SAMPLE_SONGS.slice(0, 3));
      return;
    }

    setIsLoading(true);
    try {
      const practiceAreas = determinePracticeAreas(userResponse, difficulty);
      const difficultyLevel = mapDifficulty(difficulty);

      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/recommend-songs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          studentResponse: userResponse || '',
          practiceAreas,
          difficultyLevel,
          count: 3
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setRecommendedSongs(data.recommendations || []);
      } else {
        // Fallback to sample songs on error
        setRecommendedSongs(SAMPLE_SONGS.slice(0, 3));
      }
    } catch (error) {
      console.error('Failed to get song recommendations:', error);
      // Fallback to sample songs on error
      setRecommendedSongs(SAMPLE_SONGS.slice(0, 3));
    } finally {
      setIsLoading(false);
    }
  };

  const determinePracticeAreas = (response: string | undefined, difficulty: string | undefined): string[] => {
    const areas = ['pronunciation', 'vocabulary'];
    
    if (response) {
      const wordCount = response.split(/\s+/).length;
      if (wordCount < 30) {
        areas.push('fluency', 'elaboration');
      }
      
      const complexWords = response.match(/\b\w{7,}\b/g) || [];
      if (complexWords.length < 3) {
        areas.push('advanced vocabulary');
      }
    }
    
    if (difficulty === 'hard' || difficulty === 'advanced') {
      areas.push('complex structures', 'abstract topics');
    }
    
    return areas;
  };

  const mapDifficulty = (difficulty: string | undefined): string => {
    const difficultyMap: { [key: string]: string } = {
      'easy': 'beginner',
      'medium': 'intermediate', 
      'hard': 'advanced'
    };
    return difficulty ? (difficultyMap[difficulty] || difficulty) : 'intermediate';
  };

  const handleSongSelect = (song: Song) => {
    setSelectedSong(song);
    onSongSelect?.(song);
  };

  const handlePlayPause = (song: Song) => {
    if (!audioRef.current) return;

    if (playingSongId === song.id && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (playingSongId !== song.id) {
        audioRef.current.src = song.audioUrl || '';
        setPlayingSongId(song.id);
        setCurrentTime(0);
        setCurrentLyricIndex(0);
      }
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    
    const time = audioRef.current.currentTime;
    setCurrentTime(time);

    // Update current lyric based on timestamp
    if (selectedSong?.lyricTimestamps) {
      const currentIndex = selectedSong.lyricTimestamps.findIndex((lyric, index) => {
        const nextLyric = selectedSong.lyricTimestamps![index + 1];
        return time >= lyric.time && (!nextLyric || time < nextLyric.time);
      });
      if (currentIndex !== -1 && currentIndex !== currentLyricIndex) {
        setCurrentLyricIndex(currentIndex);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (newTime: number[]) => {
    if (audioRef.current) {
      audioRef.current.currentTime = newTime[0];
      setCurrentTime(newTime[0]);
    }
  };

  const handleVolumeChange = (newVolume: number[]) => {
    const vol = newVolume[0];
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (recommendedSongs.length === 0) {
    return null;
  }

  return (
    <>
      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
          setCurrentLyricIndex(0);
        }}
        preload="metadata"
      />
      
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Music className="w-4 h-4" />
            Recommended Songs for Practice
          </CardTitle>
        </CardHeader>
      <CardContent className="h-[500px]">
        <ScrollArea className="h-full pr-4">
          <div className="space-y-3">
        {recommendedSongs.map((song) => (
          <div key={song.id} className="border rounded-lg p-3 space-y-2">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="font-medium text-sm">{song.title}</h4>
                <p className="text-xs text-muted-foreground">{song.artist}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Badge className={getDifficultyColor(song.difficulty)} size="sm">
                    {song.difficulty}
                  </Badge>
                  <Badge variant="outline" size="sm">
                    {song.genre}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="w-3 h-3 fill-current" />
                {song.popularity}
              </div>
            </div>

            <div className="space-y-2">
              <div>
                <p className="text-xs font-medium">Practice Focus:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {song.practiceAreas.slice(0, 2).map((area) => (
                    <Badge key={area} variant="secondary" size="sm" className="text-xs">
                      {area}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium">IELTS Vocabulary:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {song.ieltsRelevance.vocabulary.slice(0, 3).map((word) => (
                    <Badge key={word} variant="outline" size="sm" className="text-xs">
                      {word}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              {song.audioUrl && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handlePlayPause(song)}
                  className="flex items-center gap-1"
                >
                  {playingSongId === song.id && isPlaying ? 
                    <Pause className="w-3 h-3" /> : 
                    <Play className="w-3 h-3" />
                  }
                  {playingSongId === song.id && isPlaying ? 'Pause' : 'Play'}
                </Button>
              )}
              
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Volume2 className="w-3 h-3 mr-1" />
                    View Lyrics
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh]">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Music className="w-5 h-5" />
                      {song.title} - {song.artist}
                    </DialogTitle>
                    <DialogDescription>
                      Practice your IELTS speaking skills with this {song.difficulty} level song
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Badge className={getDifficultyColor(song.difficulty)}>
                        {song.difficulty}
                      </Badge>
                      <Badge variant="outline">{song.pronunciation.speechRate} pace</Badge>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {song.duration}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Practice Focus Words:</h4>
                      <div className="flex flex-wrap gap-1">
                        {song.pronunciation.focusWords.map((word) => (
                          <Badge key={word} variant="secondary">
                            {word}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Audio Player */}
                    {song.audioUrl && (
                      <div className="space-y-3">
                        <h4 className="font-medium">Audio Player:</h4>
                        <div className="bg-muted p-4 rounded-lg space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                onClick={() => handlePlayPause(song)}
                                className="w-10 h-10 rounded-full p-0"
                              >
                                {playingSongId === song.id && isPlaying ? 
                                  <Pause className="w-4 h-4" /> : 
                                  <Play className="w-4 h-4" />
                                }
                              </Button>
                              <div className="text-sm">
                                <div className="font-medium">{formatTime(currentTime)} / {formatTime(duration)}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                              <Slider
                                value={[volume]}
                                onValueChange={handleVolumeChange}
                                max={1}
                                step={0.1}
                                className="w-20"
                              />
                            </div>
                          </div>
                          <Slider
                            value={[currentTime]}
                            onValueChange={handleSeek}
                            max={duration || 100}
                            step={1}
                            className="w-full"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <h4 className="font-medium mb-2">Lyrics with Timestamps:</h4>
                      <ScrollArea className="h-60 w-full rounded-md border p-4">
                        {song.lyricTimestamps ? (
                          <div className="space-y-2">
                            {song.lyricTimestamps.map((lyric, index) => (
                              <div
                                key={index}
                                className={`p-2 rounded cursor-pointer transition-colors ${
                                  playingSongId === song.id && currentLyricIndex === index
                                    ? 'bg-primary text-primary-foreground'
                                    : 'hover:bg-muted'
                                }`}
                                onClick={() => {
                                  if (audioRef.current) {
                                    audioRef.current.currentTime = lyric.time;
                                    setCurrentTime(lyric.time);
                                  }
                                }}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-mono w-12 opacity-70">
                                    {formatTime(lyric.time)}
                                  </span>
                                  <span className="text-sm">{lyric.text}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="whitespace-pre-line text-sm">
                            {song.lyrics}
                          </div>
                        )}
                      </ScrollArea>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">IELTS Expressions:</h4>
                      <div className="space-y-1">
                        {song.ieltsRelevance.expressions.map((expression, index) => (
                          <div key={index} className="text-sm bg-muted p-2 rounded">
                            "{expression}"
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {song.youtubeUrl && (
                        <Button asChild variant="outline">
                          <a href={song.youtubeUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Listen on YouTube
                          </a>
                        </Button>
                      )}
                      <Button onClick={() => handleSongSelect(song)}>
                        <Play className="w-4 h-4 mr-2" />
                        Practice with This Song
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {song.youtubeUrl && (
                <Button asChild variant="outline" size="sm">
                  <a href={song.youtubeUrl} target="_blank" rel="noopener noreferrer">
                    <Play className="w-3 h-3 mr-1" />
                    Play
                  </a>
                </Button>
              )}
            </div>
          </div>
        ))}

        <div className="text-xs text-muted-foreground mt-3 p-2 bg-muted rounded">
          <p className="font-medium mb-1">💡 Practice Tips:</p>
          <ul className="space-y-1">
            <li>• Listen to the song first to understand the rhythm</li>
            <li>• Focus on clear pronunciation of key words</li>
            <li>• Practice speaking along with the music</li>
            <li>• Use the vocabulary in your own IELTS responses</li>
          </ul>
        </div>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
    </>
  );
}