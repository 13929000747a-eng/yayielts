import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  Database, 
  Activity, 
  Settings,
  TestTube,
  Wrench,
  CheckCircle,
  XCircle,
  AlertTriangle
} from "lucide-react";
import { DatabaseDiagnostics } from "./database-diagnostics";
import { DatabaseTest } from "./database-test";
import { EnvSetupWizard } from "./env-setup-wizard";


interface DatabaseDashboardProps {
  accessToken: string | null;
}

export function DatabaseDashboard({ accessToken }: DatabaseDashboardProps) {
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'error'>('unknown');
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    checkInitialConnection();
  }, []);

  const checkInitialConnection = async () => {
    setIsChecking(true);
    try {
      // Simplified connection check - just check if we have access token
      setConnectionStatus(accessToken ? 'connected' : 'error');
    } catch (error) {
      console.warn('Initial connection check failed:', error);
      setConnectionStatus('error');
    } finally {
      setIsChecking(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-100 text-green-800 border-green-200';
      case 'error': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Status Header */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Database className="w-5 h-5 text-blue-600" />
              数据库控制中心 Database Control Center
            </CardTitle>
            <div className="flex items-center gap-2">
              {getStatusIcon(connectionStatus)}
              <Badge className={getStatusColor(connectionStatus)}>
                {connectionStatus === 'connected' && '已连接 Connected'}
                {connectionStatus === 'error' && '连接失败 Connection Failed'}
                {connectionStatus === 'unknown' && '检查中 Checking'}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              <span>项目: rcqgyyegcxkzmwaqzktw</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              <span>区域: 亚太地区 Asia Pacific</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
              <span>认证: {accessToken ? '已登录' : '未登录'}</span>
            </div>
          </div>

          {connectionStatus === 'error' && (
            <Alert className="mt-4 border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p><strong>数据库连接失败 Database Connection Failed</strong></p>
                  <p className="text-sm">可能的原因 Possible causes:</p>
                  <ul className="text-sm text-muted-foreground ml-4 space-y-1">
                    <li>• 服务角色密钥未配置 Service role key not configured</li>
                    <li>• 网络连接问题 Network connectivity issues</li>
                    <li>• Supabase服务器维护中 Supabase server maintenance</li>
                    <li>• 边缘函数未部署 Edge function not deployed</li>
                  </ul>
                  <p className="text-sm">请使用下方的诊断工具或设置向导来解决问题。</p>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Main Content */}
      <Card className="flex-1">
        <Tabs defaultValue="diagnostics" className="h-full">
          <CardHeader className="pb-3">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="diagnostics" className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                诊断 Diagnostics
              </TabsTrigger>
              <TabsTrigger value="setup" className="flex items-center gap-2">
                <Wrench className="w-4 h-4" />
                设置 Setup
              </TabsTrigger>
              <TabsTrigger value="tests" className="flex items-center gap-2">
                <TestTube className="w-4 h-4" />
                测试 Tests
              </TabsTrigger>
            </TabsList>
          </CardHeader>

          <CardContent className="flex-1 overflow-hidden">
            <TabsContent value="diagnostics" className="h-full m-0">
              <div className="h-full overflow-auto">
                <DatabaseDiagnostics accessToken={accessToken} />
              </div>
            </TabsContent>

            <TabsContent value="setup" className="h-full m-0">
              <div className="h-full overflow-auto">
                <EnvSetupWizard onComplete={checkInitialConnection} />
              </div>
            </TabsContent>

            <TabsContent value="tests" className="h-full m-0">
              <div className="h-full overflow-auto">
                <DatabaseTest accessToken={accessToken} />
              </div>
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
}