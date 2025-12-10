import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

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
  const isUrgent = timeLeft < 300; // Less than 5 minutes

  return (
    <div className={`fixed top-0 left-0 right-0 z-50 flex justify-center pointer-events-none`}>
       <div className={`
          mt-2 px-6 py-2 rounded-b-lg font-mono text-xl md:text-2xl font-bold tracking-widest shadow-lg flex items-center gap-3 border-x border-b transition-colors duration-500
          ${isUrgent 
            ? 'bg-red-600/90 text-white border-red-500 animate-pulse' 
            : 'bg-black/80 text-imf-red border-imf-red/50 backdrop-blur-md'}
       `}>
          {isUrgent && <AlertTriangle size={24} className="animate-bounce" />}
          <Clock size={20} className={isUrgent ? "animate-spin" : ""} />
          <span>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
       </div>
    </div>
  );
};

export default Timer;