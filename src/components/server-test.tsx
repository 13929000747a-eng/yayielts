import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { CheckCircle, XCircle, Loader2, Wifi, WifiOff } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { makeApiCall } from '../utils/api-config';

interface ServerTestProps {
  accessToken: string | null;
}

interface TestResult {
  endpoint: string;
  status: 'loading' | 'success' | 'error';
  message: string;
  responseTime?: number;
}

export function ServerTest({ accessToken }: ServerTestProps) {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const endpoints = [
    { path: '/health', name: 'Health Check', requiresAuth: false },
    { path: '/test', name: 'Basic Test', requiresAuth: false },
    { path: '/student-profile', name: 'Student Profile', requiresAuth: true },
    { path: '/ielts-topic-groups', name: 'Topic Groups', requiresAuth: true },
    { path: '/user/saved-questions', name: 'Saved Questions', requiresAuth: true },
    { path: '/ielts-questions', name: 'IELTS Questions', requiresAuth: true },
  ];

  const runTests = async () => {
    if (!accessToken) {
      toast.error('Please sign in to run server tests');
      return;
    }

    setIsRunning(true);
    setTestResults([]);

    for (const endpoint of endpoints) {
      const testResult: TestResult = {
        endpoint: endpoint.name,
        status: 'loading',
        message: 'Testing...'
      };

      setTestResults(prev => [...prev, testResult]);

      try {
        const startTime = Date.now();
        
        const response = await makeApiCall(
          endpoint.path,
          {},
          endpoint.requiresAuth ? accessToken : null
        );

        const endTime = Date.now();
        const responseTime = endTime - startTime;

        if (response.ok) {
          const data = await response.json();
          testResult.status = 'success';
          testResult.message = `✅ Success (${responseTime}ms)`;
          testResult.responseTime = responseTime;
        } else {
          testResult.status = 'error';
          testResult.message = `❌ HTTP ${response.status}: ${response.statusText}`;
        }
      } catch (error: any) {
        testResult.status = 'error';
        testResult.message = `❌ Error: ${error.message}`;
      }

      setTestResults(prev => 
        prev.map(result => 
          result.endpoint === endpoint.name ? testResult : result
        )
      );
    }

    setIsRunning(false);
    toast.success('🔧 Server tests completed!');
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'loading':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const getStatusBadge = (status: TestResult['status']) => {
    switch (status) {
      case 'loading':
        return <Badge variant="outline" className="text-blue-600">Testing</Badge>;
      case 'success':
        return <Badge className="bg-green-500">Success</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
    }
  };

  const successCount = testResults.filter(r => r.status === 'success').length;
  const errorCount = testResults.filter(r => r.status === 'error').length;
  const avgResponseTime = testResults
    .filter(r => r.responseTime)
    .reduce((acc, r) => acc + (r.responseTime || 0), 0) / testResults.filter(r => r.responseTime).length;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {accessToken ? (
              <Wifi className="w-5 h-5 text-green-500" />
            ) : (
              <WifiOff className="w-5 h-5 text-red-500" />
            )}
            🔧 Server Connection Test
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Button 
              onClick={runTests} 
              disabled={isRunning || !accessToken}
              className="flex items-center gap-2"
            >
              {isRunning ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4" />
              )}
              {isRunning ? 'Running Tests...' : 'Run Server Tests'}
            </Button>
            
            {!accessToken && (
              <Badge variant="outline" className="text-amber-600">
                Sign in required
              </Badge>
            )}
          </div>

          {testResults.length > 0 && (
            <div className="space-y-3">
              {/* Summary */}
              <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Success: {successCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-500" />
                  <span className="text-sm">Errors: {errorCount}</span>
                </div>
                {!isNaN(avgResponseTime) && (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-blue-500" />
                    <span className="text-sm">Avg: {Math.round(avgResponseTime)}ms</span>
                  </div>
                )}
              </div>

              {/* Test Results */}
              <div className="space-y-2">
                {testResults.map((result, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(result.status)}
                      <span className="font-medium">{result.endpoint}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">{result.message}</span>
                      {getStatusBadge(result.status)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}