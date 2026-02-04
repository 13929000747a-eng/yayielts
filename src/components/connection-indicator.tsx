import { useState, useEffect } from 'react';
import { Badge } from './ui/badge';
import { Wifi, WifiOff, Loader2 } from 'lucide-react';
import { makeApiCall } from '../utils/api-config';

interface ConnectionIndicatorProps {
  accessToken: string | null;
}

export function ConnectionIndicator({ accessToken }: ConnectionIndicatorProps) {
  const [status, setStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');

  useEffect(() => {
    checkConnection();
    const interval = setInterval(checkConnection, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [accessToken]);

  const checkConnection = async () => {
    if (!accessToken) {
      setStatus('disconnected');
      return;
    }

    try {
      const response = await makeApiCall('/health', {}, accessToken);
      if (response.ok) {
        setStatus('connected');
      } else {
        setStatus('disconnected');
      }
    } catch (error) {
      setStatus('disconnected');
    }
  };

  const getStatusDisplay = () => {
    switch (status) {
      case 'checking':
        return {
          icon: <Loader2 className="w-3 h-3 animate-spin" />,
          text: 'Checking...',
          variant: 'outline' as const,
          className: 'text-blue-600'
        };
      case 'connected':
        return {
          icon: <Wifi className="w-3 h-3" />,
          text: 'Online',
          variant: 'default' as const,
          className: 'bg-green-500 hover:bg-green-600'
        };
      case 'disconnected':
        return {
          icon: <WifiOff className="w-3 h-3" />,
          text: 'Offline',
          variant: 'destructive' as const,
          className: ''
        };
    }
  };

  const { icon, text, variant, className } = getStatusDisplay();

  return (
    <Badge 
      variant={variant} 
      className={`flex items-center gap-1 text-xs ${className}`}
      onClick={checkConnection}
      style={{ cursor: 'pointer' }}
      title="Click to refresh connection status"
    >
      {icon}
      {text}
    </Badge>
  );
}