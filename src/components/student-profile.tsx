import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { User, MapPin, Briefcase, Heart, Calendar, Users } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { supabase } from "../utils/supabase/client";

interface StudentProfile {
  id?: string;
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

interface StudentProfileProps {
  accessToken: string | null;
  onProfileUpdate?: (profile: StudentProfile) => void;
}

export function StudentProfile({ accessToken, onProfileUpdate }: StudentProfileProps) {
  const [profile, setProfile] = useState<StudentProfile>({
    name: "",
    age: "",
    gender: "",
    occupation: "",
    hometown: "",
    interests: [],
    personality: [],
    studyGoals: "",
    targetScore: "7.0"
  });

  const [newInterest, setNewInterest] = useState("");
  const [isLoading, setIsLoading] = useState(false);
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
    // Get current user
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        loadProfile(user.id);
      }
    };
    
    getCurrentUser();
  }, [accessToken]);

  const loadProfile = async (currentUserId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUserId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading profile:', error);
        return;
      }

      if (data) {
        // Map database fields to component fields
        const mappedProfile: StudentProfile = {
          id: data.id,
          name: data.full_name || "",
          age: data.age?.toString() || "",
          gender: data.gender || "",
          occupation: data.occupation || "",
          hometown: data.location || "",
          interests: data.interests || [],
          personality: data.personality_traits || [],
          studyGoals: data.study_goals || "",
          targetScore: data.target_score?.toString() || "7.0"
        };
        
        setProfile(mappedProfile);
        onProfileUpdate?.(mappedProfile);
      } else {
        // Create default profile if none exists
        const defaultProfile: StudentProfile = {
          name: "",
          age: "",
          gender: "",
          occupation: "",
          hometown: "",
          interests: [],
          personality: [],
          studyGoals: "",
          targetScore: "7.0"
        };
        setProfile(defaultProfile);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const saveProfile = async () => {
    if (!userId) {
      toast.error("请登录后保存档案 Please sign in to save your profile");
      return;
    }

    setIsLoading(true);
    try {
      // Map component fields to database fields
      const profileData = {
        id: userId,
        full_name: profile.name,
        age: profile.age ? parseInt(profile.age) : null,
        gender: profile.gender,
        occupation: profile.occupation,
        location: profile.hometown,
        interests: profile.interests,
        personality_traits: profile.personality,
        study_goals: profile.studyGoals,
        target_score: parseFloat(profile.targetScore) || 7.0,
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('profiles')
        .upsert(profileData, { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        throw error;
      }

      if (data) {
        toast.success("档案保存成功！ Profile saved successfully!");
        onProfileUpdate?.(profile);
      }
    } catch (error: any) {
      console.error('Failed to save profile:', error);
      toast.error("保存失败 Failed to save profile");
    } finally {
      setIsLoading(false);
    }
  };

  const addInterest = () => {
    if (newInterest.trim() && !profile.interests.includes(newInterest.trim())) {
      setProfile(prev => ({
        ...prev,
        interests: [...prev.interests, newInterest.trim()]
      }));
      setNewInterest("");
    }
  };

  const removeInterest = (interest: string) => {
    setProfile(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  const togglePersonality = (trait: string) => {
    setProfile(prev => ({
      ...prev,
      personality: prev.personality.includes(trait)
        ? prev.personality.filter(p => p !== trait)
        : [...prev.personality, trait]
    }));
  };

  const addCommonInterest = (interest: string) => {
    if (!profile.interests.includes(interest)) {
      setProfile(prev => ({
        ...prev,
        interests: [...prev.interests, interest]
      }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Student Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={profile.name}
                onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter your full name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                type="number"
                value={profile.age}
                onChange={(e) => setProfile(prev => ({ ...prev, age: e.target.value }))}
                placeholder="Enter your age"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Select value={profile.gender} onValueChange={(value) => setProfile(prev => ({ ...prev, gender: value }))}>
                <SelectTrigger>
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
            <div className="space-y-2">
              <Label htmlFor="target-score">Target IELTS Score</Label>
              <Select value={profile.targetScore} onValueChange={(value) => setProfile(prev => ({ ...prev, targetScore: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select target score" />
                </SelectTrigger>
                <SelectContent>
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
          </div>

          {/* Location and Occupation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="hometown" className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Hometown
              </Label>
              <Input
                id="hometown"
                value={profile.hometown}
                onChange={(e) => setProfile(prev => ({ ...prev, hometown: e.target.value }))}
                placeholder="Enter your hometown"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="occupation" className="flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Occupation/Study
              </Label>
              <Input
                id="occupation"
                value={profile.occupation}
                onChange={(e) => setProfile(prev => ({ ...prev, occupation: e.target.value }))}
                placeholder="Student, Engineer, Teacher, etc."
              />
            </div>
          </div>

          {/* Personality Traits */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Personality Traits (Select up to 4)
            </Label>
            <div className="flex flex-wrap gap-2">
              {personalityTraits.map((trait) => (
                <Badge
                  key={trait}
                  variant={profile.personality.includes(trait) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => profile.personality.length < 4 || profile.personality.includes(trait) ? togglePersonality(trait) : null}
                >
                  {trait}
                </Badge>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              Interests & Hobbies
            </Label>
            
            {/* Common Interests */}
            <div className="mb-3">
              <p className="text-sm text-muted-foreground mb-2">Quick add:</p>
              <div className="flex flex-wrap gap-2">
                {commonInterests.map((interest) => (
                  <Badge
                    key={interest}
                    variant="outline"
                    className={`cursor-pointer ${profile.interests.includes(interest) ? 'opacity-50' : ''}`}
                    onClick={() => addCommonInterest(interest)}
                  >
                    + {interest}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Custom Interest Input */}
            <div className="flex gap-2">
              <Input
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                placeholder="Add custom interest"
                onKeyPress={(e) => e.key === 'Enter' && addInterest()}
              />
              <Button onClick={addInterest} variant="outline">Add</Button>
            </div>
            
            {/* Selected Interests */}
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((interest) => (
                <Badge
                  key={interest}
                  variant="secondary"
                  className="cursor-pointer"
                  onClick={() => removeInterest(interest)}
                >
                  {interest} ✕
                </Badge>
              ))}
            </div>
          </div>

          {/* Study Goals */}
          <div className="space-y-2">
            <Label htmlFor="goals" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Study Goals & Motivation
            </Label>
            <Textarea
              id="goals"
              value={profile.studyGoals}
              onChange={(e) => setProfile(prev => ({ ...prev, studyGoals: e.target.value }))}
              placeholder="Why are you taking IELTS? What are your academic or career goals?"
              rows={3}
            />
          </div>

          <Button onClick={saveProfile} disabled={isLoading} className="w-full">
            {isLoading ? "Saving..." : "Save Profile"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}