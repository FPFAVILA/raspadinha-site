export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  cpf?: string;
  registeredAt: Date;
  ipAddress?: string; // Para controle de IP
}

export interface GameState {
  balance: number;
  scratchCardsUsed: number;
  hasWonAirpods: boolean;
  currentCard?: ScratchCard;
  lastSaveTime?: Date; // Para controle de persistência
}

export interface ScratchCard {
  id: string;
  cost: number;
  grid: ScratchBlock[];
  isCompleted: boolean;
  hasWon: boolean;
  prizeAmount?: number;
  prizeType?: 'money' | 'airpods';
}

export interface ScratchBlock {
  id: number;
  isRevealed: boolean;
  symbol: string;
  position: { x: number; y: number };
}

export interface SocialProofNotification {
  id: string;
  user: string;
  prize: string;
  timestamp: Date;
}

export interface PixResponse {
  success: boolean;
  transactionId: string;
  status: string;
  amount: number;
  qrcode: string;
  external_id: string;
  created_at: string;
  expires_at: string;
  payer: {
    name: string;
    document: string;
    email: string;
  };
  payerQuestion: string;
  raw_response?: any;
}