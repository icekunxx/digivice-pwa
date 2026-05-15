import { useGameStore } from '../store/useGameStore';
import { evolutionTree } from '../data/evolutionTree';
import { PixelSprite } from './PixelSprite';

export const Digimon = () => {
  const { digimonId, isWalking } = useGameStore();
  const currentDigi = evolutionTree[digimonId];

  if (!currentDigi) return null;

  return (
    <div className="flex items-center justify-center p-2">
      <PixelSprite 
        matrix={currentDigi.spriteMatrix} 
        palette={currentDigi.colorPalette} 
        size={140}
        isWalking={isWalking}
        isMega={currentDigi.stage === 'MEGA'}
      />

    </div>
  );
};
