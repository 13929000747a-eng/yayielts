import { useState, useEffect, useRef } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { ScrollArea } from "./ui/scroll-area";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "./ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import {
  MessageSquare,
  Plus,
  Search,
  Filter,
  Clock,
  Users,
  BookOpen,
  Mic,
  Square,
  Play,
  Pause,
  Download,
  MessageCircle,
  ThumbsUp,
  ThumbsDown,
  Send,
  Volume2,
  User,
  Heart,
  Star,
  Calendar,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import {
  makeApiCall,
  makeApiUpload,
} from "../utils/api-config";
import { motion, AnimatePresence } from "motion/react";
import psyduckImage from 'figma:asset/e372d760f9ac955f8d7084489c0b3c9f07a7197f.png';

interface IELTSQuestion {
  id: string;
  part: "1" | "2" | "3";
  topic: string;
  question: string;
  difficulty: "easy" | "medium" | "hard";
  keywords: string[];
  followUpQuestions?: string[];
  createdAt?: string;
}

interface TopicGroup {
  id: string;
  title: string;
  category: "全部" | "事情" | "人物" | "地点" | "物体";
  difficulty: "easy" | "medium" | "hard";
  questions: string[];
  createdAt?: string;
}

interface DiscussionResponse {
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
  userReaction?: "like" | "dislike";
}

interface QuestionBankProps {
  accessToken: string | null;
  onQuestionSelect?: (question: IELTSQuestion) => void;
}

