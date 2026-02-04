import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ScrollArea } from "./ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { toast } from "sonner";
import {
  TrendingUp,
  Target,
  Clock,
  BarChart3,
  PieChart,
  Activity,
  CheckCircle,
  RotateCcw,
  BookOpen,
  Mic,
  Link2,
  FileText,
  Download,
  Wifi,
  WifiOff,
  RefreshCw
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Cell, RadialBarChart, RadialBar } from "recharts";
import { authService, firestoreService, ProgressStats, PracticeSession, Goal, ActivityData } from "../utils/firebase";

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

interface ProgressTrackingProps {
  accessToken: string | null;
  studentProfile: StudentProfile | null;
}

export function ProgressTracking({ accessToken, studentProfile }: ProgressTrackingProps) {
  const [progressStats, setProgressStats] = useState<ProgressStats | null>(null);
  const [activityData, setActivityData] = useState<ActivityData[]>([]);
  const [recentSessions, setRecentSessions] = useState<PracticeSession[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>("7days");
  const [selectedMetric, setSelectedMetric] = useState<string>("overall");
  const [loading, setLoading] = useState(false);

  // Database integration status
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [isCheckingDb, setIsCheckingDb] = useState(false);
  const [useLocalData, setUseLocalData] = useState(false);

  useEffect(() => {
    if (accessToken) {
      checkDatabaseConnection();
      loadProgressData();
    }
  }, [accessToken, selectedTimeRange]);

  // Check database connection
  const checkDatabaseConnection = async () => {
    setIsCheckingDb(true);
    try {
      const currentUser = authService.getCurrentUser();
      if (currentUser) {
        // Test database connection (try fetching stats)
        try {
          await firestoreService.getProgressStats(currentUser.uid);
          setDbConnected(true);
          setUseLocalData(false);
        } catch (error) {
          console.warn('Database connection test failed:', error);
          setDbConnected(false);
          setUseLocalData(true);
        }
      } else {
        setDbConnected(false);
        setUseLocalData(true);
      }
    } catch (error) {
      console.warn('Database connection test failed:', error);
      setDbConnected(false);
      setUseLocalData(true);
    } finally {
      setIsCheckingDb(false);
    }
  };

  const loadProgressData = async () => {
    if (!accessToken) return;

    setLoading(true);
    try {
      if (dbConnected && !useLocalData) {
        await loadFromDatabase();
      } else {
        // Fallback or empty state
        loadLocalData();
      }
    } catch (error) {
      console.error("Failed to load progress data:", error);
      toast.error("Failed to load progress data");
      loadLocalData();
    } finally {
      setLoading(false);
    }
  };

  // Load data from database
  const loadFromDatabase = async () => {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) throw new Error('No session');

      const userId = currentUser.uid;

      // Parallel data loading
      const [statsData, sessionsData, goalsData] = await Promise.all([
        firestoreService.getProgressStats(userId),
        firestoreService.getProgressSessions(userId),
        firestoreService.getGoals(userId)
      ]);

      // Activity data calculation or separate fetching if structured in subcollection
      // For now, we stub activity data or fetch if implemented. 
      // firestoreService.getActivityData needs startDate.
      const activityData = await firestoreService.getActivityData(userId, getDateRange(selectedTimeRange));

      if (statsData) setProgressStats(statsData);
      if (sessionsData) setRecentSessions(sessionsData);
      if (goalsData) setGoals(goalsData);
      if (activityData) setActivityData(activityData as ActivityData[]);

      // toast.success("Data updated");
    } catch (error) {
      console.error('Database load failed:', error);
      toast.error("Failed to load data from database");
    }
  };

  // Load local data as fallback
  const loadLocalData = () => {
    // Load cached progress data from localStorage
    const cachedData = localStorage.getItem('ielts-progress-cache');
    if (cachedData) {
      try {
        const data = JSON.parse(cachedData);
        setProgressStats(data.stats || null);
        setActivityData(data.activity || []);
        setRecentSessions(data.sessions || []);
        setGoals(data.goals || []);
        toast.info("Using cached local data");
      } catch (error) {
        console.warn('Failed to parse cached data:', error);
      }
    }
  };

  // Get date range
  const getDateRange = (timeRange: string): string => {
    const now = new Date();
    switch (timeRange) {
      case '7days':
        return new Date(now.setDate(now.getDate() - 7)).toISOString();
      case '30days':
        return new Date(now.setDate(now.getDate() - 30)).toISOString();
      case '90days':
        return new Date(now.setDate(now.getDate() - 90)).toISOString();
      default:
        return new Date(now.setDate(now.getDate() - 7)).toISOString();
    }
  };

  const exportProgressReport = async () => {
    toast.info("Export report feature coming soon (Cloud Functions)");
    // TODO: Implement with Firebase Cloud Functions
  };

  const createNewGoal = async (goalData: Partial<Goal>) => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return;

    try {
      const fullGoal: Goal = {
        type: goalData.type || 'skill-focus',
        target: goalData.target || 0,
        current: 0,
        deadline: goalData.deadline || new Date().toISOString(),
        description: goalData.description || '',
        isCompleted: false,
        ...goalData
      } as Goal;

      const newGoalId = await firestoreService.addGoal(currentUser.uid, fullGoal);

      const newGoalWithId = { ...fullGoal, id: newGoalId };
      setGoals(prev => [...prev, newGoalWithId]);
      toast.success("Goal created successfully!");
    } catch (error) {
      console.error("Failed to create goal:", error);
      toast.error("Failed to create goal");
    }
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'repetitive': return <RotateCcw className="w-4 h-4" />;
      case 'sentence-builder': return <Link2 className="w-4 h-4" />;
      case 'templates': return <FileText className="w-4 h-4" />;
      case 'shadowing': return <Mic className="w-4 h-4" />;
      case 'chat': return <BookOpen className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 7) return 'text-blue-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

  const pieChartData = activityData.length > 0 ? [
    { name: 'Repetitive Practice', value: activityData.reduce((sum, d) => sum + d.repetitivePractice, 0) },
    { name: 'Sentence Builder', value: activityData.reduce((sum, d) => sum + d.sentenceBuilder, 0) },
    { name: 'Templates', value: activityData.reduce((sum, d) => sum + d.templates, 0) },
    { name: 'Shadowing', value: activityData.reduce((sum, d) => sum + d.shadowing, 0) },
    { name: 'Chat Practice', value: activityData.reduce((sum, d) => sum + d.chat, 0) },
  ].filter(item => item.value > 0) : [];

  if (!accessToken) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent className="text-center">
          <p className="text-muted-foreground">Please sign in to view progress tracking</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="h-full">
      <Tabs defaultValue="overview" className="h-full">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="detailed">Detailed Analytics</TabsTrigger>
              <TabsTrigger value="goals">Goals</TabsTrigger>
              <TabsTrigger value="sessions">Session History</TabsTrigger>
            </TabsList>

            {/* Database Connection Status */}
            {dbConnected !== null && (
              <div className="flex items-center gap-2">
                <Badge
                  variant={dbConnected ? "default" : "secondary"}
                  className="flex items-center gap-1 text-xs"
                >
                  {isCheckingDb ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : dbConnected ? (
                    <Wifi className="w-3 h-3" />
                  ) : (
                    <WifiOff className="w-3 h-3" />
                  )}
                  {isCheckingDb ? "Checking..." : dbConnected ? "DB Connected" : "Offline Mode"}
                </Badge>

                {!dbConnected && !isCheckingDb && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={checkDatabaseConnection}
                    className="h-6 text-xs"
                  >
                    <RefreshCw className="w-3 h-3 mr-1" />
                    Retry
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7days">Last 7 days</SelectItem>
                <SelectItem value="30days">Last 30 days</SelectItem>
                <SelectItem value="90days">Last 3 months</SelectItem>
                <SelectItem value="1year">Last year</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={exportProgressReport}>
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        <div className="h-[calc(100%-60px)]">
          <TabsContent value="overview" className="h-full m-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {/* Stats Cards */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Practice Time</p>
                      <p className="text-2xl font-bold">
                        {progressStats ? formatTime(progressStats.totalPracticeTime) : '0m'}
                      </p>
                    </div>
                    <Clock className="w-8 h-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Average Score</p>
                      <p className={`text-2xl font-bold ${getScoreColor(progressStats?.averageScore || 0)}`}>
                        {progressStats?.averageScore.toFixed(1) || '0.0'}
                      </p>
                    </div>
                    <Target className="w-8 h-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Current Streak</p>
                      <p className="text-2xl font-bold">{progressStats?.currentStreak || 0}</p>
                    </div>
                    <Activity className="w-8 h-8 text-orange-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Sessions</p>
                      <p className="text-2xl font-bold">{progressStats?.totalSessions || 0}</p>
                    </div>
                    <BarChart3 className="w-8 h-8 text-purple-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Band Score Progress */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Band Score Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="overall">Overall</SelectItem>
                        <SelectItem value="fluency">Fluency & Coherence</SelectItem>
                        <SelectItem value="lexical">Lexical Resource</SelectItem>
                        <SelectItem value="grammar">Grammar</SelectItem>
                        <SelectItem value="pronunciation">Pronunciation</SelectItem>
                      </SelectContent>
                    </Select>

                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={progressStats?.bandScoreProgress || []}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" tickFormatter={formatDate} />
                          <YAxis domain={[0, 9]} />
                          <Tooltip labelFormatter={(value) => formatDate(value as string)} />
                          <Line
                            type="monotone"
                            dataKey={selectedMetric}
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={{ fill: '#3b82f6' }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Activity Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5" />
                    Practice Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Tooltip />
                        <RechartsPieChart data={pieChartData} cx="50%" cy="50%" outerRadius={80}>
                          {pieChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </RechartsPieChart>
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {pieChartData.map((entry, index) => (
                      <div key={entry.name} className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="text-xs">{entry.name}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Strengths & Weaknesses */}
              <Card>
                <CardHeader>
                  <CardTitle>Areas Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-green-600 mb-2">Strength Areas</h4>
                      <div className="flex flex-wrap gap-1">
                        {progressStats?.strengthAreas.map((area, index) => (
                          <Badge key={index} className="bg-green-100 text-green-800">
                            {area}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-red-600 mb-2">Areas for Improvement</h4>
                      <div className="flex flex-wrap gap-1">
                        {progressStats?.weaknessAreas.map((area, index) => (
                          <Badge key={index} className="bg-red-100 text-red-800">
                            {area}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <div className="space-y-3">
                      {recentSessions.slice(0, 10).map((session) => (
                        <div key={session.id} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                          <div className="flex items-center gap-2">
                            {getActivityIcon(session.type)}
                            <div>
                              <p className="text-sm font-medium capitalize">{session.type.replace('-', ' ')}</p>
                              <p className="text-xs text-muted-foreground">{formatDate(session.date)}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`text-sm font-medium ${getScoreColor(session.score)}`}>
                              {session.score.toFixed(1)}
                            </p>
                            <p className="text-xs text-muted-foreground">{formatTime(session.timeSpent)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="detailed" className="h-full m-0">
            <div className="space-y-6">
              {/* Daily Activity Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Daily Practice Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={activityData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={formatDate} />
                        <YAxis />
                        <Tooltip labelFormatter={(value) => formatDate(value as string)} />
                        <Bar dataKey="repetitivePractice" stackId="a" fill="#3b82f6" />
                        <Bar dataKey="sentenceBuilder" stackId="a" fill="#ef4444" />
                        <Bar dataKey="templates" stackId="a" fill="#10b981" />
                        <Bar dataKey="shadowing" stackId="a" fill="#f59e0b" />
                        <Bar dataKey="chat" stackId="a" fill="#8b5cf6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Performance Trends */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Band Score Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadialBarChart cx="50%" cy="50%" innerRadius="20%" outerRadius="90%" data={[
                          { name: 'Fluency', value: progressStats?.bandScoreProgress[progressStats.bandScoreProgress.length - 1]?.fluency || 0, fill: '#3b82f6' },
                          { name: 'Lexical', value: progressStats?.bandScoreProgress[progressStats.bandScoreProgress.length - 1]?.lexical || 0, fill: '#ef4444' },
                          { name: 'Grammar', value: progressStats?.bandScoreProgress[progressStats.bandScoreProgress.length - 1]?.grammar || 0, fill: '#10b981' },
                          { name: 'Pronunciation', value: progressStats?.bandScoreProgress[progressStats.bandScoreProgress.length - 1]?.pronunciation || 0, fill: '#f59e0b' },
                        ]}>
                          <RadialBar dataKey="value" />
                          <Tooltip />
                        </RadialBarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Practice Time Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {[
                        { name: 'Repetitive Practice', time: 120, color: 'bg-blue-500' },
                        { name: 'Sentence Builder', time: 80, color: 'bg-red-500' },
                        { name: 'Templates', time: 60, color: 'bg-green-500' },
                        { name: 'Shadowing', time: 90, color: 'bg-yellow-500' },
                        { name: 'Chat Practice', time: 150, color: 'bg-purple-500' },
                      ].map((item) => (
                        <div key={item.name} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>{item.name}</span>
                            <span>{formatTime(item.time)}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${item.color}`}
                              style={{ width: `${(item.time / 150) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="goals" className="h-full m-0">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Learning Goals</span>
                    <Button onClick={() => {
                      // Open goal creation modal
                      toast.info("Goal creation modal coming soon");
                    }}>
                      <Target className="w-4 h-4 mr-2" />
                      Add Goal
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {goals.map((goal) => (
                      <Card key={goal.id} className={`p-4 ${goal.isCompleted ? 'bg-green-50 border-green-200' : ''}`}>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Badge variant={goal.isCompleted ? "default" : "outline"}>
                              {goal.type.replace('-', ' ').toUpperCase()}
                            </Badge>
                            {goal.isCompleted ? (
                              <CheckCircle className="w-5 h-5 text-green-500" />
                            ) : (
                              <Clock className="w-5 h-5 text-muted-foreground" />
                            )}
                          </div>

                          <p className="text-sm font-medium">{goal.description}</p>

                          <div className="space-y-2">
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span>Progress</span>
                              <span>{goal.current}/{goal.target}</span>
                            </div>
                            <Progress value={(goal.current / goal.target) * 100} />
                          </div>

                          <p className="text-xs text-muted-foreground">
                            Deadline: {formatDate(goal.deadline)}
                          </p>
                        </div>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="sessions" className="h-full m-0">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Session History</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-3">
                    {recentSessions.map((session) => (
                      <Card key={session.id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {getActivityIcon(session.type)}
                            <div>
                              <p className="font-medium capitalize">{session.type.replace('-', ' ')}</p>
                              <p className="text-sm text-muted-foreground">{formatDate(session.date)}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`font-medium ${getScoreColor(session.score)}`}>
                              {session.score.toFixed(1)}/9.0
                            </p>
                            <p className="text-sm text-muted-foreground">{formatTime(session.timeSpent)}</p>
                          </div>
                        </div>
                        {session.feedback && (
                          <div className="mt-3 p-3 bg-muted rounded-lg">
                            <p className="text-sm">{session.feedback}</p>
                          </div>
                        )}
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}