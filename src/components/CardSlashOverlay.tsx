import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { ArrowDown } from 'lucide-react';

export const CardSlashOverlay: React.FC = () => {
  const applyCardSlash = useGameStore((state) => state.applyCardSlash);
  const [timeLeft, setTimeLeft] = useState(3.0);
  const [status, setStatus] = useState<'idle' | 'success' | 'failed'>('idle');
  const [multiplierText, setMultiplierText] = useState('');
  const dragStart = useRef<{ y: number, time: number } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          if (status === 'idle') {
            setMultiplierText('x1.0');
            setTimeout(() => applyCardSlash(1.0), 800);
          }
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);
    return () => clearInterval(timer);
  }, [status, applyCardSlash]);

  const onStart = (y: number) => {
    if (status !== 'idle') return;
    dragStart.current = { y, time: Date.now() };
  };

  const onEnd = (y: number) => {
    if (!dragStart.current || status !== 'idle') return;
    const distance = y - dragStart.current.y;
    const duration = Date.now() - dragStart.current.time;

    if (distance > 40 && duration < 600) {
      const speed = distance / duration;
      let multiplier = 1.2;
      let label = 'GOOD! x1.2';
      
      if (speed > 1.2) { multiplier = 2.0; label = 'PERFECT! x2.0'; }
      else if (speed > 0.6) { multiplier = 1.5; label = 'GREAT! x1.5'; }
      
      setMultiplierText(label);
      setStatus('success');
      setTimeout(() => applyCardSlash(multiplier), 800);
    }
    dragStart.current = null;
  };

  return (
    <div 
      className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] cursor-ns-resize touch-none"
      onMouseDown={(e) => onStart(e.clientY)}
      onMouseUp={(e) => onEnd(e.clientY)}
      onTouchStart={(e) => onStart(e.touches[0].clientY)}
      onTouchEnd={(e) => onEnd(e.changedTouches[0].clientY)}
    >
      {/* SCANNING SLOT GUIDELINE */}
      <div className="absolute right-4 top-1/4 bottom-1/4 w-12 border-2 border-dashed border-yellow-400/40 rounded-full flex flex-col items-center justify-start py-4">
          <motion.div 
            animate={{ y: [0, 80, 0] }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
            className="w-8 h-12 bg-white/20 rounded-md border border-white/40 flex items-center justify-center shadow-[0_0_10px_rgba(255,255,255,0.5)]"
          >
            <div className="w-6 h-[1px] bg-red-500" />
          </motion.div>
      </div>

      <AnimatePresence mode="wait">
        {status === 'idle' ? (
          <motion.div key="prompt" className="flex flex-col items-center">
            <div className="text-[12px] font-black text-yellow-400 bg-black px-4 py-1 border-2 border-yellow-400 mb-2 italic shadow-[0_0_15px_rgba(234,179,8,0.5)]">CARD SLASH!</div>
            <motion.div animate={{ y: [0, 5, 0], scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 0.5 }}>
              <ArrowDown size={40} className="text-white drop-shadow-[0_0_8px_white]" />
            </motion.div>
            <div className="text-[8px] text-white mt-4 font-bold uppercase tracking-widest bg-white/10 px-2 rounded">Swipe Down to Boost</div>
            <div className="text-[14px] text-yellow-500 font-black mt-2 font-mono tabular-nums">{timeLeft.toFixed(1)}s</div>
          </motion.div>
        ) : (
          <motion.div 
            key="success" 
            initial={{ scale: 0, rotate: -20 }} 
            animate={{ scale: 1.2, rotate: 0 }} 
            className={`font-black text-[16px] px-4 py-2 border-4 border-black shadow-2xl skew-x-[-10deg] ${multiplierText.includes('PERFECT') ? 'bg-yellow-400 text-black' : 'bg-green-500 text-white'}`}
          >
            {multiplierText}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
