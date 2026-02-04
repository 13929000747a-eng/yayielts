import React, { Component, ErrorInfo, ReactNode } from 'react';
import { NotFound404 } from './not-found-404';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackDescription?: string;
  showRetry?: boolean;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  private handleGoBack = () => {
    window.history.back();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="h-full">
          <NotFound404 
            title={this.props.fallbackTitle || "出现错误了 Something Went Wrong"}
            description={
              this.props.fallbackDescription || 
              `可达鸭遇到了意外的问题...\n${this.state.error?.message || '未知错误'}\n\nPsyduck encountered an unexpected problem...\n${this.state.error?.message || 'Unknown error'}`
            }
            onRetry={this.props.showRetry ? this.handleRetry : undefined}
            onGoBack={this.handleGoBack}
            showRetry={this.props.showRetry}
          />
        </div>
      );
    }

    return this.props.children;
  }
}

// Hook version for functional components
export function withErrorBoundary<T extends {}>(
  WrappedComponent: React.ComponentType<T>,
  fallbackProps?: Partial<Props>
) {
  return function WithErrorBoundaryComponent(props: T) {
    return (
      <ErrorBoundary {...fallbackProps}>
        <WrappedComponent {...props} />
      </ErrorBoundary>
    );
  };
}