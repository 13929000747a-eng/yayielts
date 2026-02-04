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
import { questionService } from "../utils/supabase/services";
import { motion } from "motion/react";
import psyduckImage from "figma:asset/e372d760f9ac955f8d7084489c0b3c9f07a7197f.png";
import { NotFound404 } from "./not-found-404";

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
  const [topicGroups, setTopicGroups] = useState<TopicGroup[]>(
    [],
  );
  const [filteredTopics, setFilteredTopics] = useState<
    TopicGroup[]
  >([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("newest");
  const [selectedTopicFilter, setSelectedTopicFilter] =
    useState("全部");
  const [selectedDifficulty, setSelectedDifficulty] =
    useState("all");
  const [selectedPart, setSelectedPart] = useState("1");
  const [savedQuestions, setSavedQuestions] = useState<
    string[]
  >([]);
  const [showSearchDropdown, setShowSearchDropdown] =
    useState(false);
  const [expandedCard, setExpandedCard] = useState<
    string | null
  >(null);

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
        "Do you want to improve your photography skills?",
      ],
      createdAt: new Date(
        Date.now() - 1 * 86400000,
      ).toISOString(),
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
        "What cooking shows do you watch?",
      ],
      createdAt: new Date(
        Date.now() - 2 * 86400000,
      ).toISOString(),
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
        "Do you think expensive products are always better than cheaper ones?",
      ],
      createdAt: new Date(
        Date.now() - 3 * 86400000,
      ).toISOString(),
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
        "Do you read for pleasure or for work?",
      ],
      createdAt: new Date(
        Date.now() - 4 * 86400000,
      ).toISOString(),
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
        "What do you usually do with your friends?",
      ],
      createdAt: new Date(
        Date.now() - 5 * 86400000,
      ).toISOString(),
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
        "Are you close to all of your family members?",
      ],
      createdAt: new Date(
        Date.now() - 6 * 86400000,
      ).toISOString(),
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
        "Do you have a favourite teacher?",
      ],
      createdAt: new Date(
        Date.now() - 7 * 86400000,
      ).toISOString(),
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
        "Would you like to live there in the future?",
      ],
      createdAt: new Date(
        Date.now() - 8 * 86400000,
      ).toISOString(),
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
        "What do you like most about a park?",
      ],
      createdAt: new Date(
        Date.now() - 9 * 86400000,
      ).toISOString(),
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
        "Do Chinese kids often go to the library?",
      ],
      createdAt: new Date(
        Date.now() - 10 * 86400000,
      ).toISOString(),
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
        "How has your mobile phone changed your life?",
      ],
      createdAt: new Date(
        Date.now() - 11 * 86400000,
      ).toISOString(),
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
        "Do you think it's a good idea to leave your keys with a neighbour?",
      ],
      createdAt: new Date(
        Date.now() - 12 * 86400000,
      ).toISOString(),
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
        "Is a bag an ideal gift?",
      ],
      createdAt: new Date(
        Date.now() - 13 * 86400000,
      ).toISOString(),
    },
  ];

  const topicCategories = [
    "全部",
    "事情",
    "人物",
    "地点",
    "物体",
  ];
  const popularSearchTerms = [
    "工作 work",
    "家乡 hometown",
    "爱好 hobbies",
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
    // Always load default topics first for immediate user experience
    setTopicGroups(defaultTopicGroups);

    if (!accessToken) {
      console.log("📱 Using offline topic groups (not logged in)");
      return;
    }

    // Try to load additional topics from server
    try {
      const response = await makeApiCall(
        "/ielts-topic-groups",
        {},
        accessToken,
      );

      if (response.ok) {
        const data = await response.json();
        const loadedTopics = data.topicGroups || [];
        if (loadedTopics.length > 0) {
          const allTopics = [...defaultTopicGroups, ...loadedTopics];
          setTopicGroups(allTopics);
          console.log("✅ Additional topic groups loaded from server");
        }
      } else {
        console.log("📱 Server topics unavailable, using offline collection");
      }
    } catch (error) {
      console.warn("⚠️ Server topics unavailable, using offline collection:", error.message || error);
      // Keep using default topics, don't show error toast
    }
  };

  const loadSavedQuestions = async () => {
    if (!accessToken) return;

    // Load from localStorage first
    try {
      const savedFromStorage = localStorage.getItem("savedQuestions");
      if (savedFromStorage) {
        const parsed = JSON.parse(savedFromStorage);
        setSavedQuestions(parsed);
        console.log("📱 Loaded saved questions from local storage");
      }
    } catch (error) {
      console.warn("Failed to load saved questions from storage:", error);
      setSavedQuestions([]);
    }

    // Try to sync with server, but don't fail if it doesn't work
    try {
      const response = await makeApiCall(
        "/user/saved-questions",
        {},
        accessToken,
      );
      if (response.ok) {
        const data = await response.json();
        if (data.savedQuestions) {
          setSavedQuestions(data.savedQuestions);
          localStorage.setItem("savedQuestions", JSON.stringify(data.savedQuestions));
          console.log("✅ Saved questions synced with server");
        }
      } else {
        console.log("📱 Server sync unavailable, using local data");
      }
    } catch (error) {
      console.warn("⚠️ Server sync failed, using local data:", error.message || error);
      // Don't show error toast since local data works
    }
  };

  const filterTopics = () => {
    let filtered = topicGroups;

    // Filter by part (only show Part 1 topics for now)
    if (selectedPart === "1") {
      filtered = filtered.filter((topic) => topic);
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
          topic.title
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          topic.questions.some((q) =>
            q.toLowerCase().includes(searchTerm.toLowerCase()),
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
      localStorage.setItem(
        "savedQuestions",
        JSON.stringify(newSavedQuestions),
      );
      toast.success(
        isSaved ? "Topic removed from saved" : "Topic saved (offline)",
      );
    } catch (error) {
      console.error("Failed to save to localStorage:", error);
      toast.error("Failed to save topic");
      return;
    }

    // Try to sync with server, but don't fail if it doesn't work
    try {
      const response = await makeApiCall(
        `/user/saved-questions/${topicId}`,
        {
          method: isSaved ? "DELETE" : "POST",
        },
        accessToken,
      );

      if (response.ok) {
        console.log("✅ Saved question synced with server");
      } else {
        console.warn("⚠️ Server sync failed, using offline save");
      }
    } catch (error) {
      console.warn("⚠️ Server sync failed, using offline save:", error.message || error);
      // Don't show error toast since local save worked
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
                  <span className="hidden sm:inline">
                    搜索 Search
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <div className="p-3 space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search topics, questions..."
                      value={searchTerm}
                      onChange={(e) =>
                        setSearchTerm(e.target.value)
                      }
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
                          onClick={() =>
                            handlePopularSearchClick(term)
                          }
                          className="cursor-pointer"
                        >
                          <span className="text-sm">
                            {term}
                          </span>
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
              <div className="space-y-3">
                {/* Topic Category Tabs with Difficulty Selector */}
                <div className="flex items-center gap-4">
                  <Tabs
                    value={selectedTopicFilter}
                    onValueChange={setSelectedTopicFilter}
                    className="flex-1"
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
                  
                  {/* Difficulty Selector */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedDifficulty("all")}
                      className={`px-2 py-1 h-8 text-xs ${
                        selectedDifficulty === "all"
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted text-muted-foreground"
                      }`}
                    >
                      All
                    </Button>
                    <div className="flex items-center gap-1 px-2 py-1 bg-white/70 rounded border border-gray-300">
                      {/* Red Light */}
                      <div
                        className={`w-4 h-4 rounded-full transition-all duration-200 cursor-pointer ${
                          selectedDifficulty === "hard"
                            ? "bg-red-500"
                            : "bg-red-200"
                        }`}
                        onClick={() => setSelectedDifficulty("hard")}
                        title="Hard Level"
                      />
                      {/* Yellow Light */}
                      <div
                        className={`w-4 h-4 rounded-full transition-all duration-200 cursor-pointer ${
                          selectedDifficulty === "medium"
                            ? "bg-yellow-500"
                            : "bg-yellow-200"
                        }`}
                        onClick={() => setSelectedDifficulty("medium")}
                        title="Medium Level"
                      />
                      {/* Green Light */}
                      <div
                        className={`w-4 h-4 rounded-full transition-all duration-200 cursor-pointer ${
                          selectedDifficulty === "easy"
                            ? "bg-green-500"
                            : "bg-green-200"
                        }`}
                        onClick={() => setSelectedDifficulty("easy")}
                        title="Easy Level"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Topic Cards */}
              <TabsContent value="1" className="mt-4">
                {filteredTopics.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">
                      No topics found. Try adjusting your
                      filters.
                    </p>
                  </div>
                ) : (
                  <ScrollArea className="h-[600px]">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {filteredTopics.map((topic) => (
                        <Card
                          key={topic.id}
                          className="hover:shadow-md transition-shadow cursor-pointer relative"
                        >
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge
                                    variant="outline"
                                    className="text-xs"
                                  >
                                    {topic.category}
                                  </Badge>
                                  <Badge
                                    className={`w-3 h-3 rounded-full ${getDifficultyColor(topic.difficulty)}`}
                                  >
                                  </Badge>
                                </div>
                                <CardTitle
                                  className="text-base cursor-pointer hover:text-primary transition-colors"
                                  onClick={() =>
                                    handleCardToggle(topic.id)
                                  }
                                >
                                  {topic.title}
                                  <ChevronDown
                                    className={`w-4 h-4 inline-block ml-2 transition-transform ${
                                      expandedCard === topic.id
                                        ? "transform rotate-180"
                                        : ""
                                    }`}
                                  />
                                </CardTitle>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  toggleSaveQuestion(topic.id)
                                }
                                className="p-1 h-8 w-8"
                              >
                                <Star
                                  className={`w-4 h-4 ${
                                    savedQuestions.includes(
                                      topic.id,
                                    )
                                      ? "fill-yellow-400 text-yellow-400"
                                      : "text-muted-foreground"
                                  }`}
                                />
                              </Button>
                            </div>
                          </CardHeader>

                          {expandedCard === topic.id && (
                            <CardContent className="pt-0">
                              <div className="space-y-3">
                                <div className="space-y-2">
                                  {topic.questions.map(
                                    (question, index) => (
                                      <div
                                        key={index}
                                        className="p-2 bg-muted/50 rounded text-sm"
                                      >
                                        {question}
                                      </div>
                                    ),
                                  )}
                                </div>

                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() =>
                                      handleTopicSelect(topic)
                                    }
                                    className="flex-1"
                                  >
                                    <MessageSquare className="w-3 h-3 mr-1" />
                                    Practice
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      handleDiscussionNavigate(
                                        topic,
                                      )
                                    }
                                    className="flex-1"
                                  >
                                    <Volume2 className="w-3 h-3 mr-1" />
                                    Discuss
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </TabsContent>

              <TabsContent value="2" className="mt-4">
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    Part 2 & 3 questions coming soon!
                  </p>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}