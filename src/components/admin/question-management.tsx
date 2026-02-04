import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";
import { Label } from "../ui/label";
import { BookOpen, Plus, Edit, Trash2, Search, Filter } from "lucide-react";

interface IELTSQuestion {
  id: string;
  part: string;
  topic: string;
  question: string;
  difficulty: string;
  keywords: string[];
  createdAt?: string;
  source?: string;
}

interface QuestionManagementProps {
  accessToken: string;
}

export function QuestionManagement({ accessToken }: QuestionManagementProps) {
  const [questions, setQuestions] = useState<IELTSQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPart, setFilterPart] = useState("all");
  const [filterTopic, setFilterTopic] = useState("all");
  const [error, setError] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<IELTSQuestion | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    part: "1",
    topic: "",
    question: "",
    difficulty: "medium",
    keywords: ""
  });

  useEffect(() => {
    loadQuestions();
  }, [accessToken]);

  const loadQuestions = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/ielts-questions`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Filter out any null or invalid questions
        const validQuestions = (data.questions || []).filter(q => 
          q && 
          typeof q === 'object' && 
          q.question && 
          q.topic && 
          q.part
        );
        setQuestions(validQuestions);
      } else {
        setError("Failed to load questions");
      }
    } catch (error) {
      console.error("Load questions error:", error);
      setError("Failed to load questions");
    } finally {
      setLoading(false);
    }
  };

  const createQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const questionData = {
        ...formData,
        keywords: formData.keywords.split(',').map(k => k.trim()).filter(k => k)
      };

      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/admin/questions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: questionData }),
      });

      if (response.ok) {
        const data = await response.json();
        setQuestions([data.question, ...questions]);
        setIsCreateDialogOpen(false);
        resetForm();
      } else {
        setError("Failed to create question");
      }
    } catch (error) {
      console.error("Create question error:", error);
      setError("Failed to create question");
    }
  };

  const updateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion) return;

    try {
      const questionData = {
        ...formData,
        keywords: formData.keywords.split(',').map(k => k.trim()).filter(k => k)
      };

      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/admin/questions/${editingQuestion.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: questionData }),
      });

      if (response.ok) {
        const data = await response.json();
        setQuestions(questions.map(q => q.id === editingQuestion.id ? data.question : q));
        setEditingQuestion(null);
        resetForm();
      } else {
        setError("Failed to update question");
      }
    } catch (error) {
      console.error("Update question error:", error);
      setError("Failed to update question");
    }
  };

  const deleteQuestion = async (questionId: string) => {
    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/admin/questions/${questionId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        setQuestions(questions.filter(q => q.id !== questionId));
      } else {
        setError("Failed to delete question");
      }
    } catch (error) {
      console.error("Delete question error:", error);
      setError("Failed to delete question");
    }
  };

  const resetForm = () => {
    setFormData({
      part: "1",
      topic: "",
      question: "",
      difficulty: "medium",
      keywords: ""
    });
  };

  const openEditDialog = (question: IELTSQuestion) => {
    setEditingQuestion(question);
    setFormData({
      part: question.part,
      topic: question.topic,
      question: question.question,
      difficulty: question.difficulty,
      keywords: question.keywords?.join(', ') || ""
    });
  };

  const filteredQuestions = questions.filter(question => {
    if (!question || !question.question || !question.topic) {
      return false;
    }
    
    const matchesSearch = question.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         question.topic.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPart = filterPart === "all" || question.part === filterPart;
    const matchesTopic = filterTopic === "all" || question.topic.toLowerCase() === filterTopic.toLowerCase();
    
    return matchesSearch && matchesPart && matchesTopic;
  });

  const uniqueTopics = [...new Set(questions.filter(q => q && q.topic).map(q => q.topic))];

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Question Management
            </CardTitle>
            <CardDescription>
              Manage IELTS Speaking questions for all parts
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{questions.length} questions</Badge>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Question
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Question</DialogTitle>
                  <DialogDescription>
                    Add a new IELTS Speaking question to the database
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={createQuestion} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Part</Label>
                      <Select value={formData.part} onValueChange={(value) => setFormData({...formData, part: value})}>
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
                      <Label>Difficulty</Label>
                      <Select value={formData.difficulty} onValueChange={(value) => setFormData({...formData, difficulty: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Topic</Label>
                    <Input
                      value={formData.topic}
                      onChange={(e) => setFormData({...formData, topic: e.target.value})}
                      placeholder="e.g., Work, Hometown, Family"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Question</Label>
                    <Textarea
                      value={formData.question}
                      onChange={(e) => setFormData({...formData, question: e.target.value})}
                      placeholder="Enter the question text..."
                      rows={3}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Keywords (comma-separated)</Label>
                    <Input
                      value={formData.keywords}
                      onChange={(e) => setFormData({...formData, keywords: e.target.value})}
                      placeholder="work, career, job, profession"
                    />
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Create Question</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search questions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterPart} onValueChange={setFilterPart}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Part" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Parts</SelectItem>
              <SelectItem value="1">Part 1</SelectItem>
              <SelectItem value="2">Part 2</SelectItem>
              <SelectItem value="3">Part 3</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterTopic} onValueChange={setFilterTopic}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Topic" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Topics</SelectItem>
              {uniqueTopics.map(topic => (
                <SelectItem key={topic} value={topic.toLowerCase()}>{topic}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Questions Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Question</TableHead>
                <TableHead>Part</TableHead>
                <TableHead>Topic</TableHead>
                <TableHead>Difficulty</TableHead>
                <TableHead>Keywords</TableHead>
                <TableHead className="w-[120px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                      Loading questions...
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredQuestions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">
                      {searchTerm || filterPart !== "all" || filterTopic !== "all" 
                        ? "No questions found matching your filters" 
                        : "No questions available"}
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredQuestions.map((question) => (
                  <TableRow key={question.id}>
                    <TableCell className="max-w-[300px]">
                      <div className="truncate" title={question.question}>
                        {question.question}
                      </div>
                      {question.source && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Source: {question.source}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">Part {question.part}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{question.topic}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        question.difficulty === "easy" ? "default" :
                        question.difficulty === "medium" ? "secondary" : "destructive"
                      }>
                        {question.difficulty}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {question.keywords?.slice(0, 3).map((keyword, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                        {question.keywords && question.keywords.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{question.keywords.length - 3}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Dialog open={editingQuestion?.id === question.id} onOpenChange={(open) => !open && setEditingQuestion(null)}>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => openEditDialog(question)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Edit Question</DialogTitle>
                              <DialogDescription>
                                Update the question details
                              </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={updateQuestion} className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label>Part</Label>
                                  <Select value={formData.part} onValueChange={(value) => setFormData({...formData, part: value})}>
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
                                  <Label>Difficulty</Label>
                                  <Select value={formData.difficulty} onValueChange={(value) => setFormData({...formData, difficulty: value})}>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="easy">Easy</SelectItem>
                                      <SelectItem value="medium">Medium</SelectItem>
                                      <SelectItem value="hard">Hard</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label>Topic</Label>
                                <Input
                                  value={formData.topic}
                                  onChange={(e) => setFormData({...formData, topic: e.target.value})}
                                  required
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Question</Label>
                                <Textarea
                                  value={formData.question}
                                  onChange={(e) => setFormData({...formData, question: e.target.value})}
                                  rows={3}
                                  required
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Keywords (comma-separated)</Label>
                                <Input
                                  value={formData.keywords}
                                  onChange={(e) => setFormData({...formData, keywords: e.target.value})}
                                />
                              </div>
                              <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setEditingQuestion(null)}>
                                  Cancel
                                </Button>
                                <Button type="submit">Update Question</Button>
                              </DialogFooter>
                            </form>
                          </DialogContent>
                        </Dialog>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Question</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this question? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => deleteQuestion(question.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}