import { motion, AnimatePresence } from "motion/react";
import psyduckImage from 'figma:asset/e372d760f9ac955f8d7084489c0b3c9f07a7197f.png';
import { Card, CardContent } from "./ui/card";

// Psyduck Loading Animation
export function PsyduckLoading({ 
  message = "可达鸭思考中...", 
  className = "flex flex-col items-center gap-4 p-8"
}) {
  return (
    <div className={className}>
      <motion.div
        className="relative"
        animate={{
          rotate: [0, -10, 10, -5, 5, 0],
          scale: [1, 1.05, 1, 1.1, 1]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          repeatType: "loop",
          ease: "easeInOut"
        }}
      >
        <img 
          src={psyduckImage} 
          alt="Loading Psyduck" 
          className="w-16 h-16 object-contain drop-shadow-lg"
        />
        {/* Confusion lines */}
        <motion.div
          className="absolute -top-2 -right-2 text-yellow-500"
          animate={{
            opacity: [0, 1, 0],
            scale: [0.8, 1.2, 0.8]
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            repeatType: "loop"
          }}
        >
          ❓
        </motion.div>
        <motion.div
          className="absolute -top-3 left-1 text-orange-500"
          animate={{
            opacity: [0, 1, 0],
            scale: [0.8, 1.2, 0.8]
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            repeatType: "loop",
            delay: 0.5
          }}
        >
          ❓
        </motion.div>
        <motion.div
          className="absolute -top-1 -left-3 text-yellow-400"
          animate={{
            opacity: [0, 1, 0],
            scale: [0.8, 1.2, 0.8]
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            repeatType: "loop",
            delay: 1
          }}
        >
          ❓
        </motion.div>
      </motion.div>
      
      <div className="text-center">
        <motion.p 
          className="text-sm font-medium text-muted-foreground"
          animate={{
            opacity: [0.7, 1, 0.7]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "reverse"
          }}
        >
          {message}
        </motion.p>
        <div className="flex justify-center mt-2 gap-1">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-yellow-400 rounded-full"
              animate={{
                y: [0, -8, 0],
                opacity: [0.4, 1, 0.4]
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                repeatType: "loop",
                delay: i * 0.2
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Psyduck Error State
export function PsyduckError({ 
  message = "可达鸭遇到了问题...", 
  onRetry,
  className = "text-center p-8"
}) {
  return (
    <Card className={className}>
      <CardContent className="flex flex-col items-center gap-4 pt-6">
        <motion.div
          className="relative"
          animate={{
            rotate: [0, -15, 15, -10, 10, 0],
            scale: [1, 0.95, 1.05, 0.98, 1]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            repeatType: "loop"
          }}
        >
          <img 
            src={psyduckImage} 
            alt="Error Psyduck" 
            className="w-20 h-20 object-contain opacity-80"
            style={{ filter: "grayscale(0.3) sepia(0.2)" }}
          />
          {/* Dizzy stars */}
          <motion.div
            className="absolute -top-4 left-1/2 transform -translate-x-1/2"
            animate={{
              rotate: 360,
              scale: [1, 1.2, 1]
            }}
            transition={{
              rotate: { duration: 2, repeat: Infinity, ease: "linear" },
              scale: { duration: 1.5, repeat: Infinity, repeatType: "reverse" }
            }}
          >
            <div className="flex gap-1">
              <span className="text-yellow-500">⭐</span>
              <span className="text-orange-500">💫</span>
              <span className="text-yellow-400">✨</span>
            </div>
          </motion.div>
        </motion.div>
        
        <div className="space-y-2">
          <h3 className="font-medium text-foreground">哎呀！</h3>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
        
        {onRetry && (
          <motion.button
            className="px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 rounded-lg font-medium text-sm transition-colors"
            onClick={onRetry}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            🔄 让可达鸭再试试
          </motion.button>
        )}
      </CardContent>
    </Card>
  );
}

// Psyduck Success State
export function PsyduckSuccess({ 
  message = "太棒了！", 
  className = "text-center p-6"
}) {
  return (
    <div className={className}>
      <motion.div
        className="relative inline-block"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: "backOut" }}
      >
        <motion.div
          animate={{
            y: [0, -5, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "loop",
            ease: "easeInOut"
          }}
        >
          <img 
            src={psyduckImage} 
            alt="Happy Psyduck" 
            className="w-16 h-16 object-contain"
            style={{ filter: "brightness(1.2) saturate(1.3)" }}
          />
        </motion.div>
        
        {/* Celebration sparkles */}
        <AnimatePresence>
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-yellow-400"
              style={{
                top: `${Math.random() * 40 - 20}px`,
                left: `${Math.random() * 40 - 20}px`,
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: [0, 1, 0], 
                opacity: [0, 1, 0],
                y: [0, -20],
                rotate: [0, 180]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatType: "loop",
                delay: i * 0.2
              }}
            >
              ✨
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      
      <motion.p 
        className="mt-4 text-sm font-medium text-foreground"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {message}
      </motion.p>
    </div>
  );
}

// Psyduck Empty State
export function PsyduckEmpty({ 
  message = "这里空空的...", 
  actionText = "开始练习",
  onAction,
  className = "text-center p-12"
}) {
  return (
    <div className={className}>
      <motion.div
        className="inline-block"
        animate={{
          y: [0, -3, 0],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          repeatType: "loop",
          ease: "easeInOut"
        }}
      >
        <img 
          src={psyduckImage} 
          alt="Empty Psyduck" 
          className="w-24 h-24 object-contain opacity-60"
          style={{ filter: "grayscale(0.5)" }}
        />
      </motion.div>
      
      <div className="mt-6 space-y-3">
        <h3 className="text-lg font-medium text-muted-foreground">{message}</h3>
        
        {onAction && (
          <motion.button
            className="px-6 py-3 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-200"
            onClick={onAction}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            🤯 {actionText}
          </motion.button>
        )}
      </div>
    </div>
  );
}