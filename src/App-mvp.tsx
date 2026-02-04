import { useState, useEffect } from "react";
import { IELTSQuestionBank } from "./components/ielts-question-bank-optimized";
import { IELTSChatInterface } from "./components/ielts-chat-interface";
import { ProgressTracking } from "./components/progress-tracking";
import { UnifiedProfile } from "./components/unified-profile";
import { AuthModal } from "./components/auth-modal-supabase";
import { supabase } from "./utils/supabase/client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/tabs";
import { Button } from "./components/ui/button";
import {
  MessageSquare,
  User,
  Award,
  BookOpen,
  LogOut,
  Settings,
} from "lucide-react";

interface User {
  id: string;
  email: string;
  name?: string;
  token: string;
}

export default function AppMVP() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [activeTab, setActiveTab] = useState("questions");

  useEffect(() => {
    // Check if user is logged in via Supabase
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const userData: User = {
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
          token: session.access_token
        };
        setCurrentUser(userData);
        localStorage.setItem('supabase.auth.token', session.access_token);
        localStorage.setItem('supabase.auth.user', JSON.stringify(session.user));
      }
    };

    checkAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const userData: User = {
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
          token: session.access_token
        };
        setCurrentUser(userData);
        setShowAuthModal(false);
        localStorage.setItem('supabase.auth.token', session.access_token);
        localStorage.setItem('supabase.auth.user', JSON.stringify(session.user));
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        localStorage.removeItem('supabase.auth.token');
        localStorage.removeItem('supabase.auth.user');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = (userData: User) => {
    setCurrentUser(userData);
    setShowAuthModal(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    localStorage.removeItem('supabase.auth.token');
    localStorage.removeItem('supabase.auth.user');
  };

  const handleDemoLogin = async () => {
    console.log('🚀 尝试Demo账户登录...');
    
    // 首先尝试使用真实的邮箱格式
    const demoEmails = [
      'demo@ragbot.com',
      'demo@example.com',
      'demo@test.com'
    ];
    
    for (const email of demoEmails) {
      try {
        console.log(`🔑 尝试邮箱: ${email}`);
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email,
          password: 'demo123'
        });
        
        if (data?.user) {
          console.log('✅ Demo登录成功');
          return; // 成功，退出循环
        }
        
        if (error && error.message !== 'Invalid login credentials') {
          console.warn(`⚠️ 邮箱 ${email} 错误:`, error.message);
        }
      } catch (err) {
        console.warn(`⚠️ 邮箱 ${email} 异常:`, err);
      }
    }
    
    // 如果所有邮箱都失败，使用本地Demo账户
    console.log('🔄 使用本地Demo账户（离线模式）');
    const demoUser: User = {
      id: 'demo-1',
      email: 'demo@ragbot.com',
      name: 'Demo User',
      token: 'demo-token-123'
    };
    handleLogin(demoUser);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <div className="mx-auto h-20 w-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="h-10 w-10 text-white" />
            </div>
            <h2 className="mt-6 text-3xl font-bold text-gray-900">RAGBOT MVP</h2>
            <p className="mt-2 text-gray-600">雅思英语学习助手</p>
          </div>
          
          <div className="space-y-4">
            <Button 
              onClick={handleDemoLogin}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              size="lg"
            >
              <User className="mr-2 h-4 w-4" />
              快速体验（演示账号）
            </Button>
            
            <Button 
              onClick={() => {
                console.log('🔑 MVP注册/登录按钮被点击');
                console.log('当前showAuthModal状态:', showAuthModal);
                setShowAuthModal(true);
                console.log('设置showAuthModal为: true');
                // 强制重新渲染
                setTimeout(() => {
                  console.log('重新渲染后showAuthModal状态:', showAuthModal);
                }, 100);
              }}
              variant="outline" 
              className="w-full"
              size="lg"
            >
              注册/登录
            </Button>
          </div>

          <div className="text-center text-sm text-gray-500">
            <p>演示账号：demo@ragbot.com / demo123</p>
          </div>

          <AuthModal 
            isOpen={showAuthModal}
            onClose={() => setShowAuthModal(false)}
            onAuthSuccess={(user, token) => {
              const userData: User = {
                id: user.id,
                email: user.email || '',
                name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
                token: token
              };
              handleLogin(userData);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">RAGBOT MVP</h1>
                <p className="text-sm text-gray-500">欢迎回来，{currentUser.name}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button 
                onClick={handleLogout}
                variant="outline" 
                size="sm"
              >
                <LogOut className="mr-2 h-4 w-4" />
                退出
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="questions" className="flex items-center space-x-2">
              <BookOpen className="h-4 w-4" />
              <span>题库练习</span>
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex items-center space-x-2">
              <MessageSquare className="h-4 w-4" />
              <span>AI对话</span>
            </TabsTrigger>
            <TabsTrigger value="progress" className="flex items-center space-x-2">
              <Award className="h-4 w-4" />
              <span>学习进度</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>个人信息</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="questions" className="space-y-4">
            <IELTSQuestionBank accessToken={currentUser.token} />
          </TabsContent>

          <TabsContent value="chat" className="space-y-4">
            <IELTSChatInterface accessToken={currentUser.token} />
          </TabsContent>

          <TabsContent value="progress" className="space-y-4">
            <ProgressTracking accessToken={currentUser.token} />
          </TabsContent>

          <TabsContent value="profile" className="space-y-4">
            <UnifiedProfile 
              mode="student"
              accessToken={currentUser.token} 
              onProfileUpdate={(updatedProfile) => {
                console.log('Profile updated:', updatedProfile);
                // You can update the current user state here if needed
              }}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}