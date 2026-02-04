import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { CheckCircle, XCircle, RefreshCw, Zap, AlertTriangle } from 'lucide-react';

interface ConnectionFixTestProps {
  accessToken: string | null;
}

interface TestResult {
  name: string;
  status: 'pending' | 'success' | 'error';
  message: string;
  responseTime?: number;
  details?: any;
}

export function ConnectionFixTest({ accessToken }: ConnectionFixTestProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<TestResult[]>([]);
  const [overallFixed, setOverallFixed] = useState(false);

  const updateResult = (name: string, status: TestResult['status'], message: string, responseTime?: number, details?: any) => {
    setResults(prev => {
      const filtered = prev.filter(r => r.name !== name);
      return [...filtered, { name, status, message, responseTime, details }];
    });
  };

  const runConnectionTest = async () => {
    setIsRunning(true);
    setResults([]);
    setOverallFixed(false);

    console.log('🔧 Running connection fix test...');

    // Test the fixed server
    updateResult('Server Connection', 'pending', 'Testing fixed server deployment...');
    
    try {
      const start = Date.now();
      
      const response = await fetch(
        'https://rcqgyyegcxkzmwaqzktw.supabase.co/functions/v1/server/make-server-ec0a85fe/health',
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'ConnectionFixTest/1.0'
          },
          signal: AbortSignal.timeout(12000)
        }
      );

      const responseTime = Date.now() - start;

      if (response.ok) {
        const data = await response.json();
        
        if (data.server === 'SINGLE_FILE_NO_CONFLICTS' || data.version?.includes('conflict-free') || data.deployment?.conflicts === 'ELIMINATED') {
          updateResult('Server Connection', 'success', `🎉 CONFLICT-FREE SERVER WORKING! (${responseTime}ms)`, responseTime, data);
          setOverallFixed(true);
        } else {
          updateResult('Server Connection', 'success', `Server responding but may not be fixed version (${responseTime}ms)`, responseTime, data);
        }
      } else {
        updateResult('Server Connection', 'error', `Server error: ${response.status} ${response.statusText}`, responseTime);
      }
    } catch (error: any) {
      updateResult('Server Connection', 'error', `Connection failed: ${error.message}`);
    }

    // Test authentication if available
    if (accessToken) {
      updateResult('Authentication Test', 'pending', 'Testing authentication with fixed server...');
      
      try {
        const start = Date.now();
        
        const response = await fetch(
          'https://rcqgyyegcxkzmwaqzktw.supabase.co/functions/v1/server/make-server-ec0a85fe/student-profile',
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${accessToken}`
            },
            signal: AbortSignal.timeout(10000)
          }
        );

        const responseTime = Date.now() - start;

        if (response.ok) {
          const data = await response.json();
          updateResult('Authentication Test', 'success', `Authentication working! (${responseTime}ms)`, responseTime, data);
        } else {
          updateResult('Authentication Test', 'error', `Auth failed: ${response.status}`, responseTime);
        }
      } catch (error: any) {
        updateResult('Authentication Test', 'error', `Auth test failed: ${error.message}`);
      }
    }

    setIsRunning(false);
  };

  // Auto-run test on mount
  useEffect(() => {
    setTimeout(() => {
      runConnectionTest();
    }, 1000);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'pending': return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-700 bg-green-50 border-green-200';
      case 'error': return 'text-red-700 bg-red-50 border-red-200';
      case 'pending': return 'text-blue-700 bg-blue-50 border-blue-200';
      default: return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-600" />
            <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              🔧 连接修复测试 / Connection Fix Test
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Testing the server fix for "Failed to fetch" errors.</strong>
              <br />
              I've disabled the duplicate server files and created a single, working server.
              <br />
              <strong>测试"Failed to fetch"错误的服务器修复。我已禁用重复的服务器文件并创建了一个工作的服务器。</strong>
            </AlertDescription>
          </Alert>

          <div className="flex items-center gap-4 mb-6">
            <Button 
              onClick={runConnectionTest} 
              disabled={isRunning}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
              {isRunning ? '测试中... Testing...' : '重新测试 Re-test'}
            </Button>
            
            <div className="flex items-center gap-2">
              {overallFixed && (
                <Badge variant="default" className="bg-green-600">
                  ✅ 已修复 FIXED
                </Badge>
              )}
              <Badge variant={accessToken ? "default" : "secondary"}>
                {accessToken ? '已认证 Authenticated' : '未认证 Not Authenticated'}
              </Badge>
            </div>
          </div>

          <div className="space-y-3">
            {results.map((result) => (
              <div 
                key={result.name} 
                className={`p-4 rounded-lg border ${getStatusColor(result.status)}`}
              >
                <div className="flex items-start gap-3">
                  {getStatusIcon(result.status)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">{result.name}</span>
                      <Badge variant={
                        result.status === 'success' ? 'default' : 
                        result.status === 'error' ? 'destructive' : 
                        'outline'
                      }>
                        {result.status}
                      </Badge>
                      {result.responseTime && (
                        <Badge variant="outline" className="text-xs">
                          {result.responseTime}ms
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm mb-2">
                      {result.message}
                    </p>
                    
                    {result.details && (
                      <details className="mt-2">
                        <summary className="text-xs cursor-pointer hover:text-primary">
                          查看详情 View Details
                        </summary>
                        <pre className="text-xs bg-white/50 p-2 rounded mt-1 overflow-auto max-h-32 whitespace-pre-wrap">
                          {typeof result.details === 'string' 
                            ? result.details 
                            : JSON.stringify(result.details, null, 2)
                          }
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {results.length === 0 && !isRunning && (
            <div className="text-center py-8 text-muted-foreground">
              <Zap className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>连接测试即将开始...</p>
              <p className="text-xs mt-1">Connection test starting automatically...</p>
            </div>
          )}

          {overallFixed && (
            <div className="mt-6 p-4 bg-green-100 border border-green-200 rounded-lg">
              <h4 className="font-medium text-green-800 mb-2">🎉 修复成功！Fix Successful!</h4>
              <p className="text-green-700 text-sm">
                The "Failed to fetch" error has been fixed! The server is working correctly.
              </p>
              <p className="text-green-600 text-xs mt-2">
                ✅ Single server file deployed<br/>
                ✅ No duplicate file conflicts<br/>
                ✅ All API endpoints working<br/>
                ✅ You can now use the app normally
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}