import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Alert, AlertDescription } from "./ui/alert";
import { Loader2, AlertCircle } from "lucide-react";
import { supabase } from "../utils/supabase/client";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: any, accessToken: string) => void;
}

interface FormData {
  email: string;
  password: string;
  name: string;
}

export function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("signin");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
    name: "",
  });

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleResetPassword = async () => {
    if (!formData.email) {
      setError("Please enter your email address");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(formData.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        setError(error.message || "Failed to send reset email");
        return;
      }

      setResetSuccess(true);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const backToSignIn = () => {
    setShowResetPassword(false);
    setResetSuccess(false);
    setError("");
  };

  const validateForm = (isSignUp: boolean): boolean => {
    if (!formData.email || !formData.password || (isSignUp && !formData.name)) {
      setError("Please fill in all required fields");
      return false;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address");
      return false;
    }
    
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return false;
    }
    
    return true;
  };

  const handleSignIn = async () => {
    if (!validateForm(false)) return;
    
    setIsLoading(true);
    setError("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });
      
      if (error) {
        setError(error.message || "Sign in failed");
        return;
      }
      
      if (data.user && data.session) {
        // Store session tokens
        localStorage.setItem('sb-access-token', data.session.access_token);
        localStorage.setItem('sb-refresh-token', data.session.refresh_token);
        
        onAuthSuccess(data.user, data.session.access_token);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during sign in");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!validateForm(true)) return;
    
    setIsLoading(true);
    setError("");

    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
          }
        }
      });
      
      if (error) {
        setError(error.message || "Sign up failed");
        return;
      }
      
      if (data.user) {
        setError("Registration successful! Please check your email for verification.");
        // Auto-switch to sign in tab after successful registration
        setTimeout(() => {
          setActiveTab("signin");
          setFormData(prev => ({ ...prev, name: "" }));
        }, 2000);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during sign up");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setIsLoading(true);
    setError("");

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
          password: 'demo123',
        });
        
        if (data?.user && data.session) {
          console.log('✅ Demo登录成功');
          localStorage.setItem('sb-access-token', data.session.access_token);
          localStorage.setItem('sb-refresh-token', data.session.refresh_token);
          
          onAuthSuccess(data.user, data.session.access_token);
          onClose();
          setIsLoading(false);
          return; // 成功，退出循环
        }
        
        if (error && error.message !== 'Invalid login credentials') {
          console.warn(`⚠️ 邮箱 ${email} 错误:`, error.message);
        }
      } catch (err: any) {
        console.warn(`⚠️ 邮箱 ${email} 异常:`, err);
      }
    }
    
    // 如果所有邮箱都失败，创建本地Demo用户
    console.log('🔄 使用本地Demo账户（离线模式）');
    const demoUser = {
      id: 'demo-1',
      email: 'demo@ragbot.com',
      user_metadata: { name: 'Demo User' },
      created_at: new Date().toISOString()
    };
    
    onAuthSuccess(demoUser, 'demo-token-123');
    onClose();
    setIsLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === "Enter" && !isLoading) {
      action();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        {showResetPassword ? (
          // Reset Password Form
          <div className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={backToSignIn}
                  className="p-0 h-auto"
                >
                  ← Back
                </Button>
              </div>
              <DialogTitle>Reset Password</DialogTitle>
              <DialogDescription>
                {resetSuccess 
                  ? "Reset link sent! Check your email."
                  : "Enter your email address and we'll send you a link to reset your password."
                }
              </DialogDescription>
            </DialogHeader>

            {!resetSuccess ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email">Email Address</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    onKeyPress={(e) => handleKeyPress(e, handleResetPassword)}
                    disabled={isLoading}
                    placeholder="Enter your email address"
                  />
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button 
                  onClick={handleResetPassword} 
                  disabled={isLoading} 
                  className="w-full"
                >
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Send Reset Link
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 text-center">
                  <AlertCircle className="h-12 w-12 text-green-600 mx-auto mb-2" />
                  <h3 className="font-medium text-green-800 dark:text-green-200 mb-1">
                    Check Your Email
                  </h3>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    We've sent a password reset link to your email address.
                  </p>
                </div>
                <Button onClick={backToSignIn} className="w-full">
                  Back to Sign In
                </Button>
              </div>
            )}
          </div>
        ) : (
          // Normal Auth Forms
          <>
            <DialogHeader>
              <DialogTitle>Welcome to IELTS Speaking Coach</DialogTitle>
              <DialogDescription>
                Sign in to access personalized IELTS Speaking practice and feedback.
              </DialogDescription>
            </DialogHeader>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="signin-email">Email</Label>
              <Input
                id="signin-email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                onKeyPress={(e) => handleKeyPress(e, handleSignIn)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="signin-password">Password</Label>
              <Input
                id="signin-password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                onKeyPress={(e) => handleKeyPress(e, handleSignIn)}
              />
            </div>

            <Button 
              className="w-full" 
              onClick={handleSignIn}
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign In"}
            </Button>

            <div className="text-center my-3">
              <Button
                variant="link"
                onClick={() => setShowResetPassword(true)}
                className="p-2 h-auto text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold underline"
              >
                🔑 Forgot your password?
              </Button>
            </div>

            <div className="text-center">
              <Button 
                variant="outline" 
                className="w-full" 
                onClick={handleDemoLogin}
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Try Demo Account"}
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                Demo: demo@ragbot.com / demo123
              </p>
            </div>
          </TabsContent>

          <TabsContent value="signup" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="signup-name">Full Name</Label>
              <Input
                id="signup-name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="signup-email">Email</Label>
              <Input
                id="signup-email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="signup-password">Password</Label>
              <Input
                id="signup-password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                onKeyPress={(e) => handleKeyPress(e, handleSignUp)}
              />
            </div>

            <Button 
              className="w-full" 
              onClick={handleSignUp}
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign Up"}
            </Button>
          </TabsContent>
        </Tabs>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}