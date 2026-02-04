import { useState, useEffect } from "react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Alert, AlertDescription } from "./ui/alert";
import { 
  CheckCircle, 
  XCircle, 
  Loader2, 
  AlertTriangle,
  RefreshCw
} from "lucide-react";
import { testApiConnectivity } from "../utils/api-config";

interface ConnectionStatusProps {
  accessToken: string | null;
  onNavigateToSetup?: () => void;
}

export function ConnectionStatus({ accessToken, onNavigateToSetup }: ConnectionStatusProps) {
  const [status, setStatus] = useState<'checking' | 'connected' | 'error' | 'partial'>('checking');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    setStatus('checking');
    try {
      const isConnected = await testApiConnectivity();
      
      if (isConnected) {
        // If we can connect to the API but don't have user auth, it's partial
        setStatus(accessToken ? 'connected' : 'partial');
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error('Connection check failed:', error);
      console.error('Error details:', {
        name: error?.name,
        message: error?.message,
        stack: error?.stack
      });
      setStatus('error');
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await checkConnection();
    setIsRefreshing(false);
  };

  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          icon: <CheckCircle className="w-4 h-4 text-green-500" />,
          badge: <Badge className="bg-green-100 text-green-800 border-green-200">已连接 Connected</Badge>,
          color: 'green'
        };
      case 'partial':
        return {
          icon: <AlertTriangle className="w-4 h-4 text-yellow-500" />,
          badge: <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">部分连接 Partial</Badge>,
          color: 'yellow'
        };
      case 'error':
        return {
          icon: <XCircle className="w-4 h-4 text-red-500" />,
          badge: <Badge className="bg-red-100 text-red-800 border-red-200">离线模式 Offline</Badge>,
          color: 'red'
        };
      default:
        return {
          icon: <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />,
          badge: <Badge className="bg-blue-100 text-blue-800 border-blue-200">检查中 Checking</Badge>,
          color: 'blue'
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className="flex items-center gap-2">
      {config.icon}
      {config.badge}
      
      <Button
        variant="ghost"
        size="sm"
        onClick={handleRefresh}
        disabled={isRefreshing || status === 'checking'}
        className="p-1 h-auto"
      >
        <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
      </Button>

      {/* Quick action based on status */}
      {status === 'error' && onNavigateToSetup && (
        <Button
          variant="outline"
          size="sm"
          onClick={onNavigateToSetup}
          className="ml-2 text-xs"
        >
          修复连接
        </Button>
      )}

      {status === 'partial' && !accessToken && (
        <span className="text-xs text-muted-foreground ml-2">
          请登录以获得完整功能
        </span>
      )}
    </div>
  );
}