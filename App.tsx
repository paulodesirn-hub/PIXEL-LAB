
import React, { useState, useEffect, useCallback } from 'react';
import { Character, GenerationStatus, CustomizationOptions, Gender } from './types';
import { generateCharacterInfo, generateCharacterImage } from './services/geminiService';
import CharacterCard from './components/CharacterCard';

const PRESETS = {
  hairStyles: [
    'Cabelo Curto', 'Afro', 'Careca', 'Tranças', 'Moicano', 'Cabelo Longo', 
    'Coque Alto', 'Rabo de Cavalo', 'Degradê', 'Franja Reta'
  ],
  colors: [
    { name: 'Preto', hex: '#000000' },
    { name: 'Loiro', hex: '#fdd835' },
    { name: 'Castanho', hex: '#5d4037' },
    { name: 'Cinza', hex: '#9e9e9e' },
    { name: 'Azul', hex: '#1976d2' },
    { name: 'Vermelho', hex: '#d32f2f' },
    { name: 'Rosa Neon', hex: '#ff4081' },
    { name: 'Verde Esmeralda', hex: '#00c853' },
    { name: 'Branco', hex: '#ffffff' },
    { name: 'Roxo', hex: '#7b1fa2' },
    { name: 'Laranja', hex: '#ef6c00' },
    { name: 'Ciano', hex: '#00acc1' }
  ],
  clothing: [
    { name: 'Hoodie Oversized', icon: '🧥' },
    { name: 'Terno Slim', icon: '👔' },
    { name: 'Regata Street', icon: '🎽' },
    { name: 'Jaqueta de Couro', icon: '🏍️' },
    { name: 'Camisa Havaiana', icon: '🌺' },
    { name: 'Moletom com Capuz', icon: '👕' },
    { name: 'Jaqueta Bomber', icon: '🛩️' },
    { name: 'Colete Tático', icon: '🪖' },
    { name: 'Vestido Streetwear', icon: '👗' },
    { name: 'Top e Calça Cargo', icon: '👖' },
    { name: 'Blazer Executivo', icon: '🏢' },
    { name: 'Sobretudo', icon: '🕵️' },
    { name: 'Camiseta de Time', icon: '⚽' },
    { name: 'Jaqueta Varsity', icon: '🎓' },
    { name: 'Macacão Jeans', icon: '🛠️' },
    { name: 'Kimono Moderno', icon: '👘' }
  ],
  accessories: [
    { name: 'Nenhum', icon: '🚫' },
    { name: 'Correntes de Ouro', icon: '⛓️' },
    { name: 'Óculos Escuros', icon: '🕶️' },
    { name: 'Bandana', icon: '🧣' },
    { name: 'Grillz nos Dentes', icon: '💎' },
    { name: 'Relógio de Luxo', icon: '⌚' },
    { name: 'Cigarro', icon: '🚬' },
    { name: 'Boné Aba Reta', icon: '🧢' },
    { name: 'Fone de Ouvido', icon: '🎧' },
    { name: 'Máscara de Caveira', icon: '💀' },
    { name: 'Mochila Tática', icon: '🎒' },
    { name: 'Cicatriz no Rosto', icon: '⚡' },
    { name: 'Tatuagem no Pescoço', icon: '💉' },
    { name: 'Brincos de Argola', icon: '👂' },
    { name: 'Piercing no Septo', icon: '🐃' },
    { name: 'Luvas sem Dedo', icon: '🥊' },
    { name: 'Coldre de Ombro', icon: '🔫' }
  ]
};

