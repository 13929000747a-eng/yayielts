import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Slider } from "./ui/slider";
import { ScrollArea } from "./ui/scroll-area";
import { toast } from "sonner@2.0.3";
import { 
  Mic, 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  Volume2, 
  VolumeX,
  Rewind,
  FastForward,
  Download,
  Settings,
  CheckCircle,
  Clock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StudentProfile {
  name: string;
  age: string;
  gender: string;
  occupation: string;
  hometown: string;
  interests: string[];
  personality: string[];
  studyGoals: string;
  targetScore: string;
}

interface ShadowingPracticeProps {
  accessToken: string | null;
  studentProfile: StudentProfile | null;
}

interface ShadowingContent {
  id: string;
  title: string;
  description: string;
  text: string;
  audioUrl: string;
  accent: 'british' | 'american' | 'australian';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  category: 'conversation' | 'lecture' | 'monologue' | 'interview' | 'presentation';
  transcript: TranscriptSegment[];
  practiceCount: number;
  lastPracticed?: string;
}

interface TranscriptSegment {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  phonetic?: string;
  stressPattern?: number[];
}

interface ShadowingSession {
  id: string;
  contentId: string;
  recordingUrl?: string;
  score: number;
  feedback: string;
  practiceType: 'listen-only' | 'shadowing' | 'recording';
  timestamp: string;
  completionRate: number;
}

export function ShadowingPractice({ accessToken, studentProfile }: ShadowingPracticeProps) {
  const [contents, setContents] = useState<ShadowingContent[]>([]);
  const [selectedContent, setSelectedContent] = useState<ShadowingContent | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(100);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [currentSegment, setCurrentSegment] = useState<TranscriptSegment | null>(null);
  const [practiceMode, setPracticeMode] = useState<'listen' | 'shadow' | 'record'>('listen');
  const [showTranscript, setShowTranscript] = useState(true);
  const [showPhonetics, setShowPhonetics] = useState(false);
  const [filterAccent, setFilterAccent] = useState<string>("all");
  const [filterDifficulty, setFilterDifficulty] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [session, setSession] = useState<ShadowingSession | null>(null);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (accessToken) {
      loadShadowingContents();
    }
  }, [accessToken]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      setCurrentTime(audio.currentTime);
      updateCurrentSegment(audio.currentTime);
    };

    const updateDuration = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [selectedContent]);

  const loadShadowingContents = async () => {
    if (!accessToken) return;
    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/shadowing-practice/contents`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setContents(data.contents || []);
      }
    } catch (error) {
      console.error("Failed to load shadowing contents:", error);
      toast.error("Failed to load content");
    }
  };

  const updateCurrentSegment = (time: number) => {
    if (!selectedContent) return;
    
    const segment = selectedContent.transcript.find(
      seg => time >= seg.startTime && time <= seg.endTime
    );
    setCurrentSegment(segment || null);
  };

  const playPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const seek = (time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const changeVolume = (newVolume: number[]) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const vol = newVolume[0];
    audio.volume = vol / 100;
    setVolume(vol);
  };

  const changePlaybackRate = (rate: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.playbackRate = rate;
    setPlaybackRate(rate);
  };

  const skipTime = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
    seek(newTime);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast.success("Recording started");
    } catch (error) {
      console.error("Failed to start recording:", error);
      toast.error("Failed to start recording");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.success("Recording stopped");
    }
  };

  const submitShadowingSession = async () => {
    if (!selectedContent || !accessToken) return;

    const completionRate = duration > 0 ? (currentTime / duration) * 100 : 0;
    
    try {
      const formData = new FormData();
      formData.append('contentId', selectedContent.id);
      formData.append('practiceType', practiceMode);
      formData.append('completionRate', completionRate.toString());
      formData.append('playbackRate', playbackRate.toString());
      
      if (recordedBlob) {
        formData.append('recording', recordedBlob, 'shadowing-recording.webm');
      }

      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/shadowing-practice/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setSession(data.session);
        
        // Update content usage
        setContents(prev => prev.map(content => 
          content.id === selectedContent.id 
            ? {
                ...content,
                practiceCount: content.practiceCount + 1,
                lastPracticed: new Date().toISOString()
              }
            : content
        ));
        
        toast.success("Session completed!");
      }
    } catch (error) {
      console.error("Failed to submit session:", error);
      toast.error("Failed to submit session");
    }
  };

  const downloadRecording = () => {
    if (!recordedBlob) return;
    
    const url = URL.createObjectURL(recordedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shadowing-${selectedContent?.title || 'recording'}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const filteredContents = contents.filter(content => {
    const accentMatch = filterAccent === "all" || content.accent === filterAccent;
    const difficultyMatch = filterDifficulty === "all" || content.difficulty === filterDifficulty;
    const categoryMatch = filterCategory === "all" || content.category === filterCategory;
    return accentMatch && difficultyMatch && categoryMatch;
  });

  const getAccentFlag = (accent: string) => {
    switch (accent) {
      case 'british': return '🇬🇧';
      case 'american': return '🇺🇸';
      case 'australian': return '🇦🇺';
      default: return '🌍';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!accessToken) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent className="text-center">
          <p className="text-muted-foreground">Please sign in to access shadowing practice</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="h-full flex gap-4">
      {/* Content Library */}
      <div className="w-1/3 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mic className="w-5 h-5" />
              Shadowing Content
            </CardTitle>
            <div className="space-y-2">
              <Select value={filterAccent} onValueChange={setFilterAccent}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by Accent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Accents</SelectItem>
                  <SelectItem value="british">🇬🇧 British</SelectItem>
                  <SelectItem value="american">🇺🇸 American</SelectItem>
                  <SelectItem value="australian">🇦🇺 Australian</SelectItem>
                </SelectContent>
              </Select>
              
              <div className="flex gap-2">
                <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="conversation">Conversation</SelectItem>
                    <SelectItem value="lecture">Lecture</SelectItem>
                    <SelectItem value="monologue">Monologue</SelectItem>
                    <SelectItem value="interview">Interview</SelectItem>
                    <SelectItem value="presentation">Presentation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {filteredContents.map((content) => (
                  <Card 
                    key={content.id} 
                    className={`p-3 cursor-pointer hover:bg-muted/50 ${
                      selectedContent?.id === content.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setSelectedContent(content)}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span>{getAccentFlag(content.accent)}</span>
                          <Badge className={getDifficultyColor(content.difficulty)}>
                            {content.difficulty}
                          </Badge>
                        </div>
                        <Badge variant="outline">{content.category}</Badge>
                      </div>
                      <h4 className="font-medium">{content.title}</h4>
                      <p className="text-sm text-muted-foreground">{content.description}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{formatTime(content.duration)}</span>
                        <span>Practiced: {content.practiceCount} times</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Practice Area */}
      <div className="flex-1 space-y-4">
        {selectedContent ? (
          <>
            {/* Audio Player */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{selectedContent.title}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{getAccentFlag(selectedContent.accent)}</span>
                    <Badge className={getDifficultyColor(selectedContent.difficulty)}>
                      {selectedContent.difficulty}
                    </Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <audio
                    ref={audioRef}
                    src={selectedContent.audioUrl}
                    preload="metadata"
                  />
                  
                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <Progress 
                      value={duration > 0 ? (currentTime / duration) * 100 : 0}
                      className="w-full cursor-pointer"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const percentage = x / rect.width;
                        seek(percentage * duration);
                      }}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{formatTime(currentTime)}</span>
                      <span>{formatTime(duration)}</span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => skipTime(-10)}
                      >
                        <Rewind className="w-4 h-4" />
                      </Button>
                      
                      <Button onClick={playPause}>
                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => skipTime(10)}
                      >
                        <FastForward className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Volume */}
                      <div className="flex items-center gap-2">
                        {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        <Slider
                          value={[volume]}
                          onValueChange={changeVolume}
                          max={100}
                          step={1}
                          className="w-20"
                        />
                      </div>

                      {/* Speed */}
                      <Select value={playbackRate.toString()} onValueChange={(value) => changePlaybackRate(parseFloat(value))}>
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0.5">0.5x</SelectItem>
                          <SelectItem value="0.75">0.75x</SelectItem>
                          <SelectItem value="1">1x</SelectItem>
                          <SelectItem value="1.25">1.25x</SelectItem>
                          <SelectItem value="1.5">1.5x</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Practice Mode */}
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">Mode:</label>
                    <Select value={practiceMode} onValueChange={(value: any) => setPracticeMode(value)}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="listen">Listen Only</SelectItem>
                        <SelectItem value="shadow">Shadowing</SelectItem>
                        <SelectItem value="record">Record & Compare</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    {practiceMode === 'record' && (
                      <div className="flex gap-2">
                        <Button
                          variant={isRecording ? "destructive" : "outline"}
                          size="sm"
                          onClick={isRecording ? stopRecording : startRecording}
                        >
                          {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                          {isRecording ? "Stop" : "Record"}
                        </Button>
                        
                        {recordedBlob && (
                          <Button variant="outline" size="sm" onClick={downloadRecording}>
                            <Download className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Transcript */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Transcript</span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowPhonetics(!showPhonetics)}
                    >
                      <Settings className="w-4 h-4 mr-1" />
                      Phonetics
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowTranscript(!showTranscript)}
                    >
                      {showTranscript ? "Hide" : "Show"}
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              {showTranscript && (
                <CardContent>
                  <ScrollArea className="h-48">
                    <div className="space-y-2">
                      {selectedContent.transcript.map((segment) => (
                        <div
                          key={segment.id}
                          className={`p-2 rounded cursor-pointer transition-colors ${
                            currentSegment?.id === segment.id
                              ? 'bg-primary text-primary-foreground'
                              : 'hover:bg-muted'
                          }`}
                          onClick={() => seek(segment.startTime)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="text-sm">{segment.text}</p>
                              {showPhonetics && segment.phonetic && (
                                <p className="text-xs text-muted-foreground mt-1 font-mono">
                                  /{segment.phonetic}/
                                </p>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground ml-2">
                              {formatTime(segment.startTime)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              )}
            </Card>

            {/* Complete Session */}
            <Card>
              <CardContent className="pt-6">
                <Button onClick={submitShadowingSession} className="w-full">
                  Complete Session
                </Button>
              </CardContent>
            </Card>

            {/* Session Results */}
            {session && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      Session Complete
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Score:</span>
                          <Badge className="text-lg px-3 py-1">
                            {session.score}/100
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Completion:</span>
                          <span className="text-sm">{session.completionRate.toFixed(1)}%</span>
                        </div>
                      </div>
                      
                      <Progress value={session.completionRate} className="w-full" />
                      
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-sm font-medium mb-2">Feedback:</p>
                        <p className="text-sm">{session.feedback}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </>
        ) : (
          <Card className="h-full flex items-center justify-center">
            <CardContent className="text-center">
              <Mic className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">Select Content to Start</p>
              <p className="text-muted-foreground">
                Choose shadowing content to begin your pronunciation practice
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}