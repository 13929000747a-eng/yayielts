import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ScrollArea } from "./ui/scroll-area";
import { toast } from "sonner@2.0.3";
import { Link2, ChevronRight, RotateCcw, CheckCircle, XCircle, Target, Lightbulb } from "lucide-react";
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

interface SentenceBuilderProps {
  accessToken: string | null;
  studentProfile: StudentProfile | null;
}

interface WordPiece {
  id: string;
  text: string;
  type: 'subject' | 'verb' | 'object' | 'adjective' | 'adverb' | 'preposition' | 'conjunction' | 'article';
  difficulty: 'basic' | 'intermediate' | 'advanced';
}

interface SentenceExercise {
  id: string;
  category: string;
  instruction: string;
  targetSentence: string;
  wordPieces: WordPiece[];
  distractors: WordPiece[];
  grammarFocus: string;
  hints: string[];
  completed: boolean;
  attempts: number;
  bestTime: number;
}

interface DroppedWord {
  piece: WordPiece;
  position: number;
}

export function SentenceBuilder({ accessToken, studentProfile }: SentenceBuilderProps) {
  const [exercises, setExercises] = useState<SentenceExercise[]>([]);
  const [currentExercise, setCurrentExercise] = useState<SentenceExercise | null>(null);
  const [builtSentence, setBuiltSentence] = useState<DroppedWord[]>([]);
  const [availableWords, setAvailableWords] = useState<WordPiece[]>([]);
  const [draggedWord, setDraggedWord] = useState<WordPiece | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [showHints, setShowHints] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("basic");

  useEffect(() => {
    if (accessToken) {
      loadSentenceExercises();
    }
  }, [accessToken]);

  const loadSentenceExercises = async () => {
    if (!accessToken) return;
    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/sentence-builder/exercises`, {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      });
      if (response.ok) {
        const data = await response.json();
        setExercises(data.exercises || []);
      }
    } catch (error) {
      console.error("Failed to load sentence exercises:", error);
      toast.error("Failed to load exercises");
    }
  };

  const startExercise = (exercise: SentenceExercise) => {
    setCurrentExercise(exercise);
    setBuiltSentence([]);
    setAvailableWords([...exercise.wordPieces, ...exercise.distractors]);
    setShowResult(false);
    setIsCorrect(false);
    setFeedback("");
    setShowHints(false);
    setStartTime(Date.now());
  };

  const handleDragStart = (word: WordPiece) => {
    setDraggedWord(word);
  };

  const handleDragEnd = () => {
    setDraggedWord(null);
  };

  const handleDrop = (position: number) => {
    if (!draggedWord) return;
    
    // Remove word from available words
    setAvailableWords(prev => prev.filter(w => w.id !== draggedWord.id));
    
    // Add to built sentence at specific position
    setBuiltSentence(prev => {
      const newSentence = [...prev];
      newSentence.splice(position, 0, { piece: draggedWord, position });
      // Update positions
      return newSentence.map((item, index) => ({ ...item, position: index }));
    });
    
    setDraggedWord(null);
  };

  const removeWordFromSentence = (wordId: string) => {
    const wordToRemove = builtSentence.find(item => item.piece.id === wordId);
    if (!wordToRemove) return;
    
    setBuiltSentence(prev => prev.filter(item => item.piece.id !== wordId));
    setAvailableWords(prev => [...prev, wordToRemove.piece]);
  };

  const checkSentence = async () => {
    if (!currentExercise || !accessToken) return;
    
    setIsChecking(true);
    const timeSpent = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
    const userSentence = builtSentence.map(item => item.piece.text).join(' ');
    
    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/sentence-builder/check`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          exerciseId: currentExercise.id,
          userSentence,
          targetSentence: currentExercise.targetSentence,
          timeSpent,
          studentProfile,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setIsCorrect(data.isCorrect);
        setFeedback(data.feedback);
        setShowResult(true);
        
        // Update exercise stats
        setExercises(prev => prev.map(ex => 
          ex.id === currentExercise.id 
            ? {
                ...ex,
                completed: data.isCorrect || ex.completed,
                attempts: ex.attempts + 1,
                bestTime: data.isCorrect && timeSpent < ex.bestTime ? timeSpent : ex.bestTime
              }
            : ex
        ));
      }
    } catch (error) {
      console.error("Failed to check sentence:", error);
      toast.error("Failed to check sentence");
    } finally {
      setIsChecking(false);
    }
  };

  const resetExercise = () => {
    if (!currentExercise) return;
    startExercise(currentExercise);
  };

  const generateNewExercise = async () => {
    if (!accessToken) return;
    
    try {
      const response = await fetch(`https://mpcmfurmftwlfpspiqfo.supabase.co/functions/v1/make-server-b46cb5cb/sentence-builder/generate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          difficulty: selectedDifficulty,
          studentProfile,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const newExercise = data.exercise;
        setExercises(prev => [newExercise, ...prev]);
        startExercise(newExercise);
        toast.success("New exercise generated!");
      }
    } catch (error) {
      console.error("Failed to generate exercise:", error);
      toast.error("Failed to generate new exercise");
    }
  };

  const filteredExercises = exercises.filter(ex => 
    filterCategory === "all" || ex.category === filterCategory
  );

  const getWordTypeColor = (type: string) => {
    const colors = {
      subject: 'bg-blue-100 text-blue-800',
      verb: 'bg-green-100 text-green-800',
      object: 'bg-purple-100 text-purple-800',
      adjective: 'bg-yellow-100 text-yellow-800',
      adverb: 'bg-pink-100 text-pink-800',
      preposition: 'bg-orange-100 text-orange-800',
      conjunction: 'bg-indigo-100 text-indigo-800',
      article: 'bg-gray-100 text-gray-800',
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (!accessToken) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent className="text-center">
          <p className="text-muted-foreground">Please sign in to access sentence builder</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="h-full flex gap-4">
      {/* Exercise Library */}
      <div className="w-1/3 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="w-5 h-5" />
              Sentence Exercises
            </CardTitle>
            <div className="space-y-2">
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="basic-sentences">Basic Sentences</SelectItem>
                  <SelectItem value="complex-sentences">Complex Sentences</SelectItem>
                  <SelectItem value="conditionals">Conditionals</SelectItem>
                  <SelectItem value="comparatives">Comparatives</SelectItem>
                  <SelectItem value="passive-voice">Passive Voice</SelectItem>
                </SelectContent>
              </Select>
              
              <div className="flex gap-2">
                <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="basic">Basic</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
                
                <Button onClick={generateNewExercise} size="sm">
                  <Target className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {filteredExercises.map((exercise) => (
                  <Card 
                    key={exercise.id} 
                    className={`p-3 cursor-pointer hover:bg-muted/50 ${
                      currentExercise?.id === exercise.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => startExercise(exercise)}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">{exercise.category}</Badge>
                        {exercise.completed && (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        )}
                      </div>
                      <p className="text-sm">{exercise.instruction}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Focus: {exercise.grammarFocus}</span>
                        <span>Attempts: {exercise.attempts}</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Building Area */}
      <div className="flex-1 space-y-4">
        {currentExercise ? (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Sentence Builder</span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowHints(!showHints)}
                    >
                      <Lightbulb className="w-4 h-4 mr-1" />
                      Hints
                    </Button>
                    <Button variant="outline" size="sm" onClick={resetExercise}>
                      <RotateCcw className="w-4 h-4" />
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="font-medium">{currentExercise.instruction}</p>
                    <Badge className="mt-2">{currentExercise.grammarFocus}</Badge>
                  </div>
                  
                  {showHints && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500"
                    >
                      <p className="text-sm font-medium text-blue-800 mb-2">Hints:</p>
                      {currentExercise.hints.map((hint, index) => (
                        <p key={index} className="text-sm text-blue-700">• {hint}</p>
                      ))}
                    </motion.div>
                  )}

                  {/* Sentence Building Area */}
                  <div className="space-y-4">
                    <label className="text-sm font-medium">Build your sentence:</label>
                    <div 
                      className="min-h-16 p-4 border-2 border-dashed border-muted-foreground/30 rounded-lg flex flex-wrap gap-2 items-center"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleDrop(builtSentence.length);
                      }}
                    >
                      <AnimatePresence>
                        {builtSentence.map((item, index) => (
                          <motion.div
                            key={item.piece.id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="flex items-center"
                          >
                            <Badge
                              className={`cursor-pointer hover:opacity-80 ${getWordTypeColor(item.piece.type)}`}
                              onClick={() => removeWordFromSentence(item.piece.id)}
                            >
                              {item.piece.text}
                            </Badge>
                            {index < builtSentence.length - 1 && (
                              <ChevronRight className="w-3 h-3 mx-1 text-muted-foreground" />
                            )}
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      {builtSentence.length === 0 && (
                        <p className="text-muted-foreground text-sm">Drag words here to build your sentence</p>
                      )}
                    </div>
                  </div>

                  {/* Available Words */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Available words:</label>
                    <div className="flex flex-wrap gap-2 p-4 bg-muted/50 rounded-lg min-h-16">
                      {availableWords.map((word) => (
                        <Badge
                          key={word.id}
                          className={`cursor-move hover:opacity-80 ${getWordTypeColor(word.type)}`}
                          draggable
                          onDragStart={() => handleDragStart(word)}
                          onDragEnd={handleDragEnd}
                        >
                          {word.text}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      onClick={checkSentence}
                      disabled={builtSentence.length === 0 || isChecking}
                      className="flex-1"
                    >
                      {isChecking ? "Checking..." : "Check Sentence"}
                    </Button>
                    <Button variant="outline" onClick={resetExercise}>
                      Reset
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Results */}
            <AnimatePresence>
              {showResult && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        {isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500" />
                        )}
                        {isCorrect ? "Correct!" : "Not quite right"}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="p-3 bg-muted rounded-lg">
                          <p className="text-sm font-medium mb-1">Your sentence:</p>
                          <p>{builtSentence.map(item => item.piece.text).join(' ')}</p>
                        </div>
                        
                        <div className="p-3 bg-green-50 rounded-lg">
                          <p className="text-sm font-medium mb-1">Target sentence:</p>
                          <p>{currentExercise.targetSentence}</p>
                        </div>
                        
                        <div className="p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm font-medium mb-1">Feedback:</p>
                          <p className="text-sm">{feedback}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          <Card className="h-full flex items-center justify-center">
            <CardContent className="text-center">
              <Link2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">Select an Exercise to Start</p>
              <p className="text-muted-foreground">
                Choose a sentence building exercise or generate a new one
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}