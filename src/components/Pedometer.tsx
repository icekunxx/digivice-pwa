import { useEffect, useState } from 'react';
import { useGameStore } from '../store/useGameStore';

export const Pedometer = () => {
  const addStep = useGameStore((state) => state.addStep);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // เช็คว่าเป็นมือถือหรือไม่
    setIsMobile(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent));

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp' || e.key === 's' || e.key === 'S' || e.key === ' ') {
        addStep();
      }
    };

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;
      const totalAcc = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
      if (totalAcc > 15) addStep();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('devicemotion', handleMotion);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [addStep]);

  const requestPermission = async () => {
    // @ts-ignore
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      try {
        // @ts-ignore
        const response = await DeviceMotionEvent.requestPermission();
        if (response === 'granted') setPermissionGranted(true);
      } catch (err) { console.error(err); }
    } else {
      setPermissionGranted(true);
    }
  };

  // ถ้าไม่ใช่ตัวเครื่องมือถือ หรือได้รับสิทธิ์แล้ว ไม่ต้องแสดงปุ่ม
  if (!isMobile || permissionGranted) return null;

  return (
    <div className="absolute bottom-2 right-2 z-50">
      <button 
        onClick={requestPermission}
        className="bg-black/40 hover:bg-black/60 text-[6px] text-white px-2 py-1 rounded-sm uppercase font-bold border border-white/20 animate-pulse"
      >
        Sync Motion
      </button>
    </div>
  );
};
