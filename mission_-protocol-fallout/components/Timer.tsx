import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle, Bomb } from 'lucide-react';

interface Props {
  startTime: number;
  durationMinutes: number;
  onTimeExpire: () => void;
}

const Timer: React.FC<Props> = ({ startTime, durationMinutes, onTimeExpire }) => {
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const elapsedSeconds = Math.floor((now - startTime) / 1000);
      const remaining = (durationMinutes * 60) - elapsedSeconds;

      if (remaining <= 0) {
        setTimeLeft(0);
        clearInterval(interval);
        onTimeExpire();
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, durationMinutes, onTimeExpire]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isCritical = timeLeft < 180; // Less than 3 minutes
  const isUrgent = timeLeft < 600; // Less than 10 minutes
  const percentage = (timeLeft / (durationMinutes * 60)) * 100;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
       <div className={`
          mt-2 px-6 py-3 rounded-b-xl font-mono text-2xl md:text-3xl font-bold tracking-widest shadow-2xl flex flex-col items-center gap-2 border-x-2 border-b-2 transition-all duration-300
          ${isCritical
            ? 'bg-red-600/95 text-white border-red-400 animate-shake shadow-[0_0_30px_rgba(255,0,0,0.8)]'
            : isUrgent
            ? 'bg-orange-600/90 text-white border-orange-400 animate-pulse shadow-[0_0_20px_rgba(255,140,0,0.6)]'
            : 'bg-black/90 text-imf-cyan border-imf-cyan/50 backdrop-blur-md shadow-[0_0_15px_rgba(0,240,255,0.3)]'}
       `}>
          <div className="flex items-center gap-3">
            {isCritical ? (
              <Bomb size={28} className="animate-pulse-fast" />
            ) : isUrgent ? (
              <AlertTriangle size={26} className="animate-bounce" />
            ) : (
              <Clock size={24} />
            )}
            <span className={isCritical ? "animate-blink" : ""}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${
                isCritical
                  ? 'bg-white animate-pulse-fast'
                  : isUrgent
                  ? 'bg-orange-300'
                  : 'bg-imf-cyan'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          {/* Status Text */}
          <div className={`text-[10px] tracking-wider uppercase ${
            isCritical ? 'text-white animate-pulse-fast' :
            isUrgent ? 'text-orange-200' :
            'text-imf-cyan/70'
          }`}>
            {isCritical ? '⚠️ CRITICAL - IMMEDIATE ACTION REQUIRED' :
             isUrgent ? '⚡ URGENT - TIME RUNNING OUT' :
             '🎯 MISSION IN PROGRESS'}
          </div>
       </div>
    </div>
  );
};

export default Timer;