export function IELTSQuestionBank({
  accessToken,
  onQuestionSelect,
}: QuestionBankProps) {
  const [topicGroups, setTopicGroups] = useState<TopicGroup[]>([]);
  const [filteredTopics, setFilteredTopics] = useState<TopicGroup[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("newest");
  const [selectedTopicFilter, setSelectedTopicFilter] = useState("全部");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [selectedPart, setSelectedPart] = useState("1");
  const [savedQuestions, setSavedQuestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<IELTSQuestion | null>(null);
  const [showDiscussion, setShowDiscussion] = useState(false);
  const [discussionResponses, setDiscussionResponses] = useState<DiscussionResponse[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const audioRefs = useRef<{ [key: string]: HTMLAudioElement }>({});
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Pre-loaded IELTS topic groups organized by categories
  const defaultTopicGroups: TopicGroup[] = [
    // 事情 (Activities/Things)
    {
      id: "taking-photos",
      title: "Taking Photos",
      category: "事情",
      difficulty: "easy",
      questions: [
        "Do you like taking photos?",
        "Do you like taking selfies?",
        "What is your favourite family photo?",
        "Do you want to improve your photography skills?"
      ],
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
    {
      id: "cooking",
      title: "Cooking",
      category: "事情", 
      difficulty: "easy",
      questions: [
        "Do you like cooking?",
        "Who taught you to cook?",
        "When did you start cooking?",
        "What cooking shows do you watch?"
      ],
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: "shopping",
      title: "Shopping",
      category: "事情",
      difficulty: "medium",
      questions: [
        "Do you like shopping?",
        "Do you compare prices when you shop?",
        "Is it difficult for you to make choices when you shop?",
        "Do you think expensive products are always better than cheaper ones?"
      ],
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      id: "reading",
      title: "Reading",
      category: "事情",
      difficulty: "easy",
      questions: [
        "Do you like reading?",
        "What kinds of books do you like to read?",
        "Do you read books related to your profession?",
        "Do you read for pleasure or for work?"
      ],
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    },

    // 人物 (People)
    {
      id: "friends",
      title: "Friends",
      category: "人物",
      difficulty: "easy",
      questions: [
        "Do you have many friends?",
        "How do you make friends?",
        "Do you keep in touch with friends from your childhood?",
        "What do you usually do with your friends?"
      ],
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
    {
      id: "family",
      title: "Family",
      category: "人物",
      difficulty: "easy",
      questions: [
        "How often do you meet with your family?",
        "How do you spend time with your family?",
        "Do you want to live with your family in the future?",
        "Are you close to all of your family members?"
      ],
      createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    },
    {
      id: "teachers",
      title: "Teachers",
      category: "人物",
      difficulty: "medium",
      questions: [
        "Do you want to be a teacher in the future?",
        "Do you remember one of your teachers?",
        "What were your primary school teachers like?",
        "Do you have a favourite teacher?"
      ],
      createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    },

    // 地点 (Places)
    {
      id: "hometown",
      title: "Hometown",
      category: "地点",
      difficulty: "easy",
      questions: [
        "Where do you come from?",
        "What do you like about your hometown?",
        "What needs to be improved in your hometown?",
        "Would you like to live there in the future?"
      ],
      createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    },
    {
      id: "parks",
      title: "Parks",
      category: "地点",
      difficulty: "easy",
      questions: [
        "Do you often go to parks?",
        "What activities can be done in a park?",
        "Do you think there are enough parks in your hometown?",
        "What do you like most about a park?"
      ],
      createdAt: new Date(Date.now() - 9 * 86400000).toISOString(),
    },
    {
      id: "libraries",
      title: "Libraries",
      category: "地点",
      difficulty: "medium",
      questions: [
        "Do you often go to the library?",
        "What do you usually do in the library?",
        "Did you go to the library when you were a kid?",
        "Do Chinese kids often go to the library?"
      ],
      createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    },

    // 物体 (Objects)
    {
      id: "mobile-phones",
      title: "Mobile Phones",
      category: "物体",
      difficulty: "easy",
      questions: [
        "What was your first mobile phone?",
        "Do you often use your mobile phone for texting or calls?",
        "Will you buy a new mobile phone in the future?",
        "How has your mobile phone changed your life?"
      ],
      createdAt: new Date(Date.now() - 11 * 86400000).toISOString(),
    },
    {
      id: "keys",
      title: "Keys",
      category: "物体",
      difficulty: "easy",
      questions: [
        "Do you always bring a lot of keys with you?",
        "Have you ever lost your keys?",
        "Do you often forget the keys and lock yourself out?",
        "Do you think it's a good idea to leave your keys with a neighbour?"
      ],
      createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    },
    {
      id: "bags",
      title: "Bags",
      category: "물체",
      difficulty: "medium",
      questions: [
        "Do you usually carry a bag?",
        "Do you change your bags often?",
        "What kind of bags do you like?",
        "Is a bag an ideal gift?"
      ],
      createdAt: new Date(Date.now() - 13 * 86400000).toISOString(),
    },
  ];

  const topicCategories = ["全部", "事情", "人物", "地点", "物体"];
  const popularSearchTerms = [
    "工作 work",
    "家乡 hometown", 
    "爱好 hobbies"
  ];

  useEffect(() => {
    loadTopicGroups();
  }, [accessToken]);

  useEffect(() => {
    filterTopics();
  }, [
    topicGroups,
    searchTerm,
    selectedTopicFilter,
    selectedDifficulty,
    selectedPart,
    selectedCategory,
    savedQuestions,
  ]);

  useEffect(() => {
    loadSavedQuestions();
  }, [accessToken]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingTime(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const loadTopicGroups = async () => {
    if (!accessToken) {
      setTopicGroups(defaultTopicGroups);
      return;
    }

    try {
      const response = await makeApiCall(
        "/ielts-topic-groups",
        {},
        accessToken,
      );

      if (response.ok) {
        const data = await response.json();
        const loadedTopics = data.topicGroups || [];
        const allTopics = [...defaultTopicGroups, ...loadedTopics];
        setTopicGroups(allTopics);
      } else {
        setTopicGroups(defaultTopicGroups);
      }
    } catch (error) {
      console.error("Failed to load topic groups:", error);
      setTopicGroups(defaultTopicGroups);
    }
  };

  const loadSavedQuestions = async () => {
    if (!accessToken) return;

    try {
      const response = await makeApiCall(
        "/user/saved-questions",
        {},
        accessToken,
      );
      if (response.ok) {
        const data = await response.json();
        setSavedQuestions(data.savedQuestions || []);
      }
    } catch (error) {
      console.error("Failed to load saved questions:", error);
    }
  };

  const filterTopics = () => {
    let filtered = topicGroups;

    // Filter by part (only show Part 1 topics for now)
    if (selectedPart === "1") {
      filtered = filtered.filter(topic => topic);
    } else if (selectedPart === "2") {
      // For Part 2&3, we could add different topic groups later
      filtered = [];
    }

    // Apply category filter
    if (selectedCategory === "saved") {
      filtered = filtered.filter((topic) =>
        savedQuestions.includes(topic.id),
      );
    } else if (selectedCategory === "newest") {
      filtered = filtered.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      });
    }

    // Filter by topic category
    if (selectedTopicFilter !== "全部") {
      filtered = filtered.filter(
        (topic) => topic.category === selectedTopicFilter,
      );
    }

    // Filter by difficulty
    if (selectedDifficulty !== "all") {
      filtered = filtered.filter(
        (topic) => topic.difficulty === selectedDifficulty,
      );
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (topic) =>
          topic.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          topic.questions.some(q => 
            q.toLowerCase().includes(searchTerm.toLowerCase())
          ),
      );
    }

    setFilteredTopics(filtered);
  };

  const handleTopicSelect = (topic: TopicGroup) => {
    // Create a representative question for the topic
    const representativeQuestion: IELTSQuestion = {
      id: topic.id,
      part: "1",
      topic: topic.title,
      question: topic.questions[0], // Use first question as representative
      difficulty: topic.difficulty,
      keywords: [],
    };
    
    onQuestionSelect?.(representativeQuestion);
    toast.success(`Selected topic: ${topic.title}`);
  };

  const toggleSaveQuestion = async (topicId: string) => {
    if (!accessToken) {
      toast.error("Please sign in to save topics");
      return;
    }

    const isSaved = savedQuestions.includes(topicId);

    try {
      const response = await makeApiCall(
        `/user/saved-questions/${topicId}`,
        {
          method: isSaved ? "DELETE" : "POST",
        },
        accessToken,
      );

      if (response.ok) {
        setSavedQuestions((prev) =>
          isSaved
            ? prev.filter((id) => id !== topicId)
            : [...prev, topicId],
        );
        toast.success(
          isSaved
            ? "Topic removed from saved"
            : "Topic saved",
        );
      }
    } catch (error) {
      console.error("Failed to toggle save topic:", error);
      toast.error("Failed to save topic");
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-500";
      case "medium":
        return "bg-yellow-500";
      case "hard":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const handlePopularSearchClick = (term: string) => {
    setSearchTerm(term);
    setShowSearchDropdown(false);
  };

  const handleCardToggle = (topicId: string) => {
    setExpandedCard(expandedCard === topicId ? null : topicId);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4 p-4 md:p-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
              <MessageSquare className="w-5 h-5" />
              2025 9-12月最新题库！ IELTS Speaking Questions
            </CardTitle>
            
            {/* Search Dropdown */}
            <DropdownMenu 
              open={showSearchDropdown} 
              onOpenChange={setShowSearchDropdown}
            >
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span className="hidden sm:inline">搜索 Search</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <div className="p-3 space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search topics, questions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                      autoFocus
                    />
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      搜索热点 Popular Searches:
                    </p>
                    <div className="space-y-1">
                      {popularSearchTerms.map((term) => (
                        <DropdownMenuItem
                          key={term}
                          onClick={() => handlePopularSearchClick(term)}
                          className="cursor-pointer"
                        >
                          <span className="text-sm">{term}</span>
                        </DropdownMenuItem>
                      ))}
                    </div>
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Question Categories */}
          <div className="mb-6">
            <Tabs
              value={selectedCategory}
              onValueChange={setSelectedCategory}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 h-auto p-1">
                <TabsTrigger
                  value="newest"
                  className="flex items-center gap-2 py-3"
                >
                  <Calendar className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    Latest Questions 最新题
                  </span>
                  <span className="sm:hidden">Latest</span>
                </TabsTrigger>
                <TabsTrigger
                  value="saved"
                  className="flex items-center gap-2 py-3"
                >
                  <Star className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    Saved Questions 保留题
                  </span>
                  <span className="sm:hidden">
                    Saved ({savedQuestions.length})
                  </span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <Tabs
            value={selectedPart}
            onValueChange={setSelectedPart}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2 h-auto p-1">
              <TabsTrigger
                value="1"
                className="flex flex-col items-center gap-1 py-3 md:flex-row md:gap-2"
              >
                <Users className="w-4 h-4" />
                <div className="text-center">
                  <div className="text-sm font-medium">
                    Part 1
                  </div>
                </div>
              </TabsTrigger>
              <TabsTrigger
                value="2"
                className="flex flex-col items-center gap-1 py-3 md:flex-row md:gap-2"
              >
                <Clock className="w-4 h-4" />
                <div className="text-center">
                  <div className="text-sm font-medium">
                    Part 2&3
                  </div>
                </div>
              </TabsTrigger>
            </TabsList>

            <div className="mt-6 space-y-4">
              {/* Filters */}
              <div className="space-y-4">
                {/* Topic Category Tabs */}
                <Tabs
                  value={selectedTopicFilter}
                  onValueChange={setSelectedTopicFilter}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-5 h-auto p-1">
                    {topicCategories.map((category) => (
                      <TabsTrigger
                        key={category}
                        value={category}
                        className="text-xs py-2"
                      >
                        {category}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>

                {/* NEW Psyduck Difficulty Selector - Full Width Street Crossing */}
                <div className="w-full">
                  <div className="relative border rounded-lg p-4 overflow-hidden">
                    {/* Main crosswalk container */}
                    <div className="flex items-center justify-between w-full">
                      {/* All button - Left side */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedDifficulty("all")}
                        className={`px-4 py-2 h-8 text-sm rounded-md transition-all duration-200 ${
                          selectedDifficulty === "all" 
                            ? "bg-primary text-primary-foreground shadow-sm" 
                            : "hover:bg-muted text-muted-foreground"
                        }`}
                      >
                        All
                      </Button>
                      
                      {/* Crosswalk section - Middle */}
                      <div className="flex-1 mx-4 relative">
                        {/* Road with zebra crossing */}
                        <div className="relative h-16 bg-gray-400 rounded border-y-4 border-gray-600">
                          {/* Zebra stripes - black diagonal lines */}
                          <div className="absolute inset-0 overflow-hidden">
                            {[...Array(12)].map((_, i) => (
                              <div
                                key={i}
                                className="absolute h-full w-3 bg-black opacity-80"
                                style={{
                                  left: `${i * 8}%`,
                                  transform: 'skewX(-15deg)',
                                  transformOrigin: 'center'
                                }}
                              />
                            ))}
                          </div>
                          
                          {/* Psyducks crossing from left to right */}
                          <div className="absolute inset-0 flex items-center">
                            {[...Array(4)].map((_, i) => (
                              <motion.div
                                key={i}
                                className="absolute w-10 h-10"
                                initial={{ x: -50 }}
                                animate={{ 
                                  x: selectedDifficulty === "hard" ? -50 : 
                                     selectedDifficulty === "medium" ? `${200 + (i * 20)}px` :
                                     selectedDifficulty === "easy" ? `${150 + (i * 25)}px` :
                                     `${100 + (i * 30)}px`
                                }}
                                transition={{ 
                                  duration: selectedDifficulty === "hard" ? 0 :
                                           selectedDifficulty === "medium" ? 2 :
                                           selectedDifficulty === "easy" ? 4 :
                                           3,
                                  delay: i * 0.3,
                                  repeat: selectedDifficulty === "hard" ? 0 : Infinity,
                                  repeatType: "reverse" as const,
                                  ease: "linear"
                                }}
                                style={{
                                  filter: selectedDifficulty === "hard" ? "grayscale(0.6) opacity(0.7)" :
                                          selectedDifficulty === "medium" ? "hue-rotate(15deg) brightness(1.1)" :
                                          "brightness(1.1) saturate(1.2)"
                                }}
                              >
                                <motion.img 
                                  src={psyduckImage} 
                                  alt="Psyduck crossing street" 
                                  className="w-full h-full object-contain drop-shadow-md"
                                  animate={{
                                    rotate: selectedDifficulty === "hard" ? [0, -15, 15, -10, 0] :
                                            selectedDifficulty === "medium" ? [0, 8, -8, 0] :
                                            [0, 3, -3, 0]
                                  }}
                                  transition={{
                                    duration: selectedDifficulty === "hard" ? 0.8 :
                                             selectedDifficulty === "medium" ? 1.2 :
                                             2,
                                    repeat: selectedDifficulty === "hard" ? 2 : Infinity,
                                    repeatType: "loop" as const
                                  }}
                                />
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      {/* Traffic Light - Right side */}
                      <div className="relative">
                        <div className="w-4 h-20 bg-gray-600 mx-auto"></div>
                        <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-10 h-24 bg-gray-800 rounded-lg border-2 border-gray-700 shadow-md">
                          {/* Red Light */}
                          <div 
                            className={`w-6 h-6 rounded-full mx-auto mt-1 transition-all duration-300 cursor-pointer hover:scale-110 ${
                              selectedDifficulty === "hard" 
                                ? "bg-red-500 shadow-red-500/50 shadow-lg animate-pulse" 
                                : "bg-red-200"
                            }`}
                            onClick={() => setSelectedDifficulty("hard")}
                            title="Hard Level - Red Light: Psyducks Confused!"
                          />
                          {/* Yellow Light */}
                          <div 
                            className={`w-6 h-6 rounded-full mx-auto mt-1 transition-all duration-300 cursor-pointer hover:scale-110 ${
                              selectedDifficulty === "medium" 
                                ? "bg-yellow-500 shadow-yellow-500/50 shadow-lg animate-pulse" 
                                : "bg-yellow-200"
                            }`}
                            onClick={() => setSelectedDifficulty("medium")}
                            title="Medium Level - Yellow Light: Psyducks Hurry!"
                          />
                          {/* Green Light */}
                          <div 
                            className={`w-6 h-6 rounded-full mx-auto mt-1 transition-all duration-300 cursor-pointer hover:scale-110 ${
                              selectedDifficulty === "easy" 
                                ? "bg-green-500 shadow-green-500/50 shadow-lg animate-pulse" 
                                : "bg-green-200"
                            }`}
                            onClick={() => setSelectedDifficulty("easy")}
                            title="Easy Level - Green Light: Psyducks Stroll!"
                          />
                        </div>
                      </div>
                    </div>
                    
                    {/* Status Text */}
                    <div className="text-center mt-3">
                      <p className="text-sm text-muted-foreground font-medium">
                        {selectedDifficulty === "hard" && "🚨 红灯停！可达鸭们困惑中... Red Light - Psyducks Confused!"}
                        {selectedDifficulty === "medium" && "⚡ 黄灯快走！可达鸭们着急过马路！Yellow Light - Psyducks Hurry!"}
                        {selectedDifficulty === "easy" && "✅ 绿灯慢行！可达鸭们悠闲散步～ Green Light - Psyducks Stroll!"}
                        {selectedDifficulty === "all" && "🤯 选择难度看可达鸭过马路！Choose difficulty to see Psyducks cross!"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Additional Filters */}
                <div className="flex gap-4 items-center">
                  <Button variant="outline" size="sm" className="ml-auto">
                    <Filter className="w-4 h-4 mr-2" />
                    More Filters
                  </Button>
                </div>
              </div>

              {/* Question Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTopics.map((topic) => (
                  <Card
                    key={topic.id}
                    className="hover:shadow-md transition-shadow cursor-pointer group"
                    onClick={() => handleTopicSelect(topic)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-sm group-hover:text-primary transition-colors">
                          {topic.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-full ${getDifficultyColor(
                              topic.difficulty,
                            )}`}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSaveQuestion(topic.id);
                            }}
                            className="p-1 h-6 w-6"
                          >
                            <Heart
                              className={`w-3 h-3 ${
                                savedQuestions.includes(topic.id)
                                  ? "fill-red-500 text-red-500"
                                  : "text-muted-foreground"
                              }`}
                            />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        {topic.questions.slice(0, 2).map((question, index) => (
                          <p key={index} className="text-xs text-muted-foreground line-clamp-2">
                            {question}
                          </p>
                        ))}
                        {topic.questions.length > 2 && (
                          <p className="text-xs text-muted-foreground">
                            +{topic.questions.length - 2} more questions
                          </p>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 mt-3">
                        <Badge variant="secondary" className="text-xs">
                          {topic.category}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {topic.difficulty}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              {filteredTopics.length === 0 && (
                <div className="text-center py-12">
                  <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No topics found</h3>
                  <p className="text-muted-foreground">
                    Try adjusting your filters or search terms
                  </p>
                </div>
              )}
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}