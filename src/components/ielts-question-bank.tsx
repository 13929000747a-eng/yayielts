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
  MessageSquare,
  Search,
  Clock,
  Users,
  Star,
  Calendar,
  Volume2,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import {
  makeApiCall,
} from "../utils/api-config";
import { motion } from "motion/react";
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

interface QuestionBankProps {
  accessToken: string | null;
  onQuestionSelect?: (question: IELTSQuestion) => void;
  onNavigateToDiscussion?: (question: IELTSQuestion) => void;
}

export function IELTSQuestionBank({
  accessToken,
  onQuestionSelect,
  onNavigateToDiscussion,
}: QuestionBankProps) {
  const [topicGroups, setTopicGroups] = useState<TopicGroup[]>([]);
  const [filteredTopics, setFilteredTopics] = useState<TopicGroup[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("newest");
  const [selectedTopicFilter, setSelectedTopicFilter] = useState("全部");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [selectedPart, setSelectedPart] = useState("1");
  const [savedQuestions, setSavedQuestions] = useState<string[]>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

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
      category: "物体",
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

  const loadTopicGroups = async () => {
    // Always use default topics for now - API is having connectivity issues
    setTopicGroups(defaultTopicGroups);
    return;

    // Commented out API call due to server connectivity issues
    /*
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
    */
  };

  const loadSavedQuestions = async () => {
    if (!accessToken) return;

    // Use localStorage as fallback while API is having issues
    try {
      const savedFromStorage = localStorage.getItem('savedQuestions');
      if (savedFromStorage) {
        setSavedQuestions(JSON.parse(savedFromStorage));
      }
    } catch (error) {
      console.error("Failed to load saved questions from storage:", error);
    }

    // Commented out API call due to server connectivity issues
    /*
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
    */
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

  const handleDiscussionNavigate = (topic: TopicGroup) => {
    // Create a representative question for the topic
    const representativeQuestion: IELTSQuestion = {
      id: topic.id,
      part: "1",
      topic: topic.title,
      question: topic.questions[0], // Use first question as representative
      difficulty: topic.difficulty,
      keywords: [],
    };
    
    onNavigateToDiscussion?.(representativeQuestion);
    toast.success(`Navigating to discussion: ${topic.title}`);
  };

  const toggleSaveQuestion = async (topicId: string) => {
    if (!accessToken) {
      toast.error("Please sign in to save topics");
      return;
    }

    const isSaved = savedQuestions.includes(topicId);

    // Update state and localStorage immediately for better UX
    const newSavedQuestions = isSaved
      ? savedQuestions.filter((id) => id !== topicId)
      : [...savedQuestions, topicId];
    
    setSavedQuestions(newSavedQuestions);
    
    // Save to localStorage as fallback
    try {
      localStorage.setItem('savedQuestions', JSON.stringify(newSavedQuestions));
      toast.success(
        isSaved
          ? "Topic removed from saved"
          : "Topic saved",
      );
    } catch (error) {
      console.error("Failed to save to localStorage:", error);
      toast.error("Failed to save topic");
    }

    // Commented out API call due to server connectivity issues
    /*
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
    */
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

                {/* Difficulty and Filters */}
                <div className="flex gap-4 items-center">
                  <div className="flex-1 md:max-w-44">
                    <div className="relative border rounded-lg bg-gradient-to-b from-sky-200 to-sky-100 p-4 overflow-hidden">
                      {/* Sky background */}
                      <div className="absolute inset-0 bg-gradient-to-b from-sky-200 via-sky-100 to-green-200"></div>
                      
                      {/* Traffic Light */}
                      <div className="relative flex items-center justify-between">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedDifficulty("all")}
                          className={`px-3 py-1 h-7 text-xs rounded-md transition-all duration-200 z-10 ${
                            selectedDifficulty === "all" 
                              ? "bg-primary text-primary-foreground shadow-sm" 
                              : "hover:bg-muted text-muted-foreground bg-white/80"
                          }`}
                        >
                          All
                        </Button>
                        
                        {/* Traffic Light Post */}
                        <div className="relative">
                          <div className="w-3 h-16 bg-gray-600 mx-auto"></div>
                          <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-8 h-20 bg-gray-800 rounded-lg border-2 border-gray-700">
                            {/* Red Light */}
                            <div 
                              className={`w-5 h-5 rounded-full mx-auto mt-1 transition-all duration-300 cursor-pointer hover:scale-110 ${
                                selectedDifficulty === "hard" 
                                  ? "bg-red-500 shadow-red-500/50 shadow-lg animate-pulse" 
                                  : "bg-red-200"
                              }`}
                              onClick={() => setSelectedDifficulty("hard")}
                              title="Hard Level - Red Light: Ducks Stop!"
                            />
                            {/* Yellow Light */}
                            <div 
                              className={`w-5 h-5 rounded-full mx-auto mt-1 transition-all duration-300 cursor-pointer hover:scale-110 ${
                                selectedDifficulty === "medium" 
                                  ? "bg-yellow-500 shadow-yellow-500/50 shadow-lg animate-pulse" 
                                  : "bg-yellow-200"
                              }`}
                              onClick={() => setSelectedDifficulty("medium")}
                              title="Medium Level - Yellow Light: Ducks Walk Fast!"
                            />
                            {/* Green Light */}
                            <div 
                              className={`w-5 h-5 rounded-full mx-auto mt-1 transition-all duration-300 cursor-pointer hover:scale-110 ${
                                selectedDifficulty === "easy" 
                                  ? "bg-green-500 shadow-green-500/50 shadow-lg animate-pulse" 
                                  : "bg-green-200"
                              }`}
                              onClick={() => setSelectedDifficulty("easy")}
                              title="Easy Level - Green Light: Ducks Walk Slowly!"
                            />
                          </div>
                        </div>
                      </div>
                      
                      {/* Crosswalk */}
                      <div className="relative mt-4 h-12 bg-gray-300 border-y-2 border-gray-400">
                        {/* Zebra stripes */}
                        <div className="absolute inset-0 flex">
                          {[...Array(8)].map((_, i) => (
                            <div
                              key={i}
                              className={`flex-1 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-300'} border-x border-gray-400`}
                            />
                          ))}
                        </div>
                        
                        {/* Psyducks */}
                        <div className="absolute inset-0 flex items-center">
                          {[...Array(4)].map((_, i) => (
                            <motion.div
                              key={i}
                              className="w-8 h-8"
                              initial={{ x: -40 }}
                              animate={{ 
                                x: selectedDifficulty === "hard" ? -40 : 
                                   selectedDifficulty === "medium" ? `${120 + (i * 15)}px` :
                                   selectedDifficulty === "easy" ? `${100 + (i * 20)}px` :
                                   `${80 + (i * 25)}px`,
                                rotate: selectedDifficulty === "hard" ? [0, -10, 10, -10, 0] :
                                        selectedDifficulty === "medium" ? [0, 5, -5, 0] :
                                        [0, 2, -2, 0]
                              }}
                              transition={{ 
                                x: {
                                  duration: selectedDifficulty === "hard" ? 0 :
                                           selectedDifficulty === "medium" ? 1.5 :
                                           selectedDifficulty === "easy" ? 3 :
                                           2,
                                  delay: i * 0.2,
                                  repeat: selectedDifficulty === "hard" ? 0 : Infinity,
                                  repeatType: "reverse" as const,
                                  ease: "linear"
                                },
                                rotate: {
                                  duration: selectedDifficulty === "hard" ? 0.5 :
                                           selectedDifficulty === "medium" ? 1 :
                                           2,
                                  repeat: selectedDifficulty !== "hard" ? Infinity : 1,
                                  repeatType: "loop" as const
                                }
                              }}
                              style={{
                                transform: selectedDifficulty === "hard" ? "none" : 
                                          `scaleX(${i % 2 === 0 ? 1 : -1})`,
                                filter: selectedDifficulty === "hard" ? "grayscale(0.5) opacity(0.8)" :
                                        selectedDifficulty === "medium" ? "hue-rotate(10deg) brightness(1.1)" :
                                        "brightness(1.1) saturate(1.2)"
                              }}
                            >
                              <img 
                                src={psyduckImage} 
                                alt="Psyduck crossing" 
                                className="w-full h-full object-contain"
                              />
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-1">
                      难度选择器 Difficulty
                    </p>
                    <div className="text-xs font-medium">
                      {selectedDifficulty === "all" && "全部题目"}
                      {selectedDifficulty === "easy" && "🟢 简单"}
                      {selectedDifficulty === "medium" && "🟡 中等"}
                      {selectedDifficulty === "hard" && "🔴 困难"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Topic Cards */}
              <TabsContent value="1" className="m-0">
                <ScrollArea className="h-[60vh]">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-1">
                    {filteredTopics.map((topic) => {
                      const isExpanded = expandedCard === topic.id;
                      return (
                        <Card 
                          key={topic.id} 
                          className={`group relative overflow-hidden bg-gradient-to-br from-white via-gray-50/50 to-yellow-50/30 border border-yellow-200/40 hover:border-yellow-300/60 transition-all duration-300 hover:shadow-xl hover:shadow-yellow-100/50 cursor-pointer ${
                            isExpanded ? 'ring-2 ring-yellow-400/50 shadow-lg' : 'hover:-translate-y-1'
                          }`}
                          onClick={() => handleCardToggle(topic.id)}
                        >
                          {/* Gradient overlay */}
                          <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-yellow-100/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          
                          <CardHeader className="relative z-10 pb-3">
                            <div className="flex items-start justify-between mb-2">
                              <CardTitle className="text-base font-semibold text-gray-800 group-hover:text-yellow-700 transition-colors duration-200 leading-tight">
                                {topic.title}
                              </CardTitle>
                              <div className="flex items-center gap-2 shrink-0 ml-2">
                                <div className={`w-3 h-3 rounded-full shadow-sm ${getDifficultyColor(topic.difficulty)}`}></div>
                                <Badge 
                                  variant="secondary" 
                                  className="text-xs px-2 py-1 bg-yellow-100/80 text-yellow-800 border-yellow-200/50 font-medium"
                                >
                                  {topic.category}
                                </Badge>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Users className="w-3 h-3" />
                                <span>{topic.questions.length} questions</span>
                                <span className="w-1 h-1 bg-muted-foreground/50 rounded-full"></span>
                                <span className="capitalize">{topic.difficulty}</span>
                              </div>
                              
                              {/* Expand/Collapse indicator */}
                              <div className={`flex items-center text-xs text-muted-foreground transition-transform duration-200 ${
                                isExpanded ? 'rotate-180' : ''
                              }`}>
                                <ChevronDown className="w-4 h-4" />
                              </div>
                            </div>
                          </CardHeader>
                          
                          {/* Expandable content */}
                          {isExpanded && (
                            <CardContent className="relative z-10 pt-0 space-y-3 animate-in slide-in-from-top-2 duration-200">
                              {/* Questions list */}
                              <div className="space-y-2">
                                {topic.questions.map((question, index) => (
                                  <div key={index} className="p-3 bg-gray-50/60 group-hover:bg-yellow-50/60 rounded-lg border border-gray-100 group-hover:border-yellow-200/50 transition-all duration-200">
                                    <p className="text-sm text-gray-700 leading-relaxed">
                                      <span className="text-xs text-muted-foreground mr-2">Q{index + 1}:</span>
                                      {question}
                                    </p>
                                  </div>
                                ))}
                              </div>
                              
                              {/* Action buttons */}
                              <div className="flex gap-2 pt-2">
                                <Button
                                  size="sm"
                                  className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-sm hover:shadow-md transition-all duration-200"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleTopicSelect(topic);
                                  }}
                                >
                                  <MessageSquare className="w-3 h-3 mr-1.5" />
                                  练习 Practice
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="flex-1 border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-700 transition-all duration-200"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDiscussionNavigate(topic);
                                  }}
                                >
                                  <Volume2 className="w-3 h-3 mr-1.5" />
                                  讨论 Discussion
                                </Button>
                              </div>
                              
                              {/* Save/bookmark button */}
                              <div className="flex justify-end pt-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className={`h-8 px-2 transition-all duration-200 ${
                                    savedQuestions.includes(topic.id)
                                      ? "text-yellow-600 hover:text-yellow-700 bg-yellow-50 hover:bg-yellow-100" 
                                      : "text-muted-foreground hover:text-yellow-600 hover:bg-yellow-50"
                                  }`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSaveQuestion(topic.id);
                                  }}
                                >
                                  <Star className={`w-3 h-3 mr-1 ${
                                    savedQuestions.includes(topic.id) ? "fill-current" : ""
                                  }`} />
                                  <span className="text-xs">
                                    {savedQuestions.includes(topic.id) ? "已保存" : "保存"}
                                  </span>
                                </Button>
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      );
                    })}
                  </div>
                  
                  {/* No results state */}
                  {filteredTopics.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-40 text-center space-y-3">
                      <div className="w-16 h-16 bg-muted/20 rounded-full flex items-center justify-center">
                        <Search className="w-8 h-8 text-muted-foreground/50" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">No topics found</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">
                          Try adjusting your filters or search terms
                        </p>
                      </div>
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="2" className="m-0">
                <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6">
                  <div className="relative">
                    <div className="w-24 h-24 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-full flex items-center justify-center shadow-lg">
                      <Clock className="w-12 h-12 text-yellow-600" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full animate-pulse"></div>
                  </div>
                  
                  <div className="space-y-3 max-w-md">
                    <h3 className="text-xl font-semibold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                      Part 2 & 3 Coming Soon
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Part 2和Part 3的题目正在精心准备中，敬请期待！
                    </p>
                    <p className="text-sm text-muted-foreground/70">
                      We're working hard to bring you comprehensive Part 2 & 3 questions.
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground bg-muted/30 px-4 py-2 rounded-full">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                      <span>In Development</span>
                    </div>
                    <span>•</span>
                    <span>Expected Soon</span>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}