import React, { useState, useEffect, useRef } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Progress } from "./ui/progress";
import { 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  ThumbsUp, 
  ThumbsDown, 
  Users, 
  Clock,
  Volume2,
  Send,
  RefreshCw,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Award,
  FileText,
  Headphones
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { PsyduckLogo } from "./psyduck-logo";
import { PsyduckLoading, PsyduckError } from "./psyduck-states";
import { makeApiCall } from "../utils/api-config";

interface VoiceResponse {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  audioUrl: string;
  duration: number;
  transcript?: string;
  timestamp: string;
  likes: number;
  dislikes: number;
  userReaction?: 'like' | 'dislike';
  aiScore?: number;
  feedback?: string;
}

interface TopicQuestion {
  id: string;
  part: '1' | '2' | '3';
  topic: string;
  questions: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  keywords: string[];
}

interface IELTSQuestion {
  id: string;
  part: '1' | '2' | '3';
  topic: string;
  question: string;
  difficulty: 'easy' | 'medium' | 'hard';
  keywords: string[];
}

interface VoiceDiscussionProps {
  accessToken: string | null;
  selectedQuestion?: IELTSQuestion | null;
}

export function VoiceDiscussion({ accessToken, selectedQuestion }: VoiceDiscussionProps) {
  const [currentTopic, setCurrentTopic] = useState<TopicQuestion | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<VoiceResponse[]>([]);
  const [myRecording, setMyRecording] = useState<{
    blob: Blob | null;
    url: string | null;
    duration: number;
    transcript: string | null;
    isAnalyzing: boolean;
    score: number | null;
    feedback: string | null;
  }>({
    blob: null,
    url: null,
    duration: 0,
    transcript: null,
    isAnalyzing: false,
    score: null,
    feedback: null
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'most_liked'>('newest');
  const [showTranscripts, setShowTranscripts] = useState<Set<string>>(new Set());
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRefs = useRef<{ [key: string]: HTMLAudioElement }>({});

  useEffect(() => {
    if (selectedQuestion) {
      // Convert single question to topic format
      const topicFromQuestion: TopicQuestion = {
        id: selectedQuestion.id,
        part: selectedQuestion.part,
        topic: selectedQuestion.topic,
        questions: [selectedQuestion.question],
        difficulty: selectedQuestion.difficulty,
        keywords: selectedQuestion.keywords
      };
      setCurrentTopic(topicFromQuestion);
      setCurrentQuestionIndex(0);
    }
  }, [selectedQuestion]);

  useEffect(() => {
    if (currentTopic && accessToken) {
      loadDiscussionResponses();
      resetRecording();
    }
  }, [currentTopic, currentQuestionIndex, accessToken]);

  const resetRecording = () => {
    setMyRecording({
      blob: null,
      url: null,
      duration: 0,
      transcript: null,
      isAnalyzing: false,
      score: null,
      feedback: null
    });
  };

  const getCurrentQuestion = () => {
    if (!currentTopic || currentQuestionIndex >= currentTopic.questions.length) {
      return null;
    }
    return currentTopic.questions[currentQuestionIndex];
  };

  const canGoPrevious = () => currentQuestionIndex > 0;
  const canGoNext = () => currentTopic && currentQuestionIndex < currentTopic.questions.length - 1;

  const goToPreviousQuestion = () => {
    if (canGoPrevious()) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const goToNextQuestion = () => {
    if (canGoNext()) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const loadDiscussionResponses = async () => {
    if (!currentTopic || !accessToken) return;
    
    setIsLoading(true);
    
    try {
      const questionKey = `${currentTopic.id}-q${currentQuestionIndex}`;
      const response = await makeApiCall(
        `/voice-discussion/${questionKey}/responses`, 
        {}, 
        accessToken
      );
      if (response.ok) {
        const data = await response.json();
        setResponses(data.responses || []);
        console.log('✅ Discussion responses loaded');
      } else {
        throw new Error('Failed to load discussion responses');
      }
    } catch (error) {
      console.error('Failed to load discussion responses:', error);
      
      // Create mock responses for demo
      const mockResponses: VoiceResponse[] = [
        {
          id: '1',
          userId: 'user1',
          userName: 'Sarah Chen',
          audioUrl: '#',
          duration: 45,
          transcript: 'I think this topic is really interesting. In my opinion, technology has greatly changed our daily lives...',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          likes: 12,
          dislikes: 1,
          aiScore: 7.5,
          feedback: 'Good vocabulary usage and clear pronunciation. Consider adding more specific examples.'
        },
        {
          id: '2',
          userId: 'user2',
          userName: 'Mike Johnson',
          audioUrl: '#',
          duration: 38,
          transcript: 'From my experience, I would say that... well, it depends on the situation...',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          likes: 8,
          dislikes: 0,
          aiScore: 6.5,
          feedback: 'Natural speaking style. Try to be more specific and use complex sentence structures.'
        }
      ];
      setResponses(mockResponses);
      toast.info('📱 Demo mode: Showing sample responses');
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    resetRecording();
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        setMyRecording(prev => ({
          ...prev,
          blob: audioBlob,
          url: audioUrl,
          duration: recordingDuration
        }));
        
        // Analyze the recording
        await analyzeRecording(audioBlob);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);

      // Start timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

      toast.success('🎤 录音开始 Recording started!');
    } catch (error) {
      console.error('Failed to start recording:', error);
      toast.error('无法访问麦克风 Failed to access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }

      toast.success('🔄 录音完成，正在分析 Recording stopped! Analyzing...');
    }
  };

  const analyzeRecording = async (audioBlob: Blob) => {
    setMyRecording(prev => ({ ...prev, isAnalyzing: true }));
    
    try {
      // Mock analysis for demo - In real app, this would call speech-to-text and scoring APIs
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API delay
      
      const mockTranscript = "Well, I think this is a really interesting question. From my personal experience, I would say that this topic is quite relevant to our daily lives. For example, in my hometown, we often encounter situations like this...";
      const mockScore = Math.floor(Math.random() * 3) + 6; // 6.0-8.5 range
      const mockFeedback = getRandomFeedback(mockScore);
      
      setMyRecording(prev => ({
        ...prev,
        transcript: mockTranscript,
        score: mockScore,
        feedback: mockFeedback,
        isAnalyzing: false
      }));
      
      toast.success(`🎯 分析完成！得分: ${mockScore}/9 Analysis complete! Score: ${mockScore}/9`);
      
    } catch (error) {
      console.error('Failed to analyze recording:', error);
      setMyRecording(prev => ({ 
        ...prev, 
        isAnalyzing: false,
        transcript: 'Analysis failed. Please try again.',
        score: null,
        feedback: 'Unable to analyze recording at this time.'
      }));
      toast.error('录音分析失败 Failed to analyze recording');
    }
  };

  const getRandomFeedback = (score: number): string => {
    if (score >= 8) {
      return 'Excellent response! Great fluency, vocabulary, and pronunciation. Keep up the good work!';
    } else if (score >= 7) {
      return 'Good answer with clear communication. Consider adding more specific examples and complex sentence structures.';
    } else if (score >= 6) {
      return 'Decent response. Focus on improving fluency and using more varied vocabulary. Practice connecting ideas smoothly.';
    } else {
      return 'Keep practicing! Work on pronunciation, vocabulary range, and sentence structure. Regular practice will help improve your score.';
    }
  };

  const uploadToDiscussion = async () => {
    if (!myRecording.blob || !currentTopic || !accessToken) return;

    try {
      const formData = new FormData();
      formData.append('audio', myRecording.blob, 'recording.wav');
      formData.append('duration', myRecording.duration.toString());
      formData.append('transcript', myRecording.transcript || '');
      formData.append('score', (myRecording.score || 0).toString());

      const questionKey = `${currentTopic.id}-q${currentQuestionIndex}`;
      const response = await makeApiCall(
        `/voice-discussion/${questionKey}/responses`,
        {
          method: 'POST',
          body: formData
        },
        accessToken
      );

      if (response.ok) {
        toast.success('🎉 已发布到讨论区 Response shared to discussion!');
        await loadDiscussionResponses();
        resetRecording();
      } else {
        throw new Error('Failed to upload to discussion');
      }
    } catch (error) {
      console.error('Failed to upload to discussion:', error);
      toast.error('发布失败 Failed to share response');
    }
  };

  const toggleAudioPlayback = (audioId: string, audioUrl: string) => {
    const audio = audioRefs.current[audioId];
    
    if (playingAudioId === audioId) {
      // Pause current audio
      if (audio) {
        audio.pause();
      }
      setPlayingAudioId(null);
    } else {
      // Stop any currently playing audio
      if (playingAudioId && audioRefs.current[playingAudioId]) {
        audioRefs.current[playingAudioId].pause();
      }

      // Create or play new audio
      if (!audio) {
        const newAudio = new Audio(audioUrl);
        audioRefs.current[audioId] = newAudio;
        
        newAudio.onended = () => {
          setPlayingAudioId(null);
        };
        
        newAudio.onerror = () => {
          toast.error('Failed to play audio');
          setPlayingAudioId(null);
        };
      }

      audioRefs.current[audioId].play();
      setPlayingAudioId(audioId);
    }
  };

  const toggleTranscriptVisibility = (responseId: string) => {
    setShowTranscripts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(responseId)) {
        newSet.delete(responseId);
      } else {
        newSet.add(responseId);
      }
      return newSet;
    });
  };

  const reactToResponse = async (responseId: string, reaction: 'like' | 'dislike') => {
    if (!accessToken) return;

    try {
      const response = await makeApiCall(
        `/discussion-responses/${responseId}/react`,
        {
          method: 'POST',
          body: JSON.stringify({ reaction })
        },
        accessToken
      );

      if (response.ok) {
        await loadDiscussionResponses(); // Reload to get updated reaction counts
        toast.success(`${reaction === 'like' ? '👍' : '👎'} Reaction updated!`);
      } else {
        throw new Error('Failed to update reaction');
      }
    } catch (error) {
      console.error('Failed to react to response:', error);
      toast.error('Failed to update reaction');
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  const sortedResponses = responses.sort((a, b) => {
    switch (sortBy) {
      case 'oldest':
        return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      case 'most_liked':
        return b.likes - a.likes;
      case 'newest':
      default:
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    }
  });

  if (!accessToken) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent>
          <div className="text-center space-y-4">
            <PsyduckLogo className="w-16 h-16 mx-auto" variant="confused" />
            <div>
              <h3>需要登录 Login Required</h3>
              <p className="text-muted-foreground">请登录后参与语音讨论 Please sign in to participate in voice discussions</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!currentTopic) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent>
          <div className="text-center space-y-4">
            <PsyduckLogo className="w-16 h-16 mx-auto" variant="normal" />
            <div>
              <h3>选择话题 Select Topic</h3>
              <p className="text-muted-foreground">从题库中选择一个话题开始语音讨论 Please select a topic from the question bank to start discussion</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentQuestion = getCurrentQuestion();

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Topic Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-purple-600" />
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                {currentTopic.topic}
              </span>
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge>Part {currentTopic.part}</Badge>
              <Badge variant="outline">{currentTopic.difficulty}</Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Question Display with Navigation */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            {/* Previous Button */}
            <Button
              variant="outline"
              size="lg"
              onClick={goToPreviousQuestion}
              disabled={!canGoPrevious()}
              className="h-16 w-16 rounded-full p-0 border-2"
            >
              <ChevronLeft className="w-8 h-8" />
            </Button>

            {/* Current Question */}
            <div className="flex-1 text-center space-y-4">
              <div className="text-sm text-muted-foreground">
                Question {currentQuestionIndex + 1} of {currentTopic.questions.length}
              </div>
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6 border-2 border-purple-200">
                <h2 className="text-xl md:text-2xl font-medium leading-relaxed">
                  {currentQuestion}
                </h2>
              </div>
              <Progress 
                value={((currentQuestionIndex + 1) / currentTopic.questions.length) * 100} 
                className="w-full max-w-md mx-auto h-2"
              />
            </div>

            {/* Next Button */}
            <Button
              variant="outline"
              size="lg"
              onClick={goToNextQuestion}
              disabled={!canGoNext()}
              className="h-16 w-16 rounded-full p-0 border-2"
            >
              <ChevronRight className="w-8 h-8" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recording Section */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* Recording Controls */}
            <div className="text-center">
              <Button
                onClick={isRecording ? stopRecording : startRecording}
                size="lg"
                className={`h-20 w-20 rounded-full text-white text-lg shadow-lg transition-all ${
                  isRecording 
                    ? "bg-red-500 hover:bg-red-600 animate-pulse" 
                    : "bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                }`}
              >
                {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
              </Button>
              
              <div className="mt-3">
                {isRecording ? (
                  <div className="text-red-600 font-medium">
                    🔴 录音中 Recording... {formatDuration(recordingDuration)}
                  </div>
                ) : (
                  <div className="text-muted-foreground">
                    点击开始录音 Click to start recording
                  </div>
                )}
              </div>
            </div>

            {/* My Recording Playback & Analysis */}
            {myRecording.url && (
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4 border border-green-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Headphones className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-green-800">我的回答 My Recording</span>
                    <Badge variant="outline">{formatDuration(myRecording.duration)}</Badge>
                  </div>
                  
                  {myRecording.score && (
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-yellow-600" />
                      <span className="font-bold text-lg">{myRecording.score}/9</span>
                    </div>
                  )}
                </div>

                {/* Audio Player */}
                <div className="flex items-center gap-3 mb-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const audio = new Audio(myRecording.url!);
                      audio.play();
                    }}
                  >
                    <Play className="w-4 h-4 mr-1" />
                    播放 Play
                  </Button>
                  
                  <Button
                    onClick={uploadToDiscussion}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Send className="w-4 h-4 mr-1" />
                    发布到讨论区 Share to Discussion
                  </Button>
                </div>

                {/* Analysis Results */}
                {myRecording.isAnalyzing ? (
                  <div className="flex items-center gap-2 text-blue-600">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    正在分析语音和评分 Analyzing speech and scoring...
                  </div>
                ) : myRecording.transcript && (
                  <div className="space-y-3">
                    <div className="bg-white rounded p-3 border">
                      <p className="text-sm font-medium text-gray-700 mb-1">🤖 语音识别文本 Transcript:</p>
                      <p className="text-sm italic">"{myRecording.transcript}"</p>
                    </div>
                    
                    {myRecording.feedback && (
                      <div className="bg-blue-50 rounded p-3 border border-blue-200">
                        <p className="text-sm font-medium text-blue-700 mb-1">💡 AI 评分反馈 Feedback:</p>
                        <p className="text-sm text-blue-600">{myRecording.feedback}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Discussion Responses */}
      <Card className="flex-1 flex flex-col min-h-0">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              讨论区 Discussion ({responses.length})
            </h3>
            <div className="flex items-center gap-2">
              <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">最新 Newest</SelectItem>
                  <SelectItem value="oldest">最早 Oldest</SelectItem>
                  <SelectItem value="most_liked">最多赞 Most Liked</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={loadDiscussionResponses}
                disabled={isLoading}
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 min-h-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <PsyduckLoading message="加载讨论中 Loading discussions..." />
            </div>
          ) : responses.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-2">
                <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground" />
                <p className="text-muted-foreground">暂无语音回答 No voice responses yet</p>
                <p className="text-sm text-muted-foreground">成为第一个分享答案的人！Be the first to share your answer!</p>
              </div>
            </div>
          ) : (
            <ScrollArea className="h-full">
              <div className="space-y-4">
                {sortedResponses.map((response) => (
                  <div
                    key={response.id}
                    className="bg-card border rounded-lg p-4 space-y-3 hover:shadow-md transition-shadow"
                  >
                    {/* User Info & Score */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-gradient-to-br from-purple-400 to-blue-400 text-white text-sm">
                            {response.userName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{response.userName}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatTimestamp(response.timestamp)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {response.aiScore && (
                          <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded">
                            <Award className="w-3 h-3 text-yellow-600" />
                            <span className="text-sm font-medium">{response.aiScore}/9</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {formatDuration(response.duration)}
                        </div>
                      </div>
                    </div>

                    {/* Audio Player */}
                    <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleAudioPlayback(response.id, response.audioUrl)}
                        className="p-2"
                        disabled={response.audioUrl === '#'} // Demo mode
                      >
                        {playingAudioId === response.id ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </Button>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Volume2 className="w-4 h-4 text-muted-foreground" />
                          <div className="flex-1 bg-muted h-2 rounded-full">
                            <div 
                              className={`h-full rounded-full transition-all ${
                                playingAudioId === response.id 
                                  ? 'bg-purple-500 animate-pulse' 
                                  : 'bg-muted-foreground/30'
                              }`}
                              style={{ width: '100%' }}
                            />
                          </div>
                        </div>
                      </div>
                      
                      {/* Toggle Transcript Button */}
                      {response.transcript && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleTranscriptVisibility(response.id)}
                          className="p-2"
                        >
                          <FileText className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    {/* Transcript (Toggleable) */}
                    {response.transcript && showTranscripts.has(response.id) && (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm font-medium text-blue-800 mb-1">
                          📝 语音识别文本 Transcript:
                        </p>
                        <p className="text-sm text-blue-700 italic">"{response.transcript}"</p>
                        {response.feedback && (
                          <div className="mt-2 pt-2 border-t border-blue-200">
                            <p className="text-xs font-medium text-blue-700">💡 AI Feedback:</p>
                            <p className="text-xs text-blue-600 mt-1">{response.feedback}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Reactions */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => reactToResponse(response.id, 'like')}
                          className={`p-2 ${response.userReaction === 'like' ? 'text-green-600 bg-green-100' : 'text-muted-foreground'}`}
                        >
                          <ThumbsUp className="w-4 h-4 mr-1" />
                          {response.likes}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => reactToResponse(response.id, 'dislike')}
                          className={`p-2 ${response.userReaction === 'dislike' ? 'text-red-600 bg-red-100' : 'text-muted-foreground'}`}
                        >
                          <ThumbsDown className="w-4 h-4 mr-1" />
                          {response.dislikes}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}