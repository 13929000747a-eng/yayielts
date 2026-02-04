import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { 
  WifiOff, 
  RefreshCw, 
  Settings,
  AlertTriangle
} from "lucide-react";

interface OfflineNoticeProps {
  onRetry?: () => void;
  onOpenSettings?: () => void;
  isRetrying?: boolean;
}

export function OfflineNotice({ onRetry, onOpenSettings, isRetrying }: OfflineNoticeProps) {
  return (
    <Alert className="border-amber-200 bg-amber-50 mb-4">
      <WifiOff className="h-4 w-4" />
      <AlertDescription>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium">离线模式 Offline Mode</span>
              <Badge variant="outline" className="text-xs">
                数据库连接不可用
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              无法连接到数据库服务器。部分功能可能受限，但您仍可以浏览和使用基本功能。
            </p>
          </div>
          <div className="flex items-center gap-2 ml-4">
            {onRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                disabled={isRetrying}
                className="flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${isRetrying ? 'animate-spin' : ''}`} />
                重试
              </Button>
            )}
            {onOpenSettings && (
              <Button
                variant="outline"
                size="sm"
                onClick={onOpenSettings}
                className="flex items-center gap-1"
              >
                <Settings className="w-3 h-3" />
                设置
              </Button>
            )}
          </div>
        </div>
      </AlertDescription>
    </Alert>
  );
}