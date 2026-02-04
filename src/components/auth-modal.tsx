import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Alert, AlertDescription } from "./ui/alert";
import { Loader2, AlertCircle, Mail, ArrowLeft } from "lucide-react";
import { supabase } from "../utils/supabase/client";
import { signIn, signUp, type AuthResponse } from "../utils/auth";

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

interface ResetPasswordData {
  email: string;
}

export function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
    name: "",
  });
  const [resetPasswordData, setResetPasswordData] = useState<ResetPasswordData>({
    email: "",
  });

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleResetPasswordChange = (field: keyof ResetPasswordData, value: string) => {
    setResetPasswordData(prev => ({ ...prev, [field]: value }));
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

  const handleAuthAction = async (
    action: () => Promise<AuthResponse>,
    successCallback: (result: AuthResponse) => void
  ) => {
    setIsLoading(true);
    setError("");

    try {
      const result = await action();
      if (result.error) {
        throw new Error(result.error);
      }
      
      // 确保会话信息被正确存储
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        localStorage.setItem('sb-access-token', session.access_token);
        localStorage.setItem('sb-refresh-token', session.refresh_token);
      }
      
      successCallback(result);
    } catch (err: any) {
      handleAuthError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthError = (error: Error) => {
    let errorMessage = error.message || "Authentication failed";
    
    const errorMappings = [
      { match: "Invalid login credentials", message: "Invalid email or password" },
      { match: "Email not confirmed", message: "Please verify your email first" },
      { match: "Too many requests", message: "Too many attempts, please wait" },
      { match: "already been registered", message: "Email already registered" },
      { match: "Password should be", message: "Password too weak" }
    ];

    const matchedError = errorMappings.find(mapping => 
      errorMessage.includes(mapping.match)
    );
    
    setError(matchedError?.message || errorMessage);
  };

  const handleSignIn = async () => {
    if (!validateForm(false)) return;
    
    await handleAuthAction(
      () => signIn(formData.email, formData.password),
      async (result) => {
        // 获取会话中的accessToken
        const { data: { session } } = await supabase.auth.getSession();
        const accessToken = session?.access_token || '';
        onAuthSuccess(result.user!, accessToken);
        onClose();
      }
    );
  };

  const handleSignUp = async () => {
    if (!validateForm(true)) return;
    
    await handleAuthAction(
      () => signUp(formData.email, formData.password, formData.name),
      async (result) => {
        if (result.user) {
          const signInResult = await signIn(formData.email, formData.password);
          
          // 确保会话信息被正确存储
          const { data: { session } } = await supabase.auth.getSession();
          if (session) {
            localStorage.setItem('sb-access-token', session.access_token);
            localStorage.setItem('sb-refresh-token', session.refresh_token);
          }
          
          onAuthSuccess(signInResult.user!, signInResult.accessToken!);
          onClose();
        }
      }
    );
  };

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === "Enter" && !isLoading) {
      action();
    }
  };

  const handleResetPassword = async () => {
    if (!resetPasswordData.email) {
      setError("Please enter your email address");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetPasswordData.email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // 使用 Supabase Auth 的内置密码重置功能
      const { error } = await supabase.auth.resetPasswordForEmail(resetPasswordData.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        throw error;
      }

      setResetSuccess(true);
    } catch (error: any) {
      let errorMessage = error.message || "Failed to send reset email";
      
      const errorMappings = [
        { match: "User not found", message: "No account found with this email address" },
        { match: "rate limit", message: "Too many requests, please wait before trying again" },
        { match: "email", message: "Invalid email address" }
      ];

      const matchedError = errorMappings.find(mapping => 
        errorMessage.toLowerCase().includes(mapping.match.toLowerCase())
      );
      
      setError(matchedError?.message || errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const backToSignIn = () => {
    setShowResetPassword(false);
    setResetSuccess(false);
    setResetPasswordData({ email: "" });
    setError("");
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
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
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
                    value={resetPasswordData.email}
                    onChange={(e) => handleResetPasswordChange("email", e.target.value)}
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
                  ) : (
                    <Mail className="mr-2 h-4 w-4" />
                  )}
                  Send Reset Link
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 text-center">
                  <Mail className="h-12 w-12 text-green-600 mx-auto mb-2" />
                  <h3 className="font-medium text-green-800 dark:text-green-200 mb-1">
                    Check Your Email
                  </h3>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    We've sent a password reset link to<br />
                    <span className="font-medium">{resetPasswordData.email}</span>
                  </p>
                </div>

                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Didn't receive the email? Check your spam folder or
                  </p>
                  <Button
                    variant="outline"
                    onClick={handleResetPassword}
                    disabled={isLoading}
                    className="w-full"
                  >
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      "Resend Email"
                    )}
                  </Button>
                </div>

                <Button
                  variant="ghost"
                  onClick={backToSignIn}
                  className="w-full"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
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

            <Tabs defaultValue="signin" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="signin" className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
              💡 New to IELTS Speaking Coach? Switch to the "Sign Up" tab to create your account.
            </div>
            
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="signin-email">Email</Label>
                <Input
                  id="signin-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, handleSignIn)}
                  disabled={isLoading}
                  placeholder="Enter your email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signin-password">Password</Label>
                <Input
                  id="signin-password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, handleSignIn)}
                  disabled={isLoading}
                  placeholder="Enter your password"
                />
              </div>
              
              {error && (
                <Alert variant="destructive" className="mt-2">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                onClick={handleSignIn} 
                disabled={isLoading} 
                className="w-full mt-4"
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Sign In
              </Button>

              <div className="text-center mt-4 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <Button
                  variant="link"
                  onClick={() => setShowResetPassword(true)}
                  className="p-2 h-auto text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold underline"
                >
                  🔑 Forgot your password?
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="signup" className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-3 text-sm text-blue-800 dark:text-blue-200">
              🎯 Create your account to start personalized practice
            </div>
            
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="signup-name">Full Name</Label>
                <Input
                  id="signup-name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, handleSignUp)}
                  disabled={isLoading}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <Input
                  id="signup-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, handleSignUp)}
                  disabled={isLoading}
                  placeholder="Enter your email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <Input
                  id="signup-password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, handleSignUp)}
                  disabled={isLoading}
                  placeholder="At least 6 characters"
                />
              </div>

              {error && (
                <Alert variant="destructive" className="mt-2">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                onClick={handleSignUp} 
                disabled={isLoading} 
                className="w-full mt-4"
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Sign Up
              </Button>
            </div>
          </TabsContent>
        </Tabs>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}