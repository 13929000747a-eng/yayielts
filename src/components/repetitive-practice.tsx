import React, { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { ScrollArea } from "./ui/scroll-area";
import { Input } from "./ui/input";
import { toast } from "sonner@2.0.3";
import { PsyduckLogo } from "./psyduck-logo";
import {
  RotateCcw,
  Play,
  Plus,
  Target,
  RefreshCw,
  Heart,
  BookOpen,
  Volume2,
  Pause,
  Clock,
  Award,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  Star,
  Brain,
  Library,
} from "lucide-react";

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

interface RepetitivePracticeProps {
  accessToken: string | null;
  studentProfile: StudentProfile | null;
}

interface PracticeItem {
  id: string;
  question: string;
  answer: string;
  source: "generation_mode" | "manual" | "template";
  createdAt: string;
  difficulty?: "easy" | "medium" | "hard";
  tags?: string[];
  studentProfile?: {
    name: string;
    targetScore: string;
  };
  repetitions?: number;
  lastPracticed?: string;
}

interface RepetitionSession {
  answerRepetitions: number;
  currentPhase: "answer" | "question" | "idle";
  startTime: number;
  sessionDuration: number;
}

interface TopicQuestion {
  id: string;
  part: "1" | "2" | "3";
  topic: string;
  question: string;
  difficulty: "easy" | "medium" | "hard";
  keywords: string[];
  isFavorited?: boolean;
}

interface TopicSelector {
  category: "all" | "favorited" | "generated";
  searchTerm: string;
}

export function RepetitivePractice({
  accessToken,
  studentProfile,
}: RepetitivePracticeProps) {
  const [practiceItems, setPracticeItems] = useState<
    PracticeItem[]
  >([]);
  const [currentItem, setCurrentItem] =
    useState<PracticeItem | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [session, setSession] = useState<RepetitionSession>({
    questionRepetitions: 0,
    answerRepetitions: 0,
    totalCycles: 0,
    currentPhase: "idle",
    startTime: 0,
    sessionDuration: 0,
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [topicQuestions, setTopicQuestions] = useState<TopicQuestion[]>([]);
  const [favoritedQuestions, setFavoritedQuestions] = useState<TopicQuestion[]>([]);
  const [generatedItems, setGeneratedItems] = useState<PracticeItem[]>([]);
  const [selector, setSelector] = useState<TopicSelector>({
    category: "all",
    searchTerm: "",
  });
  const speechRef = useRef<SpeechSynthesisUtterance | null>(
    null,
  );
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load practice items on component mount
  useEffect(() => {
    loadPracticeItems();
    loadTopicQuestions();
    loadGeneratedItems();
  }, [accessToken]);

  // Update session duration timer
  useEffect(() => {
    if (session.startTime > 0) {
      intervalRef.current = setInterval(() => {
        setSession((prev) => ({
          ...prev,
          sessionDuration: Math.floor(
            (Date.now() - prev.startTime) / 1000,
          ),
        }));
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [session.startTime]);

  const loadPracticeItems = async () => {
    try {
      // Load from local storage first
      const localItems = JSON.parse(
        localStorage.getItem("repetitive_practice_items") ||
          "[]",
      );

      // Add some sample items if none exist
      if (localItems.length === 0) {
        const sampleItems: PracticeItem[] = [
          {
            id: "sample_1",
            question: "Describe your hometown.",
            answer:
              "I come from Beijing, which is the capital city of China. It's a bustling metropolis with over 20 million people. What I love most about my hometown is the perfect blend of ancient history and modern development. You can see traditional hutongs right next to towering skyscrapers. The city has an incredible energy that never stops, and there's always something exciting happening.",
            source: "template",
            createdAt: new Date().toISOString(),
            difficulty: "medium",
            tags: ["Part 1", "hometown"],
            repetitions: 0,
          },
          {
            id: "sample_2",
            question: "What do you do in your free time?",
            answer:
              "In my free time, I really enjoy reading books, especially science fiction novels. I find them incredibly fascinating because they allow me to explore different worlds and possibilities. I also love going for walks in the park near my house, as it helps me relax and clear my mind after a busy day. Sometimes I meet up with friends for coffee and we discuss our latest projects or just catch up on life.",
            source: "template",
            createdAt: new Date().toISOString(),
            difficulty: "easy",
            tags: ["Part 1", "hobbies"],
            repetitions: 0,
          },
        ];

        localStorage.setItem(
          "repetitive_practice_items",
          JSON.stringify(sampleItems),
        );
        setPracticeItems(sampleItems);
        setCurrentItem(sampleItems[0]);
      } else {
        setPracticeItems(localItems);
        setCurrentItem(localItems[0]);
      }

      // Try to load from backend as well
      if (accessToken) {
        try {
          const response = await fetch(
            `https://rcqgyyegcxkzmwaqzktw.supabase.co/functions/v1/server/make-server-ec0a85fe/repetitive-practice/items`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            },
          );

          if (response.ok) {
            const data = await response.json();
            if (data.items && data.items.length > 0) {
              // Merge with local items, prioritizing backend items
              const mergedItems = [
                ...data.items,
                ...localItems.filter(
                  (local) =>
                    !data.items.some(
                      (backend: PracticeItem) =>
                        backend.id === local.id,
                    ),
                ),
              ];
              setPracticeItems(mergedItems);
              if (mergedItems.length > 0) {
                setCurrentItem(mergedItems[0]);
              }
            }
          }
        } catch (error) {
          console.log(
            "Backend unavailable, using local storage",
          );
        }
      }
    } catch (error) {
      console.error("Failed to load practice items:", error);
      toast.error(
        "加载练习材料失败 / Failed to load practice items",
      );
    }
  };

  const loadTopicQuestions = async () => {
    try {
      // Load from localStorage first
      const localQuestions = JSON.parse(
        localStorage.getItem("ielts_questions") || "[]"
      );
      
      // Load favorited questions
      const favorited = JSON.parse(
        localStorage.getItem("favorited_questions") || "[]"
      );
      
      setTopicQuestions(localQuestions);
      setFavoritedQuestions(favorited);

      // Try to load from backend if available
      if (accessToken) {
        try {
          const response = await fetch(
            `https://rcqgyyegcxkzmwaqzktw.supabase.co/functions/v1/server/make-server-ec0a85fe/questions`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          );

          if (response.ok) {
            const data = await response.json();
            if (data.questions) {
              setTopicQuestions(data.questions);
            }
          }
        } catch (error) {
          console.log("Backend questions unavailable, using local storage");
        }
      }
    } catch (error) {
      console.error("Failed to load topic questions:", error);
    }
  };

  const loadGeneratedItems = async () => {
    try {
      // Load generated answers that are favorited
      const savedAnswers = JSON.parse(
        localStorage.getItem("saved_answers") || "[]"
      );
      
      const generatedPracticeItems = savedAnswers
        .filter((answer: any) => answer.isFavorited)
        .map((answer: any) => ({
          id: answer.id || `generated_${Date.now()}_${Math.random()}`,
          question: answer.question || "Generated question",
          answer: answer.answer || "",
          source: "generation_mode" as const,
          createdAt: answer.createdAt || new Date().toISOString(),
          difficulty: answer.difficulty || "medium",
          tags: answer.tags || ["Generated"],
          repetitions: 0,
        }));
      
      setGeneratedItems(generatedPracticeItems);
    } catch (error) {
      console.error("Failed to load generated items:", error);
    }
  };

  const convertQuestionToPracticeItem = (question: TopicQuestion): PracticeItem => {
    return {
      id: `topic_${question.id}`,
      question: question.question,
      answer: `This is a template answer for: ${question.question}. Please provide your own response based on your personal experience and background.`,
      source: "template",
      createdAt: new Date().toISOString(),
      difficulty: question.difficulty,
      tags: [question.topic, `Part ${question.part}`],
      repetitions: 0,
    };
  };

  const handleTopicSelect = (question: TopicQuestion) => {
    const practiceItem = convertQuestionToPracticeItem(question);
    setPracticeItems([practiceItem]);
    setCurrentItem(practiceItem);
    setCurrentIndex(0);
    
    // Reset session
    setSession({
      answerRepetitions: 0,
      currentPhase: "idle",
      startTime: 0,
      sessionDuration: 0,
    });

    toast.success(
      `已选择题目：${question.question.substring(0, 50)}... / Topic selected`
    );
  };

  const handleGeneratedSelect = (item: PracticeItem) => {
    setPracticeItems([item]);
    setCurrentItem(item);
    setCurrentIndex(0);
    
    // Reset session
    setSession({
      answerRepetitions: 0,
      currentPhase: "idle",
      startTime: 0,
      sessionDuration: 0,
    });

    toast.success(
      `已选择生成答案 / Generated answer selected`
    );
  };

  const getFilteredQuestions = () => {
    let questions: TopicQuestion[] = [];
    
    switch (selector.category) {
      case "all":
        questions = topicQuestions;
        break;
      case "favorited":
        questions = favoritedQuestions;
        break;
      case "generated":
        return generatedItems;
      default:
        questions = topicQuestions;
    }

    if (selector.searchTerm) {
      questions = questions.filter(
        (q) =>
          q.question.toLowerCase().includes(selector.searchTerm.toLowerCase()) ||
          q.topic.toLowerCase().includes(selector.searchTerm.toLowerCase())
      );
    }

    return questions;
  };

  const startSession = (item: PracticeItem) => {
    setCurrentItem(item);
    setSession({
      answerRepetitions: 0,
      currentPhase: "answer",
      startTime: Date.now(),
      sessionDuration: 0,
    });
    toast.success(
      "🤯 复读机会话开始！专注答案朗读 / Repetitive session started! Focus on answer reading",
    );
  };

  const speakText = (text: string, callback?: () => void) => {
    if ("speechSynthesis" in window) {
      // Stop any current speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 0.8;

      // Use English voice for better pronunciation
      const voices = window.speechSynthesis.getVoices();
      const englishVoice =
        voices.find((voice) => voice.lang.includes("en")) ||
        voices[0];
      if (englishVoice) {
        utterance.voice = englishVoice;
      }

      utterance.onend = () => {
        setIsPlaying(false);
        if (callback) callback();
      };

      utterance.onerror = () => {
        setIsPlaying(false);
        toast.error("语音播放失败 / Speech playback failed");
      };

      speechRef.current = utterance;
      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    } else {
      toast.error(
        "您的浏览器不支持语音功能 / Speech not supported in your browser",
      );
    }
  };

  const handlePlayQuestion = () => {
    if (!currentItem) return;

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    speakText(currentItem.question);
  };

  const handleCompleteAnswer = () => {
    if (!currentItem) return;

    // Increment answer repetitions
    const newAnswerReps = session.answerRepetitions + 1;

    setSession((prev) => ({
      ...prev,
      answerRepetitions: newAnswerReps,
      currentPhase: "question",
    }));

    // Auto-play question after a short delay
    setTimeout(() => {
      if (currentItem) {
        speakText(currentItem.question, () => {
          setSession((prev) => ({
            ...prev,
            currentPhase: "answer",
          }));
        });
      }
    }, 500);

    // Show positive feedback
    const encouragements = [
      "🔥 很棒！继续保持",
      "🎯 完美的重复练习",
      "⭐ 你的发音在进步",
      "💪 坚持就是胜利",
      "🏆 专业的练习态度",
    ];
    const randomEncouragement =
      encouragements[
        Math.floor(Math.random() * encouragements.length)
      ];
    toast.success(
      `${randomEncouragement} / Great! Practice #${newAnswerReps}`,
    );
  };

  const navigateItem = (direction: "prev" | "next") => {
    if (practiceItems.length === 0) return;

    let newIndex;
    if (direction === "prev") {
      newIndex =
        currentIndex > 0
          ? currentIndex - 1
          : practiceItems.length - 1;
    } else {
      newIndex =
        currentIndex < practiceItems.length - 1
          ? currentIndex + 1
          : 0;
    }

    setCurrentIndex(newIndex);
    setCurrentItem(practiceItems[newIndex]);

    // Reset session but don't auto-start
    setSession({
      answerRepetitions: 0,
      currentPhase: "idle",
      startTime: 0,
      sessionDuration: 0,
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!accessToken) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent className="text-center">
          <PsyduckLogo className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground">
            请先登录以使用复读机功能
          </p>
          <p className="text-muted-foreground text-sm">
            Please sign in to use repetitive practice
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!currentItem) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent className="text-center space-y-4">
          <RotateCcw className="w-16 h-16 mx-auto text-muted-foreground opacity-50" />
          <div>
            <p className="text-muted-foreground">
              没有找到练习材料
            </p>
            <p className="text-muted-foreground text-sm">
              前往生成模式收藏一些答案，或者
            </p>
          </div>
          <Button onClick={loadPracticeItems} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            重新加载 Reload
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="h-full flex gap-4 p-4">
      {/* Left Sidebar - Topic Selector */}
      <div className="w-80 flex-shrink-0">
        <Card className="h-full">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Library className="w-5 h-5 text-blue-500" />
              题库选择 Topic Library
            </CardTitle>
            
            {/* Category Tabs */}
            <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
              <Button
                variant={selector.category === "all" ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelector(prev => ({ ...prev, category: "all" }))}
                className="flex-1 text-xs h-8"
              >
                <BookOpen className="w-3 h-3 mr-1" />
                全部题目
              </Button>
              <Button
                variant={selector.category === "favorited" ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelector(prev => ({ ...prev, category: "favorited" }))}
                className="flex-1 text-xs h-8"
              >
                <Star className="w-3 h-3 mr-1" />
                收藏题目
              </Button>
              <Button
                variant={selector.category === "generated" ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelector(prev => ({ ...prev, category: "generated" }))}
                className="flex-1 text-xs h-8"
              >
                <Brain className="w-3 h-3 mr-1" />
                生成答案
              </Button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="搜索题目或话题..."
                value={selector.searchTerm}
                onChange={(e) => setSelector(prev => ({ ...prev, searchTerm: e.target.value }))}
                className="pl-10"
              />
            </div>
          </CardHeader>

          <CardContent className="p-0 flex-1">
            <ScrollArea className="h-full">
              <div className="p-4 space-y-2">
                {selector.category === "generated" ? (
                  // Generated items
                  generatedItems.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Brain className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">暂无生成的收藏答案</p>
                      <p className="text-xs">去对话模式生成并收藏答案</p>
                    </div>
                  ) : (
                    generatedItems.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handleGeneratedSelect(item)}
                        className="p-3 border border-gray-200 rounded-lg hover:bg-orange-50 hover:border-orange-300 cursor-pointer transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <Badge variant="outline" className="text-xs bg-orange-100 text-orange-600">
                            🤯 Generated
                          </Badge>
                        </div>
                        <p className="text-sm line-clamp-2 mb-2">
                          {item.question}
                        </p>
                        <p className="text-xs text-gray-500 line-clamp-1">
                          {item.answer.substring(0, 60)}...
                        </p>
                      </div>
                    ))
                  )
                ) : (
                  // Topic questions
                  getFilteredQuestions().length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">没有找到相关题目</p>
                      <p className="text-xs">尝试调整搜索条件</p>
                    </div>
                  ) : (
                    (getFilteredQuestions() as TopicQuestion[]).map((question) => (
                      <div
                        key={question.id}
                        onClick={() => handleTopicSelect(question)}
                        className="p-3 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 cursor-pointer transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <Badge variant="outline" className="text-xs">
                            Part {question.part}
                          </Badge>
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              question.difficulty === "easy" 
                                ? "bg-green-100 text-green-600" 
                                : question.difficulty === "medium"
                                ? "bg-yellow-100 text-yellow-600"
                                : "bg-red-100 text-red-600"
                            }`}
                          >
                            {question.difficulty}
                          </Badge>
                        </div>
                        <p className="text-sm font-medium mb-1">{question.topic}</p>
                        <p className="text-xs text-gray-600 line-clamp-2">
                          {question.question}
                        </p>
                      </div>
                    ))
                  )
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Right Main Area - Practice Interface */}
      <div className="flex-1 flex flex-col space-y-4">
        {/* Header with navigation */}
        <Card>
          <CardHeader className="pb-3">
            {currentItem && (
              <div className="text-center">
                <CardTitle className="text-lg text-gray-700">
                  当前话题 Current Topic
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  {currentItem.question}
                </p>
              </div>
            )}
          </CardHeader>
        </Card>

        {currentItem ? (
          <>
            {/* Main practice area */}
            <Card className="flex-1 min-h-0">
              <CardContent className="h-full p-6 flex flex-col">
                {/* Question section */}
                <div className="mb-8">
                  <div className="text-center mb-4">

                  </div>
                  <div className="relative p-5 bg-blue-50 rounded-lg border border-blue-200">
                    {/* Question label embedded in the blue box */}
                    <div className="absolute -top-3 left-4 px-2 bg-blue-50 border border-blue-200 rounded">
                      <h3 className="text-sm font-medium text-muted-foreground">
                        问题 Question
                      </h3>
                    </div>
                    
                    {/* Play button on the right side */}
                    <div className="absolute top-3 right-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePlayQuestion}
                        disabled={!currentItem}
                        className="hover:bg-blue-100 border-blue-300 p-2"
                      >
                        {isPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                    
                    {/* Question text with padding to avoid overlap with button */}
                    <p className="text-lg text-blue-900 text-center leading-relaxed pr-12">
                      {currentItem.question}
                    </p>
                  </div>
                </div>

                {/* Answer section - Main focus */}
                <div className="flex-1 flex flex-col justify-center">
                  <div className="text-center mb-8">

                    <div className="relative p-8 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl border-2 border-orange-200 shadow-inner">
                      {/* Answer label embedded in the orange box */}
                      <div className="absolute -top-3 left-4 px-2 bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded">
                        <h3 className="text-sm font-medium text-muted-foreground">
                          答案 Answer - 大声朗读
                        </h3>
                      </div>
                      
                      <p className="text-lg leading-relaxed text-gray-800 text-left">
                        {currentItem.answer}
                      </p>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center justify-center gap-4 mb-6">
                    {/* Left navigation arrow */}
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => navigateItem("prev")}
                      className="p-3 hover:bg-gray-50 border-gray-300"
                      disabled={practiceItems.length <= 1}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </Button>

                    {/* Main practice button */}
                    {session.startTime === 0 ? (
                      <Button
                        onClick={() => startSession(currentItem)}
                        size="lg"
                        className="bg-gradient-to-r from-orange-400 to-red-400 hover:from-orange-500 hover:to-red-500 text-white px-8 py-3"
                      >
                        <Target className="w-5 h-5 mr-2" />
                        开始练习 Start Practice
                      </Button>
                    ) : (
                      <Button
                        onClick={handleCompleteAnswer}
                        size="lg"
                        className="bg-gradient-to-r from-green-400 to-green-500 hover:from-green-500 hover:to-green-600 text-white px-8 py-3"
                      >
                        <Plus className="w-5 h-5 mr-2" />
                        完成朗读 +{session.answerRepetitions + 1}
                      </Button>
                    )}

                    {/* Right navigation arrow */}
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => navigateItem("next")}
                      className="p-3 hover:bg-gray-50 border-gray-300"
                      disabled={practiceItems.length <= 1}
                    >
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </div>

            {/* Statistics */}
            {session.startTime > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md mx-auto">
                <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-3xl font-bold text-green-600">
                    {session.answerRepetitions}
                  </div>
                  <div className="text-sm text-green-600">
                    答案朗读次数
                  </div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="text-3xl font-bold text-orange-600">
                    {formatTime(session.sessionDuration)}
                  </div>
                  <div className="text-sm text-orange-600">
                    练习时长
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

            {/* Practice flow explanation */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-center gap-2 md:gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1 md:gap-2">
                    <span className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 text-xs">
                      1
                    </span>
                    <span className="text-xs md:text-sm">朗读答案</span>
                  </div>
                  <span className="text-xs">→</span>
                  <div className="flex items-center gap-1 md:gap-2">
                    <span className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-xs">
                      2
                    </span>
                    <span className="text-xs md:text-sm">按完成</span>
                  </div>
                  <span className="text-xs">→</span>
                  <div className="flex items-center gap-1 md:gap-2">
                    <span className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs">
                      3
                    </span>
                    <span className="text-xs md:text-sm">自动播放题目</span>
                  </div>
                  <span className="text-xs">→</span>
                  <div className="flex items-center gap-1 md:gap-2">
                    <span className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 text-xs">
                      ♻️
                    </span>
                    <span className="text-xs md:text-sm">循环重복</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          // Empty state - no item selected
          <Card className="flex-1 flex items-center justify-center">
            <CardContent className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-orange-100 to-red-100 rounded-full flex items-center justify-center">
                <RotateCcw className="w-10 h-10 text-orange-500 opacity-50" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-2">
                  选择练习材料 Select Practice Material
                </h3>
                <p className="text-sm text-gray-500 max-w-md">
                  从左侧题库中选择一个题目开始复读练习，或选择之前生成的收藏答案进行练习。
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  Choose a topic from the left sidebar to start repetitive practice.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// Simple PsyduckLogo component for fallback
const PsyduckLogo = ({ className }: { className?: string }) => (
  <div
    className={`rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center ${className}`}
  >
    <span className="text-white font-bold">🤯</span>
  </div>
);