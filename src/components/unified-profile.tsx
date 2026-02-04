import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import { 
  User, MapPin, Briefcase, Heart, Calendar, Users, 
  Phone, Mail, BookOpen, Target, Clock, Star,
  Save, Edit, Loader2, Mail as MailIcon
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { supabase } from "../utils/supabase/client";

interface UnifiedProfile {
  id?: string;
  username?: string;
  full_name?: string;
  avatar_url?: string;
  date_of_birth?: string;
  age?: number;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  phone_number?: string;
  location?: string;
  hometown?: string;
  occupation?: string;
  bio?: string;
  target_score?: number;
  study_goals?: string;
  english_level?: 'beginner' | 'intermediate' | 'advanced' | 'native';
  learning_style?: 'visual' | 'auditory' | 'kinesthetic' | 'reading_writing';
  study_frequency?: 'daily' | 'weekly' | 'monthly' | 'occasional';
  interests?: string[];
  personality_traits?: string[];
  created_at?: string;
  updated_at?: string;
}

interface UnifiedProfileProps {
  mode?: 'student' | 'account'; // 使用模式区分显示内容
  accessToken?: string | null;
  onProfileUpdate?: (profile: UnifiedProfile) => void;
}

export function UnifiedProfile({ mode = 'student', accessToken, onProfileUpdate }: UnifiedProfileProps) {
  const [profile, setProfile] = useState<UnifiedProfile>({
    target_score: 6.5,
    english_level: 'intermediate',
    learning_style: 'visual',
    study_frequency: 'weekly',
    interests: [],
    personality_traits: []
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(mode === 'account'); // 账户模式默认编辑
  const [newInterest, setNewInterest] = useState("");
  const [newTrait, setNewTrait] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  const personalityTraits = [
    "Outgoing", "Reserved", "Creative", "Analytical", "Ambitious", "Relaxed",
    "Adventurous", "Cautious", "Optimistic", "Practical", "Empathetic", "Independent"
  ];

  const commonInterests = [
    "Reading", "Travel", "Music", "Sports", "Cooking", "Technology", "Art", 
    "Photography", "Movies", "Gaming", "Languages", "History", "Science", "Fashion"
  ];

  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        console.log('🔑 Getting current user...');
        const { data: { user }, error } = await supabase.auth.getUser();
        
        if (error) {
          console.error('❌ Error getting user:', error);
          toast.error("获取用户信息失败 Failed to get user info");
          return;
        }
        
        if (user) {
          console.log('✅ User found:', user.id);
          setUserId(user.id);
          loadProfile(user.id);
        } else {
          console.log('👤 No user logged in');
          setUserId(null);
        }
      } catch (error) {
        console.error('❌ Failed to get current user:', error);
        toast.error("获取用户信息失败 Failed to get user info");
      }
    };
    
    getCurrentUser();
  }, [accessToken]);

  const loadProfile = async (currentUserId: string) => {
    try {
      console.log('🔍 Loading profile for user:', currentUserId);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUserId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          console.log('📝 No existing profile found, creating new one...');
          // 如果用户没有profile记录，创建一个新的
          const { data: { user } } = await supabase.auth.getUser();
          const newProfile = {
            id: currentUserId,
            name: user?.user_metadata?.name || user?.email?.split('@')[0] || '用户',
            email: user?.email || '',
            age: null,
            gender: null,
            occupation: '',
            hometown: '',
            interests: [],
            personality_traits: [],
            ielts_target_score: 6.5,
            current_level: 'intermediate',
            bio: '',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          
          const { data: insertData, error: insertError } = await supabase
            .from('profiles')
            .insert(newProfile)
            .select()
            .single();
            
          if (insertError) {
            console.error('❌ Failed to create profile:', insertError);
            toast.error("创建档案失败 Failed to create profile");
            return;
          }
          
          if (insertData) {
            console.log('✅ Profile created successfully:', insertData);
            
            // 将数据库数据映射回前端格式
            const mappedData = {
              ...insertData,
              full_name: insertData.name,
              phone_number: insertData.phone,
              target_score: insertData.ielts_target_score,
              english_level: insertData.current_level,
              study_goals: insertData.bio
            };
            
            setProfile(mappedData);
            onProfileUpdate?.(mappedData);
          }
        } else {
          console.error('❌ Error loading profile:', error);
          toast.error("加载档案失败 Failed to load profile");
        }
        return;
      }

      if (data) {
        console.log('✅ Profile loaded successfully:', data);
        
        // 获取用户信息用于默认值
        const { data: { user } } = await supabase.auth.getUser();
        
        // 将数据库数据映射回前端格式，如果name为空则使用邮箱用户名
        const mappedData = {
          ...data,
          full_name: data.name || user?.email?.split('@')[0] || '用户',
          phone_number: data.phone,
          target_score: data.ielts_target_score,
          english_level: data.current_level,
          study_goals: data.bio
        };
        
        setProfile(mappedData);
        onProfileUpdate?.(mappedData);
      }
    } catch (error) {
      console.error('❌ Failed to load profile:', error);
      toast.error("加载档案失败 Failed to load profile");
    }
  };

  const saveProfile = async () => {
    if (!userId) {
      toast.error("请登录后保存档案 Please sign in to save your profile");
      return;
    }

    setIsLoading(true);
    
    try {
      console.log('💾 Saving profile for user:', userId);
      
      // 获取用户邮箱信息
      const { data: { user } } = await supabase.auth.getUser();
      
      // 映射字段到数据库表结构
      const profileData = {
        id: userId,
        name: profile.full_name || '',
        email: user?.email || '',
        avatar_url: profile.avatar_url || '',
        phone: profile.phone_number || '',
        date_of_birth: profile.date_of_birth || null,
        age: profile.age || null,
        gender: profile.gender || null,
        location: profile.location || '',
        bio: profile.bio || '',
        hometown: profile.hometown || '',
        occupation: profile.occupation || '',
        interests: profile.interests || [],
        ielts_target_score: profile.target_score || 6.5,
        current_level: profile.english_level || 'intermediate',
        personality_traits: profile.personality_traits || [],
        updated_at: new Date().toISOString()
      };

      console.log('📤 Profile data to save:', profileData);

      const { data, error } = await supabase
        .from('profiles')
        .upsert(profileData, { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        console.error('❌ Database error:', error);
        
        // 更详细的错误处理
        if (error.code === 'PGRST204') {
          console.error('❌ 字段不存在错误，请检查数据库表结构');
          toast.error("数据库字段缺失，请检查表结构");
        } else {
          throw error;
        }
        return;
      }

      if (data) {
        console.log('✅ Profile saved successfully:', data);
        
        // 将数据库数据映射回前端格式
        const mappedData = {
          ...data,
          full_name: data.name,
          phone_number: data.phone,
          target_score: data.ielts_target_score,
          english_level: data.current_level,
          study_goals: data.bio
        };
        
        setProfile(mappedData);
        setIsEditing(false);
        toast.success("档案保存成功！ Profile saved successfully!");
        onProfileUpdate?.(mappedData);
      } else {
        throw new Error('No data returned from upsert operation');
      }
    } catch (error: any) {
      console.error('❌ Failed to save profile:', error);
      
      // 更详细的错误处理
      if (error.code === '42501') {
        toast.error("权限不足，请检查数据库权限 Insufficient permissions");
      } else if (error.code === '42P01') {
        toast.error("数据库表不存在，请检查表结构 Table does not exist");
      } else if (error.message?.includes('JWT')) {
        toast.error("认证失败，请重新登录 Authentication failed");
      } else {
        toast.error("保存失败: " + (error.message || 'Unknown error'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const addInterest = () => {
    if (newInterest.trim() && !profile.interests?.includes(newInterest.trim())) {
      setProfile(prev => ({
        ...prev,
        interests: [...(prev.interests || []), newInterest.trim()]
      }));
      setNewInterest("");
    }
  };

  const removeInterest = (interest: string) => {
    setProfile(prev => ({
      ...prev,
      interests: prev.interests?.filter(i => i !== interest) || []
    }));
  };

  const addTrait = () => {
    if (newTrait.trim() && !profile.personality_traits?.includes(newTrait.trim())) {
      setProfile(prev => ({
        ...prev,
        personality_traits: [...(prev.personality_traits || []), newTrait.trim()]
      }));
      setNewTrait("");
    }
  };

  const removeTrait = (trait: string) => {
    setProfile(prev => ({
      ...prev,
      personality_traits: prev.personality_traits?.filter(t => t !== trait) || []
    }));
  };

  const addCommonInterest = (interest: string) => {
    if (!profile.interests?.includes(interest)) {
      setProfile(prev => ({
        ...prev,
        interests: [...(prev.interests || []), interest]
      }));
    }
  };

  const togglePersonality = (trait: string) => {
    setProfile(prev => ({
      ...prev,
      personality_traits: prev.personality_traits?.includes(trait)
        ? prev.personality_traits.filter(p => p !== trait)
        : [...(prev.personality_traits || []), trait]
    }));
  };

  if (!userId) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <User className="w-12 h-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">请登录后查看档案 Please sign in to view your profile</p>
        </CardContent>
      </Card>
    );
  }

  // 根据模式显示不同的内容
  const showBasicInfo = mode === 'account' || mode === 'student';
  const showStudyInfo = mode === 'student';
  const showContactInfo = mode === 'account';
  const showPersonalityInterests = mode === 'student';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl">{profile.full_name || "用户 User"}</CardTitle>
              <p className="text-gray-600">
                {mode === 'student' ? '雅思学习档案 IELTS Student Profile' : '个人账户信息 Account Information'}
              </p>
            </div>
          </div>
          {mode === 'student' && (
            <Button 
              onClick={() => isEditing ? saveProfile() : setIsEditing(true)}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 
               isEditing ? <Save className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
              {isEditing ? "保存档案" : "编辑档案"}
            </Button>
          )}
        </CardHeader>
      </Card>

      {/* Basic Information - 显示给所有模式 */}
      {showBasicInfo && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              基本信息 Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">姓名 Full Name</Label>
                <Input
                  id="full_name"
                  value={profile.full_name || ""}
                  onChange={(e) => setProfile(prev => ({ ...prev, full_name: e.target.value }))}
                  placeholder="请输入姓名"
                  disabled={!isEditing}
                />
              </div>
              
              {showContactInfo && (
                <div className="space-y-2">
                  <Label htmlFor="username">用户名 Username</Label>
                  <Input
                    id="username"
                    value={profile.username || ""}
                    onChange={(e) => setProfile(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="请输入用户名"
                    disabled={!isEditing}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="age">年龄 Age</Label>
                <Input
                  id="age"
                  type="number"
                  value={profile.age || ""}
                  onChange={(e) => setProfile(prev => ({ ...prev, age: parseInt(e.target.value) || undefined }))}
                  placeholder="请输入年龄"
                  disabled={!isEditing}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">性别 Gender</Label>
                <Select 
                  value={profile.gender || ""} 
                  onValueChange={(value: any) => setProfile(prev => ({ ...prev, gender: value }))}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择性别" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">男 Male</SelectItem>
                    <SelectItem value="female">女 Female</SelectItem>
                    <SelectItem value="other">其他 Other</SelectItem>
                    <SelectItem value="prefer_not_to_say">不愿透露 Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="hometown" className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  家乡 Hometown
                </Label>
                <Input
                  id="hometown"
                  value={profile.hometown || ""}
                  onChange={(e) => setProfile(prev => ({ ...prev, hometown: e.target.value }))}
                  placeholder="请输入家乡"
                  disabled={!isEditing}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="occupation" className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  职业/学习 Occupation/Study
                </Label>
                <Input
                  id="occupation"
                  value={profile.occupation || ""}
                  onChange={(e) => setProfile(prev => ({ ...prev, occupation: e.target.value }))}
                  placeholder="学生、工程师、教师等"
                  disabled={!isEditing}
                />
              </div>

              {showContactInfo && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="phone_number" className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      电话号码 Phone Number
                    </Label>
                    <Input
                      id="phone_number"
                      value={profile.phone_number || ""}
                      onChange={(e) => setProfile(prev => ({ ...prev, phone_number: e.target.value }))}
                      placeholder="请输入电话号码"
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location" className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      当前位置 Current Location
                    </Label>
                    <Input
                      id="location"
                      value={profile.location || ""}
                      onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="城市，国家"
                      disabled={!isEditing}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">个人简介 Bio</Label>
              <Textarea
                id="bio"
                value={profile.bio || ""}
                onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="介绍一下你自己..."
                rows={3}
                disabled={!isEditing}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Study Information - 仅显示给学生模式 */}
      {showStudyInfo && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              学习信息 Study Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="target_score" className="flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  目标雅思分数 Target IELTS Score
                </Label>
                <Select 
                  value={profile.target_score?.toString() || "6.5"} 
                  onValueChange={(value) => setProfile(prev => ({ ...prev, target_score: parseFloat(value) }))}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5.0">5.0</SelectItem>
                    <SelectItem value="5.5">5.5</SelectItem>
                    <SelectItem value="6.0">6.0</SelectItem>
                    <SelectItem value="6.5">6.5</SelectItem>
                    <SelectItem value="7.0">7.0</SelectItem>
                    <SelectItem value="7.5">7.5</SelectItem>
                    <SelectItem value="8.0">8.0</SelectItem>
                    <SelectItem value="8.5">8.5</SelectItem>
                    <SelectItem value="9.0">9.0</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="english_level">当前英语水平 Current English Level</Label>
                <Select 
                  value={profile.english_level || "intermediate"} 
                  onValueChange={(value: any) => setProfile(prev => ({ ...prev, english_level: value }))}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">初级 Beginner</SelectItem>
                    <SelectItem value="intermediate">中级 Intermediate</SelectItem>
                    <SelectItem value="advanced">高级 Advanced</SelectItem>
                    <SelectItem value="native">母语 Native</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="learning_style">学习风格 Learning Style</Label>
                <Select 
                  value={profile.learning_style || "visual"} 
                  onValueChange={(value: any) => setProfile(prev => ({ ...prev, learning_style: value }))}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="visual">视觉型 Visual</SelectItem>
                    <SelectItem value="auditory">听觉型 Auditory</SelectItem>
                    <SelectItem value="kinesthetic">动觉型 Kinesthetic</SelectItem>
                    <SelectItem value="reading_writing">读写型 Reading/Writing</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="study_frequency" className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  学习频率 Study Frequency
                </Label>
                <Select 
                  value={profile.study_frequency || "weekly"} 
                  onValueChange={(value: any) => setProfile(prev => ({ ...prev, study_frequency: value }))}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">每天 Daily</SelectItem>
                    <SelectItem value="weekly">每周 Weekly</SelectItem>
                    <SelectItem value="monthly">每月 Monthly</SelectItem>
                    <SelectItem value="occasional">偶尔 Occasional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="study_goals" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                学习目标 Study Goals
              </Label>
              <Textarea
                id="study_goals"
                value={profile.study_goals || ""}
                onChange={(e) => setProfile(prev => ({ ...prev, study_goals: e.target.value }))}
                placeholder="你的雅思学习目标是什么？"
                rows={3}
                disabled={!isEditing}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Personality & Interests - 主要显示给学生模式 */}
      {showPersonalityInterests && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5" />
              个性与兴趣 Personality & Interests
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Personality Traits */}
            <div className="space-y-4">
              <Label className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                性格特点 Personality Traits (最多选择4个)
              </Label>
              <div className="flex flex-wrap gap-2 mb-4">
                {profile.personality_traits?.map((trait) => (
                  <Badge key={trait} variant="default" className="flex items-center gap-1 cursor-pointer">
                    {trait}
                    {isEditing && (
                      <button 
                        onClick={() => removeTrait(trait)}
                        className="ml-1 hover:text-red-500"
                      >
                        ×
                      </button>
                    )}
                  </Badge>
                ))}
              </div>
              
              {isEditing && (
                <div className="flex gap-2">
                  <Input
                    value={newTrait}
                    onChange={(e) => setNewTrait(e.target.value)}
                    placeholder="添加性格特点"
                    onKeyPress={(e) => e.key === 'Enter' && addTrait()}
                  />
                  <Button onClick={addTrait} size="sm">添加</Button>
                </div>
              )}

              <div className="text-sm text-gray-600">
                <p>常用特点（点击添加）:</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {personalityTraits.map((trait) => (
                    <Badge
                      key={trait}
                      variant="outline"
                      className={`cursor-pointer ${profile.personality_traits?.includes(trait) ? 'opacity-50' : ''}`}
                      onClick={() => isEditing && !profile.personality_traits?.includes(trait) && profile.personality_traits?.length < 4 && addTrait()}
                    >
                      {trait}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Interests */}
            <div className="space-y-4">
              <Label className="flex items-center gap-2">
                <Heart className="w-4 h-4" />
                兴趣爱好 Interests & Hobbies
              </Label>
              <div className="flex flex-wrap gap-2 mb-4">
                {profile.interests?.map((interest) => (
                  <Badge key={interest} variant="secondary" className="flex items-center gap-1 cursor-pointer">
                    {interest}
                    {isEditing && (
                      <button 
                        onClick={() => removeInterest(interest)}
                        className="ml-1 hover:text-red-500"
                      >
                        ×
                      </button>
                    )}
                  </Badge>
                ))}
              </div>
              
              {isEditing && (
                <div className="flex gap-2">
                  <Input
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    placeholder="添加兴趣爱好"
                    onKeyPress={(e) => e.key === 'Enter' && addInterest()}
                  />
                  <Button onClick={addInterest} size="sm">添加</Button>
                </div>
              )}

              <div className="text-sm text-gray-600">
                <p>常用兴趣（点击添加）:</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {commonInterests.map((interest) => (
                    <Badge
                      key={interest}
                      variant="outline"
                      className={`cursor-pointer ${profile.interests?.includes(interest) ? 'opacity-50' : ''}`}
                      onClick={() => isEditing && !profile.interests?.includes(interest) && addCommonInterest(interest)}
                    >
                      + {interest}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Save Button for Student Mode */}
      {mode === 'student' && isEditing && (
        <div className="flex justify-end space-x-2">
          <Button 
            variant="outline" 
            onClick={() => setIsEditing(false)}
            disabled={isLoading}
          >
            取消 Cancel
          </Button>
          <Button 
            onClick={saveProfile} 
            disabled={isLoading} 
            className="flex items-center gap-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            保存档案 Save Profile
          </Button>
        </div>
      )}

      {/* Auto-save for Account Mode */}
      {mode === 'account' && (
        <div className="flex justify-end">
          <Button 
            onClick={saveProfile} 
            disabled={isLoading} 
            className="flex items-center gap-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            保存更改 Save Changes
          </Button>
        </div>
      )}
    </div>
  );
}