import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { PsyduckLogo } from "./psyduck-logo";
import { Home, ArrowLeft, RefreshCw } from "lucide-react";
import notFoundImage from 'figma:asset/e7f450fd7dcfb6b1e19fc358cab0d20b9ad46b83.png';

interface NotFound404Props {
  title?: string;
  description?: string;
  onGoHome?: () => void;
  onGoBack?: () => void;
  onRetry?: () => void;
  showRetry?: boolean;
  className?: string;
}

export function NotFound404({ 
  title = "页面找不到了 Page Not Found",
  description = "可达鸭也不知道发生什么事了... 让我们回到安全的地方吧！\nPsyduck doesn't know what happened either... Let's go back to safety!",
  onGoHome,
  onGoBack,
  onRetry,
  showRetry = false,
  className = ""
}: NotFound404Props) {

  const handleGoHome = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      window.location.href = '/';
    }
  };

  const handleGoBack = () => {
    if (onGoBack) {
      onGoBack();
    } else {
      window.history.back();
    }
  };

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className={`h-full flex items-center justify-center p-4 ${className}`}>
      <Card className="w-full max-w-2xl bg-white/80 backdrop-blur-sm border border-yellow-200/50 shadow-lg">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            <PsyduckLogo className="w-16 h-16" variant="confused" animated />
          </div>
          <CardTitle className="text-xl md:text-2xl bg-gradient-to-r from-yellow-600 via-orange-500 to-yellow-700 bg-clip-text text-transparent">
            {title}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="text-center space-y-6">
          {/* 可达鸭图片 - 带模糊边框融入效果 */}
          <div className="relative flex justify-center">
            <div className="relative">
              {/* 模糊背景层 */}
              <div 
                className="absolute inset-0 rounded-2xl"
                style={{
                  backgroundImage: `url(${notFoundImage})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  filter: 'blur(8px)',
                  transform: 'scale(1.1)',
                  opacity: '0.3',
                  zIndex: 0
                }}
              />
              
              {/* 主图片 */}
              <div className="relative z-10">
                <img 
                  src={notFoundImage} 
                  alt="可达鸭困惑表情 - 发生什么事了"
                  className="w-64 md:w-80 h-auto rounded-2xl shadow-xl border-4 border-white/50 backdrop-blur-sm"
                  style={{
                    filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.1))'
                  }}
                />
              </div>
              
              {/* 额外的光晕效果 */}
              <div 
                className="absolute inset-0 rounded-2xl bg-gradient-to-br from-yellow-200/20 via-orange-200/20 to-yellow-300/20"
                style={{
                  transform: 'scale(1.05)',
                  filter: 'blur(4px)',
                  zIndex: -1
                }}
              />
            </div>
          </div>

          {/* 描述文字 */}
          <div className="space-y-2">
            {description.split('\n').map((line, index) => (
              <p key={index} className="text-muted-foreground">
                {line}
              </p>
            ))}
          </div>

          {/* 404错误码 */}
          <div className="py-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-full border border-yellow-200">
              <span className="text-3xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                404
              </span>
              <div className="w-1 h-6 bg-gradient-to-b from-yellow-400 to-orange-400 rounded-full"></div>
              <span className="text-sm text-muted-foreground">
                Not Found
              </span>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
            <Button 
              onClick={handleGoHome}
              className="flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white"
            >
              <Home className="w-4 h-4" />
              返回首页 Go Home
            </Button>
            
            <Button 
              variant="outline" 
              onClick={handleGoBack}
              className="flex items-center gap-2 border-yellow-300 hover:bg-yellow-50"
            >
              <ArrowLeft className="w-4 h-4" />
              返回上页 Go Back
            </Button>
            
            {showRetry && (
              <Button 
                variant="ghost" 
                onClick={handleRetry}
                className="flex items-center gap-2 hover:bg-yellow-50"
              >
                <RefreshCw className="w-4 h-4" />
                重试 Retry
              </Button>
            )}
          </div>

          {/* 提示信息 */}
          <div className="pt-4 border-t border-yellow-200">
            <p className="text-xs text-muted-foreground opacity-75">
              🤯 如果问题持续存在，请联系我们的技术支持
              <br />
              If the problem persists, please contact our technical support
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}