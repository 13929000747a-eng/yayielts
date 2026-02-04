import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "./ui/card";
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
  Bot,
  Clock,
  Award,
  RefreshCw,
  Settings,
  Mic,
  MicOff,
  ArrowUp,
  ArrowDown,
  Wifi,
  WifiOff,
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
import { supabase } from "../utils/supabase/client";
import { retryWithBackoff, handleError, CacheManager, ConnectionMonitor } from "../utils/error-handler";

// Default IELTS questions for fallback
function getDefaultQuestions(): IELTSQuestion[] {
  return [
    // Part 1 Questions
    {
      id: "p1-work-1",
      part: "1",
      topic: "Work/Study",
      question: "What do you do for work/study?",
      difficulty: "easy",
      keywords: [
        "work",
        "study",
        "job",
        "occupation",
        "career",
      ],
    },
    {
      id: "p1-hometown-1",
      part: "1",
      topic: "Hometown",
      question: "Where do you come from?",
      difficulty: "easy",
      keywords: ["hometown", "origin", "from", "born", "live"],
    },
    {
      id: "p1-hobbies-1",
      part: "1",
      topic: "Hobbies",
      question: "What do you like to do in your free time?",
      difficulty: "easy",
      keywords: [
        "free time",
        "hobbies",
        "leisure",
        "activities",
        "interests",
      ],
    },
    {
      id: "p1-food-1",
      part: "1",
      topic: "Food",
      question: "What's your favorite type of food?",
      difficulty: "easy",
      keywords: [
        "favorite",
        "food",
        "cuisine",
        "dish",
        "prefer",
      ],
    },
    // Part 2 Questions
    {
      id: "p2-person-1",
      part: "2",
      topic: "People",
      question:
        "Describe a person who has influenced you in your life. You should say: who this person is, how you know them, what influence they have had on you, and explain why this person is important to you.",
      difficulty: "medium",
      keywords: [
        "person",
        "influenced",
        "important",
        "mentor",
        "role model",
      ],
    },
    {
      id: "p2-place-1",
      part: "2",
      topic: "Places",
      question:
        "Describe a place you would like to visit in the future. You should say: where this place is, how you learned about it, what you would do there, and explain why you want to visit this place.",
      difficulty: "medium",
      keywords: [
        "place",
        "visit",
        "future",
        "travel",
        "destination",
      ],
    },
    {
      id: "p2-experience-1",
      part: "2",
      topic: "Experiences",
      question:
        "Describe a time when you had to make an important decision. You should say: what the decision was, when you had to make it, what factors you considered, and explain why it was important.",
      difficulty: "medium",
      keywords: [
        "decision",
        "important",
        "choice",
        "factors",
        "consequences",
      ],
    },
    // Part 3 Questions
    {
      id: "p3-education-1",
      part: "3",
      topic: "Education",
      question:
        "How do you think education will change in the future?",
      difficulty: "hard",
      keywords: [
        "education",
        "future",
        "change",
        "technology",
        "learning",
      ],
    },
    {
      id: "p3-technology-1",
      part: "3",
      topic: "Technology",
      question:
        "What are the advantages and disadvantages of modern technology?",
      difficulty: "hard",
      keywords: [
        "technology",
        "advantages",
        "disadvantages",
        "modern",
        "impact",
      ],
    },
    {
      id: "p3-society-1",
      part: "3",
      topic: "Society",
      question:
        "How has society changed in your country over the past few decades?",
      difficulty: "hard",
      keywords: [
        "society",
        "change",
        "decades",
        "transformation",
        "development",
      ],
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

export function IELTSChatInterface({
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
    "conversation" | "mock_test" | "feedback"
  >("conversation");
  const [isRecording, setIsRecording] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    questionsAnswered: 0,
    averageResponseTime: 0,
    vocabularyUsed: new Set<string>(),
    keyPhrasesUsed: new Set<string>(),
  });
  const [lastUserResponse, setLastUserResponse] =
    useState<string>("");
  const [selectedSong, setSelectedSong] = useState<any>(null);
  const [showSongPractice, setShowSongPractice] =
    useState(false);
  const [apiConnected, setApiConnected] = useState<
    boolean | null
  >(null);
  const [isCheckingConnection, setIsCheckingConnection] =
    useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  
  // 实时功能状态
  const [realTimeEnabled, setRealTimeEnabled] = useState(false);
  const [websocketConnection, setWebsocketConnection] = useState<WebSocket | null>(null);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [typingIndicator, setTypingIndicator] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<number>(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initializeChat();
    initializeRealTimeFeatures();
  }, [studentProfile, accessToken]);

  // 初始化实时功能
  const initializeRealTimeFeatures = async () => {
    if (!accessToken) return;
    
    try {
      // 检查实时功能是否可用
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setRealTimeEnabled(true);
        connectWebSocket();
      }
    } catch (error) {
      console.warn("Real-time features not available:", error);
      setRealTimeEnabled(false);
    }
  };

  // 连接WebSocket
  const connectWebSocket = () => {
    try {
      const wsUrl = `wss://${window.location.host}/ws/chat`;
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        setIsRealtimeConnected(true);
        toast.success("实时聊天功能已连接");
      };
      
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        handleRealTimeMessage(data);
      };
      
      ws.onclose = () => {
        setIsRealtimeConnected(false);
        toast.info("实时连接已断开");
      };
      
      ws.onerror = (error) => {
        console.error("WebSocket error:", error);
        setRealTimeEnabled(false);
      };
      
      setWebsocketConnection(ws);
    } catch (error) {
      console.error("Failed to connect WebSocket:", error);
      setRealTimeEnabled(false);
    }
  };

  // 处理实时消息
  const handleRealTimeMessage = (data: any) => {
    switch (data.type) {
      case 'typing':
        setTypingIndicator(data.isTyping);
        break;
      case 'online_users':
        setOnlineUsers(data.count);
        break;
      case 'new_message':
        // 处理来自其他用户的实时消息
        if (data.message && data.message.type === 'assistant') {
          setMessages(prev => [...prev, {
            id: Date.now().toString(),
            type: 'assistant',
            content: data.message.content,
            timestamp: new Date(),
            metadata: data.message.metadata
          }]);
        }
        break;
      case 'session_update':
        // 更新会话统计
        if (data.stats) {
          setSessionStats(prev => ({
            ...prev,
            ...data.stats
          }));
        }
        break;
    }
  };

  useEffect(() => {
    if (
      selectedQuestion &&
      selectedQuestion !== currentQuestion
    ) {
      setCurrentQuestion(selectedQuestion);
      startQuestionPractice(selectedQuestion);
    }
  }, [selectedQuestion]);

  useEffect(() => {
    // Simplified connectivity check based on access token
    const checkConnectivity = async () => {
      setIsCheckingConnection(true);
      try {
        // Check if we have access token and can potentially make API calls
        setApiConnected(!!accessToken);
        if (!accessToken) {
          console.warn("No access token. Using offline mode.");
        } else {
          console.log(
            "Access token available - online mode ready.",
          );
        }
      } catch (error) {
        console.error("Connectivity check failed:", error);
        setApiConnected(false);
      } finally {
        setIsCheckingConnection(false);
      }
    };
    checkConnectivity();
  }, [accessToken]);

  // 发送实时消息
  const sendRealTimeMessage = (message: any) => {
    if (websocketConnection && websocketConnection.readyState === WebSocket.OPEN) {
      websocketConnection.send(JSON.stringify(message));
    }
  };

  // 发送打字指示器
  const sendTypingIndicator = (isTyping: boolean) => {
    sendRealTimeMessage({
      type: 'typing',
      isTyping,
      userId: studentProfile?.name || 'anonymous'
    });
  };

  // 错误处理和重试机制
  const retryWithBackoff = async <T>(
    operation: () => Promise<T>,
    maxRetries = 3,
    baseDelay = 1000
  ): Promise<T> => {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        if (attempt === maxRetries - 1) {
          throw error; // 最后一次尝试失败，抛出错误
        }
        
        const delay = baseDelay * Math.pow(2, attempt); // 指数退避
        console.warn(`Attempt ${attempt + 1} failed, retrying in ${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    throw new Error('Max retries exceeded');
  };

  const retryConnection = async () => {
    setIsCheckingConnection(true);
    try {
      // 使用重试机制检查连接
      await retryWithBackoff(async () => {
        const isConnected = !!accessToken;
        setApiConnected(isConnected);
        if (isConnected) {
          toast.success("Connected to AI tutor!");
          initializeChat(); // Reinitialize chat with updated connection status
          
          // 尝试重新连接实时功能
          if (realTimeEnabled) {
            initializeRealTimeFeatures();
          }
        } else {
          toast.error(
            "Please log in to connect to AI tutor. Continuing in offline mode.",
          );
        }
        return isConnected;
      });
    } catch (error) {
      console.error("Retry connection failed:", error);
      setApiConnected(false);
      toast.error(
        "Connection test failed. Continuing in offline mode.",
      );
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

  // Add scroll listener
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
        content:
          "Please set up your student profile first to get personalized IELTS speaking practice and feedback.",
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
      return;
    }

    let welcomeContent = `🤯 嗨 ${studentProfile.name}！我是可达鸭，你的AI雅思口语陪练小助手！\n\n我现在接入了DeepSeek AI大模型，可以为你提供更智能、更个性化的雅思口语指导和反馈。我会根据你的个人档案帮助你练习口语并提供针对性建议。\n\n你想练习特定题目还是让我随机给你一道题？\n\nHi ${studentProfile.name}! I'm Psyduck, your AI-powered IELTS Speaking practice buddy! I'm now integrated with DeepSeek AI to provide smarter, more personalized IELTS speaking guidance and feedback. Would you like to practice with a specific question or shall I give you a random one?`;

    if (apiConnected === false) {
      welcomeContent +=
        "\n\n🔴 提示：目前在离线模式下运行，使用内置题库。DeepSeek AI反馈功能暂时不可用，但你仍可以练习所有部分的雅思题目。\nNote: Currently running in offline mode with built-in questions. DeepSeek AI feedback is not available, but you can still practice with IELTS questions from all parts.";
    } else if (apiConnected === true) {
      welcomeContent +=
        "\n\n🟢 已连接DeepSeek AI老师 - 你将获得智能、个性化的回答反馈！\n🧠 DeepSeek AI Connected - you'll receive intelligent, personalized feedback on your responses!";
    }

    const welcomeMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "assistant",
      content: welcomeContent,
      timestamp: new Date(),
    };
    setMessages([welcomeMessage]);
  };

  const startQuestionPractice = (question: IELTSQuestion) => {
    const questionMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "assistant",
      content: `Great! Let's practice this Part ${question.part} question:\n\n"${question.question}"\n\nTake your time to think, then give me your response. I'll provide feedback based on IELTS speaking criteria.`,
      timestamp: new Date(),
      metadata: {
        keyPhrases: question.keywords,
      },
    };
    setMessages((prev) => [...prev, questionMessage]);
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "user",
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);
    setLastUserResponse(inputMessage);

    try {
      const response = await makeApiCall(
        "/chat",
        {
          method: "POST",
          body: JSON.stringify({
            message: inputMessage,
            studentProfile,
            currentQuestion,
            practiceMode,
            settings,
          }),
        },
        accessToken,
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content:
          data.response ||
          "I'm processing your response. Let me provide some feedback...",
        timestamp: new Date(),
        metadata: data.metadata || {},
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Update session stats
      if (data.metadata) {
        setSessionStats((prev) => ({
          ...prev,
          questionsAnswered: prev.questionsAnswered + 1,
          vocabularyUsed: new Set([
            ...prev.vocabularyUsed,
            ...(data.metadata.vocabulary || []),
          ]),
          keyPhrasesUsed: new Set([
            ...prev.keyPhrasesUsed,
            ...(data.metadata.keyPhrases || []),
          ]),
        }));
      }
    } catch (error) {
      console.error("Chat error:", error);

      let fallbackContent =
        "抱歉，DeepSeek AI暂时无法响应。让我们继续练习吧！记住雅思口语的关键是：流利度、准确性、词汇丰富度和发音。\n\nSorry, DeepSeek AI is temporarily unavailable. Let's keep practicing! Remember the keys to IELTS speaking: fluency, accuracy, vocabulary range, and pronunciation.";
      let fallbackMetadata = {
        keyPhrases: [
          "fluency",
          "accuracy",
          "vocabulary",
          "pronunciation",
        ],
        suggestions: [
          "Practice speaking regularly",
          "Record yourself to check pronunciation",
          "Learn topic-specific vocabulary",
        ],
      };

      const fallbackMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: fallbackContent,
        timestamp: new Date(),
        metadata: fallbackMetadata,
      };

      setMessages((prev) => [...prev, fallbackMessage]);
      toast.error(
        "DeepSeek AI连接失败，已提供备用回复 / Failed to connect to DeepSeek AI, fallback response provided",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getRandomQuestion = async (part?: "1" | "2" | "3") => {
    try {
      // First try to get questions from the API
      if (accessToken) {
        const response = await makeApiCall(
          `/ielts-questions${part ? `?part=${part}` : ""}`,
          {},
          accessToken,
        );

        if (response.ok) {
          const data = await response.json();
          if (data.questions && data.questions.length > 0) {
            const randomQuestion =
              data.questions[
                Math.floor(
                  Math.random() * data.questions.length,
                )
              ];
            setCurrentQuestion(randomQuestion);
            startQuestionPractice(randomQuestion);
            return;
          }
        }
      }

      // Fallback to default questions if API fails or no token
      const defaultQuestions = getDefaultQuestions();
      let filteredQuestions = defaultQuestions;

      if (part) {
        filteredQuestions = defaultQuestions.filter(
          (q) => q.part === part,
        );
      }

      if (filteredQuestions.length > 0) {
        const randomQuestion =
          filteredQuestions[
            Math.floor(Math.random() * filteredQuestions.length)
          ];
        setCurrentQuestion(randomQuestion);
        startQuestionPractice(randomQuestion);
        toast.success(
          `Selected random Part ${randomQuestion.part} question`,
        );
      } else {
        toast.error("No questions available");
      }
    } catch (error) {
      console.error("Failed to get random question:", error);

      // Fallback to default questions on error
      const defaultQuestions = getDefaultQuestions();
      let filteredQuestions = defaultQuestions;

      if (part) {
        filteredQuestions = defaultQuestions.filter(
          (q) => q.part === part,
        );
      }

      if (filteredQuestions.length > 0) {
        const randomQuestion =
          filteredQuestions[
            Math.floor(Math.random() * filteredQuestions.length)
          ];
        setCurrentQuestion(randomQuestion);
        startQuestionPractice(randomQuestion);
        toast.success(
          `Selected random Part ${randomQuestion.part} question (offline mode)`,
        );
      } else {
        toast.error("No questions available");
      }
    }
  };

  const clearChat = () => {
    setMessages([]);
    setCurrentQuestion(null);
    initializeChat();
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      toast.success("Recording started!");
    } else {
      toast.success("Recording stopped!");
    }
  };

  const handleSongSelect = (song: any) => {
    setSelectedSong(song);
    setShowSongPractice(true);
    toast.success(
      `Selected "${song.title}" for pronunciation practice!`,
    );
  };

  const handleSongPracticeClose = () => {
    setShowSongPractice(false);
    setSelectedSong(null);
  };

  return (
    <div className="max-w-6xl mx-auto h-full flex flex-col gap-4">
      {/* Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <PsyduckLogo
                className="w-6 h-6"
                variant="thinking"
              />
              <span className="bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                🤯 可达鸭陪练 × DeepSeek AI
              </span>
              {currentQuestion && (
                <Badge variant="outline">
                  Part {currentQuestion.part} -{" "}
                  {currentQuestion.topic}
                </Badge>
              )}
              {apiConnected !== null && (
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      apiConnected ? "default" : "secondary"
                    }
                    className="text-xs"
                  >
                    {isCheckingConnection
                      ? "🟡 Checking..."
                      : apiConnected
                        ? "🟢 Online"
                        : "🔴 Offline"}
                  </Badge>
                  {!apiConnected && !isCheckingConnection && (
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={retryConnection}
                        className="text-xs px-2 py-1 h-6"
                      >
                        Retry
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          console.log(
                            "Debug Info - Access Token:",
                            accessToken
                              ? "Available"
                              : "Not Available",
                          );
                          console.log(
                            "API Connected Status:",
                            apiConnected,
                          );
                          toast.info(
                            "Check console for debug information",
                          );
                        }}
                        className="text-xs px-2 py-1 h-6"
                      >
                        Debug
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Select
                value={practiceMode}
                onValueChange={(
                  value:
                    | "conversation"
                    | "mock_test"
                    | "feedback",
                ) => setPracticeMode(value)}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="conversation">
                    Conversation
                  </SelectItem>
                  <SelectItem value="mock_test">
                    Mock Test
                  </SelectItem>
                  <SelectItem value="feedback">
                    Feedback Mode
                  </SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => getRandomQuestion()}
              >
                Random Question
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={clearChat}
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
        {/* Chat Area */}
        <div className="lg:col-span-3 flex flex-col">
          <Card className="flex-1 flex flex-col min-h-0 relative">
            <CardContent className="flex flex-col p-0 h-[600px]">
              {/* Messages */}
              <ScrollArea
                className="flex-1 p-6"
                ref={chatContainerRef}
              >
                {messages.map((message) => {
                  if (message.type === "system") {
                    return (
                      <div
                        key={message.id}
                        className="flex justify-center mb-4"
                      >
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 max-w-2xl">
                          <p className="text-blue-800 text-sm text-center">
                            {message.content}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={message.id}
                      className={`flex ${message.type === "user" ? "justify-end" : "justify-start"} mb-4`}
                    >
                      <div
                        className={`max-w-2xl ${message.type === "user" ? "bg-primary text-primary-foreground" : "bg-muted"} rounded-lg p-4`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${message.type === "user" ? "bg-primary-foreground/20" : "bg-gradient-to-br from-yellow-400 to-orange-400 border-2 border-yellow-300 shadow-md"}`}
                          >
                            {message.type === "user" ? (
                              <User className="w-4 h-4" />
                            ) : (
                              <PsyduckLogo
                                className="w-8 h-8"
                                variant="normal"
                              />
                            )}
                          </div>
                          <div className="flex-1">
                            <div
                              className={`${message.type === "user" ? "text-primary-foreground" : "text-foreground"}`}
                            >
                              {message.content
                                .split("\n")
                                .map((line, index) => (
                                  <p
                                    key={index}
                                    className={
                                      index > 0 ? "mt-2" : ""
                                    }
                                  >
                                    {line}
                                  </p>
                                ))}
                            </div>

                            {message.metadata && (
                              <div className="mt-3 space-y-2">
                                {message.metadata.keyPhrases &&
                                  message.metadata.keyPhrases
                                    .length > 0 && (
                                    <div>
                                      <p className="text-xs font-medium mb-1 opacity-80">
                                        Key Phrases:
                                      </p>
                                      <div className="flex flex-wrap gap-1">
                                        {message.metadata.keyPhrases.map(
                                          (
                                            phrase: string,
                                            index: number,
                                          ) => (
                                            <Badge
                                              key={index}
                                              variant="secondary"
                                              className="text-xs"
                                            >
                                              {phrase}
                                            </Badge>
                                          ),
                                        )}
                                      </div>
                                    </div>
                                  )}

                                {message.metadata.suggestions &&
                                  message.metadata.suggestions
                                    .length > 0 && (
                                    <div>
                                      <p className="text-xs font-medium mb-1 opacity-80">
                                        Suggestions:
                                      </p>
                                      <ul className="text-xs space-y-1 opacity-90">
                                        {message.metadata.suggestions.map(
                                          (
                                            suggestion: string,
                                            index: number,
                                          ) => (
                                            <li key={index}>
                                              • {suggestion}
                                            </li>
                                          ),
                                        )}
                                      </ul>
                                    </div>
                                  )}
                              </div>
                            )}

                            <p
                              className={`text-xs mt-2 opacity-70`}
                            >
                              {message.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {isLoading && (
                  <div className="flex justify-start mb-4">
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4 max-w-2xl">
                      <PsyduckLoading
                        message="可达鸭正在思考你的回答..."
                        className="p-0"
                      />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </ScrollArea>

              {/* Input Area */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <div className="flex-1 flex gap-2">
                    <Input
                      value={inputMessage}
                      onChange={(e) =>
                        setInputMessage(e.target.value)
                      }
                      placeholder={
                        !studentProfile
                          ? "Please set up your profile first..."
                          : currentQuestion
                            ? "Type your answer or practice response..."
                            : "Ask me any IELTS speaking question or request a random one..."
                      }
                      onKeyPress={(e) =>
                        e.key === "Enter" &&
                        !e.shiftKey &&
                        sendMessage()
                      }
                      disabled={isLoading || !studentProfile}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={toggleRecording}
                      className={
                        isRecording
                          ? "bg-red-100 text-red-700"
                          : ""
                      }
                    >
                      {isRecording ? (
                        <MicOff className="w-4 h-4" />
                      ) : (
                        <Mic className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  <Button
                    onClick={sendMessage}
                    disabled={
                      isLoading ||
                      !inputMessage.trim() ||
                      !studentProfile
                    }
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>

                {/* Quick Actions */}
                <div className="flex gap-2 mt-2">
                  <Button variant="outline" size="sm" onClick={() => getRandomQuestion('1')}>
                    Part 1
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => getRandomQuestion('2')}>
                    Part 2
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => getRandomQuestion('3')}>
                    Part 3
                  </Button>
                  
                  {/* 实时状态指示器 */}
                  {realTimeEnabled && (
                    <div className="flex items-center gap-2 ml-auto">
                      <Badge 
                        variant={isRealtimeConnected ? "default" : "secondary"}
                        className="flex items-center gap-1 text-xs"
                      >
                        {isRealtimeConnected ? (
                          <>
                            <Wifi className="w-3 h-3" />
                            实时
                          </>
                        ) : (
                          <>
                            <WifiOff className="w-3 h-3" />
                            离线
                          </>
                        )}
                      </Badge>
                      {onlineUsers > 0 && (
                        <Badge variant="outline" className="text-xs">
                          {onlineUsers}人在线
                        </Badge>
                      )}
                    </div>
                  )}
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={scrollToTop}
                    className="ml-2"
                    title="Scroll to top"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
            
            {/* Floating Scroll Buttons */}
            {showScrollToTop && (
              <Button
                variant="outline"
                size="sm"
                onClick={scrollToTop}
                className="absolute top-4 right-4 z-10 shadow-lg bg-white/90 backdrop-blur-sm hover:bg-white/100 transition-all duration-200"
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
            )}
            
            {showScrollToBottom && (
              <Button
                variant="outline"
                size="sm"
                onClick={scrollToBottom}
                className="absolute bottom-20 right-4 z-10 shadow-lg bg-white/90 backdrop-blur-sm hover:bg-white/100 transition-all duration-200"
              >
                <ArrowDown className="w-4 h-4" />
              </Button>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Session Stats */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Award className="w-4 h-4" />
                Session Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Questions
                </span>
                <span className="text-sm font-medium">
                  {sessionStats.questionsAnswered}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Vocabulary
                </span>
                <span className="text-sm font-medium">
                  {sessionStats.vocabularyUsed.size}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">
                  Key Phrases
                </span>
                <span className="text-sm font-medium">
                  {sessionStats.keyPhrasesUsed.size}
                </span>
              </div>
              {currentQuestion && (
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground mb-1">
                    Current Topic
                  </p>
                  <Badge variant="outline" className="text-xs">
                    {currentQuestion.topic}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Song Recommendation */}
          <SongRecommendation
            onSongSelect={handleSongSelect}
            studentProfile={studentProfile}
          />
        </div>
      </div>

      {/* Song Practice Modal */}
      {showSongPractice && selectedSong && (
        <Dialog
          open={showSongPractice}
          onOpenChange={setShowSongPractice}
        >
          <DialogContent className="max-w-4xl h-[80vh]">
            <DialogHeader>
              <DialogTitle>
                Song Practice: {selectedSong.title}
              </DialogTitle>
            </DialogHeader>
            <div className="flex-1 overflow-hidden">
              <SongPractice
                song={selectedSong}
                studentProfile={studentProfile}
                onClose={handleSongPracticeClose}
              />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}