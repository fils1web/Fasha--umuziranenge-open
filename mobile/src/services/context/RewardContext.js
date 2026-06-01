import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { AuthContext } from './AuthContext';
import { getBalance, getCapStatus, getDailyUsage, logActivity as apiLogActivity } from '../rewards';

export const RewardContext = createContext({
  balance: 0,
  dailyUsage: { education: 0, entertainment: 0, social: 0 },
  capRemaining: 120 * 60 * 1000,
  totalCap: 120 * 60 * 1000,
  refreshRewards: async () => {},
  logActivity: async () => {},
});

export function RewardProvider({ children }) {
  const { activeChild } = useContext(AuthContext);
  const [balance, setBalance] = useState(0);
  const [dailyUsage, setDailyUsage] = useState({ education: 0, entertainment: 0, social: 0 });
  const [capRemaining, setCapRemaining] = useState(120 * 60 * 1000);
  const totalCap = 120 * 60 * 1000;

  const refreshRewards = useCallback(async () => {
    if (!activeChild?.id) return;
    try {
      const [balanceData, capData, usageData] = await Promise.all([
        getBalance(activeChild.id),
        getCapStatus(activeChild.id),
        getDailyUsage(activeChild.id),
      ]);
      setBalance(balanceData?.balance || 0);
      setCapRemaining(capData?.remaining || totalCap);
      setDailyUsage({
        education: usageData?.education || 0,
        entertainment: usageData?.entertainment || 0,
        social: usageData?.social || 0,
      });
    } catch (error) {
      console.error('Reward refresh failed:', error);
    }
  }, [activeChild]);

  const logActivity = useCallback(async (activityType, duration, metadata) => {
    if (!activeChild?.id) return;
    try {
      await apiLogActivity(activeChild.id, activityType, duration, metadata);
      await refreshRewards();
    } catch (error) {
      console.error('Activity log failed:', error);
    }
  }, [activeChild, refreshRewards]);

  useEffect(() => {
    if (activeChild?.id) {
      refreshRewards();
    }
  }, [activeChild, refreshRewards]);

  return (
    <RewardContext.Provider
      value={{
        balance,
        dailyUsage,
        capRemaining,
        totalCap,
        refreshRewards,
        logActivity,
      }}>
      {children}
    </RewardContext.Provider>
  );
}
