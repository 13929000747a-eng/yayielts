import psyduckImage from 'figma:asset/e372d760f9ac955f8d7084489c0b3c9f07a7197f.png';
import { motion } from "motion/react";

interface PsyduckLogoProps {
  className?: string;
  animated?: boolean;
  onClick?: () => void;
  variant?: "normal" | "confused" | "thinking" | "excited";
}

export function PsyduckLogo({ 
  className = "w-10 h-10", 
  animated = false, 
  onClick,
  variant = "normal"
}: PsyduckLogoProps) {
  const handleClick = () => {
    // Fun duck sound effect using Web Audio API
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Create Psyduck's confused "Psy-ay-ay" sound
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.15);
      oscillator.frequency.exponentialRampToValueAtTime(500, audioContext.currentTime + 0.3);
      oscillator.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 0.45);
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log("Audio not supported");
    }
    
    if (onClick) onClick();
  };

  const getAnimationProps = () => {
    switch (variant) {
      case "confused":
        return {
          animate: { 
            rotate: [0, -5, 5, -5, 0],
            scale: [1, 1.05, 1]
          },
          transition: { 
            duration: 2,
            repeat: Infinity,
            repeatType: "loop" as const
          }
        };
      case "thinking":
        return {
          animate: { 
            y: [0, -2, 0],
            rotate: [0, 3, -3, 0]
          },
          transition: { 
            duration: 3,
            repeat: Infinity,
            repeatType: "loop" as const
          }
        };
      case "excited":
        return {
          animate: { 
            scale: [1, 1.1, 1],
            y: [0, -3, 0]
          },
          transition: { 
            duration: 0.6,
            repeat: Infinity,
            repeatType: "loop" as const
          }
        };
      default:
        return animated ? {
          whileHover: { scale: 1.1, rotate: 5 },
          whileTap: { scale: 0.95 }
        } : {};
    }
  };

  return (
    <motion.div
      className={`${className} ${animated || variant !== "normal" ? "cursor-pointer" : ""} flex items-center justify-center`}
      onClick={handleClick}
      title="🤯 可达鸭 Psyduck - 点击听声音!"
      {...getAnimationProps()}
    >
      <img 
        src={psyduckImage} 
        alt="Psyduck" 
        className="w-full h-full object-contain drop-shadow-sm"
        style={{
          filter: variant === "confused" ? "hue-rotate(10deg) brightness(1.1)" :
                  variant === "thinking" ? "sepia(0.1) brightness(0.95)" :
                  variant === "excited" ? "brightness(1.2) saturate(1.1)" :
                  "none"
        }}
      />
    </motion.div>
  );
}

// Floating Psyduck decoration component
export function FloatingPsyduck({ 
  className = "fixed top-20 right-4 w-16 h-16 opacity-20 z-0 pointer-events-none" 
}) {
  return (
    <motion.div
      className={className}
      animate={{
        y: [0, -10, 0],
        rotate: [0, 2, -2, 0],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        repeatType: "loop",
        ease: "easeInOut",
      }}
    >
      <img 
        src={psyduckImage} 
        alt="Floating Psyduck" 
        className="w-full h-full object-contain opacity-30"
      />
    </motion.div>
  );
}

// Psyduck loading spinner
export function PsyduckSpinner({ className = "w-8 h-8" }) {
  return (
    <motion.div
      className={className}
      animate={{
        rotate: 360,
        scale: [1, 1.1, 1],
      }}
      transition={{
        rotate: { duration: 2, repeat: Infinity, ease: "linear" },
        scale: { duration: 1, repeat: Infinity, repeatType: "reverse" }
      }}
    >
      <img 
        src={psyduckImage} 
        alt="Loading..." 
        className="w-full h-full object-contain"
      />
    </motion.div>
  );
}

// Psyduck thinking bubble
export function PsyduckThinking({ 
  message = "正在思考中...", 
  className = "flex items-center gap-2"
}) {
  return (
    <div className={className}>
      <PsyduckLogo variant="thinking" className="w-6 h-6" />
      <div className="bg-white rounded-lg px-3 py-2 shadow-md border relative">
        <div className="absolute -left-2 top-3 w-0 h-0 border-t-4 border-r-4 border-b-4 border-r-white border-t-transparent border-b-transparent"></div>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}