import { useState, useEffect } from "react";
import { toast } from "sonner@2.0.3";
import { Toaster } from "./components/ui/sonner";
import { AdminProvider } from "./contexts/AdminContext";
import { DuckLogo } from "./components/duck-logo";
import {
  PsyduckLogo,
  FloatingPsyduck,
} from "./components/psyduck-logo";
import { UnifiedProfile } from "./components/unified-profile";
import { IELTSQuestionBank } from "./components/ielts-question-bank-optimized";
import { IELTSAnswerBank } from "./components/ielts-answer-bank";
import { IELTSChatInterface } from "./components/ielts-chat-interface";
import { IELTSChatInterfaceRedesigned } from "./components/ielts-chat-interface-redesigned";
import { AdminPanel } from "./components/admin-panel";
import { SettingsPanel } from "./components/settings-panel";
import { AuthModal } from "./components/auth-modal-supabase";

import { SentenceBuilder } from "./components/sentence-builder";
import { ResponseTemplates } from "./components/response-templates";
import { RepetitivePractice } from "./components/repetitive-practice";
import { ShadowingPractice } from "./components/shadowing-practice";
import { ProgressTracking } from "./components/progress-tracking";
import { AccountSettings } from "./components/account-settings";
// import { AccountSettingsSimplified } from "./components/account-settings-simplified";
import { DatabaseTest } from "./components/database-test";
import { DatabaseDiagnostics } from "./components/database-diagnostics";
import { DatabaseDashboard } from "./components/database-dashboard";
import { ConnectionFixTest } from "./components/connection-fix-test";
import { VoiceDiscussion } from "./components/voice-discussion";
import { ServerTest } from "./components/server-test";
import { SimpleRouter } from "./components/simple-router";

import { NotFound404 } from "./components/not-found-404";
import { ErrorBoundaryWrapper } from "./components/error-boundary-wrapper";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/tabs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "./components/ui/card";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog";
import {
  MessageSquare,
  User,
  Award,
  BookOpen,
  Database,
  HelpCircle,
  LogOut,
  UserCheck,
  Settings,
  RotateCcw,
  Link2,
  FileText,
  Mic,
  TrendingUp,
  UserCog,
  ChevronDown,
  Volume2,
} from "lucide-react";
import {
  getCurrentSession,
  signOut,
  onAuthStateChange,
  User as AuthUser,
} from "./utils/auth";
import { makeApiCall, safeApiCall } from "./utils/api-config";
import { supabase } from "./utils/supabase/client";

interface StudentProfile {
  name?: string;
  age?: string;
  gender?: string;
  occupation?: string;
  hometown?: string;
  interests?: string[];
  personality?: string[];
  studyGoals?: string;
  targetScore?: string;
}

interface IELTSQuestion {
  id: string;
  part: "1" | "2" | "3";
  topic: string;
  question: string;
  difficulty: "easy" | "medium" | "hard";
  keywords: string[];
}

