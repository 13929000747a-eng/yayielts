import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { toast } from "sonner";
import { authService } from "../utils/firebase";
import type { User } from "firebase/auth";

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAuthSuccess: (user: User, token: string) => void;
}

export function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const userCredential = await authService.signIn(email, password);
            const token = await authService.getIdToken();

            toast.success("登录成功！");
            onAuthSuccess(userCredential.user, token || '');
            onClose();
        } catch (error: any) {
            console.error("Login error:", error);

            let errorMessage = "登录失败";
            if (error.code === 'auth/user-not-found') {
                errorMessage = "用户不存在";
            } else if (error.code === 'auth/wrong-password') {
                errorMessage = "密码错误";
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = "邮箱格式不正确";
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = "尝试次数过多，请稍后再试";
            }

            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            toast.error("两次输入的密码不一致");
            return;
        }

        if (password.length < 6) {
            toast.error("密码长度至少为6位");
            return;
        }

        setIsLoading(true);

        try {
            const userCredential = await authService.signUp(email, password);
            const token = await authService.getIdToken();

            toast.success("注册成功！");
            onAuthSuccess(userCredential.user, token || '');
            onClose();
        } catch (error: any) {
            console.error("Registration error:", error);

            let errorMessage = "注册失败";
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = "该邮箱已被注册";
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = "邮箱格式不正确";
            } else if (error.code === 'auth/weak-password') {
                errorMessage = "密码强度太弱";
            }

            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleForgotPassword = async () => {
        if (!email) {
            toast.error("请先输入邮箱地址");
            return;
        }

        try {
            await authService.resetPassword(email);
            toast.success("密码重置邮件已发送，请查收邮箱");
        } catch (error: any) {
            console.error("Password reset error:", error);

            let errorMessage = "发送失败";
            if (error.code === 'auth/user-not-found') {
                errorMessage = "该邮箱未注册";
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = "邮箱格式不正确";
            }

            toast.error(errorMessage);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>欢迎使用 RAGBOT</DialogTitle>
                    <DialogDescription>
                        登录或注册以开始您的雅思学习之旅
                    </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="login" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="login">登录</TabsTrigger>
                        <TabsTrigger value="register">注册</TabsTrigger>
                    </TabsList>

                    <TabsContent value="login">
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="login-email">邮箱</Label>
                                <Input
                                    id="login-email"
                                    type="email"
                                    placeholder="your@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="login-password">密码</Label>
                                <Input
                                    id="login-password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    type="button"
                                    variant="link"
                                    className="px-0 text-sm"
                                    onClick={handleForgotPassword}
                                    disabled={isLoading}
                                >
                                    忘记密码？
                                </Button>
                            </div>

                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? "登录中..." : "登录"}
                            </Button>
                        </form>
                    </TabsContent>

                    <TabsContent value="register">
                        <form onSubmit={handleRegister} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="register-email">邮箱</Label>
                                <Input
                                    id="register-email"
                                    type="email"
                                    placeholder="your@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="register-password">密码</Label>
                                <Input
                                    id="register-password"
                                    type="password"
                                    placeholder="至少6位"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    disabled={isLoading}
                                    minLength={6}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirm-password">确认密码</Label>
                                <Input
                                    id="confirm-password"
                                    type="password"
                                    placeholder="再次输入密码"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    disabled={isLoading}
                                    minLength={6}
                                />
                            </div>

                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? "注册中..." : "注册"}
                            </Button>
                        </form>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}
