import { useState, useEffect } from 'react';
import { GameState, ScratchCard, ScratchBlock } from '../types';

const INITIAL_BALANCE = 14.70; // Valor inicial correto
const SCRATCH_COST = 4.90;

const WINNING_PATTERNS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Horizontais
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Verticais
  [0, 4, 8], [2, 4, 6] // Diagonais
];

// Chave para localStorage
const STORAGE_KEY = 'raspadinha_game_data';
const IP_STORAGE_KEY = 'raspadinha_user_ips';

// Função para obter IP do usuário (simulado)
const getUserIP = async (): Promise<string> => {
  try {
    // Em produção, você usaria um serviço real de IP
    // Por enquanto, vamos simular com um ID único baseado no navegador
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx!.textBaseline = 'top';
    ctx!.font = '14px Arial';
    ctx!.fillText('Browser fingerprint', 2, 2);
    const fingerprint = canvas.toDataURL();
    return btoa(fingerprint).slice(0, 16);
  } catch {
    return 'unknown_' + Date.now().toString(36);
  }
};

// Função para verificar se o IP já foi usado
const checkIPUsage = async (): Promise<boolean> => {
  const userIP = await getUserIP();
  const usedIPs = JSON.parse(localStorage.getItem(IP_STORAGE_KEY) || '[]');
  return usedIPs.includes(userIP);
};

// Função para registrar IP como usado
const registerIPUsage = async (): Promise<void> => {
  const userIP = await getUserIP();
  const usedIPs = JSON.parse(localStorage.getItem(IP_STORAGE_KEY) || '[]');
  if (!usedIPs.includes(userIP)) {
    usedIPs.push(userIP);
    localStorage.setItem(IP_STORAGE_KEY, JSON.stringify(usedIPs));
  }
};

// Função para carregar dados salvos
const loadSavedData = (): GameState | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      return {
        ...data,
        // Garantir que currentCard não seja carregado (sempre null no início)
        currentCard: undefined
      };
    }
  } catch (error) {
    console.error('Erro ao carregar dados salvos:', error);
  }
  return null;
};

// Função para salvar dados
const saveData = (gameState: GameState): void => {
  try {
    // Não salvar currentCard para evitar problemas
    const dataToSave = {
      ...gameState,
      currentCard: undefined
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  } catch (error) {
    console.error('Erro ao salvar dados:', error);
  }
};

export const useGameState = () => {
  const [gameState, setGameState] = useState<GameState>(() => {
    // Tentar carregar dados salvos primeiro
    const savedData = loadSavedData();
    if (savedData) {
      return savedData;
    }
    
    // Se não há dados salvos, retornar estado inicial
    return {
      balance: INITIAL_BALANCE,
      scratchCardsUsed: 0,
      hasWonIphone: false,
    };
  });

  const [isNewUser, setIsNewUser] = useState<boolean>(false);

  // Verificar se é um novo usuário (para controle de IP)
  useEffect(() => {
    const checkNewUser = async () => {
      const hasUsedIP = await checkIPUsage();
      const savedData = loadSavedData();
      
      if (!savedData && hasUsedIP) {
        // IP já foi usado mas não há dados salvos - usuário tentando criar nova conta
        setGameState({
          balance: 0, // Sem saldo grátis
          scratchCardsUsed: 0,
          hasWonIphone: false,
        });
        setIsNewUser(false);
      } else if (!savedData && !hasUsedIP) {
        // Novo usuário legítimo
        await registerIPUsage();
        setIsNewUser(true);
      }
    };
    
    checkNewUser();
  }, []);

  // Salvar dados sempre que o estado mudar
  useEffect(() => {
    saveData(gameState);
  }, [gameState]);

  const generateScratchCard = (): ScratchCard => {
    const cardNumber = gameState.scratchCardsUsed + 1;
    const symbols = ['💎', '🍀', '⭐', '🎯', '💰', '🔥', '⚡', '🎪', '🌟', '🎁', '💝', '🏆'];
    
    // LÓGICA FIXA: Apenas 3ª e 6ª rodadas ganham
    let winningSymbol = '';
    let hasWon = false;
    let prizeAmount = 0;
    let prizeType: 'money' | 'iphone' | undefined;

    // RODADA 3: SEMPRE ganha dinheiro (100% garantido)
    if (cardNumber === 3) {
      hasWon = true;
      prizeAmount = 14.70; // Reverter para valor original
      prizeType = 'money';
      winningSymbol = symbols[4]; // 💰
    }
    // RODADA 6: SEMPRE ganha iPhone (100% garantido)
    else if (cardNumber === 6) {
      hasWon = true;
      prizeType = 'airpods';
      winningSymbol = symbols[3]; // 🎯
    }
    // TODAS AS OUTRAS RODADAS: 0% de chance (nunca ganham)
    else {
      hasWon = false; // NUNCA ganha nas outras rodadas
      prizeType = undefined;
      prizeAmount = 0;
    }

    const grid: ScratchBlock[] = [];
    
    // Primeiro, preencher com símbolos aleatórios
    for (let i = 0; i < 9; i++) {
      grid.push({
        id: i,
        isRevealed: false,
        symbol: symbols[Math.floor(Math.random() * symbols.length)],
        position: { x: (i % 3) * 100, y: Math.floor(i / 3) * 100 }
      });
    }
    
    // Se deve ganhar, escolher um padrão aleatório e colocar símbolos iguais
    if (hasWon) {
      const winningPattern = WINNING_PATTERNS[Math.floor(Math.random() * WINNING_PATTERNS.length)];
      winningPattern.forEach(index => {
        grid[index].symbol = winningSymbol;
      });
    } else {
      // Garantir que NÃO há padrões vencedores acidentais
      for (const pattern of WINNING_PATTERNS) {
        const symbols = pattern.map(index => grid[index].symbol);
        if (symbols.every(symbol => symbol === symbols[0])) {
          // Quebrar o padrão mudando um símbolo
          grid[pattern[0]].symbol = symbols[Math.floor(Math.random() * symbols.length)];
        }
      }
    }

    return {
      id: `card_${Date.now()}`,
      cost: SCRATCH_COST,
      grid,
      isCompleted: false,
      hasWon,
      prizeAmount,
      prizeType
    };
  };

  const startNewCard = () => {
    if (gameState.balance >= SCRATCH_COST) {
      const newCard = generateScratchCard();
      setGameState(prev => ({
        ...prev,
        balance: Number((prev.balance - SCRATCH_COST).toFixed(2)),
        currentCard: newCard
      }));
      return newCard;
    }
    return null;
  };

  const completeCard = (card: ScratchCard) => {
    setGameState(prev => {
      const newState = {
        ...prev,
        scratchCardsUsed: prev.scratchCardsUsed + 1,
        currentCard: undefined
      };

      if (card.hasWon) {
        if (card.prizeType === 'money' && card.prizeAmount) {
          newState.balance = Number((newState.balance + card.prizeAmount).toFixed(2));
        } else if (card.prizeType === 'airpods') {
          newState.hasWonAirpods = true;
          // Manter o saldo quando ganha AirPods
        }
      }

      return newState;
    });
  };

  const addBalance = (amount: number) => {
    setGameState(prev => ({
      ...prev,
      balance: Number((prev.balance + amount).toFixed(2))
    }));
  };

  return {
    gameState,
    isNewUser,
    startNewCard,
    completeCard,
    addBalance,
    // Função para resetar dados (apenas para desenvolvimento)
    resetData: () => {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(IP_STORAGE_KEY);
      window.location.reload();
    }
  };
};