export default function App() {
  // Add global error handlers
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.warn('Unhandled promise rejection prevented:', event.reason);
      
      // Prevent network-related errors from crashing the app
      if (event.reason?.name === 'ConnectionError' ||
          event.reason?.message?.includes('timeout') ||
          event.reason?.message?.includes('Network') ||
          event.reason?.message?.includes('fetch') ||
          event.reason?.message?.includes('Load failed')) {
        event.preventDefault();
        console.log('🤯 Network error handled gracefully, app continues running');
        return;
      }

      // Prevent null/undefined state errors from crashing the app
      if (event.reason?.message?.includes('null is not an object') ||
          event.reason?.message?.includes('undefined is not an object') ||
          event.reason?.message?.includes('Cannot read prop')) {
        event.preventDefault();
        console.log('🤯 State error handled gracefully, app continues running');
        return;
      }
    };

    const handleError = (event: ErrorEvent) => {
      console.warn('Global error handled:', event.error);
      
      if (event.error?.name === 'ConnectionError' ||
          event.error?.message?.includes('timeout') ||
          event.error?.message?.includes('Network') ||
          event.error?.message?.includes('Load failed')) {
        event.preventDefault();
        console.log('🤯 Network error handled gracefully, app continues running');
        return;
      }

      if (event.error?.message?.includes('null is not an object') ||
          event.error?.message?.includes('undefined is not an object') ||
          event.error?.message?.includes('Cannot read prop')) {
        event.preventDefault();
        console.log('🤯 State error handled gracefully, app continues running');
        return;
      }
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
    };
  }, []);

  const [activeTab, setActiveTab] = useState("questions");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(
    null,
  );
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [studentProfile, setStudentProfile] =
    useState<StudentProfile | null>(null);
  const [selectedQuestion, setSelectedQuestion] =
    useState<IELTSQuestion | null>(null);
  const [settings, setSettings] = useState({
    model: "deepseek-chat",
    temperature: 0.7,
    maxTokens: 2048,
    maxDocuments: 5,
    similarityThreshold: 0.8,
    enableCitations: true,
    enableStreaming: true,
    systemPrompt:
      "你是可达鸭，专业的雅思口语陪练老师。请根据学生的个人背景提供个性化的英语口语指导和雅思备考建议。",
  });
  const [showAccountModal, setShowAccountModal] =
    useState(false);
  const [logoClickCount, setLogoClickCount] = useState(0);
  const [isAdminModeEnabled, setIsAdminModeEnabled] = useState(
    localStorage.getItem('psyduck_admin_mode') === 'true'
  );

  // Check for existing session on load
  useEffect(() => {
    console.log('🤯 PsyDuck Learning IELTS App Starting...');
    console.log('📱 Network issues will be handled gracefully with offline fallbacks');
    console.log('🦆 App works fully offline - server features are optional enhancements');
    
    // Hidden admin activation hints for developers
    if (process.env.NODE_ENV === 'development') {
      console.log('🔧 Dev Mode: Admin access methods:');
      console.log('   1. Click logo 7 times');
      console.log('   2. Double-click footer version');
      console.log('   3. Ctrl+Shift+A+D+M+I+N');
      console.log('   4. Email contains "admin" or "psyduck"');
    }
    checkSession();

    // Listen for auth state changes
    const subscription = onAuthStateChange((user, session) => {
      setUser(user);
      setAccessToken(session?.access_token || null);
    });

    // Hidden keyboard shortcut for admin access (Ctrl+Shift+A+D+M+I+N)
    let keySequence: string[] = [];
    const targetSequence = ['a', 'd', 'm', 'i', 'n'];
    
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey) {
        const key = event.key.toLowerCase();
        keySequence.push(key);
        
        // Keep only the last 5 keys
        if (keySequence.length > 5) {
          keySequence = keySequence.slice(-5);
        }
        
        // Check if sequence matches
        if (keySequence.length === 5 && 
            keySequence.every((k, i) => k === targetSequence[i])) {
          if (!isAdminModeEnabled) {
            setIsAdminModeEnabled(true);
            localStorage.setItem('psyduck_admin_mode', 'true');
            console.log('🤯 Admin mode activated via keyboard shortcut');
          }
          keySequence = [];
        }
      } else {
        keySequence = [];
      }
      
      // Reset sequence after 2 seconds
      setTimeout(() => {
        keySequence = [];
      }, 2000);
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      subscription.unsubscribe();
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAdminModeEnabled]);

  // Load student profile when user changes
  useEffect(() => {
    if (accessToken) {
      loadStudentProfile();
    } else {
      setStudentProfile(null);
    }
  }, [accessToken]);

  const checkSession = async () => {
    try {
      // First try to restore from localStorage
      const storedToken = localStorage.getItem('supabase.auth.token');
      const storedUser = localStorage.getItem('supabase.auth.user');
      
      if (storedToken && storedUser) {
        setUser(JSON.parse(storedUser));
        setAccessToken(storedToken);
        console.log('?? Restored session from localStorage');
      }

      // Then verify with Supabase
      const session = await getCurrentSession();
      if (session) {
        setUser(session.user);
        setAccessToken(session.accessToken);
        // Update localStorage
        localStorage.setItem('supabase.auth.token', session.accessToken || '');
        localStorage.setItem('supabase.auth.user', JSON.stringify(session.user));
      } else if (storedToken) {
        // Clear invalid stored session
        localStorage.removeItem('supabase.auth.token');
        localStorage.removeItem('supabase.auth.user');
        setUser(null);
        setAccessToken(null);
      }
    } catch (error) {
      console.error("Session check failed:", error);
    }
  };

  const loadStudentProfile = async () => {
    if (!accessToken) return;

    // Default profile as fallback
    const defaultProfile: StudentProfile = {
      name: user?.name || user?.email?.split('@')[0] || "Student",
      age: "",
      gender: "",
      occupation: "",
      hometown: "",
      interests: [],
      personality: [],
      studyGoals: "Improve IELTS speaking skills",
      targetScore: "7.0",
    };

    try {
      // Try to load profile from Supabase directly
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) {
        setStudentProfile(defaultProfile);
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.warn('Profile load error, using default:', error);
        setStudentProfile(defaultProfile);
        return;
      }

      if (data) {
        // Map database fields to component fields
        const mappedProfile: StudentProfile = {
          name: data.full_name || defaultProfile.name,
          age: data.age?.toString() || "",
          gender: data.gender || "",
          occupation: data.occupation || "",
          hometown: data.hometown || data.location || "",
          interests: data.interests || [],
          personality: data.personality_traits || [],
          studyGoals: data.study_goals || defaultProfile.studyGoals,
          targetScore: data.target_score?.toString() || "7.0"
        };
        
        setStudentProfile(mappedProfile);
        console.log("✅ Student profile loaded from Supabase");
      } else {
        // No profile exists, use default
        console.log("📝 Using default student profile (no profile in database)");
        setStudentProfile(defaultProfile);
      }
      
    } catch (error) {
      console.warn("Student profile load failed, using default:", error);
      setStudentProfile(defaultProfile);
    }
  };

  const handleAuthSuccess = async (
    newUser: AuthUser,
    newAccessToken: string,
  ) => {
    setUser(newUser);
    setAccessToken(newAccessToken);
    // Persist auth state
    localStorage.setItem('supabase.auth.token', newAccessToken);
    localStorage.setItem('supabase.auth.user', JSON.stringify(newUser));
    
    // Verify session is active
    const { user: verifiedUser } = await getCurrentSession();
    if (!verifiedUser) {
      console.error('Session verification failed');
      toast.error('登录状态验证失败，请重试');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setUser(null);
      setAccessToken(null);
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };

  const handleSettingsChange = (newSettings: any) => {
    setSettings(newSettings);
  };

  const handleProfileUpdate = (profile: any) => {
    // Map UnifiedProfile to StudentProfile format
    const mappedProfile: StudentProfile = {
      name: profile.full_name || profile.name || "",
      age: profile.age?.toString() || "",
      gender: profile.gender || "",
      occupation: profile.occupation || "",
      hometown: profile.hometown || "",
      interests: profile.interests || [],
      personality: profile.personality_traits || [],
      studyGoals: profile.study_goals || "Improve IELTS speaking skills",
      targetScore: profile.target_score?.toString() || "7.0"
    };
    setStudentProfile(mappedProfile);
  };

  const handleQuestionSelect = (question: IELTSQuestion) => {
    setSelectedQuestion(question);
    setActiveTab("practice");
  };

  const handleNavigateToDiscussion = (
    question: IELTSQuestion,
  ) => {
    setSelectedQuestion(question);
    setActiveTab("discussion");
  };

  // Hidden admin activation through logo clicks
  const handleLogoClick = () => {
    const newCount = logoClickCount + 1;
    setLogoClickCount(newCount);
    
    if (newCount === 7) {
      // 7 clicks to activate admin mode (like developer options)
      setIsAdminModeEnabled(true);
      localStorage.setItem('psyduck_admin_mode', 'true');
      setLogoClickCount(0);
      console.log('🤯 Admin mode activated');
    } else if (newCount >= 10) {
      // Reset after 10 clicks
      setLogoClickCount(0);
    }
    
    // Reset count after 3 seconds of no clicks
    setTimeout(() => {
      setLogoClickCount(0);
    }, 3000);
  };

  return (
    <AdminProvider>
      <ErrorBoundaryWrapper>
      <SimpleRouter>
        <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-orange-50 p-2 md:p-4 relative overflow-hidden">
          {/* Background Psyduck decorations */}
          <FloatingPsyduck className="fixed top-20 right-8 w-20 h-20 opacity-10 z-0 pointer-events-none hidden lg:block" />
          <FloatingPsyduck className="fixed bottom-32 left-8 w-16 h-16 opacity-8 z-0 pointer-events-none hidden lg:block" />
          <FloatingPsyduck className="fixed top-1/2 right-1/4 w-12 h-12 opacity-5 z-0 pointer-events-none hidden xl:block" />

          <div className="max-w-7xl mx-auto min-h-screen flex flex-col gap-3 md:gap-4 relative z-10">
        {/* Integrated Header + Navigation */}
        <div className="flex-1 min-h-0">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="h-full"
          >
            <Card className="bg-white/90 backdrop-blur-sm border border-yellow-200/50 shadow-lg mb-3 md:mb-4">
              {/* Top Header Row */}
              <div className="flex items-center justify-between p-3 md:p-4 border-b border-yellow-100/50">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="relative">
                    <div 
                      className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-yellow-400 via-yellow-300 to-orange-400 rounded-xl flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-yellow-200 cursor-pointer select-none"
                      onClick={handleLogoClick}
                      title={logoClickCount > 0 ? `${logoClickCount}/7` : ''}
                    >
                      <PsyduckLogo
                        className="w-8 h-8 md:w-10 md:h-10"
                        animated
                        variant="normal"
                      />
                    </div>
                    {/* Sparkle effects */}
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-ping opacity-75"></div>
                    <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                    
                    {/* Visual feedback for clicks */}
                    {logoClickCount > 0 && logoClickCount < 7 && (
                      <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                        <div className="flex gap-0.5">
                          {Array.from({ length: 7 }, (_, i) => (
                            <div
                              key={i}
                              className={`w-1 h-1 rounded-full ${
                                i < logoClickCount ? 'bg-orange-500' : 'bg-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h1 className="text-lg md:text-xl font-bold bg-gradient-to-r from-yellow-600 via-orange-500 to-yellow-700 bg-clip-text text-transparent drop-shadow-sm">
                      🤯 鸭鸭学语 YaYaielts
                    </h1>
                    <p className="text-xs md:text-sm text-muted-foreground hidden sm:block font-medium">
                      ✨ 鸭鸭陪你学雅思口语 AI IELTS Speaking
                      Practice
                    </p>
                  </div>
                </div>

                {/* User Menu */}
                <div className="flex items-center gap-2">
                  {user ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          className="flex items-center gap-1 md:gap-2 hover:bg-yellow-50 hover:border-yellow-200 transition-colors rounded-lg px-2 md:px-3 py-2"
                        >
                          <div className="w-6 h-6 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                            <User className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-sm hidden sm:inline font-medium">
                            {user.name || user.email}
                          </span>
                          <ChevronDown className="w-3 h-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-56"
                      >
                        <DropdownMenuItem
                          onClick={() =>
                            setShowAccountModal(true)
                          }
                        >
                          <UserCog className="w-4 h-4 mr-2" />
                          账户设置 Account Settings
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            setActiveTab("profile")
                          }
                        >
                          <UserCheck className="w-4 h-4 mr-2" />
                          学生档案 Student Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            setActiveTab("progress")
                          }
                        >
                          <TrendingUp className="w-4 h-4 mr-2" />
                          进度跟踪 Progress Tracking
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        
                        {/* Hidden Admin Access - Only show for specific users or conditions */}
                        {(user?.email?.includes('admin') || 
                          user?.email?.includes('psyduck') || 
                          user?.user_metadata?.role === 'admin' ||
                          isAdminModeEnabled) && (
                          <>
                            <DropdownMenuItem
                              onClick={() => setActiveTab("admin")}
                              className="text-orange-600 hover:text-orange-700"
                            >
                              <Settings className="w-4 h-4 mr-2" />
                              <span className="text-xs">🔒 管理员面板 Admin Panel</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setIsAdminModeEnabled(false);
                                localStorage.removeItem('psyduck_admin_mode');
                                if (activeTab === 'admin') {
                                  setActiveTab('questions');
                                }
                                console.log('🤯 Admin mode disabled');
                              }}
                              className="text-gray-500 hover:text-gray-600"
                            >
                              <LogOut className="w-4 h-4 mr-2" />
                              <span className="text-xs">关闭管理员模式 Disable Admin</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                          </>
                        )}
                        
                        <DropdownMenuItem
                          onClick={handleSignOut}
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          退出登录 Sign Out
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <Button
                      onClick={() => {
                        console.log('🔑 登录按钮被点击');
                        console.log('当前模态状态:', isAuthModalOpen);
                        setIsAuthModalOpen(true);
                        console.log('设置模态状态为: true');
                      }}
                      size="sm"
                      className="bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      登录 Sign In
                    </Button>
                  )}
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="px-3 md:px-4 py-2">
                {/* Primary Navigation */}
                <TabsList className="grid w-full grid-cols-4 md:grid-cols-7 gap-1 h-auto p-1 bg-yellow-50/50 border border-yellow-100">
                  <TabsTrigger
                    value="questions"
                    className="flex flex-col items-center gap-1 px-2 py-2.5 text-xs md:text-sm md:flex-row md:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-400 data-[state=active]:to-orange-400 data-[state=active]:text-white transition-all duration-200"
                  >
                    <HelpCircle className="w-4 h-4 md:w-4 md:h-4" />
                    <span className="hidden md:inline whitespace-nowrap">
                      题库 Questions
                    </span>
                    <span className="md:hidden">题库</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="practice"
                    className="flex flex-col items-center gap-1 px-2 py-2.5 text-xs md:text-sm md:flex-row md:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-400 data-[state=active]:to-orange-400 data-[state=active]:text-white transition-all duration-200"
                  >
                    <MessageSquare className="w-4 h-4 md:w-4 md:h-4" />
                    <span className="hidden md:inline whitespace-nowrap">
                      对话练习 Chat
                    </span>
                    <span className="md:hidden">对话</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="discussion"
                    className="flex flex-col items-center gap-1 px-2 py-2.5 text-xs md:text-sm md:flex-row md:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-400 data-[state=active]:to-orange-400 data-[state=active]:text-white transition-all duration-200"
                  >
                    <Volume2 className="w-4 h-4 md:w-4 md:h-4" />
                    <span className="hidden md:inline whitespace-nowrap">
                      语音讨论 Discussion
                    </span>
                    <span className="md:hidden">讨论</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="progress"
                    className="flex flex-col items-center gap-1 px-2 py-2.5 text-xs md:text-sm md:flex-row md:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-400 data-[state=active]:to-orange-400 data-[state=active]:text-white transition-all duration-200"
                  >
                    <TrendingUp className="w-4 h-4 md:w-4 md:h-4" />
                    <span className="hidden md:inline whitespace-nowrap">
                      进度 Progress
                    </span>
                    <span className="md:hidden">进度</span>
                  </TabsTrigger>

                  {/* Desktop-only tabs */}
                  <TabsTrigger
                    value="profile"
                    className="hidden md:flex items-center gap-2 px-3 py-2.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-400 data-[state=active]:to-orange-400 data-[state=active]:text-white transition-all duration-200"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span className="whitespace-nowrap">
                      资料 Profile
                    </span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="answers"
                    className="hidden md:flex items-center gap-2 px-3 py-2.5 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-400 data-[state=active]:to-orange-400 data-[state=active]:text-white transition-all duration-200"
                  >
                    <Award className="w-4 h-4" />
                    <span className="whitespace-nowrap">
                      答案 Answers
                    </span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="more"
                    className="flex flex-col items-center gap-1 px-2 py-2.5 text-xs md:hidden data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-400 data-[state=active]:to-orange-400 data-[state=active]:text-white transition-all duration-200"
                  >
                    <Settings className="w-4 h-4" />
                    <span>More</span>
                  </TabsTrigger>
                </TabsList>

                {/* Secondary Navigation - Practice Modules */}
                {activeTab === "practice" && (
                  <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 gap-1 mt-2 h-auto p-1 bg-orange-50/50 border border-orange-100">
                    <TabsTrigger
                      value="sentence-builder"
                      className="flex flex-col items-center gap-1 px-2 py-2 text-xs md:flex-row md:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-400 data-[state=active]:to-red-400 data-[state=active]:text-white transition-all duration-200"
                    >
                      <Link2 className="w-3 h-3 md:w-4 md:h-4" />
                      <span className="text-center">
                        造句 Sentence Builder
                      </span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="templates"
                      className="flex flex-col items-center gap-1 px-2 py-2 text-xs md:flex-row md:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-400 data-[state=active]:to-red-400 data-[state=active]:text-white transition-all duration-200"
                    >
                      <FileText className="w-3 h-3 md:w-4 md:h-4" />
                      <span>模版 Templates</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="repetitive"
                      className="flex flex-col items-center gap-1 px-2 py-2 text-xs md:flex-row md:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-400 data-[state=active]:to-red-400 data-[state=active]:text-white transition-all duration-200"
                    >
                      <RotateCcw className="w-3 h-3 md:w-4 md:h-4" />
                      <span>复读机 Repetitive</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="shadowing"
                      className="flex flex-col items-center gap-1 px-2 py-2 text-xs md:flex-row md:gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-400 data-[state=active]:to-red-400 data-[state=active]:text-white transition-all duration-200"
                    >
                      <Mic className="w-3 h-3 md:w-4 md:h-4" />
                      <span>影子跟读 Shadowing</span>
                    </TabsTrigger>
                  </TabsList>
                )}

                {/* More menu for mobile */}
                {activeTab === "more" && (
                  <TabsList className="grid w-full grid-cols-2 gap-1 mt-2 h-auto p-1 md:hidden bg-slate-50/50 border border-slate-100">
                    <TabsTrigger
                      value="profile"
                      className="flex flex-col items-center gap-1 px-2 py-3 text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-slate-400 data-[state=active]:to-slate-500 data-[state=active]:text-white transition-all duration-200"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span className="text-center">
                        资料 Profile
                      </span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="answers"
                      className="flex flex-col items-center gap-1 px-2 py-3 text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-slate-400 data-[state=active]:to-slate-500 data-[state=active]:text-white transition-all duration-200"
                    >
                      <Award className="w-4 h-4" />
                      <span className="text-center">
                        答案 Answers
                      </span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="database"
                      className="flex flex-col items-center gap-1 px-2 py-3 text-xs data-[state=active]:bg-gradient-to-r data-[state=active]:from-slate-400 data-[state=active]:to-slate-500 data-[state=active]:text-white transition-all duration-200"
                    >
                      <Database className="w-4 h-4" />
                      数据库 Database
                    </TabsTrigger>
                  </TabsList>
                )}
              </div>
            </Card>

            {/* Tab Content Area */}
            <div className="flex-1 min-h-0 pb-2">
              <TabsContent
                value="practice"
                className="h-full m-0"
              >
                <IELTSChatInterfaceRedesigned
                  accessToken={accessToken}
                  studentProfile={studentProfile}
                  selectedQuestion={selectedQuestion}
                  settings={settings}
                />
              </TabsContent>

              <TabsContent
                value="profile"
                className="h-full m-0"
              >
                <UnifiedProfile
                  mode="student"
                  accessToken={accessToken}
                  onProfileUpdate={handleProfileUpdate}
                />
              </TabsContent>

              <TabsContent
                value="questions"
                className="h-full m-0"
              >
                <IELTSQuestionBank
                  accessToken={accessToken}
                  onQuestionSelect={handleQuestionSelect}
                  onNavigateToDiscussion={
                    handleNavigateToDiscussion
                  }
                />
              </TabsContent>

              <TabsContent
                value="answers"
                className="h-full m-0"
              >
                <IELTSAnswerBank accessToken={accessToken} />
              </TabsContent>

              <TabsContent value="admin" className="h-full m-0">
                <AdminPanel accessToken={accessToken} />
              </TabsContent>



              <TabsContent
                value="sentence-builder"
                className="h-full m-0"
              >
                <SentenceBuilder
                  accessToken={accessToken}
                  studentProfile={studentProfile}
                />
              </TabsContent>

              <TabsContent
                value="templates"
                className="h-full m-0"
              >
                <ResponseTemplates
                  accessToken={accessToken}
                  studentProfile={studentProfile}
                />
              </TabsContent>

              <TabsContent
                value="repetitive"
                className="h-full m-0"
              >
                <RepetitivePractice
                  accessToken={accessToken}
                  studentProfile={studentProfile}
                />
              </TabsContent>

              <TabsContent
                value="shadowing"
                className="h-full m-0"
              >
                <ShadowingPractice
                  accessToken={accessToken}
                  studentProfile={studentProfile}
                />
              </TabsContent>

              <TabsContent
                value="discussion"
                className="h-full m-0"
              >
                <VoiceDiscussion
                  accessToken={accessToken}
                  selectedQuestion={selectedQuestion}
                />
              </TabsContent>

              <TabsContent
                value="progress"
                className="h-full m-0"
              >
                <ProgressTracking
                  accessToken={accessToken}
                  studentProfile={studentProfile}
                />
              </TabsContent>

              <TabsContent value="more" className="h-full m-0">
                <div className="h-full flex items-center justify-center">
                  <Card className="w-full max-w-md">
                    <CardHeader>
                      <CardTitle>
                        更多功能 More Features
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground text-center">
                        从上方选项中选择以访问更多功能，如个人档案、答案库、数据库和管理工具。
                      </p>
                      <p className="text-muted-foreground text-center text-xs mt-2 opacity-75">
                        Select from the options above to access
                        additional features.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent
                value="database"
                className="h-full m-0"
              >
                <div className="space-y-4">
                  <ConnectionFixTest
                    accessToken={accessToken}
                  />
                  <ServerTest accessToken={accessToken} />
                  <DatabaseDashboard
                    accessToken={accessToken}
                  />
                </div>
              </TabsContent>

              {/* 404 fallback for unknown tabs */}
              {![
                "practice",
                "profile",
                "questions",
                "answers",
                "admin",
                "sentence-builder",
                "templates",
                "repetitive",
                "shadowing",
                "discussion",
                "progress",
                "more",
                "database",
              ].includes(activeTab) && (
                <div className="h-full">
                  <NotFound404
                    title="功能页面未找到 Feature Not Found"
                    description={`看起来 "${activeTab}" 这个功能还没有准备好呢！\n可达鸭正在努力开发中...\n\nLooks like the "${activeTab}" feature isn't ready yet!\nPsyduck is working hard on it...`}
                    onGoHome={() => setActiveTab("questions")}
                    showRetry={true}
                    onRetry={() => setActiveTab("questions")}
                  />
                </div>
              )}
            </div>
          </Tabs>
        </div>

        {/* Hidden footer with alternative admin access */}
        <div 
          className="fixed bottom-2 right-2 text-xs text-gray-400 opacity-30 hover:opacity-60 transition-opacity cursor-pointer select-none z-50"
          onDoubleClick={() => {
            if (!isAdminModeEnabled) {
              setIsAdminModeEnabled(true);
              localStorage.setItem('psyduck_admin_mode', 'true');
              console.log('🤯 Admin mode activated via footer');
            }
          }}
          title="Double-click for admin access"
        >
          PsyDuck v2.0
        </div>

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />

        <Toaster />

        <Dialog
          open={showAccountModal}
          onOpenChange={setShowAccountModal}
        >
          <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
            <DialogHeader className="px-6 pt-6 pb-2 flex-shrink-0">
              <DialogTitle>
                账户设置 Account Settings
              </DialogTitle>
            </DialogHeader>
            <div className="overflow-y-auto px-6 pb-6" style={{ height: 'calc(90vh - 80px)' }}>
              <AccountSettings
                accessToken={accessToken}
                user={user}
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  </SimpleRouter>
</ErrorBoundaryWrapper>
      </AdminProvider>
  );
}