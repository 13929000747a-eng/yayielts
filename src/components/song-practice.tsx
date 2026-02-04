import { useState, useEffect, useRef } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Slider } from "./ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ScrollArea } from "./ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Play, Pause, RotateCcw, Mic, MicOff, Volume2, VolumeX, BookOpen, Target, CheckCircle, SkipBack, SkipForward } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface Song {
  id: string;
  title: string;
  artist: string;
  genre: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  practiceAreas: string[];
  lyrics: string;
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
  duration: string;
  audioUrl?: string;
  lyricTimestamps?: {
    time: number;
    text: string;
  }[];
}

interface PracticeSession {
  startTime: Date;
  completedSections: Set<number>;
  pronunciationAttempts: number;
  vocabularyLearned: Set<string>;
  expressionsPracticed: Set<string>;
}

interface SongPracticeProps {
  song: Song | null;
  isOpen: boolean;
  onClose: () => void;
  onProgressUpdate?: (progress: any) => void;
}

export function SongPractice({ song, isOpen, onClose, onProgressUpdate }: SongPracticeProps) {
  const [session, setSession] = useState<PracticeSession>({
    startTime: new Date(),
    completedSections: new Set(),
    pronunciationAttempts: 0,
    vocabularyLearned: new Set(),
    expressionsPracticed: new Set()
  });
  const [currentSection, setCurrentSection] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [practiceMode, setPracticeMode] = useState<'listen' | 'repeat' | 'vocabulary' | 'complete'>('listen');
  const [progress, setProgress] = useState(0);
  const [highlightedWords, setHighlightedWords] = useState<Set<string>>(new Set());
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(0);

  const lyricsRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const lyricsSections = song?.lyrics.split('\n').filter(line => line.trim()) || [];

  useEffect(() => {
    if (song) {
      resetSession();
    }
  }, [song]);

  useEffect(() => {
    updateProgress();
  }, [session, song]);

  const resetSession = () => {
    setSession({
      startTime: new Date(),
      completedSections: new Set(),
      pronunciationAttempts: 0,
      vocabularyLearned: new Set(),
      expressionsPracticed: new Set()
    });
    setCurrentSection(0);
    setPracticeMode('listen');
    setProgress(0);
  };

  const updateProgress = () => {
    if (!song) return;
    
    const totalSteps = lyricsSections.length + song.pronunciation.focusWords.length + song.ieltsRelevance.expressions.length;
    const completedSteps = session.completedSections.size + session.vocabularyLearned.size + session.expressionsPracticed.size;
    const newProgress = (completedSteps / totalSteps) * 100;
    
    setProgress(newProgress);
    onProgressUpdate?.({
      progress: newProgress,
      completedSections: session.completedSections.size,
      vocabularyLearned: session.vocabularyLearned.size,
      expressionsPracticed: session.expressionsPracticed.size,
      pronunciationAttempts: session.pronunciationAttempts
    });
  };

  const markSectionComplete = (sectionIndex: number) => {
    setSession(prev => ({
      ...prev,
      completedSections: new Set([...prev.completedSections, sectionIndex])
    }));
    toast.success(`Section ${sectionIndex + 1} completed!`);
  };

  const markVocabularyLearned = (word: string) => {
    setSession(prev => ({
      ...prev,
      vocabularyLearned: new Set([...prev.vocabularyLearned, word])
    }));
    setHighlightedWords(prev => new Set([...prev, word]));
    toast.success(`Vocabulary learned: "${word}"`);
  };

  const markExpressionPracticed = (expression: string) => {
    setSession(prev => ({
      ...prev,
      expressionsPracticed: new Set([...prev.expressionsPracticed, expression])
    }));
    toast.success(`Expression practiced: "${expression}"`);
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      setSession(prev => ({
        ...prev,
        pronunciationAttempts: prev.pronunciationAttempts + 1
      }));
      toast.info("Recording started - practice pronunciation!");
    } else {
      toast.success("Recording saved - great practice!");
    }
  };

  const navigateToSection = (index: number) => {
    setCurrentSection(index);
    if (lyricsRef.current) {
      const sectionElement = lyricsRef.current.children[index] as HTMLElement;
      sectionElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const renderLyricsWithHighlight = (text: string) => {
    if (!song) return text;
    
    let highlightedText = text;
    
    // Highlight focus words
    song.pronunciation.focusWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      highlightedText = highlightedText.replace(regex, `<mark class="bg-yellow-200 px-1 rounded">${word}</mark>`);
    });
    
    // Highlight learned vocabulary
    highlightedWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      highlightedText = highlightedText.replace(regex, `<mark class="bg-green-200 px-1 rounded">${word}</mark>`);
    });
    
    return highlightedText;
  };

  if (!song) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Play className="w-5 h-5" />
              Song Practice: {song.title} by {song.artist}
            </div>
            <div className="flex items-center gap-2">
              <Progress value={progress} className="w-32" />
              <Badge variant="outline">{Math.round(progress)}%</Badge>
            </div>
          </DialogTitle>
          <DialogDescription>
            Practice pronunciation, vocabulary, and expressions through interactive song learning.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={practiceMode} onValueChange={(value) => setPracticeMode(value as any)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="listen" className="flex items-center gap-1">
              <Volume2 className="w-4 h-4" />
              Listen
            </TabsTrigger>
            <TabsTrigger value="repeat" className="flex items-center gap-1">
              <Mic className="w-4 h-4" />
              Practice
            </TabsTrigger>
            <TabsTrigger value="vocabulary" className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              Vocabulary
            </TabsTrigger>
            <TabsTrigger value="complete" className="flex items-center gap-1">
              <Target className="w-4 h-4" />
              Summary
            </TabsTrigger>
          </TabsList>

          <TabsContent value="listen" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Listen & Follow Along</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2 mb-4">
                  <Badge className="bg-blue-100 text-blue-800">
                    {song.pronunciation.speechRate} pace
                  </Badge>
                  <Badge variant="outline">{song.pronunciation.rhythmPattern}</Badge>
                  <Badge variant="secondary">{song.duration}</Badge>
                </div>

                <ScrollArea className="h-64 w-full rounded-md border p-4" ref={lyricsRef}>
                  <div className="space-y-3">
                    {lyricsSections.map((line, index) => (
                      <div
                        key={index}
                        className={`p-2 rounded cursor-pointer transition-colors ${
                          index === currentSection
                            ? 'bg-primary text-primary-foreground'
                            : session.completedSections.has(index)
                            ? 'bg-green-100 text-green-800'
                            : 'hover:bg-muted'
                        }`}
                        onClick={() => navigateToSection(index)}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono w-6">{index + 1}</span>
                          <span 
                            className="flex-1"
                            dangerouslySetInnerHTML={{ __html: renderLyricsWithHighlight(line) }}
                          />
                          {session.completedSections.has(index) && (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <div className="flex gap-2">
                  <Button 
                    onClick={() => markSectionComplete(currentSection)}
                    disabled={session.completedSections.has(currentSection)}
                  >
                    {session.completedSections.has(currentSection) ? 'Completed' : 'Mark as Practiced'}
                  </Button>
                  <Button variant="outline" onClick={() => navigateToSection(Math.max(0, currentSection - 1))}>
                    Previous Line
                  </Button>
                  <Button variant="outline" onClick={() => navigateToSection(Math.min(lyricsSections.length - 1, currentSection + 1))}>
                    Next Line
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="repeat" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Pronunciation Practice</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center space-y-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-lg mb-2">Current Line:</p>
                    <p 
                      className="text-xl font-medium"
                      dangerouslySetInnerHTML={{ __html: renderLyricsWithHighlight(lyricsSections[currentSection] || '') }}
                    />
                  </div>

                  <div className="flex flex-col items-center gap-4">
                    <Button
                      size="lg"
                      onClick={toggleRecording}
                      className={isRecording ? "bg-red-500 hover:bg-red-600" : ""}
                    >
                      {isRecording ? <MicOff className="w-6 h-6 mr-2" /> : <Mic className="w-6 h-6 mr-2" />}
                      {isRecording ? 'Stop Recording' : 'Start Recording'}
                    </Button>

                    {isRecording && (
                      <div className="flex items-center gap-2 text-red-600">
                        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                        Recording your pronunciation...
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">{session.pronunciationAttempts}</p>
                      <p className="text-sm text-muted-foreground">Practice Attempts</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">{session.completedSections.size}</p>
                      <p className="text-sm text-muted-foreground">Lines Completed</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Focus Words in This Line:</h4>
                  <div className="flex flex-wrap gap-2">
                    {song.pronunciation.focusWords
                      .filter(word => lyricsSections[currentSection]?.toLowerCase().includes(word.toLowerCase()))
                      .map((word) => (
                        <Badge key={word} variant="secondary" className="text-sm">
                          {word}
                        </Badge>
                      ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="vocabulary" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">IELTS Vocabulary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {song.ieltsRelevance.vocabulary.map((word) => (
                      <div
                        key={word}
                        className={`flex items-center justify-between p-2 rounded border ${
                          session.vocabularyLearned.has(word) ? 'bg-green-50 border-green-200' : ''
                        }`}
                      >
                        <span className="font-medium">{word}</span>
                        <Button
                          size="sm"
                          variant={session.vocabularyLearned.has(word) ? "secondary" : "outline"}
                          onClick={() => markVocabularyLearned(word)}
                          disabled={session.vocabularyLearned.has(word)}
                        >
                          {session.vocabularyLearned.has(word) ? 'Learned' : 'Practice'}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Key Expressions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {song.ieltsRelevance.expressions.map((expression) => (
                      <div
                        key={expression}
                        className={`p-3 rounded border ${
                          session.expressionsPracticed.has(expression) ? 'bg-green-50 border-green-200' : ''
                        }`}
                      >
                        <p className="font-medium mb-1">"{expression}"</p>
                        <Button
                          size="sm"
                          variant={session.expressionsPracticed.has(expression) ? "secondary" : "outline"}
                          onClick={() => markExpressionPracticed(expression)}
                          disabled={session.expressionsPracticed.has(expression)}
                        >
                          {session.expressionsPracticed.has(expression) ? 'Practiced' : 'Practice'}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="complete" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Practice Session Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">{Math.round(progress)}%</p>
                    <p className="text-sm text-muted-foreground">Overall Progress</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{session.completedSections.size}</p>
                    <p className="text-sm text-muted-foreground">Lines Practiced</p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{session.vocabularyLearned.size}</p>
                    <p className="text-sm text-muted-foreground">Words Learned</p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <p className="text-2xl font-bold text-orange-600">{session.pronunciationAttempts}</p>
                    <p className="text-sm text-muted-foreground">Voice Practices</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Achievements:</h4>
                    <div className="space-y-2">
                      {progress >= 100 && (
                        <Badge className="bg-gold-100 text-gold-800">🏆 Song Master - Completed entire song!</Badge>
                      )}
                      {session.vocabularyLearned.size >= song.ieltsRelevance.vocabulary.length && (
                        <Badge className="bg-green-100 text-green-800">📚 Vocabulary Expert - Learned all words!</Badge>
                      )}
                      {session.pronunciationAttempts >= 10 && (
                        <Badge className="bg-blue-100 text-blue-800">🎤 Practice Champion - 10+ attempts!</Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={resetSession} variant="outline">
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Practice Again
                    </Button>
                    <Button onClick={onClose}>
                      Complete Session
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}