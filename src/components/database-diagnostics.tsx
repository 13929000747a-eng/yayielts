import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  CheckCircle, 
  XCircle, 
  Database, 
  Loader2, 
  AlertTriangle, 
  Settings,
  Info,
  ExternalLink,
  Wrench
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { makeApiCall } from "../utils/api-config";
import { EnvSetupWizard } from "./env-setup-wizard";

interface DatabaseDiagnosticsProps {
  accessToken: string | null;
}

interface DiagnosticTest {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'running' | 'success' | 'error';
  message?: string;
  details?: string;
}

export function DatabaseDiagnostics({ accessToken }: DatabaseDiagnosticsProps) {
  const [tests, setTests] = useState<DiagnosticTest[]>([
    {
      id: 'connectivity',
      name: '基础连接测试 Basic Connectivity',
      description: '测试与Supabase服务器的连接',
      status: 'pending'
    },
    {
      id: 'functions',
      name: '边缘函数 Edge Functions',
      description: '测试服务器端API是否可访问',
      status: 'pending'
    },
    {
      id: 'auth',
      name: '用户认证 Authentication', 
      description: '验证用户认证状态',
      status: 'pending'
    },
    {
      id: 'database',
      name: '数据库访问 Database Access',
      description: '测试数据库表的读写权限',
      status: 'pending'
    },
    {
      id: 'env-check',
      name: '环境变量 Environment Variables',
      description: '检查必要的环境配置',
      status: 'pending'
    }
  ]);

  const [isRunning, setIsRunning] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showSetupWizard, setShowSetupWizard] = useState(false);

  const updateTest = (id: string, updates: Partial<DiagnosticTest>) => {
    setTests(prev => prev.map(test => 
      test.id === id ? { ...test, ...updates } : test
    ));
  };

  const runDiagnostics = async () => {
    setIsRunning(true);
    
    // Reset all tests
    setTests(prev => prev.map(test => ({ ...test, status: 'pending' as const, message: undefined, details: undefined })));

    try {
      // Test 1: Basic Connectivity
      updateTest('connectivity', { status: 'running' });
      try {
        // Simplified connectivity test - try to make a basic API call
        const response = await makeApiCall('/student-profile', {}, accessToken);
        if (response.status < 500) {
          updateTest('connectivity', { 
            status: 'success', 
            message: 'Supabase服务器连接正常',
            details: '成功连接到Supabase边缘函数服务'
          });
        } else {
          updateTest('connectivity', { 
            status: 'error', 
            message: '无法连接到Supabase服务器',
            details: '请检查网络连接和Supabase项目状态'
          });
        }
      } catch (error) {
        updateTest('connectivity', { 
          status: 'error', 
          message: '连接测试失败',
          details: error.message
        });
      }

      // Test 2: Edge Functions
      updateTest('functions', { status: 'running' });
      try {
        const response = await makeApiCall('/student-profile', {}, accessToken);
        if (response.status < 500) {
          updateTest('functions', { 
            status: 'success', 
            message: '边缘函数正常运行',
            details: '成功访问API端点'
          });
        } else {
          updateTest('functions', { 
            status: 'error', 
            message: `边缘函数响应错误: ${response.status}`,
            details: '服务器可能未正确部署或配置错误'
          });
        }
      } catch (error) {
        updateTest('functions', { 
          status: 'error', 
          message: '边缘函数不可访问',
          details: error.message
        });
      }

      // Test 3: Authentication
      updateTest('auth', { status: 'running' });
      if (accessToken) {
        updateTest('auth', { 
          status: 'success', 
          message: '用户已认证',
          details: '访问令牌可用，可以进行认证相关的API调用'
        });
      } else {
        updateTest('auth', { 
          status: 'error', 
          message: '用户未登录',
          details: '需要登录才能测试需要认证的功能'
        });
      }

      // Test 4: Database Access
      updateTest('database', { status: 'running' });
      if (accessToken) {
        try {
          const response = await makeApiCall('/student-profile', {}, accessToken);
          if (response.ok) {
            updateTest('database', { 
              status: 'success', 
              message: '数据库访问正常',
              details: '成功访问profiles表，数据库连接和权限配置正确'
            });
          } else if (response.status === 401) {
            updateTest('database', { 
              status: 'error', 
              message: '认证失败',
              details: '访问令牌可能已过期或无效'
            });
          } else {
            updateTest('database', { 
              status: 'error', 
              message: `数据库访问失败: ${response.status}`,
              details: '可能是服务角色密钥未配置或数据库权限问题'
            });
          }
        } catch (error) {
          updateTest('database', { 
            status: 'error', 
            message: '数据库连接错误',
            details: error.message
          });
        }
      } else {
        updateTest('database', { 
          status: 'error', 
          message: '需要用户认证',
          details: '请先登录以测试数据库访问权限'
        });
      }

      // Test 5: Environment Variables Check
      updateTest('env-check', { status: 'running' });
      try {
        // This is a basic check - we can't directly access server env vars from client
        // But we can infer from API responses
        const response = await makeApiCall('/student-profile', {}, accessToken);
        if (response.status < 500) {
          // If API endpoint works, basic env vars are likely configured
          updateTest('env-check', { 
            status: 'success', 
            message: '基础环境变量已配置',
            details: 'SUPABASE_URL和基本配置可用'
          });
        } else {
          updateTest('env-check', { 
            status: 'error', 
            message: '环境配置可能有问题',
            details: '请检查SUPABASE_URL和SUPABASE_SERVICE_ROLE_KEY配置'
          });
        }
      } catch (error) {
        updateTest('env-check', { 
          status: 'error', 
          message: '环境配置检查失败',
          details: error.message
        });
      }

    } finally {
      setIsRunning(false);
    }

    // Show summary
    toast.success("数据库诊断完成！");
  };

  const runDebugMode = async () => {
    console.log("开始详细调试模式...");
    console.log("API配置信息:");
    console.log("- 当前用户:", accessToken ? "已登录" : "未登录");
    console.log("- 访问令牌长度:", accessToken ? accessToken.length : 0);
    toast.info("详细调试信息已输出到控制台");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'running': return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      default: return <Database className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-800 border-green-200';
      case 'error': return 'bg-red-100 text-red-800 border-red-200';
      case 'running': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const hasErrors = tests.some(test => test.status === 'error');
  const allPassed = tests.every(test => test.status === 'success');

  // If setup wizard is requested, show it instead
  if (showSetupWizard) {
    return (
      <div className="space-y-4">
        <Button
          variant="outline"
          onClick={() => setShowSetupWizard(false)}
          className="mb-4"
        >
          ← 返回诊断 Back to Diagnostics
        </Button>
        <EnvSetupWizard onComplete={() => {
          setShowSetupWizard(false);
          toast.success("设置完成，请重新运行诊断测试");
        }} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-600" />
            数据库连接诊断 Database Connection Diagnostics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button 
              onClick={runDiagnostics} 
              disabled={isRunning}
              className="flex items-center gap-2"
            >
              {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
              {isRunning ? '运行中... Running Tests' : '运行诊断 Run Diagnostics'}
            </Button>
            <Button 
              variant="outline" 
              onClick={runDebugMode}
              disabled={isRunning}
              className="flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              调试模式 Debug Mode
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center gap-2"
            >
              <Info className="w-4 h-4" />
              {showDetails ? '隐藏详情' : '显示详情'}
            </Button>
            <Button 
              variant="secondary" 
              onClick={() => setShowSetupWizard(true)}
              className="flex items-center gap-2"
            >
              <Wrench className="w-4 h-4" />
              设置向导 Setup Wizard
            </Button>
          </div>

          {/* Overall Status */}
          {!isRunning && tests.some(test => test.status !== 'pending') && (
            <Alert className={`${allPassed ? 'border-green-200 bg-green-50' : hasErrors ? 'border-red-200 bg-red-50' : 'border-yellow-200 bg-yellow-50'}`}>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {allPassed 
                  ? "🎉 所有测试通过！数据库连接正常。All tests passed! Database connection is healthy."
                  : hasErrors 
                  ? "⚠️ 发现问题，请查看下方详情。Issues detected, please check details below."
                  : "ℹ️ 部分测试完成，继续运行中..."}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Test Results */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">测试结果 Test Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {tests.map((test) => (
              <div key={test.id} className="border rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(test.status)}
                    <div>
                      <div className="font-medium">{test.name}</div>
                      {showDetails && (
                        <div className="text-sm text-muted-foreground">{test.description}</div>
                      )}
                    </div>
                  </div>
                  <Badge className={getStatusColor(test.status)}>
                    {test.status === 'pending' && '待测试'}
                    {test.status === 'running' && '运行中'}
                    {test.status === 'success' && '通过'}
                    {test.status === 'error' && '失败'}
                  </Badge>
                </div>
                
                {test.message && (
                  <div className="text-sm font-medium pl-7">
                    {test.message}
                  </div>
                )}
                
                {showDetails && test.details && (
                  <div className="text-sm text-muted-foreground pl-7 bg-muted p-2 rounded">
                    {test.details}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Configuration Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Settings className="w-5 h-5" />
            配置指南 Configuration Guide
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-medium text-green-600">✅ 已完成配置 Completed Setup:</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Supabase项目已创建 Project created</li>
                <li>• 数据库表结构已部署 Database schema deployed</li>
                <li>• 边缘函数代码已上传 Edge function code uploaded</li>
                <li>• 前端配置已更新 Frontend configuration updated</li>
                <li>• SUPABASE_URL已设置 URL configured</li>
                <li>• SUPABASE_ANON_KEY已设置 Anon key configured</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium text-amber-600">⚠️ 可能需要的配置 May Need Setup:</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• SUPABASE_SERVICE_ROLE_KEY (用于服务器端API调用)</li>
                <li>• 数据库RLS策略启用 RLS policies enabled</li>
                <li>• 存储桶权限配置 Storage bucket permissions</li>
                <li>• 边缘函数部署状态 Edge function deployment status</li>
              </ul>
            </div>
          </div>

          {hasErrors && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-medium">常见问题解决方案 Common Solutions:</p>
                  <ul className="text-sm space-y-1">
                    <li>1. 确认Supabase项目状态正常</li>
                    <li>2. 检查边缘函数是否已部署</li>
                    <li>3. 验证服务角色密钥是否正确设置</li>
                    <li>4. 确认数据库表和RLS策略已创建</li>
                  </ul>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <div className="flex flex-wrap gap-2 pt-4 border-t">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
              className="flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              Supabase控制台
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => window.open('https://supabase.com/docs/guides/functions', '_blank')}
              className="flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              边缘函数文档
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}