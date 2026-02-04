interface DuckLogoProps {
  className?: string;
  animated?: boolean;
  onClick?: () => void;
}

export function DuckLogo({ className = "w-5 h-5", animated = false, onClick }: DuckLogoProps) {
  const handleClick = () => {
    // Fun duck sound effect using Web Audio API
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Create a duck-like "quack" sound
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 0.1);
      oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.2);
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      console.log("Audio not supported");
    }
    
    if (onClick) onClick();
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`${className} ${animated ? "hover:scale-110 transition-transform duration-200 cursor-pointer" : ""}`}
      xmlns="http://www.w3.org/2000/svg"
      onClick={handleClick}
      title="🦆 点击鸭鸭听声音!"
    >
      {/* Duck body */}
      <path
        d="M8 12c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8c-2.2 0-4.2-.9-5.7-2.3L7 20.5c-.4.4-1 .4-1.4 0s-.4-1 0-1.4l3.3-3.3C8.9 16.2 8 14.2 8 12z"
        opacity="0.9"
      />
      
      {/* Duck head */}
      <circle cx="16" cy="8" r="4" />
      
      {/* Duck beak */}
      <path
        d="M12 8c0-.5.4-1 1-1h1c.5 0 1 .5 1 1s-.4 1-1 1h-1c-.6 0-1-.5-1-1z"
        fill="currentColor"
        opacity="0.8"
      />
      
      {/* Duck eye */}
      <circle cx="17" cy="7" r="1" fill="white" />
      <circle cx="17.3" cy="6.7" r="0.3" fill="currentColor" />
      
      {/* Water ripples */}
      <g className={animated ? "animate-pulse" : ""}>
        <path
          d="M4 16c0-.6.4-1 1-1s1 .4 1 1-.4 1-1 1-1-.4-1-1zm2 3c0-.6.4-1 1-1s1 .4 1 1-.4 1-1 1-1-.4-1-1zm-3 1c0-.6.4-1 1-1s1 .4 1 1-.4 1-1 1-1-.4-1-1z"
          fill="currentColor"
          opacity="0.4"
        />
      </g>
    </svg>
  );
}