const App: React.FC = () => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [error, setError] = useState<string | null>(null);

  const [options, setOptions] = useState<CustomizationOptions>({
    gender: 'masculino',
    hairStyle: PRESETS.hairStyles[0],
    hairColor: PRESETS.colors[0].name,
    clothing: PRESETS.clothing[0].name,
    clothingColors: [PRESETS.colors[0].name],
    accessory: PRESETS.accessories[0].name,
  });

  useEffect(() => {
    const saved = localStorage.getItem('pixel_characters_v9');
    if (saved) {
      setCharacters(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('pixel_characters_v9', JSON.stringify(characters));
  }, [characters]);

  const toggleClothingColor = (colorName: string) => {
    setOptions(prev => {
      const colors = [...prev.clothingColors];
      const index = colors.indexOf(colorName);
      if (index > -1) {
        // Only allow removing if there's at least one color left
        if (colors.length > 1) {
          colors.splice(index, 1);
        }
      } else {
        // Add if less than 3
        if (colors.length < 3) {
          colors.push(colorName);
        }
      }
      return { ...prev, clothingColors: colors };
    });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      setStatus(GenerationStatus.GENERATING_INFO);
      
      const info = await generateCharacterInfo(options);
      
      setStatus(GenerationStatus.GENERATING_IMAGE);
      const imageUrl = await generateCharacterImage(info, options);

      const newCharacter: Character = {
        id: crypto.randomUUID(),
        name: info.name,
        alias: info.alias,
        description: info.description,
        imageUrl: imageUrl,
        createdAt: Date.now(),
        frames: 1,
        rows: 4,
        customization: options
      };

      setCharacters(prev => [newCharacter, ...prev]);
      setStatus(GenerationStatus.SUCCESS);
      setTimeout(() => setStatus(GenerationStatus.IDLE), 2000);
    } catch (err: any) {
      console.error(err);
      setError('Erro ao gerar sprite. Tente uma combinação diferente.');
      setStatus(GenerationStatus.ERROR);
    }
  };

  const deleteCharacter = useCallback((id: string) => {
    setCharacters(prev => prev.filter(c => c.id !== id));
  }, []);

  return (
    <div className="min-h-screen pb-20 bg-[#040405] text-zinc-100">
      <header className="border-b border-white/5 bg-black/90 sticky top-0 z-50 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-black" viewBox="0 0 20 20" fill="currentColor">
                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM5.884 6.68a1 1 0 10-1.404-1.427l-.707.696a1 1 0 101.404 1.427l.707-.696zM14.819 5.253a1 1 0 00-1.404 1.427l.707.696a1 1 0 101.404-1.427l-.707-.696zM14 11a1 1 0 100-2h-1a1 1 0 100 2h1zM5 11a1 1 0 100-2H4a1 1 0 100 2h1zM8 14a1 1 0 100 2h4a1 1 0 100-2H8z" />
              </svg>
            </div>
            <h1 className="pixel-font text-[10px] text-emerald-500 uppercase tracking-tighter">Pixel Lab Custom v9</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-12 space-y-20">
        <section className="grid lg:grid-cols-[1fr_400px] gap-12 items-start">
          <div className="bg-zinc-900/50 border border-white/5 p-8 rounded-[2.5rem] space-y-8 backdrop-blur-md">
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Customizar Boneco</h2>
            
            <div className="space-y-10">
              {/* Gender & Hair */}
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Gênero</label>
                  <div className="flex gap-2 p-1.5 bg-zinc-950 rounded-2xl border border-white/5">
                    {['masculino', 'feminino'].map((g) => (
                      <button
                        key={g}
                        onClick={() => setOptions({...options, gender: g as Gender})}
                        className={`flex-1 py-3 rounded-xl text-xs font-black uppercase transition-all ${options.gender === g ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'text-zinc-500 hover:text-white'}`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Cabelo</label>
                  <select 
                    value={options.hairStyle}
                    onChange={(e) => setOptions({...options, hairStyle: e.target.value})}
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl px-4 py-3 text-sm text-zinc-100 outline-none focus:border-emerald-500/50 appearance-none"
                  >
                    {PRESETS.hairStyles.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {/* Color Picker: Hair */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Cor do Cabelo</label>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.colors.map(c => (
                    <button
                      key={c.name}
                      onClick={() => setOptions({...options, hairColor: c.name})}
                      className={`w-10 h-10 rounded-full border-2 transition-all relative group ${options.hairColor === c.name ? 'border-emerald-500 scale-110' : 'border-white/10 opacity-60 hover:opacity-100'}`}
                      style={{ backgroundColor: c.hex }}
                    >
                      <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-[9px] text-white rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-10">
                        {c.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Clothing Selection with Icons (Previews) */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Roupas</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {PRESETS.clothing.map(c => (
                    <button
                      key={c.name}
                      onClick={() => setOptions({...options, clothing: c.name})}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${options.clothing === c.name ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' : 'bg-zinc-950 border-white/5 text-zinc-500 hover:border-white/20'}`}
                    >
                      <span className="text-2xl mb-2">{c.icon}</span>
                      <span className="text-[9px] font-black uppercase text-center leading-tight">{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Multi-Color Picker: Clothing */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                   <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Cores das Roupas (Até 3)</label>
                   <span className="text-[9px] text-zinc-600 font-mono">{options.clothingColors.length}/3 Selecionadas</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.colors.map(c => {
                    const isSelected = options.clothingColors.includes(c.name);
                    return (
                      <button
                        key={c.name}
                        onClick={() => toggleClothingColor(c.name)}
                        className={`w-10 h-10 rounded-xl border-2 transition-all relative flex items-center justify-center ${isSelected ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/10 opacity-60 hover:opacity-100'}`}
                        style={{ backgroundColor: c.hex }}
                      >
                        {isSelected && (
                          <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3 text-black" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accessories with Icons */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Acessório</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {PRESETS.accessories.map(acc => (
                    <button
                      key={acc.name}
                      onClick={() => setOptions({...options, accessory: acc.name})}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${options.accessory === acc.name ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' : 'bg-zinc-950 border-white/5 text-zinc-500 hover:border-white/20'}`}
                    >
                      <span className="text-2xl mb-2">{acc.icon}</span>
                      <span className="text-[9px] font-black uppercase text-center leading-tight">{acc.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={status !== GenerationStatus.IDLE}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-black font-black py-5 rounded-3xl text-sm uppercase tracking-[0.2em] shadow-2xl shadow-emerald-500/20 transition-all active:scale-[0.98] flex items-center justify-center space-x-3"
            >
              {status === GenerationStatus.IDLE ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                  <span>Gerar Personagem</span>
                </>
              ) : (
                <>
                  <span className="animate-spin h-5 w-5 border-2 border-black/20 border-t-black rounded-full"></span>
                  <span>{status === GenerationStatus.GENERATING_INFO ? 'Processando DNA...' : 'Renderizando...'}</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-6">
             <div className="bg-zinc-900/30 border border-white/5 p-6 rounded-[2.5rem] flex flex-col items-center justify-center text-center min-h-[440px]">
                {status === GenerationStatus.IDLE && characters.length > 0 ? (
                  <div className="w-full space-y-4">
                    <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest mb-4">Latest Production</p>
                    <CharacterCard character={characters[0]} onDelete={deleteCharacter} />
                  </div>
                ) : status !== GenerationStatus.IDLE ? (
                   <div className="animate-pulse flex flex-col items-center space-y-6">
                     <div className="w-56 h-56 bg-zinc-800/50 rounded-[2rem] border border-white/5"></div>
                     <div className="space-y-2">
                       <p className="text-emerald-500 font-black text-xl uppercase tracking-tighter">Engines Primed</p>
                       <p className="text-zinc-500 text-xs font-mono">1-Frame Precision Mode...</p>
                     </div>
                   </div>
                ) : (
                  <div className="space-y-6 opacity-40">
                    <div className="w-32 h-32 bg-zinc-800/50 rounded-full mx-auto flex items-center justify-center border border-white/10">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest max-w-[200px] mx-auto">Configure o DNA para iniciar</p>
                  </div>
                )}
             </div>
             {error && <p className="text-red-500 text-xs font-bold text-center bg-red-500/10 py-3 rounded-xl border border-red-500/20">{error}</p>}
          </div>
        </section>

        <section className="space-y-12">
          <div className="flex items-center justify-between border-b border-white/5 pb-8">
            <h3 className="text-4xl font-black text-white uppercase tracking-tighter italic">Vault</h3>
            <div className="flex gap-2">
               <span className="px-4 py-1.5 bg-zinc-900 border border-white/5 rounded-full text-zinc-500 text-[9px] font-bold font-mono tracking-widest">
                 {characters.length} ASSETS STORED
               </span>
            </div>
          </div>

          {characters.length < 2 ? (
             <div className="py-20 text-center text-zinc-800 font-mono text-[10px] tracking-[0.4em] uppercase">
               Iniciando produção...
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {characters.slice(1).map((char) => (
                <CharacterCard 
                  key={char.id} 
                  character={char} 
                  onDelete={deleteCharacter}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-40 py-20 border-t border-white/5 text-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center text-zinc-700 border border-white/5">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8-4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
            </svg>
          </div>
          <p className="text-zinc-800 font-mono text-[9px] uppercase tracking-[0.6em]">
            4 Angles • Multi-Color Logic • Zero Blur Pixels
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
