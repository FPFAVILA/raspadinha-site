import { useState, useEffect } from 'react';
import { SocialProofNotification } from '../types';

const SOCIAL_PROOF_MESSAGES = [
  { user: 'João S.', prize: 'R$ 50,00' },
  { user: 'Ana P.', prize: 'R$ 100,00' },
  { user: 'Carlos M.', prize: 'R$ 25,00' },
  { user: 'Maria L.', prize: 'R$ 75,00' },
  { user: 'Pedro K.', prize: 'chegou perto do prêmio máximo 👀' },
  { user: 'Julia R.', prize: 'R$ 200,00' },
  { user: 'Rafael T.', prize: 'R$ 30,00' },
  { user: 'Camila B.', prize: 'acabou de raspar 3 iguais!' },
];

export const useSocialProof = () => {
  const [notifications, setNotifications] = useState<SocialProofNotification[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const message = SOCIAL_PROOF_MESSAGES[currentIndex];
      const notification: SocialProofNotification = {
        id: `notif_${Date.now()}`,
        user: message.user,
        prize: message.prize,
        timestamp: new Date()
      };

      setNotifications(prev => [notification, ...prev.slice(0, 2)]);
      setCurrentIndex((prev) => (prev + 1) % SOCIAL_PROOF_MESSAGES.length);
    }, 4000 + Math.random() * 3000); // Entre 4-7 segundos

    return () => clearInterval(interval);
  }, [currentIndex]);

  return notifications;
};