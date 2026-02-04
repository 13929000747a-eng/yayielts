import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { X, Volume2, Heart, Lightbulb, Mouse } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function WordInteractionGuide() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has seen the guide before
    const hasSeenGuide = localStorage.getItem('psyduck_word_guide_seen');
    if (!hasSeenGuide) {
      // Show guide after a short delay
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    localStorage.setItem('psyduck_word_guide_seen', 'true');
  };

  const handleDontShowAgain = () => {
    handleClose();
    localStorage.setItem('psyduck_word_guide_permanent', 'true');
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="fixed bottom-4 right-4 z-50 max-w-sm"
      >
        <Card className="border-2 border-yellow-200 bg-gradient-to-br from-yellow-50 to-orange-50 shadow-xl">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                  <Lightbulb className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-sm text-yellow-800">🤯 新功能介绍</h3>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleClose}
                className="h-6 w-6 p-0 hover:bg-yellow-100 text-yellow-600"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-3 text-sm">
              <p className="text-yellow-900 font-medium">
                AI回复中的单词现在可以交互啦！
              </p>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-yellow-800">
                  <Mouse className="w-4 h-4 text-yellow-600" />
                  <span className="text-xs">悬停单词：高亮显示</span>
                </div>
                <div className="flex items-center gap-2 text-yellow-800">
                  <Volume2 className="w-4 h-4 text-blue-500" />
                  <span className="text-xs">单击单词：朗读发音</span>
                </div>
                <div className="flex items-center gap-2 text-yellow-800">
                  <Heart className="w-4 h-4 text-red-500" />
                  <span className="text-xs">双击单词：收藏词汇</span>
                </div>
              </div>
              
              <p className="text-xs text-yellow-700 opacity-80">
                收藏的词汇会显示在右侧面板中，方便复习！
              </p>
              
              <div className="flex gap-2 pt-2">
                <Button 
                  size="sm" 
                  onClick={handleClose}
                  className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 text-xs h-7"
                >
                  知道了
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleDontShowAgain}
                  className="text-xs text-yellow-600 hover:text-yellow-700 hover:bg-yellow-100 h-7"
                >
                  不再提示
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}