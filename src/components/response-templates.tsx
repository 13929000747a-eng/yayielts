import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { ScrollArea } from "./ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { toast } from "sonner@2.0.3";
import { FileText, Play, Copy, BookOpen, Target, CheckCircle, Clock, User } from "lucide-react";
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

interface ResponseTemplatesProps {
  accessToken: string | null;
  studentProfile: StudentProfile | null;
}

interface ResponseTemplate {
  id: string;
  part: '1' | '2' | '3';
  category: string;
  name: string;
  description: string;
  structure: string[];
  phrases: string[];
  example: string;
  personalizedExample?: string;
  difficulty: 'basic' | 'intermediate' | 'advanced';
  usageCount: number;
  lastUsed?: string;
}

interface TemplatePhrase {
  id: string;
  text: string;
  type: 'opener' | 'connector' | 'elaborator' | 'closer';
  formality: 'casual' | 'neutral' | 'formal';
  part: '1' | '2' | '3' | 'all';
}

interface PracticeSession {
  id: string;
  templateId: string;
  question: string;
  userResponse: string;
  score: number;
  feedback: string;
  timestamp: string;
}

export function ResponseTemplates({ accessToken, studentProfile }: ResponseTemplatesProps) {
  const [templates, setTemplates] = useState<ResponseTemplate[]>([]);
  const [phrases, setPhrases] = useState<TemplatePhrase[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<ResponseTemplate | null>(null);
  const [practiceQuestion, setPracticeQuestion] = useState("");
  const [userResponse, setUserResponse] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [practiceSession, setPracticeSession] = useState<PracticeSession | null>(null);
  const [filterPart, setFilterPart] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("templates");
  const [selectedPhraseType, setSelectedPhraseType] = useState<string>("all");

  useEffect(() => {
    if (accessToken) {
      loadTemplates();
      loadPhrases();
    }
  }, [accessToken]);

  const loadTemplates = async () => {
    if (!accessToken) return;
    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/response-templates/templates`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setTemplates(data.templates || []);
      }
    } catch (error) {
      console.error("Failed to load templates:", error);
      toast.error("Failed to load templates");
    }
  };

  const loadPhrases = async () => {
    if (!accessToken) return;
    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/response-templates/phrases`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setPhrases(data.phrases || []);
      }
    } catch (error) {
      console.error("Failed to load phrases:", error);
      toast.error("Failed to load phrases");
    }
  };

  const generatePersonalizedExample = async (template: ResponseTemplate) => {
    if (!accessToken || !studentProfile) return;
    
    setIsGenerating(true);
    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/response-templates/personalize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId: template.id,
          studentProfile,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setTemplates(prev => prev.map(t => 
          t.id === template.id 
            ? { ...t, personalizedExample: data.personalizedExample }
            : t
        ));
        toast.success("Personalized example generated!");
      }
    } catch (error) {
      console.error("Failed to generate personalized example:", error);
      toast.error("Failed to generate personalized example");
    } finally {
      setIsGenerating(false);
    }
  };

  const generatePracticeQuestion = async (template: ResponseTemplate) => {
    if (!accessToken) return;
    
    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/response-templates/practice-question`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId: template.id,
          part: template.part,
          category: template.category,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setPracticeQuestion(data.question);
        setActiveTab("practice");
      }
    } catch (error) {
      console.error("Failed to generate practice question:", error);
      toast.error("Failed to generate practice question");
    }
  };

  const submitPracticeResponse = async () => {
    if (!selectedTemplate || !practiceQuestion || !userResponse.trim() || !accessToken) return;

    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/response-templates/evaluate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId: selectedTemplate.id,
          question: practiceQuestion,
          response: userResponse,
          studentProfile,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setPracticeSession(data.session);
        
        // Update template usage
        setTemplates(prev => prev.map(t => 
          t.id === selectedTemplate.id 
            ? { 
                ...t, 
                usageCount: t.usageCount + 1,
                lastUsed: new Date().toISOString()
              }
            : t
        ));
        
        toast.success("Response evaluated!");
      }
    } catch (error) {
      console.error("Failed to evaluate response:", error);
      toast.error("Failed to evaluate response");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const insertPhraseIntoResponse = (phrase: string) => {
    const cursorPos = userResponse.length;
    const newResponse = userResponse + (userResponse.length > 0 ? " " : "") + phrase;
    setUserResponse(newResponse);
  };

  const filteredTemplates = templates.filter(template => {
    const partMatch = filterPart === "all" || template.part === filterPart;
    const categoryMatch = filterCategory === "all" || template.category === filterCategory;
    return partMatch && categoryMatch;
  });

  const filteredPhrases = phrases.filter(phrase => {
    const typeMatch = selectedPhraseType === "all" || phrase.type === selectedPhraseType;
    const partMatch = filterPart === "all" || phrase.part === filterPart || phrase.part === "all";
    return typeMatch && partMatch;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'basic': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPhraseTypeColor = (type: string) => {
    switch (type) {
      case 'opener': return 'bg-blue-100 text-blue-800';
      case 'connector': return 'bg-purple-100 text-purple-800';
      case 'elaborator': return 'bg-orange-100 text-orange-800';
      case 'closer': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!accessToken) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent className="text-center">
          <p className="text-muted-foreground">Please sign in to access response templates</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="h-full">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="phrases">Useful Phrases</TabsTrigger>
          <TabsTrigger value="practice">Practice</TabsTrigger>
        </TabsList>

        <div className="h-[calc(100%-60px)]">
          <TabsContent value="templates" className="h-full m-0">
            <div className="h-full flex gap-4">
              {/* Template Library */}
              <div className="w-1/2 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Response Templates
                    </CardTitle>
                    <div className="flex gap-2">
                      <Select value={filterPart} onValueChange={setFilterPart}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Filter by Part" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Parts</SelectItem>
                          <SelectItem value="1">Part 1</SelectItem>
                          <SelectItem value="2">Part 2</SelectItem>
                          <SelectItem value="3">Part 3</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={filterCategory} onValueChange={setFilterCategory}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Filter by Category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Categories</SelectItem>
                          <SelectItem value="opinion">Opinion</SelectItem>
                          <SelectItem value="description">Description</SelectItem>
                          <SelectItem value="narrative">Narrative</SelectItem>
                          <SelectItem value="comparison">Comparison</SelectItem>
                          <SelectItem value="analysis">Analysis</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-96">
                      <div className="space-y-3">
                        {filteredTemplates.map((template) => (
                          <Card 
                            key={template.id} 
                            className={`p-3 cursor-pointer hover:bg-muted/50 ${
                              selectedTemplate?.id === template.id ? 'ring-2 ring-primary' : ''
                            }`}
                            onClick={() => setSelectedTemplate(template)}
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Badge variant="outline">Part {template.part}</Badge>
                                <Badge className={getDifficultyColor(template.difficulty)}>
                                  {template.difficulty}
                                </Badge>
                              </div>
                              <h4 className="font-medium">{template.name}</h4>
                              <p className="text-sm text-muted-foreground">{template.description}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>Used: {template.usageCount} times</span>
                                {template.lastUsed && (
                                  <span>Last: {new Date(template.lastUsed).toLocaleDateString()}</span>
                                )}
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>

              {/* Template Details */}
              <div className="w-1/2 space-y-4">
                {selectedTemplate ? (
                  <>
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span>{selectedTemplate.name}</span>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => generatePracticeQuestion(selectedTemplate)}
                            >
                              <Play className="w-4 h-4 mr-1" />
                              Practice
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyToClipboard(selectedTemplate.example)}
                            >
                              <Copy className="w-4 h-4 mr-1" />
                              Copy
                            </Button>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">Part {selectedTemplate.part}</Badge>
                            <Badge>{selectedTemplate.category}</Badge>
                            <Badge className={getDifficultyColor(selectedTemplate.difficulty)}>
                              {selectedTemplate.difficulty}
                            </Badge>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Structure:</h4>
                            <ol className="list-decimal list-inside space-y-1 text-sm">
                              {selectedTemplate.structure.map((step, index) => (
                                <li key={index} className="text-muted-foreground">{step}</li>
                              ))}
                            </ol>
                          </div>

                          <div>
                            <h4 className="font-medium mb-2">Useful Phrases:</h4>
                            <div className="flex flex-wrap gap-1">
                              {selectedTemplate.phrases.map((phrase, index) => (
                                <Badge
                                  key={index}
                                  variant="secondary"
                                  className="cursor-pointer hover:bg-secondary/80"
                                  onClick={() => copyToClipboard(phrase)}
                                >
                                  {phrase}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span>Example Response</span>
                          {studentProfile && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => generatePersonalizedExample(selectedTemplate)}
                              disabled={isGenerating}
                            >
                              <User className="w-4 h-4 mr-1" />
                              {isGenerating ? "Generating..." : "Personalize"}
                            </Button>
                          )}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="p-3 bg-muted rounded-lg">
                            <p className="text-sm">{selectedTemplate.example}</p>
                          </div>
                          
                          {selectedTemplate.personalizedExample && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="p-3 bg-primary/5 border border-primary/20 rounded-lg"
                            >
                              <p className="text-sm font-medium text-primary mb-2">Personalized for you:</p>
                              <p className="text-sm">{selectedTemplate.personalizedExample}</p>
                            </motion.div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </>
                ) : (
                  <Card className="h-full flex items-center justify-center">
                    <CardContent className="text-center">
                      <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-lg font-medium mb-2">Select a Template</p>
                      <p className="text-muted-foreground">
                        Choose a response template to view its structure and examples
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="phrases" className="h-full m-0">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Useful Phrases
                </CardTitle>
                <div className="flex gap-2">
                  <Select value={selectedPhraseType} onValueChange={setSelectedPhraseType}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Filter by Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="opener">Openers</SelectItem>
                      <SelectItem value="connector">Connectors</SelectItem>
                      <SelectItem value="elaborator">Elaborators</SelectItem>
                      <SelectItem value="closer">Closers</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterPart} onValueChange={setFilterPart}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Filter by Part" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Parts</SelectItem>
                      <SelectItem value="1">Part 1</SelectItem>
                      <SelectItem value="2">Part 2</SelectItem>
                      <SelectItem value="3">Part 3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredPhrases.map((phrase) => (
                      <Card
                        key={phrase.id}
                        className="p-3 cursor-pointer hover:bg-muted/50"
                        onClick={() => copyToClipboard(phrase.text)}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Badge className={getPhraseTypeColor(phrase.type)}>
                              {phrase.type}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {phrase.formality}
                            </Badge>
                          </div>
                          <p className="text-sm">{phrase.text}</p>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="practice" className="h-full m-0">
            <div className="h-full flex gap-4">
              <div className="w-1/2 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5" />
                      Template Practice
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {selectedTemplate && (
                        <div className="p-3 bg-muted rounded-lg">
                          <p className="text-sm font-medium mb-1">Using template:</p>
                          <p className="text-sm">{selectedTemplate.name}</p>
                        </div>
                      )}
                      
                      {practiceQuestion && (
                        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                          <p className="font-medium mb-2">Practice Question:</p>
                          <p>{practiceQuestion}</p>
                        </div>
                      )}
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Your Response:</label>
                        <Textarea
                          value={userResponse}
                          onChange={(e) => setUserResponse(e.target.value)}
                          placeholder="Type your response here..."
                          className="min-h-32"
                        />
                      </div>
                      
                      <Button 
                        onClick={submitPracticeResponse}
                        disabled={!userResponse.trim() || !practiceQuestion}
                        className="w-full"
                      >
                        Submit Response
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Phrases */}
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Phrases</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {filteredPhrases.slice(0, 6).map((phrase) => (
                        <Button
                          key={phrase.id}
                          variant="outline"
                          size="sm"
                          className="w-full justify-start text-left"
                          onClick={() => insertPhraseIntoResponse(phrase.text)}
                        >
                          <span className="truncate">{phrase.text}</span>
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="w-1/2">
                {practiceSession ? (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        Practice Results
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">Score:</span>
                            <Badge className="text-lg px-3 py-1">
                              {practiceSession.score}/9
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span className="text-sm">
                              {new Date(practiceSession.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Feedback:</label>
                          <div className="p-3 bg-muted rounded-lg">
                            <p className="text-sm">{practiceSession.feedback}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="h-full flex items-center justify-center">
                    <CardContent className="text-center">
                      <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-lg font-medium mb-2">Practice with Templates</p>
                      <p className="text-muted-foreground">
                        Select a template and generate a practice question to get started
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}