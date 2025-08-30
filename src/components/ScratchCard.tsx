import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ScratchCard as ScratchCardType, ScratchBlock } from '../types';
import { X, Sparkles, Trophy } from 'lucide-react';

interface ScratchCardProps {
  card: ScratchCardType;
  onComplete: (card: ScratchCardType) => void;
}

const WINNING_PATTERNS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Horizontais
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Verticais
  [0, 4, 8], [2, 4, 6] // Diagonais
];

export const ScratchCard: React.FC<ScratchCardProps> = ({ card, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealedBlocks, setRevealedBlocks] = useState<Set<number>>(new Set());
  const [isScratching, setIsScratching] = useState(false);
  const [scratchedPercentage, setScratchedPercentage] = useState(0);
  const [showWinAnimation, setShowWinAnimation] = useState(false);
  const [winningPattern, setWinningPattern] = useState<number[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [canvasInitialized, setCanvasInitialized] = useState(false);
  const [showAllRevealed, setShowAllRevealed] = useState(false);
  const [showLoseMessage, setShowLoseMessage] = useState(false);
  const [loseMessage, setLoseMessage] = useState('');
  const [showResultDelay, setShowResultDelay] = useState(false);

  const loseMessages = [
    "Você quase conseguiu! Tente novamente!",
    "Não foi dessa vez, continue tentando!",
    "Que pena! Mas não desista, a sorte pode mudar!",
    "Quase lá! A próxima pode ser a sua!",
    "Não desanime! Continue raspando!",
    "Tente mais uma vez, você está perto!",
    "A sorte está chegando! Continue jogando!"
  ];

  // Configurar fullscreen no mount
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    document.body.style.height = '100%';
    document.body.style.top = '0';
    document.body.style.left = '0';
    
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
      document.body.style.top = '';
      document.body.style.left = '';
    };
  }, []);

  // Sair do modo fullscreen
  const exitFullscreen = () => {
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.width = '';
    document.body.style.height = '';
    document.body.style.top = '';
    document.body.style.left = '';
  };

  // Inicializar canvas
  const initializeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || canvasInitialized) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Configurar canvas com alta resolução
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';

    // Criar superfície de raspadinha mais atrativa
    const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, '#fbbf24');
    gradient.addColorStop(0.3, '#f59e0b');
    gradient.addColorStop(0.7, '#d97706');
    gradient.addColorStop(1, '#b45309');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Adicionar textura dourada
    ctx.globalAlpha = 0.15;
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * rect.width;
      const y = Math.random() * rect.height;
      const size = Math.random() * 3 + 1;
      
      ctx.fillStyle = Math.random() > 0.5 ? '#fef3c7' : '#fbbf24';
      ctx.fillRect(x, y, size, size);
    }

    // Texto principal
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#78350f';
    ctx.font = `bold ${Math.min(rect.width * 0.08, 32)}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('RASPE AQUI', rect.width / 2, rect.height / 2 - 10);
    
    ctx.font = `${Math.min(rect.width * 0.045, 18)}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = '#92400e';
    ctx.fillText('✨ Toque e arraste para revelar ✨', rect.width / 2, rect.height / 2 + 20);

    // Bordas decorativas
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, rect.width - 8, rect.height - 8);

    setCanvasInitialized(true);
  }, [canvasInitialized]);

  // Inicializar canvas na primeira renderização
  useEffect(() => {
    const timer = setTimeout(() => {
      initializeCanvas();
    }, 100);
    return () => clearTimeout(timer);
  }, [initializeCanvas]);

  // Verificar padrão vencedor
  const checkWinningPattern = useCallback((revealed: Set<number>) => {
    if (revealed.size < 3) return null;
    
    for (const pattern of WINNING_PATTERNS) {
      if (pattern.every(index => revealed.has(index))) {
        const symbols = pattern.map(index => card.grid[index].symbol);
        if (symbols.every(symbol => symbol === symbols[0])) {
          return pattern;
        }
      }
    }
    return null;
  }, [card.grid]);

  // Função de raspar otimizada
  const scratch = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !canvasInitialized) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Verificar se está dentro dos limites
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Raspar área
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    const scratchRadius = 35;
    ctx.arc(x, y, scratchRadius, 0, 2 * Math.PI);
    ctx.fill();

    // Calcular porcentagem raspada
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let transparent = 0;
    
    for (let i = 0; i < imageData.data.length; i += 4) {
      if (imageData.data[i + 3] === 0) transparent++;
    }
    
    const percentage = (transparent / (imageData.data.length / 4)) * 100;
    setScratchedPercentage(percentage);

    // Revelar blocos baseado na posição
    const blockSize = rect.width / 3;
    const blockX = Math.floor(x / blockSize);
    const blockY = Math.floor(y / blockSize);
    const blockIndex = blockY * 3 + blockX;

    if (blockIndex >= 0 && blockIndex < 9) {
      setRevealedBlocks(prev => {
        const newRevealed = new Set(prev);
        newRevealed.add(blockIndex);
        
        // Verificar padrão vencedor
        const pattern = checkWinningPattern(newRevealed);
        if (pattern && card.hasWon) {
          setWinningPattern(pattern);
          setShowWinAnimation(true);
          
          // Revelar todos os blocos após delay para visualização
          setTimeout(() => {
            setShowAllRevealed(true);
            setTimeout(() => {
              setRevealedBlocks(new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]));
              setShowResultDelay(true);
            }, 800);
          }, 2500);
        }
        
        return newRevealed;
      });
    }

    // Auto-completar se mais de 60% foi raspado
    if (percentage > 60) {
      setTimeout(() => {
        setShowAllRevealed(true);
        setTimeout(() => {
          setRevealedBlocks(new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]));
          setShowResultDelay(true);
        }, 500);
      }, 800);
    }
  }, [card.hasWon, checkWinningPattern, canvasInitialized]);

  // Completar card quando todos os blocos estão revelados E após delay
  useEffect(() => {
    if (revealedBlocks.size === 9 && showResultDelay) {
      const updatedCard = { ...card, isCompleted: true };
      
      if (!card.hasWon) {
        // Mostrar mensagem de incentivo se não ganhou
        const randomMessage = loseMessages[Math.floor(Math.random() * loseMessages.length)];
        setLoseMessage(randomMessage);
        setShowLoseMessage(true);
        
        setTimeout(() => {
          setShowLoseMessage(false);
          setTimeout(() => {
            exitFullscreen();
            onComplete(updatedCard);
          }, 500);
        }, 3000);
      } else {
        // Delay adicional para vitória para apreciar a animação
        setTimeout(() => {
          exitFullscreen();
          onComplete(updatedCard);
        }, 2000);
      }
    }
  }, [revealedBlocks.size, showResultDelay, card, onComplete]);

  // Event handlers para touch
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsScratching(true);
    const touch = e.touches[0];
    scratch(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isScratching && e.touches.length === 1) {
      const touch = e.touches[0];
      scratch(touch.clientX, touch.clientY);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsScratching(false);
  };

  // Event handlers para mouse
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsScratching(true);
    scratch(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isScratching) {
      scratch(e.clientX, e.clientY);
    }
  };

  const handleMouseUp = () => {
    setIsScratching(false);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 z-50 flex flex-col">
      {/* Header fullscreen melhorado */}
      <div className="glass-dark backdrop-blur-xl p-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-modern border border-white/20">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-bold text-lg">Raspadinha Premium</h3>
            <p className="text-gray-300 text-sm">Raspe para revelar sua sorte</p>
          </div>
        </div>
        <button
          onClick={exitFullscreen}
          className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center hover:bg-white/20 transition-all duration-300 border border-white/20"
        >
          <X className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Área de jogo fullscreen melhorada */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div 
          ref={containerRef}
          className="relative w-full max-w-md aspect-square"
          style={{ touchAction: 'none' }}
        >
          {/* Grid de símbolos melhorado */}
          <div className="absolute inset-0 grid grid-cols-3 gap-3 bg-gradient-to-br from-slate-800 via-gray-800 to-slate-800 rounded-3xl p-6 shadow-2xl border-2 border-white/20">
            {card.grid.map((block, index) => (
              <div
                key={block.id}
                className={`flex items-center justify-center text-4xl font-bold rounded-2xl border-2 transition-all duration-1000 ${
                  revealedBlocks.has(index) || showAllRevealed
                    ? 'opacity-100 scale-100 bg-gradient-to-br from-indigo-300 via-purple-400 to-pink-500 border-indigo-200 shadow-2xl' 
                    : 'opacity-0 scale-75 bg-gray-900/50 border-gray-700'
                } ${
                  showWinAnimation && winningPattern.includes(index) 
                    ? 'animate-pulse ring-4 ring-purple-300 ring-opacity-90 shadow-purple-400/50' 
                    : ''
                }`}
                style={{
                  boxShadow: (revealedBlocks.has(index) || showAllRevealed)
                    ? '0 0 30px rgba(139, 92, 246, 0.8)' 
                    : undefined,
                  transform: showWinAnimation && winningPattern.includes(index) 
                    ? 'scale(1.05)' 
                    : undefined
                }}
              >
                <span className="drop-shadow-2xl text-slate-900 filter brightness-110">
                  {(revealedBlocks.has(index) || showAllRevealed) ? block.symbol : '?'}
                </span>
              </div>
            ))}
          </div>

          {/* Canvas de raspadinha */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full rounded-3xl cursor-pointer select-none"
            style={{ touchAction: 'none' }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onContextMenu={(e) => e.preventDefault()}
          />

          {/* Efeito de vitória melhorado */}
          {showWinAnimation && (
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-purple-300/40 via-indigo-400/40 to-pink-500/40 animate-pulse pointer-events-none">
              <div className="absolute inset-0 rounded-3xl border-4 border-purple-300 animate-ping"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-purple-400/90 backdrop-blur-sm rounded-2xl px-6 py-3 border border-purple-300 animate-bounce">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-purple-800" />
                    <span className="text-purple-800 font-bold text-lg">PADRÃO VENCEDOR!</span>
                    <Sparkles className="w-6 h-6 text-purple-800" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mensagem de incentivo quando perde */}
          {showLoseMessage && (
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-red-400/30 via-orange-400/30 to-yellow-400/30 backdrop-blur-sm pointer-events-none">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl px-6 py-4 border-2 border-orange-300 shadow-2xl animate-bounce max-w-xs mx-4">
                  <div className="text-center">
                    <div className="text-3xl mb-2">😔</div>
                    <p className="text-gray-800 font-bold text-base mb-1">{loseMessage}</p>
                    <p className="text-gray-600 text-sm">Continue jogando para ganhar!</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer com progresso melhorado */}
      <div className="glass-dark backdrop-blur-xl p-6 border-t border-white/10">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-300 font-semibold text-lg">Progresso da Raspagem</span>
            <span className="text-white font-bold text-2xl">
              {Math.round(Math.max(scratchedPercentage, (revealedBlocks.size / 9) * 100))}%
            </span>
          </div>
          
          <div className="w-full bg-gray-700/40 rounded-full h-4 overflow-hidden mb-3 border border-gray-600/30">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500 shadow-lg"
              style={{ 
                width: `${Math.max(scratchedPercentage, (revealedBlocks.size / 9) * 100)}%`,
                boxShadow: '0 0 20px rgba(139, 92, 246, 0.8)'
              }}
            ></div>
          </div>

          <div className="text-center">
            <p className="text-gray-300 text-lg font-medium">
              {revealedBlocks.size < 9 
                ? `${9 - revealedBlocks.size} símbolos restantes` 
                : "Todos os símbolos revelados!"
              }
            </p>
            
            {showWinAnimation && (
              <div className="bg-purple-400/20 backdrop-blur-sm rounded-xl p-3 border border-purple-300/40 animate-pulse mt-3">
                <p className="text-purple-100 text-lg font-bold">
                  🎉 Padrão vencedor encontrado! 🎉
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};