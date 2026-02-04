import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Alert, AlertDescription } from "./ui/alert";
import { Badge } from "./ui/badge";
import { 
  Settings, 
  Key, 
  CheckCircle, 
  AlertTriangle, 
  Copy,
  ExternalLink,
  Eye,
  EyeOff
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface EnvSetupWizardProps {
  onComplete?: () => void;
}

export function EnvSetupWizard({ onComplete }: EnvSetupWizardProps) {
  const [serviceRoleKey, setServiceRoleKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Sample key format for reference (redacted)
  const sampleKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJjcWd5eWVnY3hrem13YXF6a3R3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzkzMjM1MywiZXhwIjoyMDczNTA4MzUzfQ.***************************";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!serviceRoleKey.trim()) {
      toast.error("请输入服务角色密钥");
      return;
    }

    // Basic validation - check if it looks like a JWT
    if (!serviceRoleKey.startsWith('eyJ') || serviceRoleKey.split('.').length !== 3) {
      toast.error("密钥格式不正确，应该是以 'eyJ' 开头的JWT格式");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Note: In the Figma Make environment, environment variables are managed through the system
      // This is a simulation - the actual SUPABASE_SERVICE_ROLE_KEY needs to be set through the platform
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast.info("请注意：在Figma Make环境中，环境变量需要通过系统设置。", { duration: 5000 });
      toast.success("设置向导完成！请联系管理员配置服务角色密钥。");
      onComplete?.();
    } catch (error) {
      console.error('Error in setup wizard:', error);
      toast.error("设置失败，请重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("已复制到剪贴板");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" />
            环境变量设置向导 Environment Setup Wizard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Key className="h-4 w-4" />
            <AlertDescription>
              为了完成数据库连接，需要设置 <code>SUPABASE_SERVICE_ROLE_KEY</code> 环境变量。
              这个密钥用于服务器端API调用和数据库操作。
            </AlertDescription>
          </Alert>

          <div className="bg-muted p-4 rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">当前配置状态 Current Configuration Status</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              <div className="flex items-center justify-between">
                <span>SUPABASE_URL</span>
                <Badge className="bg-green-100 text-green-800">✅ 已配置</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>SUPABASE_ANON_KEY</span>
                <Badge className="bg-green-100 text-green-800">✅ 已配置</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>SUPABASE_SERVICE_ROLE_KEY</span>
                <Badge className="bg-red-100 text-red-800">❌ 需要设置</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>数据库连接 DB Connection</span>
                <Badge className="bg-yellow-100 text-yellow-800">⚠️ 待测试</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">步骤指南 Setup Steps</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-medium">
                1
              </div>
              <div className="flex-1">
                <h4 className="font-medium">获取服务角色密钥 Get Service Role Key</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  前往 Supabase 控制台 → Settings → API → Project API keys → service_role
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 flex items-center gap-2"
                  onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
                >
                  <ExternalLink className="w-4 h-4" />
                  打开 Supabase 控制台
                </Button>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-medium">
                2
              </div>
              <div className="flex-1">
                <h4 className="font-medium">复制服务角色密钥 Copy Service Role Key</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  找到 "service_role" 密钥，点击"Copy"复制完整密钥
                </p>
                <div className="mt-2 p-3 bg-gray-50 rounded border text-xs font-mono">
                  示例格式: {sampleKey}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-2 p-1 h-auto"
                    onClick={() => copyToClipboard(sampleKey)}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-medium">
                3
              </div>
              <div className="flex-1">
                <h4 className="font-medium">设置环境变量 Set Environment Variable</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  将密钥粘贴到下方输入框中
                </p>

                <form onSubmit={handleSubmit} className="mt-3 space-y-3">
                  <div>
                    <Label htmlFor="serviceRoleKey">SUPABASE_SERVICE_ROLE_KEY</Label>
                    <div className="relative">
                      <Input
                        id="serviceRoleKey"
                        type={showKey ? "text" : "password"}
                        value={serviceRoleKey}
                        onChange={(e) => setServiceRoleKey(e.target.value)}
                        placeholder="粘贴您的服务角色密钥..."
                        className="pr-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 h-auto"
                        onClick={() => setShowKey(!showKey)}
                      >
                        {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="submit"
                      disabled={isSubmitting || !serviceRoleKey.trim()}
                      className="flex items-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          设置中...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          设置环境变量
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            重要提醒 Important Notes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <Alert className="border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p><strong>重要提醒 Important Notes:</strong></p>
                  <ul className="text-sm space-y-1">
                    <li>• <strong>安全：</strong>服务角色密钥具有完整数据库权限，请妥善保管</li>
                    <li>• <strong>环境：</strong>在Figma Make中，环境变量由系统管理</li>
                    <li>• <strong>部署：</strong>确保Supabase边缘函数已正确部署</li>
                    <li>• <strong>测试：</strong>设置后请运行连接诊断以验证配置</li>
                  </ul>
                </div>
              </AlertDescription>
            </Alert>
            
            <div className="bg-muted p-3 rounded">
              <h5 className="font-medium mb-2">常见问题解决 Troubleshooting:</h5>
              <ul className="space-y-1 text-muted-foreground">
                <li>• 确保复制了完整的密钥，包括开头的 "eyJ" 和结尾部分</li>
                <li>• 密钥应该是一个很长的字符串，分为三部分用点分隔</li>
                <li>• 如果设置后仍有问题，请检查 Supabase 项目是否正常运行</li>
                <li>• Make sure you copied the complete key including "eyJ" prefix</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}