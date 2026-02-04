// This file was used to fix the key prop error and has been merged into ielts-chat-interface.tsx

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant' | 'system';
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
  part: '1' | '2' | '3';
  topic: string;
  question: string;
  difficulty: 'easy' | 'medium' | 'hard';
  keywords: string[];
}

interface IELTSChatInterfaceProps {
  accessToken: string | null;
  studentProfile?: StudentProfile;
  selectedQuestion?: IELTSQuestion;
  settings: any;
}

export function IELTSChatInterface({ accessToken, studentProfile, selectedQuestion, settings }: IELTSChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<IELTSQuestion | null>(selectedQuestion || null);
  const [practiceMode, setPracticeMode] = useState<'conversation' | 'mock_test' | 'feedback'>('conversation');
  const [isRecording, setIsRecording] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    questionsAnswered: 0,
    averageResponseTime: 0,
    vocabularyUsed: new Set<string>(),
    keyPhrasesUsed: new Set<string>()
  });
  const [lastUserResponse, setLastUserResponse] = useState<string>("");
  const [selectedSong, setSelectedSong] = useState<any>(null);
  const [showSongPractice, setShowSongPractice] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initializeChat();
  }, [studentProfile, accessToken]);

  useEffect(() => {
    if (selectedQuestion && selectedQuestion !== currentQuestion) {
      setCurrentQuestion(selectedQuestion);
      startQuestionPractice(selectedQuestion);
    }
  }, [selectedQuestion]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const initializeChat = () => {
    if (!studentProfile) {
      const welcomeMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'system',
        content: "Please set up your student profile first to get personalized IELTS speaking practice and feedback.",
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
      return;
    }

    const welcomeMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'assistant',
      content: `Hi ${studentProfile.name}! I'm your IELTS Speaking tutor. I'll help you practice speaking and provide personalized feedback based on your profile. Would you like to practice with a specific question or shall I give you a random one?`,
      timestamp: new Date()
    };
    setMessages([welcomeMessage]);
  };

  const startQuestionPractice = (question: IELTSQuestion) => {
    const questionMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'assistant',
      content: `Great! Let's practice this Part ${question.part} question:\n\n"${question.question}"\n\nTake your time to think, then give me your response. I'll provide feedback based on IELTS speaking criteria.`,
      timestamp: new Date(),
      metadata: {
        keyPhrases: question.keywords
      }
    };
    setMessages(prev => [...prev, questionMessage]);
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);
    setLastUserResponse(inputMessage);

    try {
      const response = await makeApiCall('/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: inputMessage,
          studentProfile,
          currentQuestion,
          practiceMode,
          settings
        })
      }, accessToken);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: data.response || "I'm processing your response. Let me provide some feedback...",
        timestamp: new Date(),
        metadata: data.metadata || {}
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Update session stats
      if (data.metadata) {
        setSessionStats(prev => ({
          ...prev,
          questionsAnswered: prev.questionsAnswered + 1,
          vocabularyUsed: new Set([...prev.vocabularyUsed, ...(data.metadata.vocabulary || [])]),
          keyPhrasesUsed: new Set([...prev.keyPhrasesUsed, ...(data.metadata.keyPhrases || [])])
        }));
      }

    } catch (error) {
      console.error("Chat error:", error);
      
      // Fallback response
      const fallbackMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: "I apologize, but I'm having trouble generating a response right now. Please try again, or consider practicing with a different question.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, fallbackMessage]);
      toast.error("Failed to generate response. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getRandomQuestion = async (part?: '1' | '2' | '3') => {
    try {
      const response = await makeApiCall(`/ielts-questions${part ? `?part=${part}` : ''}`, {}, accessToken);

      if (response.ok) {
        const data = await response.json();
        if (data.questions && data.questions.length > 0) {
          const randomQuestion = data.questions[Math.floor(Math.random() * data.questions.length)];
          setCurrentQuestion(randomQuestion);
          startQuestionPractice(randomQuestion);
        }
      }
    } catch (error) {
      console.error("Failed to get random question:", error);
      toast.error("Failed to load random question");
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
    toast.success(`Selected "${song.title}" for pronunciation practice!`);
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
              <MessageSquare className="w-5 h-5" />
              IELTS Speaking Practice
              {currentQuestion && (
                <Badge variant="outline">
                  Part {currentQuestion.part} - {currentQuestion.topic}
                </Badge>
              )}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Select value={practiceMode} onValueChange={(value: 'conversation' | 'mock_test' | 'feedback') => setPracticeMode(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="conversation">Conversation</SelectItem>
                  <SelectItem value="mock_test">Mock Test</SelectItem>
                  <SelectItem value="feedback">Feedback Mode</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={() => getRandomQuestion()}>
                Random Question
              </Button>
              <Button variant="outline" size="sm" onClick={clearChat}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
        {/* Chat Area */}
        <div className="lg:col-span-3 flex flex-col">
          <Card className="flex-1 flex flex-col min-h-0">
            <CardContent className="flex-1 flex flex-col p-0">
              {/* Messages */}
              <ScrollArea className="flex-1 p-6" ref={chatContainerRef}>
                {messages.map((message) => {
                  if (message.type === 'system') {
                    return (
                      <div key={message.id} className="flex justify-center mb-4">
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 max-w-2xl">
                          <p className="text-blue-800 text-sm text-center">{message.content}</p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
                      <div className={`max-w-2xl ${message.type === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'} rounded-lg p-4`}>
                        <div className="flex items-start gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${message.type === 'user' ? 'bg-primary-foreground/20' : 'bg-primary/10'}`}>
                            {message.type === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                          </div>
                          <div className="flex-1">
                            <div className={`${message.type === 'user' ? 'text-primary-foreground' : 'text-foreground'}`}>
                              {message.content.split('\n').map((line, index) => (
                                <p key={index} className={index > 0 ? 'mt-2' : ''}>{line}</p>
                              ))}
                            </div>
                            
                            {message.metadata && (
                              <div className="mt-3 space-y-2">
                                {message.metadata.keyPhrases && message.metadata.keyPhrases.length > 0 && (
                                  <div>
                                    <p className="text-xs font-medium mb-1 opacity-80">Key Phrases:</p>
                                    <div className="flex flex-wrap gap-1">
                                      {message.metadata.keyPhrases.map((phrase: string, index: number) => (
                                        <Badge key={index} variant="secondary" className="text-xs">
                                          {phrase}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                
                                {message.metadata.suggestions && message.metadata.suggestions.length > 0 && (
                                  <div>
                                    <p className="text-xs font-medium mb-1 opacity-80">Suggestions:</p>
                                    <ul className="text-xs space-y-1 opacity-90">
                                      {message.metadata.suggestions.map((suggestion: string, index: number) => (
                                        <li key={index}>• {suggestion}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            )}
                            
                            <p className={`text-xs mt-2 opacity-70`}>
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
                    <div className="bg-muted rounded-lg p-4 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <Bot className="w-4 h-4" />
                        <span className="text-sm">Thinking...</span>
                        <div className="flex gap-1">
                          <div className="w-1 h-1 bg-current rounded-full animate-bounce" />
                          <div className="w-1 h-1 bg-current rounded-full animate-bounce delay-100" />
                          <div className="w-1 h-1 bg-current rounded-full animate-bounce delay-200" />
                        </div>
                      </div>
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
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder={
                        !studentProfile 
                          ? "Please set up your profile first..." 
                          : currentQuestion 
                            ? "Type your answer or practice response..."
                            : "Ask me any IELTS speaking question or request a random one..."
                      }
                      onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                      disabled={isLoading || !studentProfile}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={toggleRecording}
                      className={isRecording ? "bg-red-100 text-red-700" : ""}
                    >
                      {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </Button>
                  </div>
                  <Button onClick={sendMessage} disabled={isLoading || !inputMessage.trim() || !studentProfile}>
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
                </div>
              </div>
            </CardContent>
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
                <span className="text-sm text-muted-foreground">Questions</span>
                <span className="text-sm font-medium">{sessionStats.questionsAnswered}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Vocabulary</span>
                <span className="text-sm font-medium">{sessionStats.vocabularyUsed.size}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Key Phrases</span>
                <span className="text-sm font-medium">{sessionStats.keyPhrasesUsed.size}</span>
              </div>
              {currentQuestion && (
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground mb-1">Current Topic</p>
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
        <Dialog open={showSongPractice} onOpenChange={setShowSongPractice}>
          <DialogContent className="max-w-4xl h-[80vh]">
            <DialogHeader>
              <DialogTitle>Song Practice: {selectedSong.title}</DialogTitle>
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