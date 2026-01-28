
import React from 'react';
import { Character } from '../types';
import SpriteAnimator from './SpriteAnimator';

interface CharacterCardProps {
  character: Character;
  onDelete: (id: string) => void;
}

const CharacterCard: React.FC<CharacterCardProps> = ({ character, onDelete }) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = character.imageUrl;
    link.download = `${character.name.replace(/\s+/g, '_')}_4dir_static.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Matching the new 1x4 grid layout (1 frame per direction)
  const directions = [
    { name: "FRONT", row: 0 },
    { name: "BACK", row: 1 },
    { name: "LEFT", row: 2 },
    { name: "RIGHT", row: 3 },
  ];

  return (
    <div className="glass-panel rounded-2xl overflow-hidden group hover:border-emerald-500/50 transition-all duration-500 flex flex-col h-full shadow-2xl">
      {/* 4 Directional Windows Grid */}
      <div className="grid grid-cols-2 gap-px bg-zinc-800 p-px">
        {directions.map((dir) => (
          <div key={dir.name} className="relative bg-zinc-950 aspect-square flex flex-col items-center justify-center p-2 group/win overflow-hidden">
            <div className="absolute top-1 left-1 z-10">
              <span className="text-[7px] font-mono font-bold px-1.5 py-0.5 bg-black/80 text-emerald-500 rounded border border-emerald-500/20 backdrop-blur-sm tracking-tighter">
                {dir.name}
              </span>
            </div>
            <SpriteAnimator 
              src={character.imageUrl} 
              frameCount={1} // Set to 1 frame to stay static
              totalRows={4}
              currentRow={dir.row}
              className="w-full h-full scale-110 group-hover/win:scale-125 transition-transform duration-300"
            />
          </div>
        ))}
      </div>
      
      {/* Content Area */}
      <div className="p-5 flex-1 flex flex-col justify-between bg-zinc-900/50 backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex justify-between items-start">
            <h3 className="font-black text-xl text-white leading-tight tracking-tight uppercase truncate mr-2">
              {character.name}
            </h3>
            <button 
              onClick={() => onDelete(character.id)}
              className="p-1.5 text-zinc-500 hover:text-red-500 transition-colors flex-shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
          <p className="text-[10px] font-mono text-emerald-500/80 uppercase tracking-[0.15em] font-black">
            ALIAS: "{character.alias}"
          </p>
          <div className="flex gap-2 mt-2">
            <span className="text-[8px] px-1.5 py-0.5 bg-zinc-800 rounded text-zinc-400 font-mono border border-white/5 uppercase">Static 4-Way</span>
            <span className="text-[8px] px-1.5 py-0.5 bg-zinc-800 rounded text-zinc-400 font-mono border border-white/5 uppercase">Low Error</span>
          </div>
          <p className="text-xs text-zinc-400 line-clamp-2 mt-3 font-medium leading-relaxed italic opacity-80">
            {character.description}
          </p>
        </div>

        <div className="mt-5 flex gap-2">
          <button 
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-black py-3 rounded-xl font-black text-[10px] transition-all active:scale-95 shadow-lg shadow-emerald-500/10 uppercase tracking-widest"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            <span>Baixar Frames</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CharacterCard;
