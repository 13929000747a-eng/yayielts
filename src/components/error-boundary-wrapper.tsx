import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { PsyduckLogo } from './psyduck-logo';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundaryWrapper extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error Boundary caught an error:', error, errorInfo);
    
    // Log error details for debugging
    this.setState({
      error,
      errorInfo,
    });

    // Handle null/undefined errors (common in API-dependent components)
    if (error.message?.includes('null is not an object') ||
        error.message?.includes('undefined is not an object') ||
        error.message?.includes('Cannot read prop') ||
        error.message?.includes('Cannot access before initialization')) {
      console.warn('State/prop error caught by boundary, auto-recovering:', error);
      
      // Auto-recover from state errors quickly
      setTimeout(() => {
        this.setState({ hasError: false, error: undefined, errorInfo: undefined });
      }, 1000);
      return;
    }

    // Prevent network-related errors from crashing the app
    if (error.message?.includes('NetworkError') || 
        error.message?.includes('fetch') || 
        error.message?.includes('timeout') ||
        error.name === 'ConnectionError') {
      console.warn('Network-related error caught by boundary:', error);
      
      // Auto-recover from network errors after a short delay
      setTimeout(() => {
        this.setState({ hasError: false, error: undefined, errorInfo: undefined });
      }, 3000);
    }
  }

  handleRetry = () => {
    this.setState({ 
      hasError: false, 
      error: undefined, 
      errorInfo: undefined 
    });
  };

  render() {
    if (this.state.hasError) {
      const isNetworkError = this.state.error?.message?.includes('Network') ||
                            this.state.error?.message?.includes('fetch') ||
                            this.state.error?.message?.includes('timeout') ||
                            this.state.error?.name === 'ConnectionError';

      const isStateError = this.state.error?.message?.includes('null is not an object') ||
                           this.state.error?.message?.includes('undefined is not an object') ||
                           this.state.error?.message?.includes('Cannot read prop');

      return (
        <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-orange-50 p-4 flex items-center justify-center">
          <Card className="w-full max-w-lg">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                  {isNetworkError ? (
                    <PsyduckLogo className="w-12 h-12" variant="confused" />
                  ) : (
                    <AlertTriangle className="w-8 h-8 text-white" />
                  )}
                </div>
              </div>
              <CardTitle className="text-xl">
                {isNetworkError ? (
                  "🤯 网络连接问题 Network Issue"
                ) : isStateError ? (
                  "🔄 数据加载中 Loading Data"
                ) : (
                  "⚠️ 出现了一些问题 Something went wrong"
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center text-muted-foreground">
                {isNetworkError ? (
                  <div className="space-y-2">
                    <p>网络连接不稳定，正在尝试重新连接...</p>
                    <p className="text-sm">Network connection is unstable, trying to reconnect...</p>
                    <div className="flex justify-center">
                      <div className="animate-spin">
                        <PsyduckLogo className="w-6 h-6" variant="loading" />
                      </div>
                    </div>
                  </div>
                ) : isStateError ? (
                  <div className="space-y-2">
                    <p>正在准备数据，请稍候...</p>
                    <p className="text-sm">Preparing data, please wait...</p>
                    <div className="flex justify-center">
                      <div className="animate-pulse">
                        <PsyduckLogo className="w-6 h-6" variant="normal" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p>页面遇到了意外错误，请刷新重试</p>
                    <p className="text-sm">The page encountered an unexpected error, please refresh and try again</p>
                    {process.env.NODE_ENV === 'development' && this.state.error && (
                      <details className="mt-4 p-2 bg-muted rounded text-xs text-left">
                        <summary className="cursor-pointer">技术详情 Technical Details</summary>
                        <pre className="mt-2 whitespace-pre-wrap">
                          {this.state.error.toString()}
                          {this.state.errorInfo?.componentStack}
                        </pre>
                      </details>
                    )}
                  </div>
                )}
              </div>

              {!isNetworkError && !isStateError && (
                <div className="flex gap-2 justify-center">
                  <Button 
                    onClick={this.handleRetry}
                    className="bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    重试 Retry
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => window.location.reload()}
                  >
                    刷新页面 Refresh Page
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}