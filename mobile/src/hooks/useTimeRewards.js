import { useContext } from 'react';
import { RewardContext } from '../services/context/RewardContext';

export function useTimeRewards() {
  const context = useContext(RewardContext);
  if (!context) {
    throw new Error('useTimeRewards must be used within a RewardProvider');
  }
  return context;
}
