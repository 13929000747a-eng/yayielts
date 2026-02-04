import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import { Upload, Search, Plus, Eye, Edit, Trash2, Award, BookOpen } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { makeApiCall } from "../utils/api-config";

interface HighScoringAnswer {
  id: string;
  questionId?: string;
  question: string;
  answer: string;
  part: '1' | '2' | '3';
  topic: string;
  score: string;
  keyPhrases: string[];
  vocabulary: string[];
  grammar: string[];
  fluency: string[];
  pronunciation: string[];
  dateAdded: string;
}

interface AnswerBankProps {
  accessToken: string | null;
}

export function IELTSAnswerBank({ accessToken }: AnswerBankProps) {
  const [answers, setAnswers] = useState<HighScoringAnswer[]>([]);
  const [filteredAnswers, setFilteredAnswers] = useState<HighScoringAnswer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedPart, setSelectedPart] = useState("all");
  const [selectedScore, setSelectedScore] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newAnswer, setNewAnswer] = useState<Partial<HighScoringAnswer>>({
    question: "",
    answer: "",
    part: "1",
    topic: "",
    score: "8.0",
    keyPhrases: [],
    vocabulary: [],
    grammar: [],
    fluency: [],
    pronunciation: []
  });

  const topics = [
    "Work/Study", "Hometown", "Hobbies", "Food", "Travel", "Family", "Friends",
    "People", "Places", "Experiences", "Objects", "Education", "Technology", 
    "Environment", "Society", "Culture", "Health", "Media"
  ];

  const sampleAnswers: HighScoringAnswer[] = [
    {
      id: "sample-1",
      question: "What do you do for work?",
      answer: "I work as a software engineer at a technology company in the city center. I've been in this role for about three years now, and I'm primarily responsible for developing mobile applications. What I find most rewarding about my job is the creative problem-solving aspect - every day presents new challenges that require innovative solutions. The work environment is quite collaborative, and I really enjoy working with my diverse team of colleagues from different cultural backgrounds.",
      part: "1",
      topic: "Work/Study",
      score: "8.0",
      keyPhrases: ["I work as", "primarily responsible for", "find most rewarding", "creative problem-solving", "collaborative environment"],
      vocabulary: ["software engineer", "innovative solutions", "diverse team", "cultural backgrounds"],
      grammar: ["present perfect continuous", "relative clauses", "complex sentences"],
      fluency: ["natural linking", "appropriate pausing", "coherent flow"],
      pronunciation: ["clear articulation", "word stress", "intonation patterns"],
      dateAdded: "2024-01-15"
    },
    {
      id: "sample-2",
      question: "Describe a person who has influenced you in your life.",
      answer: "I'd like to talk about my high school mathematics teacher, Mrs. Chen, who had a profound impact on my academic and personal development. I first met her when I was struggling with calculus in my final year of secondary school. What made her special was her unwavering patience and her ability to explain complex mathematical concepts in simple, relatable terms. She would often use real-world examples to illustrate abstract principles, which made the subject much more accessible and engaging. Beyond academics, she taught me the importance of perseverance and critical thinking. Her influence was so significant that it inspired me to pursue engineering at university, and even today, I apply the problem-solving methodologies she taught me in my professional life.",
      part: "2",
      topic: "People",
      score: "8.5",
      keyPhrases: ["I'd like to talk about", "had a profound impact", "unwavering patience", "real-world examples", "abstract principles"],
      vocabulary: ["profound impact", "unwavering patience", "relatable terms", "accessible", "methodologies"],
      grammar: ["past continuous", "relative clauses", "complex sentence structures"],
      fluency: ["smooth transitions", "natural discourse markers", "coherent narrative"],
      pronunciation: ["clear enunciation", "appropriate stress", "natural rhythm"],
      dateAdded: "2024-01-16"
    }
  ];

  useEffect(() => {
    loadAnswers();
  }, [accessToken]);

  useEffect(() => {
    filterAnswers();
  }, [answers, searchTerm, selectedTopic, selectedPart, selectedScore]);

  const loadAnswers = async () => {
    if (!accessToken) {
      setAnswers(sampleAnswers);
      return;
    }

    setIsLoading(true);
    try {
      const response = await makeApiCall('/ielts-answers', {}, accessToken);

      if (response.ok) {
        const data = await response.json();
        const loadedAnswers = data.answers || [];
        setAnswers([...sampleAnswers, ...loadedAnswers]);
      } else {
        setAnswers(sampleAnswers);
      }
    } catch (error) {
      console.error("Failed to load answers:", error);
      setAnswers(sampleAnswers);
    } finally {
      setIsLoading(false);
    }
  };

  const filterAnswers = () => {
    let filtered = answers.filter(a => a != null);

    if (selectedPart !== "all") {
      filtered = filtered.filter(a => a && a.part === selectedPart);
    }

    if (selectedTopic !== "all") {
      filtered = filtered.filter(a => a && a.topic === selectedTopic);
    }

    if (selectedScore !== "all") {
      filtered = filtered.filter(a => a && a.score === selectedScore);
    }

    if (searchTerm) {
      filtered = filtered.filter(a => 
        a && (
          a.question?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.answer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.keyPhrases?.some(phrase => phrase?.toLowerCase().includes(searchTerm.toLowerCase())) ||
          a.vocabulary?.some(word => word?.toLowerCase().includes(searchTerm.toLowerCase()))
        )
      );
    }

    setFilteredAnswers(filtered);
  };

  const addAnswer = async () => {
    if (!newAnswer.question || !newAnswer.answer || !accessToken) {
      toast.error("Please fill in all required fields and sign in");
      return;
    }

    const answer: HighScoringAnswer = {
      id: Date.now().toString(),
      question: newAnswer.question!,
      answer: newAnswer.answer!,
      part: newAnswer.part!,
      topic: newAnswer.topic!,
      score: newAnswer.score!,
      keyPhrases: newAnswer.keyPhrases || [],
      vocabulary: newAnswer.vocabulary || [],
      grammar: newAnswer.grammar || [],
      fluency: newAnswer.fluency || [],
      pronunciation: newAnswer.pronunciation || [],
      dateAdded: new Date().toISOString().split('T')[0]
    };

    try {
      const response = await makeApiCall('/ielts-answers', {
        method: 'POST',
        body: JSON.stringify({ answer }),
      }, accessToken);

      if (response.ok) {
        setAnswers(prev => [...prev, answer]);
        setIsAddDialogOpen(false);
        setNewAnswer({
          question: "",
          answer: "",
          part: "1",
          topic: "",
          score: "8.0",
          keyPhrases: [],
          vocabulary: [],
          grammar: [],
          fluency: [],
          pronunciation: []
        });
        toast.success("High-scoring answer added successfully!");
      } else {
        toast.error("Failed to add answer");
      }
    } catch (error) {
      console.error("Failed to add answer:", error);
      toast.error("Failed to add answer");
    }
  };

  const getScoreColor = (score: string) => {
    const numScore = parseFloat(score);
    if (numScore >= 8.0) return "bg-green-100 text-green-800";
    if (numScore >= 7.0) return "bg-blue-100 text-blue-800";
    if (numScore >= 6.0) return "bg-yellow-100 text-yellow-800";
    return "bg-gray-100 text-gray-800";
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              High-Scoring Answer Bank
            </CardTitle>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Answer
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add High-Scoring Answer</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Part</Label>
                      <Select value={newAnswer.part} onValueChange={(value: '1' | '2' | '3') => setNewAnswer(prev => ({ ...prev, part: value }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Part 1</SelectItem>
                          <SelectItem value="2">Part 2</SelectItem>
                          <SelectItem value="3">Part 3</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Score</Label>
                      <Select value={newAnswer.score} onValueChange={(value) => setNewAnswer(prev => ({ ...prev, score: value }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="6.0">6.0</SelectItem>
                          <SelectItem value="6.5">6.5</SelectItem>
                          <SelectItem value="7.0">7.0</SelectItem>
                          <SelectItem value="7.5">7.5</SelectItem>
                          <SelectItem value="8.0">8.0</SelectItem>
                          <SelectItem value="8.5">8.5</SelectItem>
                          <SelectItem value="9.0">9.0</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Topic</Label>
                    <Select value={newAnswer.topic} onValueChange={(value) => setNewAnswer(prev => ({ ...prev, topic: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select topic" />
                      </SelectTrigger>
                      <SelectContent>
                        {topics.map(topic => (
                          <SelectItem key={topic} value={topic}>{topic}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Question</Label>
                    <Textarea
                      value={newAnswer.question}
                      onChange={(e) => setNewAnswer(prev => ({ ...prev, question: e.target.value }))}
                      placeholder="Enter the IELTS question..."
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>High-Scoring Answer</Label>
                    <Textarea
                      value={newAnswer.answer}
                      onChange={(e) => setNewAnswer(prev => ({ ...prev, answer: e.target.value }))}
                      placeholder="Enter the model answer..."
                      rows={6}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Key Phrases (comma-separated)</Label>
                    <Input
                      value={newAnswer.keyPhrases?.join(", ")}
                      onChange={(e) => setNewAnswer(prev => ({ 
                        ...prev, 
                        keyPhrases: e.target.value.split(",").map(s => s.trim()).filter(s => s) 
                      }))}
                      placeholder="I work as, find most rewarding, creative problem-solving..."
                    />
                  </div>

                  <Button onClick={addAnswer} className="w-full">
                    Add Answer
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-64">
              <Label htmlFor="search">Search Answers</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by question, answer content, or key phrases..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="min-w-32">
              <Label>Part</Label>
              <Select value={selectedPart} onValueChange={setSelectedPart}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Parts</SelectItem>
                  <SelectItem value="1">Part 1</SelectItem>
                  <SelectItem value="2">Part 2</SelectItem>
                  <SelectItem value="3">Part 3</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-40">
              <Label>Topic</Label>
              <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Topics</SelectItem>
                  {topics.map(topic => (
                    <SelectItem key={topic} value={topic}>{topic}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="min-w-32">
              <Label>Score</Label>
              <Select value={selectedScore} onValueChange={setSelectedScore}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Scores</SelectItem>
                  <SelectItem value="6.0">6.0</SelectItem>
                  <SelectItem value="6.5">6.5</SelectItem>
                  <SelectItem value="7.0">7.0</SelectItem>
                  <SelectItem value="7.5">7.5</SelectItem>
                  <SelectItem value="8.0">8.0</SelectItem>
                  <SelectItem value="8.5">8.5</SelectItem>
                  <SelectItem value="9.0">9.0</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Answers List */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-8">Loading answers...</div>
            ) : filteredAnswers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No answers found matching your criteria.
              </div>
            ) : (
              filteredAnswers.map((answer) => (
                <Card key={answer.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">Part {answer.part}</Badge>
                            <Badge variant="outline">{answer.topic}</Badge>
                            <Badge className={getScoreColor(answer.score)}>
                              Score: {answer.score}
                            </Badge>
                          </div>
                          <h3 className="font-medium mb-2">{answer.question}</h3>
                        </div>
                      </div>

                      {/* Answer Preview */}
                      <div className="bg-muted p-4 rounded-lg">
                        <p className="text-sm line-clamp-3">{answer.answer}</p>
                      </div>

                      {/* Key Phrases */}
                      {answer.keyPhrases.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">Key Phrases:</h4>
                          <div className="flex flex-wrap gap-1">
                            {answer.keyPhrases.slice(0, 6).map((phrase, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {phrase}
                              </Badge>
                            ))}
                            {answer.keyPhrases.length > 6 && (
                              <Badge variant="secondary" className="text-xs">
                                +{answer.keyPhrases.length - 6} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Vocabulary */}
                      {answer.vocabulary.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium mb-2">Advanced Vocabulary:</h4>
                          <div className="flex flex-wrap gap-1">
                            {answer.vocabulary.slice(0, 8).map((word, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {word}
                              </Badge>
                            ))}
                            {answer.vocabulary.length > 8 && (
                              <Badge variant="outline" className="text-xs">
                                +{answer.vocabulary.length - 8} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-2 border-t">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="flex items-center gap-2">
                              <Eye className="w-4 h-4" />
                              View Full Answer
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-3xl">
                            <DialogHeader>
                              <DialogTitle>{answer.question}</DialogTitle>
                            </DialogHeader>
                            <ScrollArea className="max-h-96">
                              <div className="space-y-4">
                                <div>
                                  <h4 className="font-medium mb-2">Answer (Score: {answer.score})</h4>
                                  <p className="text-sm leading-relaxed">{answer.answer}</p>
                                </div>
                                
                                {answer.keyPhrases.length > 0 && (
                                  <div>
                                    <h4 className="font-medium mb-2">Key Phrases</h4>
                                    <div className="flex flex-wrap gap-1">
                                      {answer.keyPhrases.map((phrase, index) => (
                                        <Badge key={index} variant="secondary">
                                          {phrase}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {answer.vocabulary.length > 0 && (
                                  <div>
                                    <h4 className="font-medium mb-2">Advanced Vocabulary</h4>
                                    <div className="flex flex-wrap gap-1">
                                      {answer.vocabulary.map((word, index) => (
                                        <Badge key={index} variant="outline">
                                          {word}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </ScrollArea>
                          </DialogContent>
                        </Dialog>
                        <span className="text-xs text-muted-foreground">
                          Added: {answer.dateAdded}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              Showing {filteredAnswers.length} of {answers.length} high-scoring answers
            </p>
            <div className="flex gap-2">
              <Badge variant="outline">{answers.filter(a => a && a.part === "1").length} Part 1</Badge>
              <Badge variant="outline">{answers.filter(a => a && a.part === "2").length} Part 2</Badge>
              <Badge variant="outline">{answers.filter(a => a && a.part === "3").length} Part 3</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}