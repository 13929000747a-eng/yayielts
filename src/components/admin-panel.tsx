import { useState, useEffect } from "react";
import { UserManagement } from "./admin/user-management";
import { QuestionManagement } from "./admin/question-management";
import { AnswerManagement } from "./admin/answer-management";
import { PDFProcessor } from "./admin/pdf-processor";
import { AdminSetup } from "./admin/admin-setup";
import { SettingsPanel } from "./settings-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Users, BookOpen, Award, FileText, Settings, Shield, Brain } from "lucide-react";
import { Badge } from "./ui/badge";
import { useAdmin } from "../contexts/AdminContext";

interface AdminPanelProps {
  accessToken: string | null;
}

export function AdminPanel({ accessToken }: AdminPanelProps) {
  const { isAdmin, isAdminLoading, logoutAdmin } = useAdmin();
  const [settings, setSettings] = useState({
    model: "deepseek-chat",
    temperature: 0.7,
    maxTokens: 2048,
    maxDocuments: 5,
    similarityThreshold: 0.8,
    enableCitations: true,
    enableStreaming: true,
    systemPrompt: "你是可达鸭，专业的雅思口语陪练老师。请根据学生的个人背景提供个性化的英语口语指导和雅思备考建议。",
  });

  const handleAdminSetup = () => {
    setIsAdmin(true);
  };

  const handleSettingsChange = (newSettings: any) => {
    setSettings(newSettings);
    console.log("DeepSeek AI settings updated:", newSettings);
  };

  if (isAdminLoading) {
    return (
      <Card className="h-full">
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Checking admin access...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!accessToken) {
    return (
      <Card className="h-full">
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg mb-2">Authentication Required</h3>
            <p className="text-muted-foreground">Please sign in to access admin panel</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isAdmin === false) {
    return <AdminSetup accessToken={accessToken} onSetupComplete={() => {}} />;
  }

  return (
    <div className="h-full flex flex-col">
      {/* Admin Header */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary text-primary-foreground rounded-lg flex items-center justify-center">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  Admin Management Panel
                  <Badge variant="secondary">Administrator</Badge>
                </CardTitle>
                <CardDescription>
                  Manage users, questions, answers, AI settings and system content
                </CardDescription>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={logoutAdmin}
              className="flex items-center gap-2"
            >
              <Shield className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Admin Content */}
      <div className="flex-1 min-h-0">
        <Tabs defaultValue="users" className="h-full">
          <TabsList className="grid w-full grid-cols-5 mb-4">
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="questions" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Questions
            </TabsTrigger>
            <TabsTrigger value="answers" className="flex items-center gap-2">
              <Award className="w-4 h-4" />
              Answers
            </TabsTrigger>
            <TabsTrigger value="ai-settings" className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              AI Settings
            </TabsTrigger>
            <TabsTrigger value="pdf" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              PDF Import
            </TabsTrigger>
          </TabsList>

          <div className="h-[calc(100%-60px)]">
            <TabsContent value="users" className="h-full m-0">
              <UserManagement accessToken={accessToken} />
            </TabsContent>
            
            <TabsContent value="questions" className="h-full m-0">
              <QuestionManagement accessToken={accessToken} />
            </TabsContent>
            
            <TabsContent value="answers" className="h-full m-0">
              <AnswerManagement accessToken={accessToken} />
            </TabsContent>

            <TabsContent value="ai-settings" className="h-full m-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
                <div>
                  <SettingsPanel 
                    settings={settings} 
                    onSettingsChange={handleSettingsChange} 
                  />
                </div>
                <div>
                  <Card className="h-full">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Brain className="w-5 h-5" />
                        DeepSeek AI Status
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Current Model</span>
                        <Badge variant="outline">{settings.model}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Temperature</span>
                        <Badge variant="secondary">{settings.temperature}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Max Tokens</span>
                        <Badge variant="secondary">{settings.maxTokens}</Badge>
                      </div>
                      <div className="border-t pt-4">
                        <p className="text-xs text-muted-foreground mb-2">API Status</p>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                          <span className="text-sm">DeepSeek API Connected</span>
                        </div>
                      </div>
                      <div className="border-t pt-4">
                        <p className="text-xs text-muted-foreground mb-2">System Prompt Preview</p>
                        <div className="bg-muted rounded-lg p-3 text-xs">
                          {settings.systemPrompt.substring(0, 100)}...
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="pdf" className="h-full m-0">
              <PDFProcessor accessToken={accessToken} />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}