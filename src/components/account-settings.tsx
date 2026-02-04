import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Switch } from "./ui/switch";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import { toast } from "sonner";
import { authService, firestoreService, storageService, UserProfile } from "../utils/firebase";
import {
  User,
  Lock,
  Phone,
  Crown,
  Camera,
  Shield,
  CreditCard,
  Check,
  Star,
  Eye,
  EyeOff,
  Smartphone,
  RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AccountSettingsProps {
  accessToken: string | null;
  user: any;
}

interface UserAccount {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  phone?: string;
  phoneVerified: boolean;
  dateOfBirth?: string;
  gender?: string;
  location?: string;
  bio?: string;
  createdAt: string;
  lastLogin?: string;
  twoFactorEnabled: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  membership: MembershipInfo;
}

interface MembershipInfo {
  plan: 'free' | 'premium' | 'pro';
  status: 'active' | 'expired' | 'cancelled';
  expiresAt?: string;
  features: string[];
  practiceLimit: number;
  usedPractices: number;
}

interface MembershipPlan {
  id: string;
  name: string;
  price: number;
  duration: number; // in days
  features: string[];
  popular?: boolean;
  discount?: number;
  originalPrice?: number;
}

export function AccountSettings({ accessToken }: AccountSettingsProps) {
  const [accountData, setAccountData] = useState<UserAccount | null>(null);
  const [membershipPlans, setMembershipPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [phoneVerificationStep, setPhoneVerificationStep] = useState<'input' | 'verify' | 'complete'>('input');
  const [verificationCode, setVerificationCode] = useState("");
  const [countdown, setCountdown] = useState(0);

  // Form states
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    dateOfBirth: "",
    gender: "",
    location: "",
    bio: ""
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [phoneForm, setPhoneForm] = useState({
    countryCode: "+86",
    phoneNumber: ""
  });

  useEffect(() => {
    if (accessToken) {
      loadAccountData();
      // loadMembershipPlans(); // Pending Cloud Functions implementation
    }
  }, [accessToken]);

  useEffect(() => {
    if (accountData) {
      setProfileForm({
        name: accountData.name || "",
        email: accountData.email || "",
        dateOfBirth: accountData.dateOfBirth || "",
        gender: accountData.gender || "",
        location: accountData.location || "",
        bio: accountData.bio || ""
      });
    }
  }, [accountData]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (countdown > 0) {
      interval = setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [countdown]);

  const loadAccountData = async () => {
    // Check auth status
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return;

    setLoading(true);
    try {
      // Get profile from Firestore
      const profile = await firestoreService.getUserProfile(currentUser.uid);

      if (profile) {
        // Map Firestore data to component state
        const mappedAccount: UserAccount = {
          id: currentUser.uid,
          email: currentUser.email || '',
          name: profile.name || currentUser.displayName || 'User',
          avatar: profile.avatarUrl || currentUser.photoURL || '',
          phone: profile.phone || '',
          phoneVerified: false, // Need to implement phone verification status
          dateOfBirth: '', // Need to add to UserProfile interface if needed
          gender: profile.gender || '',
          location: profile.hometown || '', // Mapping hometown to location
          bio: '', // Need to add to UserProfile interface if needed
          createdAt: currentUser.metadata.creationTime || new Date().toISOString(),
          lastLogin: currentUser.metadata.lastSignInTime || '',
          twoFactorEnabled: false,
          emailNotifications: true,
          smsNotifications: false,
          membership: {
            plan: (profile.membershipLevel as any) || 'free',
            status: 'active',
            features: [],
            practiceLimit: 10,
            usedPractices: 0
          }
        };

        setAccountData(mappedAccount);
      } else {
        // Create default profile data if not found
        const defaultAccount: UserAccount = {
          id: currentUser.uid,
          email: currentUser.email || '',
          name: currentUser.displayName || 'User',
          avatar: currentUser.photoURL || '',
          phone: '',
          phoneVerified: false,
          dateOfBirth: '',
          gender: '',
          location: '',
          bio: '',
          createdAt: currentUser.metadata.creationTime || new Date().toISOString(),
          lastLogin: currentUser.metadata.lastSignInTime || '',
          twoFactorEnabled: false,
          emailNotifications: true,
          smsNotifications: false,
          membership: {
            plan: 'free',
            status: 'active',
            features: [],
            practiceLimit: 10,
            usedPractices: 0
          }
        };

        setAccountData(defaultAccount);

        // Optionally create the profile in Firestore
        await firestoreService.setUserProfile(currentUser.uid, {
          name: defaultAccount.name,
          email: defaultAccount.email
        });
      }
    } catch (error: any) {
      console.error("Failed to load account data:", error);
      toast.error("加载账户信息失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async () => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return;

    // Validation
    if (!profileForm.name.trim()) {
      toast.error("请输入姓名");
      return;
    }

    setLoading(true);
    try {
      // Update Firestore
      await firestoreService.updateUserProfile(currentUser.uid, {
        name: profileForm.name.trim(),
        gender: profileForm.gender,
        hometown: profileForm.location.trim(), // Mapping location back to hometown
        // Add other fields as needed to UserProfile interface
      });

      // Update local state
      if (accountData) {
        setAccountData({
          ...accountData,
          name: profileForm.name.trim(),
          email: profileForm.email.trim(),
          dateOfBirth: profileForm.dateOfBirth,
          gender: profileForm.gender,
          location: profileForm.location.trim(),
          bio: profileForm.bio.trim()
        });
      }

      // Also update Auth profile
      // await authService.updateProfile({ displayName: profileForm.name.trim() });

      toast.success("个人信息更新成功！");
    } catch (error: any) {
      console.error("Failed to update profile:", error);
      toast.error("更新失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async () => {
    if (!passwordForm.newPassword) {
      toast.error("请输入新密码");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("新密码不匹配");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error("密码长度至少为6位");
      return;
    }

    setLoading(true);
    try {
      await authService.updatePassword(passwordForm.newPassword);

      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast.success("密码修改成功！");
    } catch (error: any) {
      console.error("Failed to change password:", error);

      let errorMessage = "密码修改失败";
      if (error.code === 'auth/requires-recent-login') {
        errorMessage = "为了安全起见，请重新登录后再修改密码";
        // Optionally redirect to login or show auth modal
      } else if (error.code === 'auth/weak-password') {
        errorMessage = "密码强度太弱";
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Phone verification and Membership purchase placeholders
  // These will need Firebase Cloud Functions implementation
  const sendPhoneVerification = async () => {
    toast.info("手机验证功能即将上线 (Cloud Functions)");
  };

  const verifyPhoneCode = async () => {
    toast.info("手机验证功能即将上线 (Cloud Functions)");
  };

  const purchaseMembership = async (planId: string) => {
    toast.info("会员购买功能即将上线 (Cloud Functions)");
  };

  const uploadAvatar = async (file: File) => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return;

    // File validation
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error("图片大小不能超过5MB");
      return;
    }

    setLoading(true);
    try {
      // Upload using storage service
      const downloadURL = await storageService.uploadAvatar(currentUser.uid, file);

      // Update Firestore profile
      await firestoreService.updateUserProfile(currentUser.uid, {
        avatarUrl: downloadURL
      });

      // Update local state
      if (accountData) {
        setAccountData({
          ...accountData,
          avatar: downloadURL
        });
      }

      // Also update Auth profile photo
      // await authService.updateProfile({ photoURL: downloadURL });

      toast.success("头像更新成功！");
    } catch (error: any) {
      console.error("Failed to upload avatar:", error);
      toast.error("头像上传失败: " + (error.message || '未知错误'));
    } finally {
      setLoading(false);
    }
  };

  const getPlanBadgeColor = (plan: string) => {
    switch (plan) {
      case 'free': return 'bg-gray-100 text-gray-800';
      case 'premium': return 'bg-blue-100 text-blue-800';
      case 'pro': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlanIcon = (plan: string) => {
    switch (plan) {
      case 'premium': return <Star className="w-4 h-4" />;
      case 'pro': return <Crown className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  if (!accessToken) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent className="text-center space-y-4">
          <User className="w-16 h-16 text-muted-foreground mx-auto" />
          <div>
            <h3 className="text-lg font-medium">请先登录</h3>
            <p className="text-muted-foreground">登录后即可访问账户设置</p>
          </div>
          <Button onClick={() => window.location.href = '/auth'}>
            前往登录
          </Button>
        </CardContent>
      </Card>
    );
  }

  // 加载状态
  if (loading && !accountData) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-4">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto" />
          <p className="text-muted-foreground">正在加载账户信息...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* 响应式Tab导航 */}
        <div className="mb-6 sm:mb-8">
          <div className="w-full overflow-x-auto pb-2">
            <TabsList className="grid w-full grid-cols-4 min-w-[320px] h-auto">
              <TabsTrigger value="profile" className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-3 px-2 text-xs sm:text-sm">
                <User className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Personal Info</span>
                <span className="sm:hidden">Profile</span>
              </TabsTrigger>
              <TabsTrigger value="security" className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-3 px-2 text-xs sm:text-sm">
                <Lock className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Security</span>
                <span className="sm:hidden">Security</span>
              </TabsTrigger>
              <TabsTrigger value="phone" className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-3 px-2 text-xs sm:text-sm">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Phone</span>
                <span className="sm:hidden">Phone</span>
              </TabsTrigger>
              <TabsTrigger value="membership" className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-3 px-2 text-xs sm:text-sm">
                <Crown className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">Membership</span>
                <span className="sm:hidden">Plan</span>
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        <div className="w-full flex-1">
          {/* Profile Tab */}
          <TabsContent value="profile" className="w-full m-0 space-y-6 sm:space-y-8">
            <div className="flex flex-col xl:flex-row gap-6 lg:gap-8 min-h-0">
              {/* Profile Overview */}
              <Card className="w-full xl:w-80 flex-shrink-0">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <User className="w-5 h-5" />
                    <span className="hidden sm:inline">Profile Overview</span>
                    <span className="sm:hidden">Profile</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 overflow-visible">
                  <div className="flex flex-col items-center space-y-4">
                    <div className="relative">
                      <Avatar className="w-20 h-20 sm:w-24 sm:h-24">
                        <AvatarImage src={accountData?.avatar} alt={accountData?.name} />
                        <AvatarFallback className="text-base sm:text-lg">
                          {accountData?.name?.charAt(0) || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <label className="absolute bottom-0 right-0 bg-primary text-primary-foreground rounded-full p-1.5 sm:p-2 cursor-pointer hover:bg-primary/90 transition-colors shadow-lg">
                        <Camera className="w-3 h-3 sm:w-4 sm:h-4" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) uploadAvatar(file);
                          }}
                        />
                      </label>
                    </div>

                    <div className="text-center">
                      <h3 className="font-medium text-base sm:text-lg">{accountData?.name || 'User'}</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground break-all">{accountData?.email}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {getPlanIcon(accountData?.membership.plan || 'free')}
                      <Badge className={`text-xs ${getPlanBadgeColor(accountData?.membership.plan || 'free')}`}>
                        {accountData?.membership.plan?.toUpperCase() || 'FREE'}
                      </Badge>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Member since:</span>
                      <span className="text-right">{accountData?.createdAt ? new Date(accountData.createdAt).toLocaleDateString() : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last login:</span>
                      <span className="text-right">{accountData?.lastLogin ? new Date(accountData.lastLogin).toLocaleDateString() : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Practice sessions:</span>
                      <span className="text-right">{accountData?.membership.usedPractices || 0}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Profile Edit Form */}
              <Card className="flex-1 min-w-0">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Edit Profile Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                      <Input
                        id="name"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter your full name"
                        className="h-10"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="Enter your email"
                        className="h-10"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="dateOfBirth" className="text-sm font-medium">Date of Birth</Label>
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={profileForm.dateOfBirth}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                        className="h-10"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="gender" className="text-sm font-medium">Gender</Label>
                      <Select value={profileForm.gender} onValueChange={(value: string) => setProfileForm(prev => ({ ...prev, gender: value }))}>
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                          <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="location" className="text-sm font-medium">Location</Label>
                      <Input
                        id="location"
                        value={profileForm.location}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, location: e.target.value }))}
                        placeholder="City, Country"
                        className="h-10"
                      />
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="bio" className="text-sm font-medium">Bio</Label>
                      <Textarea
                        id="bio"
                        value={profileForm.bio}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                        placeholder="Tell us about yourself..."
                        rows={3}
                        className="resize-none"
                      />
                    </div>
                  </div>

                  <Button onClick={updateProfile} disabled={loading} className="w-full sm:w-auto sm:max-w-xs mx-auto block h-10">
                    {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <User className="w-4 h-4 mr-2" />}
                    Update Profile
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="h-full m-0 space-y-4 sm:space-y-6">
            <div className="max-w-6xl mx-auto min-h-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Password Change */}
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Lock className="w-5 h-5" />
                      Change Password
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword" className="text-sm font-medium">Current Password</Label>
                      <div className="relative">
                        <Input
                          id="currentPassword"
                          type={showCurrentPassword ? "text" : "password"}
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                          placeholder="Enter current password"
                          className="h-10 pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        >
                          {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newPassword" className="text-sm font-medium">New Password</Label>
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showNewPassword ? "text" : "password"}
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                          placeholder="Enter new password"
                          className="h-10 pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                        >
                          {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm New Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        placeholder="Confirm new password"
                        className="h-10"
                      />
                    </div>

                    <Button onClick={changePassword} disabled={loading} className="w-full h-10">
                      {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Lock className="w-4 h-4 mr-2" />}
                      Change Password
                    </Button>
                  </CardContent>
                </Card>

                {/* Security Settings */}
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Shield className="w-5 h-5" />
                      Security Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 sm:space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 mr-4">
                        <h4 className="font-medium text-sm sm:text-base">Two-Factor Authentication</h4>
                        <p className="text-xs sm:text-sm text-muted-foreground">Add an extra layer of security</p>
                      </div>
                      <Switch
                        checked={accountData?.twoFactorEnabled || false}
                        onCheckedChange={() => {
                          // Handle 2FA toggle
                          toast.info("Two-factor authentication setup coming soon!");
                        }}
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="flex-1 mr-4">
                        <h4 className="font-medium text-sm sm:text-base">Email Notifications</h4>
                        <p className="text-xs sm:text-sm text-muted-foreground">Receive important updates via email</p>
                      </div>
                      <Switch
                        checked={accountData?.emailNotifications || true}
                        onCheckedChange={() => {
                          // Handle email notifications toggle
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex-1 mr-4">
                        <h4 className="font-medium text-sm sm:text-base">SMS Notifications</h4>
                        <p className="text-xs sm:text-sm text-muted-foreground">Receive alerts via SMS</p>
                      </div>
                      <Switch
                        checked={accountData?.smsNotifications || false}
                        onCheckedChange={(checked) => {
                          // Handle SMS notifications toggle
                        }}
                      />
                    </div>

                    <Separator />

                    <div className="space-y-3">
                      <h4 className="font-medium text-destructive text-sm sm:text-base">Danger Zone</h4>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        These actions are irreversible. Please be careful.
                      </p>
                      <Button variant="destructive" className="w-full h-10">
                        Delete Account
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Phone Tab */}
          <TabsContent value="phone" className="h-full m-0">
            <div className="max-w-md mx-auto w-full min-h-0">
              <Card className="w-full">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Smartphone className="w-5 h-5" />
                    <span className="hidden sm:inline">Phone Number Verification</span>
                    <span className="sm:hidden">Phone Verification</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-6">
                  {accountData?.phoneVerified ? (
                    <div className="text-center space-y-4">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                        <Check className="w-8 h-8 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-medium">Phone Verified</h3>
                        <p className="text-sm text-muted-foreground">
                          {accountData.phone}
                        </p>
                      </div>
                      <Button variant="outline" onClick={() => setPhoneVerificationStep('input')}>
                        Change Phone Number
                      </Button>
                    </div>
                  ) : (
                    <AnimatePresence mode="wait">
                      {phoneVerificationStep === 'input' && (
                        <motion.div
                          key="input"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-4"
                        >
                          <div>
                            <h3 className="font-medium">Add Phone Number</h3>
                            <p className="text-sm text-muted-foreground">
                              We'll send you a verification code to confirm your number
                            </p>
                          </div>

                          <div className="flex gap-2">
                            <Select value={phoneForm.countryCode} onValueChange={(value: string) => setPhoneForm(prev => ({ ...prev, countryCode: value }))}>
                              <SelectTrigger className="w-20 sm:w-24 h-10">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="+86">🇨🇳 +86</SelectItem>
                                <SelectItem value="+1">🇺🇸 +1</SelectItem>
                                <SelectItem value="+44">🇬🇧 +44</SelectItem>
                                <SelectItem value="+81">🇯🇵 +81</SelectItem>
                                <SelectItem value="+82">🇰🇷 +82</SelectItem>
                              </SelectContent>
                            </Select>
                            <Input
                              placeholder="Phone number"
                              value={phoneForm.phoneNumber}
                              onChange={(e) => setPhoneForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                              className="flex-1 h-10"
                            />
                          </div>

                          <Button
                            onClick={sendPhoneVerification}
                            disabled={loading || !phoneForm.phoneNumber}
                            className="w-full h-10"
                          >
                            {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Phone className="w-4 h-4 mr-2" />}
                            <span className="hidden sm:inline">Send Verification Code</span>
                            <span className="sm:hidden">Send Code</span>
                          </Button>
                        </motion.div>
                      )}

                      {phoneVerificationStep === 'verify' && (
                        <motion.div
                          key="verify"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="space-y-4"
                        >
                          <div>
                            <h3 className="font-medium">Enter Verification Code</h3>
                            <p className="text-sm text-muted-foreground">
                              We sent a code to {phoneForm.countryCode} {phoneForm.phoneNumber}
                            </p>
                          </div>

                          <Input
                            placeholder="Enter 6-digit code"
                            value={verificationCode}
                            onChange={(e) => setVerificationCode(e.target.value)}
                            maxLength={6}
                            className="text-center text-base sm:text-lg tracking-widest h-10"
                          />

                          <Button
                            onClick={verifyPhoneCode}
                            disabled={loading || verificationCode.length !== 6}
                            className="w-full h-10"
                          >
                            {loading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
                            <span className="hidden sm:inline">Verify Code</span>
                            <span className="sm:hidden">Verify</span>
                          </Button>

                          <div className="text-center">
                            {countdown > 0 ? (
                              <p className="text-sm text-muted-foreground">
                                Resend code in {countdown}s
                              </p>
                            ) : (
                              <Button
                                variant="link"
                                onClick={sendPhoneVerification}
                                disabled={loading}
                                className="p-0 h-auto"
                              >
                                Resend code
                              </Button>
                            )}
                          </div>
                        </motion.div>
                      )}

                      {phoneVerificationStep === 'complete' && (
                        <motion.div
                          key="complete"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="text-center space-y-4"
                        >
                          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                            <Check className="w-8 h-8 text-green-600" />
                          </div>
                          <div>
                            <h3 className="font-medium">Phone Verified!</h3>
                            <p className="text-sm text-muted-foreground">
                              Your phone number has been successfully verified
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Membership Tab */}
          <TabsContent value="membership" className="h-full m-0 space-y-6 min-h-0">
            {/* Current Membership */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Crown className="w-5 h-5" />
                  <span className="hidden sm:inline">Current Membership</span>
                  <span className="sm:hidden">Membership</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 bg-muted/50 rounded-lg gap-4">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="p-2 sm:p-3 bg-primary/10 rounded-full">
                      {getPlanIcon(accountData?.membership.plan || 'free')}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-sm sm:text-base">{accountData?.membership.plan?.toUpperCase() || 'FREE'} Plan</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        {accountData?.membership.status === 'active' ? 'Active' : 'Inactive'} •
                        {accountData?.membership.expiresAt ?
                          ` Expires ${new Date(accountData.membership.expiresAt).toLocaleDateString()}` :
                          ' No expiration'
                        }
                      </p>
                    </div>
                  </div>
                  <Badge className={`text-xs ${getPlanBadgeColor(accountData?.membership.plan || 'free')}`}>
                    {accountData?.membership.status?.toUpperCase() || 'FREE'}
                  </Badge>
                </div>

                {/* Usage Statistics */}
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span>Practice Sessions Used</span>
                    <span>{accountData?.membership.usedPractices || 0} / {accountData?.membership.practiceLimit || 'Unlimited'}</span>
                  </div>
                  {accountData?.membership.practiceLimit && (
                    <Progress
                      value={(accountData.membership.usedPractices / accountData.membership.practiceLimit) * 100}
                      className="h-2"
                    />
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Membership Plans */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              {membershipPlans.map((plan) => (
                <motion.div
                  key={plan.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full"
                >
                  <Card className={`relative h-full flex flex-col ${plan.popular ? 'ring-2 ring-primary' : ''}`}>
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                        <Badge className="bg-primary text-primary-foreground text-xs px-2 py-1">
                          Most Popular
                        </Badge>
                      </div>
                    )}

                    <CardHeader className="pb-4">
                      <div className="text-center space-y-2">
                        <div className="p-2 sm:p-3 bg-primary/10 rounded-full w-fit mx-auto">
                          {getPlanIcon(plan.name.toLowerCase())}
                        </div>
                        <h3 className="font-medium text-base sm:text-lg">{plan.name}</h3>
                        <div className="space-y-1">
                          {plan.discount ? (
                            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                              <span className="text-xl sm:text-2xl font-bold">${plan.price}</span>
                              <span className="text-sm text-muted-foreground line-through">
                                ${plan.originalPrice}
                              </span>
                              <Badge variant="destructive" className="ml-0 sm:ml-2 text-xs">
                                {plan.discount}% OFF
                              </Badge>
                            </div>
                          ) : (
                            <span className="text-xl sm:text-2xl font-bold">${plan.price}</span>
                          )}
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            /{plan.duration} days
                          </p>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="flex-1 flex flex-col">
                      <ul className="space-y-2 mb-4 sm:mb-6 flex-1">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2 text-xs sm:text-sm">
                            <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 flex-shrink-0 mt-0.5" />
                            <span className="leading-tight">{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <Button
                        onClick={() => purchaseMembership(plan.id)}
                        disabled={loading || accountData?.membership.plan === plan.id.toLowerCase()}
                        className="w-full h-10"
                        variant={plan.popular ? "default" : "outline"}
                      >
                        {loading ? (
                          <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        ) : accountData?.membership.plan === plan.id.toLowerCase() ? (
                          <Check className="w-4 h-4 mr-2" />
                        ) : (
                          <CreditCard className="w-4 h-4 mr-2" />
                        )}
                        <span className="text-xs sm:text-sm">
                          {accountData?.membership.plan === plan.id.toLowerCase() ? 'Current Plan' : 'Upgrade'}
                        </span>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}