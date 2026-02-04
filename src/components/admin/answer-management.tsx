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
import { Award, Edit, Trash2, Search, Eye } from "lucide-react";

interface HighScoringAnswer {
  id: string;
  question: string;
  answer: string;
  part: string;
  topic: string;
  band: string;
  keyPhrases: string[];
  vocabulary: string[];
  source?: string;
  createdAt?: string;
}

interface AnswerManagementProps {
  accessToken: string;
}

export function AnswerManagement({ accessToken }: AnswerManagementProps) {
  const [answers, setAnswers] = useState<HighScoringAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPart, setFilterPart] = useState("all");
  const [filterBand, setFilterBand] = useState("all");
  const [error, setError] = useState("");
  const [editingAnswer, setEditingAnswer] = useState<HighScoringAnswer | null>(null);
  const [viewingAnswer, setViewingAnswer] = useState<HighScoringAnswer | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    question: "",
    answer: "",
    part: "1",
    topic: "",
    band: "7",
    keyPhrases: "",
    vocabulary: ""
  });

  useEffect(() => {
    loadAnswers();
  }, [accessToken]);

  const loadAnswers = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/high-scoring-answers`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Filter out any null or invalid answers
        const validAnswers = (data.answers || []).filter(a => 
          a && 
          typeof a === 'object' && 
          a.question && 
          a.answer && 
          a.topic && 
          a.part
        );
        setAnswers(validAnswers);
      } else {
        setError("Failed to load answers");
      }
    } catch (error) {
      console.error("Load answers error:", error);
      setError("Failed to load answers");
    } finally {
      setLoading(false);
    }
  };

  const updateAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnswer) return;

    try {
      const answerData = {
        ...formData,
        keyPhrases: formData.keyPhrases.split(',').map(k => k.trim()).filter(k => k),
        vocabulary: formData.vocabulary.split(',').map(v => v.trim()).filter(v => v)
      };

      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/admin/answers/${editingAnswer.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ answer: answerData }),
      });

      if (response.ok) {
        const data = await response.json();
        setAnswers(answers.map(a => a.id === editingAnswer.id ? data.answer : a));
        setEditingAnswer(null);
        resetForm();
      } else {
        setError("Failed to update answer");
      }
    } catch (error) {
      console.error("Update answer error:", error);
      setError("Failed to update answer");
    }
  };

  const deleteAnswer = async (answerId: string) => {
    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/admin/answers/${answerId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        setAnswers(answers.filter(a => a.id !== answerId));
      } else {
        setError("Failed to delete answer");
      }
    } catch (error) {
      console.error("Delete answer error:", error);
      setError("Failed to delete answer");
    }
  };

  const resetForm = () => {
    setFormData({
      question: "",
      answer: "",
      part: "1",
      topic: "",
      band: "7",
      keyPhrases: "",
      vocabulary: ""
    });
  };

  const openEditDialog = (answer: HighScoringAnswer) => {
    setEditingAnswer(answer);
    setFormData({
      question: answer.question,
      answer: answer.answer,
      part: answer.part,
      topic: answer.topic,
      band: answer.band,
      keyPhrases: answer.keyPhrases?.join(', ') || "",
      vocabulary: answer.vocabulary?.join(', ') || ""
    });
  };

  const filteredAnswers = answers.filter(answer => {
    if (!answer || !answer.question || !answer.answer || !answer.topic) {
      return false;
    }
    
    const matchesSearch = answer.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         answer.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         answer.topic.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPart = filterPart === "all" || answer.part === filterPart;
    const matchesBand = filterBand === "all" || answer.band === filterBand;
    
    return matchesSearch && matchesPart && matchesBand;
  });

  const getBandColor = (band: string) => {
    const bandNum = parseInt(band.split('-')[0]);
    if (bandNum >= 8) return "default";
    if (bandNum >= 7) return "secondary";
    return "outline";
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              High-Scoring Answers
            </CardTitle>
            <CardDescription>
              Manage model answers and high-scoring responses
            </CardDescription>
          </div>
          <Badge variant="outline">{answers.length} answers</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search answers..."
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
          <Select value={filterBand} onValueChange={setFilterBand}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Band" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Bands</SelectItem>
              <SelectItem value="6">Band 6</SelectItem>
              <SelectItem value="7">Band 7</SelectItem>
              <SelectItem value="7-8">Band 7-8</SelectItem>
              <SelectItem value="8">Band 8</SelectItem>
              <SelectItem value="8-9">Band 8-9</SelectItem>
              <SelectItem value="9">Band 9</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Answers Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Question</TableHead>
                <TableHead>Answer Preview</TableHead>
                <TableHead>Part</TableHead>
                <TableHead>Topic</TableHead>
                <TableHead>Band</TableHead>
                <TableHead>Key Features</TableHead>
                <TableHead className="w-[140px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                      Loading answers...
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredAnswers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <Award className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">
                      {searchTerm || filterPart !== "all" || filterBand !== "all"
                        ? "No answers found matching your filters"
                        : "No high-scoring answers available"}
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAnswers.map((answer) => (
                  <TableRow key={answer.id}>
                    <TableCell className="max-w-[200px]">
                      <div className="truncate font-medium" title={answer.question}>
                        {answer.question}
                      </div>
                      {answer.source && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Source: {answer.source}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="max-w-[250px]">
                      <div className="truncate" title={answer.answer}>
                        {answer.answer}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">Part {answer.part}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{answer.topic}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getBandColor(answer.band)}>
                        Band {answer.band}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-xs text-muted-foreground">
                          {answer.keyPhrases?.length || 0} phrases, {answer.vocabulary?.length || 0} vocab
                        </div>
                        {answer.keyPhrases && answer.keyPhrases.length > 0 && (
                          <div className="flex gap-1 flex-wrap">
                            {answer.keyPhrases.slice(0, 2).map((phrase, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {phrase.length > 20 ? phrase.substring(0, 20) + "..." : phrase}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Dialog open={viewingAnswer?.id === answer.id} onOpenChange={(open) => !open && setViewingAnswer(null)}>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => setViewingAnswer(answer)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>High-Scoring Answer Details</DialogTitle>
                              <DialogDescription>
                                Band {answer.band} • Part {answer.part} • {answer.topic}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label className="font-medium">Question</Label>
                                <p className="text-sm mt-1 p-3 bg-muted rounded-md">{answer.question}</p>
                              </div>
                              <div>
                                <Label className="font-medium">Answer</Label>
                                <p className="text-sm mt-1 p-3 bg-muted rounded-md whitespace-pre-wrap">{answer.answer}</p>
                              </div>
                              {answer.keyPhrases && answer.keyPhrases.length > 0 && (
                                <div>
                                  <Label className="font-medium">Key Phrases</Label>
                                  <div className="flex gap-2 flex-wrap mt-2">
                                    {answer.keyPhrases.map((phrase, idx) => (
                                      <Badge key={idx} variant="secondary">{phrase}</Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                              {answer.vocabulary && answer.vocabulary.length > 0 && (
                                <div>
                                  <Label className="font-medium">Advanced Vocabulary</Label>
                                  <div className="flex gap-2 flex-wrap mt-2">
                                    {answer.vocabulary.map((word, idx) => (
                                      <Badge key={idx} variant="outline">{word}</Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </DialogContent>
                        </Dialog>

                        <Dialog open={editingAnswer?.id === answer.id} onOpenChange={(open) => !open && setEditingAnswer(null)}>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => openEditDialog(answer)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Edit High-Scoring Answer</DialogTitle>
                              <DialogDescription>
                                Update the answer details and analysis
                              </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={updateAnswer} className="space-y-4">
                              <div className="grid grid-cols-3 gap-4">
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
                                  <Label>Topic</Label>
                                  <Input
                                    value={formData.topic}
                                    onChange={(e) => setFormData({...formData, topic: e.target.value})}
                                    required
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Band Score</Label>
                                  <Select value={formData.band} onValueChange={(value) => setFormData({...formData, band: value})}>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="6">Band 6</SelectItem>
                                      <SelectItem value="7">Band 7</SelectItem>
                                      <SelectItem value="7-8">Band 7-8</SelectItem>
                                      <SelectItem value="8">Band 8</SelectItem>
                                      <SelectItem value="8-9">Band 8-9</SelectItem>
                                      <SelectItem value="9">Band 9</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label>Question</Label>
                                <Textarea
                                  value={formData.question}
                                  onChange={(e) => setFormData({...formData, question: e.target.value})}
                                  rows={2}
                                  required
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Answer</Label>
                                <Textarea
                                  value={formData.answer}
                                  onChange={(e) => setFormData({...formData, answer: e.target.value})}
                                  rows={6}
                                  required
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Key Phrases (comma-separated)</Label>
                                <Textarea
                                  value={formData.keyPhrases}
                                  onChange={(e) => setFormData({...formData, keyPhrases: e.target.value})}
                                  rows={2}
                                  placeholder="I would say, from my perspective, what strikes me..."
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Advanced Vocabulary (comma-separated)</Label>
                                <Input
                                  value={formData.vocabulary}
                                  onChange={(e) => setFormData({...formData, vocabulary: e.target.value})}
                                  placeholder="sophisticated, comprehensive, substantial..."
                                />
                              </div>
                              <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setEditingAnswer(null)}>
                                  Cancel
                                </Button>
                                <Button type="submit">Update Answer</Button>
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
                              <AlertDialogTitle>Delete Answer</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this high-scoring answer? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => deleteAnswer(answer.id)}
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