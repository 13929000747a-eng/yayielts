import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import {
  User, Heart, BookOpen,
  Save, Edit, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { firestoreService, UserProfile } from "../utils/firebase";

interface UserProfileCompleteProps {
  userId: string;
  onProfileUpdate?: (profile: UserProfile) => void;
}

export function UserProfileComplete({ userId, onProfileUpdate }: UserProfileCompleteProps) {
  const [profile, setProfile] = useState<UserProfile>({
    name: "User",
    age: "",
    gender: "",
    occupation: "",
    hometown: "",
    interests: [],
    personality: [],
    studyGoals: "",
    targetScore: 6.5,
    english_level: 'intermediate',
    learning_style: 'visual',
    study_frequency: 'weekly',
  } as UserProfile);

  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newInterest, setNewInterest] = useState("");
  const [newTrait, setNewTrait] = useState("");

  const personalityTraits = [
    "Outgoing", "Reserved", "Creative", "Analytical", "Ambitious", "Relaxed",
    "Adventurous", "Cautious", "Optimistic", "Practical", "Empathetic", "Independent"
  ];

  const commonInterests = [
    "Music", "Sports", "Reading", "Travel", "Cooking", "Movies",
    "Technology", "Art", "Photography", "Gaming", "Fitness", "Nature"
  ];

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    if (!userId) return;
    try {
      const data = await firestoreService.getUserProfile(userId);

      if (data) {
        setProfile(data);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const saveProfile = async () => {
    setIsLoading(true);

    try {
      await firestoreService.setUserProfile(userId, profile);

      setIsEditing(false);
      toast.success("Profile updated successfully!");
      onProfileUpdate?.(profile);

      // Reload to ensure we have the latest (including server timestamps etc if returned, 
      // though setUserProfile is void, local state is generally enough)
    } catch (error: any) {
      console.error('Failed to save profile:', error);
      toast.error("Failed to update profile");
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
        // Map to both fields to be safe -> wait, personality is the original one, personality_traits is the new one.
        // Let's use personality_traits as primary for this view, but maybe sync? 
        // firestore.ts says: personality: string[]; and personality_traits?: string[];
        // I will update personality_traits.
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

  if (!userId) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <User className="w-12 h-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">Please sign in to view your profile</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl">{profile.full_name || profile.name || "User"}</CardTitle>
              <p className="text-gray-600">{profile.bio || "No bio yet"}</p>
            </div>
          </div>
          <Button
            onClick={() => isEditing ? saveProfile() : setIsEditing(true)}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> :
              isEditing ? <Save className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
            {isEditing ? "Save Profile" : "Edit Profile"}
          </Button>
        </CardHeader>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={profile.full_name || profile.name || ""}
                onChange={(e) => setProfile(prev => ({ ...prev, full_name: e.target.value, name: e.target.value }))}
                placeholder="Enter your full name"
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={profile.username || ""}
                onChange={(e) => setProfile(prev => ({ ...prev, username: e.target.value }))}
                placeholder="Choose a username"
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="date_of_birth">Date of Birth</Label>
              <Input
                id="date_of_birth"
                type="date"
                value={profile.date_of_birth || ""}
                onChange={(e) => setProfile(prev => ({ ...prev, date_of_birth: e.target.value }))}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Select
                value={profile.gender || ""}
                onValueChange={(value: any) => setProfile(prev => ({ ...prev, gender: value }))}
                disabled={!isEditing}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone_number">Phone Number</Label>
              <Input
                id="phone_number"
                value={profile.phone || ""}
                onChange={(e) => setProfile(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="Enter your phone number"
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={profile.location || profile.hometown || ""}
                onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value, hometown: e.target.value }))}
                placeholder="City, Country"
                disabled={!isEditing}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={profile.bio || ""}
              onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
              placeholder="Tell us about yourself..."
              rows={3}
              disabled={!isEditing}
            />
          </div>
        </CardContent>
      </Card>

      {/* Study Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Study Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="target_score">Target IELTS Score</Label>
              <Select
                value={profile.targetScore?.toString() || "6.5"}
                onValueChange={(value) => setProfile(prev => ({ ...prev, targetScore: parseFloat(value) }))}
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
              <Label htmlFor="english_level">Current English Level</Label>
              <Select
                value={profile.english_level || "intermediate"}
                onValueChange={(value: any) => setProfile(prev => ({ ...prev, english_level: value }))}
                disabled={!isEditing}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                  <SelectItem value="native">Native</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="learning_style">Learning Style</Label>
              <Select
                value={profile.learning_style || "visual"}
                onValueChange={(value: any) => setProfile(prev => ({ ...prev, learning_style: value }))}
                disabled={!isEditing}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="visual">Visual</SelectItem>
                  <SelectItem value="auditory">Auditory</SelectItem>
                  <SelectItem value="kinesthetic">Kinesthetic</SelectItem>
                  <SelectItem value="reading_writing">Reading/Writing</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="study_frequency">Study Frequency</Label>
              <Select
                value={profile.study_frequency || "weekly"}
                onValueChange={(value: any) => setProfile(prev => ({ ...prev, study_frequency: value }))}
                disabled={!isEditing}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="occasional">Occasional</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="study_goals">Study Goals</Label>
            <Textarea
              id="study_goals"
              value={profile.studyGoals || ""}
              onChange={(e) => setProfile(prev => ({ ...prev, studyGoals: e.target.value }))}
              placeholder="What are your IELTS study goals?"
              rows={3}
              disabled={!isEditing}
            />
          </div>
        </CardContent>
      </Card>

      {/* Personality & Interests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5" />
            Personality & Interests
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Personality Traits */}
          <div className="space-y-4">
            <Label>Personality Traits</Label>
            <div className="flex flex-wrap gap-2 mb-4">
              {profile.personality_traits?.map((trait) => (
                <Badge key={trait} variant="default" className="flex items-center gap-1">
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
                  placeholder="Add a personality trait"
                  onKeyPress={(e) => e.key === 'Enter' && addTrait()}
                />
                <Button onClick={addTrait} size="sm">Add</Button>
              </div>
            )}

            <div className="text-sm text-gray-600">
              <p>Common traits (click to add):</p>
              <div className="flex flex-wrap gap-1 mt-2">
                {personalityTraits.map((trait) => (
                  <Badge
                    key={trait}
                    variant="outline"
                    className={`cursor-pointer ${profile.personality_traits?.includes(trait) ? 'opacity-50' : ''}`}
                    onClick={() => isEditing && !profile.personality_traits?.includes(trait) && addTrait()}
                  >
                    {trait}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Interests */}
          <div className="space-y-4">
            <Label>Interests</Label>
            <div className="flex flex-wrap gap-2 mb-4">
              {profile.interests?.map((interest) => (
                <Badge key={interest} variant="secondary" className="flex items-center gap-1">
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
                  placeholder="Add an interest"
                  onKeyPress={(e) => e.key === 'Enter' && addInterest()}
                />
                <Button onClick={addInterest} size="sm">Add</Button>
              </div>
            )}

            <div className="text-sm text-gray-600">
              <p>Common interests (click to add):</p>
              <div className="flex flex-wrap gap-1 mt-2">
                {commonInterests.map((interest) => (
                  <Badge
                    key={interest}
                    variant="outline"
                    className={`cursor-pointer ${profile.interests?.includes(interest) ? 'opacity-50' : ''}`}
                    onClick={() => isEditing && !profile.interests?.includes(interest) && addCommonInterest(interest)}
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      {isEditing && (
        <div className="flex justify-end">
          <Button onClick={saveProfile} disabled={isLoading} className="flex items-center gap-2">
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Profile
          </Button>
        </div>
      )}
    </div>
  );
}