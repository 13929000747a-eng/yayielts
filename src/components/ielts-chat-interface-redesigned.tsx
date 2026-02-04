import { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  MessageSquare,
  Send,
  User,
  Menu,
  Settings,
  Mic,
  MicOff,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Award,
  Clock,
  Zap,
  Music,
  Plus,
  MoreHorizontal,
  Sparkles,
  Copy,
  Check,
  Heart,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { SongRecommendation } from "./song-recommendation";
import { SongPractice } from "./song-practice";
import { PsyduckLogo } from "./psyduck-logo";
import {
  PsyduckLoading,
  PsyduckError,
  PsyduckSuccess,
} from "./psyduck-states";
import { makeApiCall } from "../utils/api-config";
import { InteractiveText, useFavoriteWords } from "./interactive-text";
import { WordInteractionGuide } from "./word-interaction-guide";

// Default IELTS questions for fallback
function getDefaultQuestions(): IELTSQuestion[] {
  return [
    {
      id: "1",
      part: "1",
      topic: "Hometown",
      question: "Where are you from? Can you describe your hometown?",
      difficulty: "easy",
      keywords: ["hometown", "describe", "location"],
    },
    {
      id: "2",
      part: "1",
      topic: "Hobbies",
      question: "What do you like to do in your free time?",
      difficulty: "easy",
      keywords: ["hobbies", "free time", "activities"],
    },
    {
      id: "3",
      part: "2",
      topic: "Travel",
      question: "Describe a place you would like to visit. You should say: where it is, why you want to go there, what you would do there, and explain how you think you would feel about visiting this place.",
      difficulty: "medium",
      keywords: ["travel", "describe", "place", "visit"],
    },
    {
      id: "4",
      part: "3",
      topic: "Technology",
      question: "How has technology changed the way people communicate?",
      difficulty: "hard",
      keywords: ["technology", "communication", "change"],
    },
  ];
}

interface ChatMessage {
  id: string;
  type: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  metadata?: {
    keyPhrases?: string[];
    suggestions?: string[];
    score?: number;
    vocabulary?: string[];
  };
}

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

interface IELTSQuestion {
  id: string;
  part: "1" | "2" | "3";
  topic: string;
  question: string;
  difficulty: "easy" | "medium" | "hard";
  keywords: string[];
}

interface IELTSChatInterfaceProps {
  accessToken: string | null;
  studentProfile?: StudentProfile;
  selectedQuestion?: IELTSQuestion;
  settings: any;
}

export function IELTSChatInterfaceRedesigned({
  accessToken,
  studentProfile,
  selectedQuestion,
  settings,
}: IELTSChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] =
    useState<IELTSQuestion | null>(selectedQuestion || null);
  const [practiceMode, setPracticeMode] = useState<
    "conversation" | "mock_test" | "feedback" | "generation"
  >("conversation");
  const [isRecording, setIsRecording] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    questionsAnswered: 0,
    averageResponseTime: 0,
    vocabularyUsed: new Set<string>(),
    keyPhrasesUsed: new Set<string>(),
  });
  const [lastUserResponse, setLastUserResponse] = useState<string>("");
  const [selectedSong, setSelectedSong] = useState<any>(null);
  const [showSongPractice, setShowSongPractice] = useState(false);
  const [apiConnected, setApiConnected] = useState<boolean | null>(null);
  const [isCheckingConnection, setIsCheckingConnection] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [savedMessageIds, setSavedMessageIds] = useState<Set<string>>(new Set());
  
  // Favorite words functionality
  const { favoriteWords, toggleFavorite } = useFavoriteWords();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initializeChat();
  }, [studentProfile, accessToken]);

  useEffect(() => {
    if (selectedQuestion && selectedQuestion !== currentQuestion) {
      setCurrentQuestion(selectedQuestion);
      startQuestionPractice(selectedQuestion);
    }
  }, [selectedQuestion]);

  useEffect(() => {
    const checkConnectivity = async () => {
      setIsCheckingConnection(true);
      try {
        setApiConnected(!!accessToken);
        if (!accessToken) {
          console.warn("No access token. Using offline mode.");
        } else {
          console.log("Access token available. Online mode enabled.");
        }
      } catch (error) {
        console.error("Connection check failed:", error);
        setApiConnected(false);
      } finally {
        setIsCheckingConnection(false);
      }
    };
    checkConnectivity();
  }, [accessToken]);

  const retryConnection = async () => {
    setIsCheckingConnection(true);
    try {
      const isConnected = !!accessToken;
      setApiConnected(isConnected);
      if (isConnected) {
        toast.success("Connected to AI tutor!");
        initializeChat();
      } else {
        toast.error("Please log in to connect to AI tutor. Continuing in offline mode.");
      }
    } catch (error) {
      console.error("Retry connection failed:", error);
      setApiConnected(false);
      toast.error("Connection test failed. Continuing in offline mode.");
    } finally {
      setIsCheckingConnection(false);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const scrollToTop = () => {
    const chatContainer = chatContainerRef.current?.querySelector('[data-radix-scroll-area-viewport]');
    if (chatContainer) {
      chatContainer.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = () => {
    const chatContainer = chatContainerRef.current?.querySelector('[data-radix-scroll-area-viewport]');
    if (chatContainer) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainer;
      const isAtTop = scrollTop < 100;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 100;
      
      setShowScrollToTop(!isAtTop && scrollTop > 200);
      setShowScrollToBottom(!isAtBottom && messages.length > 3);
    }
  };

  useEffect(() => {
    const chatContainer = chatContainerRef.current?.querySelector('[data-radix-scroll-area-viewport]');
    if (chatContainer) {
      chatContainer.addEventListener('scroll', handleScroll);
      return () => chatContainer.removeEventListener('scroll', handleScroll);
    }
  }, [messages]);

  const initializeChat = () => {
    if (!studentProfile) {
      const welcomeMessage: ChatMessage = {
        id: Date.now().toString(),
        type: "system",
        content: "Welcome to PsyDuck Learning! Please set up your student profile first to get personalized IELTS speaking practice and feedback.",
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
      return;
    }

    const personalizedWelcome = `Hello ${studentProfile.name}! 🤯 I'm your AI IELTS speaking tutor. I see you're aiming for a ${studentProfile.targetScore} band score. ${
      studentProfile.studyGoals
        ? `Your goal: ${studentProfile.studyGoals}`
        : ""
    } Let's practice together! You can ask me any IELTS speaking question or request a random one to get started.`;

    const welcomeMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "assistant",
      content: personalizedWelcome,
      timestamp: new Date(),
    };

    setMessages([welcomeMessage]);
  };

  const startQuestionPractice = (question: IELTSQuestion) => {
    const practiceMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "system",
      content: `🎯 Starting ${question.part === "2" ? "Part 2 (Long turn)" : `Part ${question.part}`} practice: ${question.topic}`,
      timestamp: new Date(),
    };

    const questionMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      type: "assistant",
      content: question.question,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, practiceMessage, questionMessage]);
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "user",
      content: inputMessage.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setLastUserResponse(inputMessage.trim());
    setInputMessage("");
    setIsLoading(true);

    try {
      if (accessToken) {
        // Generate system prompt based on practice mode
        let systemPrompt = settings.systemPrompt;
        
        if (practiceMode === "generation" && studentProfile) {
          systemPrompt = `你是可达鸭，专业的雅思口语陪练老师。现在你处于"生成模式"，需要根据学生的个人背景生成个性化的高分雅思口语答案。

学生档案：
- 姓名：${studentProfile.name}
- 年龄：${studentProfile.age}
- 性别：${studentProfile.gender}
- 职业：${studentProfile.occupation}
- 家乡：${studentProfile.hometown}
- 兴趣爱好：${studentProfile.interests.join(', ')}
- 性格特点：${studentProfile.personality.join(', ')}
- 学习目标：${studentProfile.studyGoals}
- 目标分数：${studentProfile.targetScore}

请根据学生的个人信息，为用户提出的雅思口语问题生成一个完整的、个性化的高分答案。答案应该：
1. 融入学生的真实背景信息
2. 使用适合目标分数（${studentProfile.targetScore}）的词汇和语法
3. 结构清晰，逻辑连贯
4. 包含具体的个人例子和细节
5. 展现丰富的词汇和表达方式

请用中英双语回复，先给出英文答案，然后提供中文解释和分析。`;
        }

        const requestData = {
          message: inputMessage.trim(),
          studentProfile: studentProfile,
          currentQuestion: currentQuestion,
          practiceMode: practiceMode,
          conversationHistory: messages.slice(-10),
          systemPrompt: systemPrompt,
        };

        const response = await makeApiCall(
          "/chat",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestData),
          },
          accessToken,
        );

        if (response.ok) {
          const data = await response.json();
          const assistantMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            type: "assistant",
            content: data.response,
            timestamp: new Date(),
            metadata: data.metadata,
          };

          setMessages((prev) => [...prev, assistantMessage]);

          if (data.metadata?.vocabularyUsed) {
            data.metadata.vocabularyUsed.forEach((word: string) => {
              setSessionStats((prev) => ({
                ...prev,
                vocabularyUsed: new Set([...prev.vocabularyUsed, word]),
              }));
            });
          }

          if (data.metadata?.keyPhrases) {
            data.metadata.keyPhrases.forEach((phrase: string) => {
              setSessionStats((prev) => ({
                ...prev,
                keyPhrasesUsed: new Set([...prev.keyPhrasesUsed, phrase]),
              }));
            });
          }

          setSessionStats((prev) => ({
            ...prev,
            questionsAnswered: prev.questionsAnswered + 1,
          }));

          toast.success("AI响应成功 / AI response received");
          return;
        }
      }

      const fallbackMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: `Thank you for your response! I understand you said: "${inputMessage.trim()}"\n\nThat's a good start! For IELTS speaking, try to:\n- Elaborate more on your main points\n- Use specific examples\n- Show a range of vocabulary\n- Express your opinions clearly\n\nWould you like to try expanding on this topic or move to a new question?`,
        timestamp: new Date(),
        metadata: {
          keyPhrases: ["elaborate", "specific examples", "vocabulary range"],
          suggestions: ["Add more details", "Use linking words", "Give personal examples"],
        },
      };

      setMessages((prev) => [...prev, fallbackMessage]);
      toast.error("DeepSeek AI连接失败，已提供备用回复 / Failed to connect to DeepSeek AI, fallback response provided");
    } catch (error) {
      console.error("Failed to send message:", error);

      const fallbackMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: `I received your message: "${inputMessage.trim()}"\n\nThank you for practicing with me! For better IELTS speaking performance, remember to:\n- Use a variety of vocabulary\n- Structure your answers clearly\n- Provide specific examples\n- Express your ideas confidently\n\nKeep practicing, and you'll improve! 🤯`,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, fallbackMessage]);
      toast.error("DeepSeek AI连接失败，已提供备用回复 / Failed to connect to DeepSeek AI, fallback response provided");
    } finally {
      setIsLoading(false);
    }
  };

  const getRandomQuestion = async (part?: "1" | "2" | "3") => {
    try {
      if (accessToken) {
        const response = await makeApiCall(
          `/ielts-questions${part ? `?part=${part}` : ""}`,
          {},
          accessToken,
        );

        if (response.ok) {
          const data = await response.json();
          if (data.questions && data.questions.length > 0) {
            const randomQuestion = data.questions[Math.floor(Math.random() * data.questions.length)];
            setCurrentQuestion(randomQuestion);
            startQuestionPractice(randomQuestion);
            return;
          }
        }
      }

      const defaultQuestions = getDefaultQuestions();
      let filteredQuestions = defaultQuestions;

      if (part) {
        filteredQuestions = defaultQuestions.filter((q) => q.part === part);
      }

      if (filteredQuestions.length > 0) {
        const randomQuestion = filteredQuestions[Math.floor(Math.random() * filteredQuestions.length)];
        setCurrentQuestion(randomQuestion);
        startQuestionPractice(randomQuestion);
        toast.success(`Selected random Part ${randomQuestion.part} question`);
      } else {
        toast.error("No questions available");
      }
    } catch (error) {
      console.error("Failed to get random question:", error);

      const defaultQuestions = getDefaultQuestions();
      let filteredQuestions = defaultQuestions;

      if (part) {
        filteredQuestions = defaultQuestions.filter((q) => q.part === part);
      }

      if (filteredQuestions.length > 0) {
        const randomQuestion = filteredQuestions[Math.floor(Math.random() * filteredQuestions.length)];
        setCurrentQuestion(randomQuestion);
        startQuestionPractice(randomQuestion);
        toast.success(`Selected random Part ${randomQuestion.part} question (offline mode)`);
      } else {
        toast.error("No questions available");
      }
    }
  };

  const clearChat = () => {
    setMessages([]);
    setCurrentQuestion(null);
    setSessionStats({
      questionsAnswered: 0,
      averageResponseTime: 0,
      vocabularyUsed: new Set<string>(),
      keyPhrasesUsed: new Set<string>(),
    });
    initializeChat();
    toast.success("Chat cleared");
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      toast.info("Voice recording started (mock)");
    } else {
      toast.info("Voice recording stopped (mock)");
    }
  };

  const handleSongSelect = (song: any) => {
    setSelectedSong(song);
    setShowSongPractice(true);
  };

  // Copy message function
  const copyMessage = async (messageContent: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(messageContent);
      setCopiedMessageId(messageId);
      toast.success("答案已复制到剪贴板 / Answer copied to clipboard");
      
      // Reset copied state after 2 seconds
      setTimeout(() => {
        setCopiedMessageId(null);
      }, 2000);
    } catch (error) {
      console.error("Copy failed:", error);
      toast.error("复制失败 / Copy failed");
    }
  };

  // Save to repetitive practice function
  const saveToRepetitive = async (assistantMessage: ChatMessage, messageId: string) => {
    try {
      if (!accessToken) {
        toast.error("请先登录 / Please login first");
        return;
      }

      // Find the corresponding user question
      const messageIndex = messages.findIndex(msg => msg.id === messageId);
      let userQuestion = "Custom question";
      
      if (messageIndex > 0) {
        // Look for the previous user message
        for (let i = messageIndex - 1; i >= 0; i--) {
          if (messages[i].type === "user") {
            userQuestion = messages[i].content;
            break;
          }
        }
      }

      const practiceItem = {
        id: `gen_${Date.now()}`,
        question: userQuestion,
        answer: assistantMessage.content,
        source: "generation_mode",
        createdAt: new Date().toISOString(),
        difficulty: "medium", // Default difficulty for generated content
        tags: ["generated", "personalized"],
        studentProfile: studentProfile ? {
          name: studentProfile.name,
          targetScore: studentProfile.targetScore
        } : null,
        metadata: assistantMessage.metadata
      };

      // Try to save to backend
      try {
        const response = await makeApiCall(
          "/repetitive-practice/save",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(practiceItem),
          },
          accessToken
        );

        if (response.ok) {
          setSavedMessageIds(prev => new Set([...prev, messageId]));
          toast.success("🤯 已收藏到复读机素材！前往「复读机」标签查看 / Saved to repetitive practice! Check the Repetitive tab to view.");
        } else {
          // Fallback to local storage
          const existingItems = JSON.parse(localStorage.getItem('repetitive_practice_items') || '[]');
          existingItems.push(practiceItem);
          localStorage.setItem('repetitive_practice_items', JSON.stringify(existingItems));
          setSavedMessageIds(prev => new Set([...prev, messageId]));
          toast.success("🤯 已收藏到本地复读机素材！前往「复读机」标签查看 / Saved to local repetitive practice! Check Repetitive tab.");
        }
      } catch (error) {
        // Fallback to local storage
        const existingItems = JSON.parse(localStorage.getItem('repetitive_practice_items') || '[]');
        existingItems.push(practiceItem);
        localStorage.setItem('repetitive_practice_items', JSON.stringify(existingItems));
        setSavedMessageIds(prev => new Set([...prev, messageId]));
        toast.success("🤯 已收藏到本地复读机素材 / Saved to local repetitive practice materials");
      }

    } catch (error) {
      console.error("Save to repetitive failed:", error);
      toast.error("保存失败 / Save failed");
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800 hover:bg-green-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
      case "hard":
        return "bg-red-100 text-red-800 hover:bg-red-200";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-200";
    }
  };

  const Sidebar = () => (
    <div className="h-full flex flex-col bg-muted/30 border-l">
      {/* Stats Section */}
      <div className="p-4 border-b">
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-sm">Session Stats</h3>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Questions</span>
            <Badge variant="secondary" className="text-xs">{sessionStats.questionsAnswered}</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Vocabulary</span>
            <Badge variant="secondary" className="text-xs">{sessionStats.vocabularyUsed.size}</Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">Key Phrases</span>
            <Badge variant="secondary" className="text-xs">{sessionStats.keyPhrasesUsed.size}</Badge>
          </div>
        </div>
      </div>



      {/* Favorite Words */}
      {favoriteWords.size > 0 && (
        <div className="p-4 border-b">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Heart className="w-4 h-4 text-red-500" />
            收藏词汇 Favorite Words ({favoriteWords.size})
          </h3>
          <ScrollArea className="h-32">
            <div className="space-y-1">
              {[...favoriteWords].sort().map((word) => (
                <div 
                  key={word}
                  className="flex items-center justify-between p-2 bg-background rounded text-xs hover:bg-accent cursor-pointer"
                  onClick={() => {
                    // Speak the word when clicked
                    if ('speechSynthesis' in window) {
                      const utterance = new SpeechSynthesisUtterance(word);
                      utterance.rate = 0.8;
                      utterance.pitch = 1;
                      utterance.volume = 0.9;
                      
                      const voices = window.speechSynthesis.getVoices();
                      const englishVoice = voices.find(voice => 
                        voice.lang.includes('en-US') || voice.lang.includes('en-GB')
                      ) || voices.find(voice => voice.lang.includes('en')) || voices[0];
                      
                      if (englishVoice) {
                        utterance.voice = englishVoice;
                      }
                      
                      window.speechSynthesis.speak(utterance);
                      toast.success(`🔊 "${word}"`, { duration: 1000, position: 'top-center' });
                    }
                  }}
                  title="点击朗读 / Click to pronounce"
                >
                  <span className="text-foreground">{word}</span>
                  <div className="flex items-center gap-1">
                    <Heart 
                      className="w-3 h-3 text-red-400 cursor-pointer hover:text-red-600" 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(word);
                      }}
                      title="取消收藏 / Remove favorite"
                    />
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      {/* Current Topic */}
      {currentQuestion && (
        <div className="p-4 border-b">
          <h3 className="font-semibold text-sm mb-2">Current Topic</h3>
          <div className="space-y-2">
            <Badge variant="outline" className="text-xs">{currentQuestion.topic}</Badge>
            <Badge className={`text-xs ${getDifficultyColor(currentQuestion.difficulty)}`}>
              Part {currentQuestion.part} • {currentQuestion.difficulty}
            </Badge>
          </div>
        </div>
      )}

      {/* Song Recommendations */}
      <div className="flex-1 overflow-hidden">
        <SongRecommendation onSongSelect={handleSongSelect} />
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-lg flex items-center justify-center">
              <PsyduckLogo className="w-6 h-6" variant="normal" />
            </div>
            <div className="hidden md:block">
              <h2 className="font-semibold text-base">AI Speaking Practice</h2>
              <p className="text-xs text-muted-foreground">Personalized IELTS coaching</p>
            </div>
          </div>
          
          {/* Connection Status */}
          {apiConnected !== null && (
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${apiConnected ? 'bg-green-500' : 'bg-orange-500'}`} />
              <span className="text-xs text-muted-foreground hidden sm:inline">
                {apiConnected ? 'AI Connected' : 'Offline Mode'}
              </span>
            </div>
          )}
          
          {/* Generation Mode Indicator */}
          {practiceMode === "generation" && (
            <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs animate-pulse">
              🤯 生成模式 Generation Mode
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Practice Mode Selector */}
          <Select value={practiceMode} onValueChange={(value: "conversation" | "mock_test" | "feedback" | "generation") => setPracticeMode(value)}>
            <SelectTrigger className="w-36 h-8 text-xs border-0 bg-muted/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="conversation">Conversation</SelectItem>
              <SelectItem value="mock_test">Mock Test</SelectItem>
              <SelectItem value="feedback">Feedback</SelectItem>
              <SelectItem value="generation">🤯 生成模式 Generation</SelectItem>
            </SelectContent>
          </Select>

          {/* Actions */}
          <Button variant="ghost" size="sm" onClick={clearChat} className="h-8 w-8 p-0">
            <RefreshCw className="w-4 h-4" />
          </Button>

          {/* Mobile Sidebar Toggle */}
          <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 md:hidden">
                <Menu className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 p-0">
              <SheetHeader className="p-4 border-b">
                <SheetTitle>Practice Tools</SheetTitle>
              </SheetHeader>
              <Sidebar />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex min-h-0">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col relative">
          {/* Messages */}
          <ScrollArea className="flex-1" ref={chatContainerRef}>
            <div className="p-4 space-y-4 max-w-4xl mx-auto">
              {messages.map((message) => {
                if (message.type === "system") {
                  return (
                    <div key={message.id} className="flex justify-center">
                      <div className="bg-muted text-muted-foreground text-sm px-4 py-2 rounded-full max-w-md text-center">
                        {message.content}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={message.id}
                    className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`flex gap-3 max-w-[85%] ${message.type === "user" ? "flex-row-reverse" : ""}`}>
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        message.type === "user" 
                          ? "bg-primary text-primary-foreground" 
                          : "bg-gradient-to-br from-yellow-400 to-orange-400"
                      }`}>
                        {message.type === "user" ? (
                          <User className="w-4 h-4" />
                        ) : (
                          <PsyduckLogo className="w-6 h-6" variant="normal" />
                        )}
                      </div>

                      {/* Message Content */}
                      <div className={`rounded-2xl px-4 py-3 ${
                        message.type === "user"
                          ? "bg-primary text-primary-foreground"
                          : practiceMode === "generation" && message.type === "assistant"
                          ? "bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200"
                          : "bg-muted"
                      }`}>
                        {/* Generation Mode Label and Actions */}
                        {practiceMode === "generation" && message.type === "assistant" && (
                          <div className="flex items-center justify-between mb-2 pb-2 border-b border-purple-200">
                            <div className="flex items-center gap-2">
                              <div className="w-4 h-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                                <Zap className="w-2.5 h-2.5 text-white" />
                              </div>
                              <span className="text-xs font-medium text-purple-700">🤯 专属生成答案 Personalized Answer</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {/* Copy Button */}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyMessage(message.content, message.id)}
                                className="h-6 w-6 p-0 hover:bg-purple-100"
                                disabled={copiedMessageId === message.id}
                              >
                                {copiedMessageId === message.id ? (
                                  <Check className="w-3 h-3 text-green-600" />
                                ) : (
                                  <Copy className="w-3 h-3 text-purple-600" />
                                )}
                              </Button>
                              
                              {/* Save to Repetitive Button */}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => saveToRepetitive(message, message.id)}
                                className="h-6 w-6 p-0 hover:bg-purple-100"
                                disabled={savedMessageIds.has(message.id)}
                              >
                                {savedMessageIds.has(message.id) ? (
                                  <Heart className="w-3 h-3 text-red-500 fill-current" />
                                ) : (
                                  <BookOpen className="w-3 h-3 text-purple-600" />
                                )}
                              </Button>
                            </div>
                          </div>
                        )}
                        <div className="text-sm">
                          {message.type === "assistant" ? (
                            <InteractiveText
                              text={message.content}
                              className="whitespace-pre-line"
                              onWordFavorite={toggleFavorite}
                              favoriteWords={favoriteWords}
                            />
                          ) : (
                            <div className="whitespace-pre-line">{message.content}</div>
                          )}
                        </div>

                        {/* Metadata */}
                        {message.metadata && (
                          <div className="mt-3 space-y-2 pt-2 border-t border-current/10">
                            {message.metadata.keyPhrases && message.metadata.keyPhrases.length > 0 && (
                              <div>
                                <p className="text-xs font-medium mb-1 opacity-80">Key Phrases:</p>
                                <div className="flex flex-wrap gap-1">
                                  {message.metadata.keyPhrases.map((phrase: string, index: number) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      {phrase}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {message.metadata.suggestions && message.metadata.suggestions.length > 0 && (
                              <div>
                                <p className="text-xs font-medium mb-1 opacity-80">Suggestions:</p>
                                <div className="space-y-1">
                                  {message.metadata.suggestions.map((suggestion: string, index: number) => (
                                    <div key={index} className="text-xs opacity-80">
                                      • {suggestion}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center">
                      <PsyduckLoading className="w-6 h-6" />
                    </div>
                    <div className="bg-muted rounded-2xl px-4 py-3">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce delay-100" />
                        <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce delay-200" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Floating Scroll Buttons */}
          {showScrollToTop && (
            <Button
              variant="outline"
              size="sm"
              onClick={scrollToTop}
              className="absolute top-4 right-4 z-10 shadow-lg bg-background/80 backdrop-blur-sm hover:bg-background/90 w-8 h-8 p-0"
            >
              <ArrowUp className="w-4 h-4" />
            </Button>
          )}

          {showScrollToBottom && (
            <Button
              variant="outline"
              size="sm"
              onClick={scrollToBottom}
              className="absolute bottom-20 right-4 z-10 shadow-lg bg-background/80 backdrop-blur-sm hover:bg-background/90 w-8 h-8 p-0"
            >
              <ArrowDown className="w-4 h-4" />
            </Button>
          )}

          {/* Input Area */}
          <div className="border-t bg-card p-4">
            <div className="max-w-4xl mx-auto">
              {/* Generation Mode Info */}
              {practiceMode === "generation" && (
                <div className="mb-3 p-3 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <div className="w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Zap className="w-3 h-3 text-white" />
                    </div>
                    <div className="text-sm">
                      <p className="font-medium text-purple-700 mb-1">🤯 生成模式已激活 Generation Mode Active</p>
                      <p className="text-purple-600 leading-relaxed">
                        输入任何雅思口语问题，我将根据你的个人档案（{studentProfile?.name}，目标分数 {studentProfile?.targetScore}）生成个性化的高分答案示例。
                      </p>
                      <p className="text-purple-500 text-xs mt-1 opacity-80">
                        生成的答案可以收藏到复读机素材中进行反复练习 / Generated answers can be saved to repetitive practice materials.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              {/* Quick Actions Row */}
              <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
                {practiceMode === "generation" ? (
                  // Generation mode quick questions
                  <>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setInputMessage("Describe your hometown and what makes it special.")} 
                      className="flex-shrink-0 text-xs h-7"
                    >
                      家乡 Hometown
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setInputMessage("What are your hobbies and why do you enjoy them?")} 
                      className="flex-shrink-0 text-xs h-7"
                    >
                      爱好 Hobbies
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setInputMessage("Describe a memorable experience from your work or studies.")} 
                      className="flex-shrink-0 text-xs h-7"
                    >
                      工作/学习 Work/Study
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setInputMessage("What are your future plans and goals?")} 
                      className="flex-shrink-0 text-xs h-7"
                    >
                      未来计划 Future Plans
                    </Button>
                  </>
                ) : (
                  // Regular practice mode buttons
                  <>
                    <Button variant="outline" size="sm" onClick={() => getRandomQuestion('1')} className="flex-shrink-0 text-xs h-7">
                      Part 1
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => getRandomQuestion('2')} className="flex-shrink-0 text-xs h-7">
                      Part 2
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => getRandomQuestion('3')} className="flex-shrink-0 text-xs h-7">
                      Part 3
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => getRandomQuestion()} className="flex-shrink-0 text-xs h-7">
                      <Plus className="w-3 h-3 mr-1" />
                      Random
                    </Button>
                  </>
                )}
              </div>

              {/* Input Row */}
              <div className="flex gap-2 items-end">
                <div className="flex-1 relative">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder={
                      !studentProfile
                        ? "Please set up your profile first..."
                        : practiceMode === "generation"
                        ? "🤯 生成模式：输入雅思口语问题，我将基于你的档案生成专属高分答案 | Generation Mode: Enter IELTS question for personalized answer..."
                        : currentQuestion
                        ? "Type your answer or ask for feedback..."
                        : "Ask me any IELTS question or request a random one..."
                    }
                    onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                    disabled={isLoading || !studentProfile}
                    className="pr-10 rounded-2xl bg-muted/50 border-0 focus:bg-background transition-colors"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleRecording}
                    className={`absolute right-1 top-1 h-8 w-8 p-0 ${
                      isRecording ? "text-red-500" : "text-muted-foreground"
                    }`}
                  >
                    {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </Button>
                </div>

                <Button
                  onClick={sendMessage}
                  disabled={isLoading || !inputMessage.trim() || !studentProfile}
                  size="sm"
                  className={`h-10 w-10 p-0 rounded-full ${
                    practiceMode === "generation" 
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600" 
                      : ""
                  }`}
                >
                  {practiceMode === "generation" ? (
                    <Sparkles className="w-4 h-4" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Sidebar */}
        <div className="hidden md:block w-80 border-l">
          <Sidebar />
        </div>
      </div>

      {/* Song Practice Modal */}
      {showSongPractice && selectedSong && (
        <Dialog open={showSongPractice} onOpenChange={setShowSongPractice}>
          <DialogContent className="max-w-4xl h-[80vh]">
            <DialogHeader>
              <DialogTitle>Song Practice: {selectedSong.title}</DialogTitle>
            </DialogHeader>
            <SongPractice song={selectedSong} />
          </DialogContent>
        </Dialog>
      )}

      {/* Word Interaction Guide */}
      <WordInteractionGuide />
    </div>
  );
}