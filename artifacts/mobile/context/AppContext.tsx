import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

import { DAILY_REWARDS } from "@/data/taskData";

export interface UserProfile {
  name: string;
  gmail: string;
  tiktokUsername: string;
  vipTier: "free" | "plus" | "pro" | "premium";
  referralCode: string;
  followers: number;
  following: number;
}

interface CompletedTask {
  taskId: string;
  completedAt: number;
}

interface AppContextValue {
  isAuthenticated: boolean;
  user: UserProfile | null;
  coins: number;
  completedTasks: CompletedTask[];
  dailyRewardDay: number;
  lastDailyRewardDate: string | null;
  openedTaskAt: Record<string, number>;
  login: (profile: UserProfile) => void;
  logout: () => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  markTaskOpened: (taskId: string) => void;
  markTaskCompleted: (taskId: string) => void;
  isTaskCompleted: (taskId: string) => boolean;
  getTaskOpenTime: (taskId: string) => number | undefined;
  claimDailyReward: () => number | null;
  canClaimDailyReward: () => boolean;
  updateVip: (tier: "free" | "plus" | "pro" | "premium") => void;
  loaded: boolean;
}

const AppContext = createContext<AppContextValue>({} as AppContextValue);

const KEYS = {
  AUTH: "etorika_auth",
  USER: "etorika_user",
  COINS: "etorika_coins",
  TASKS: "etorika_tasks",
  DAILY_DAY: "etorika_daily_day",
  DAILY_DATE: "etorika_daily_date",
};

function generateReferralCode(): string {
  return "ETK" + Math.random().toString(36).substring(2, 7).toUpperCase();
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [coins, setCoins] = useState(50);
  const [completedTasks, setCompletedTasks] = useState<CompletedTask[]>([]);
  const [dailyRewardDay, setDailyRewardDay] = useState(0);
  const [lastDailyRewardDate, setLastDailyRewardDate] = useState<string | null>(null);
  const [openedTaskAt, setOpenedTaskAt] = useState<Record<string, number>>({});

  useEffect(() => {
    (async () => {
      try {
        const [auth, userStr, coinsStr, tasksStr, dayStr, dateStr] =
          await AsyncStorage.multiGet([
            KEYS.AUTH,
            KEYS.USER,
            KEYS.COINS,
            KEYS.TASKS,
            KEYS.DAILY_DAY,
            KEYS.DAILY_DATE,
          ]);
        if (auth[1] === "true") setIsAuthenticated(true);
        if (userStr[1]) setUser(JSON.parse(userStr[1]));
        if (coinsStr[1]) setCoins(Number(coinsStr[1]));
        if (tasksStr[1]) setCompletedTasks(JSON.parse(tasksStr[1]));
        if (dayStr[1]) setDailyRewardDay(Number(dayStr[1]));
        if (dateStr[1]) setLastDailyRewardDate(dateStr[1]);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const login = useCallback((profile: UserProfile) => {
    setIsAuthenticated(true);
    setUser(profile);
    setCoins(50);
    AsyncStorage.multiSet([
      [KEYS.AUTH, "true"],
      [KEYS.USER, JSON.stringify(profile)],
      [KEYS.COINS, "50"],
    ]);
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setUser(null);
    setCoins(50);
    setCompletedTasks([]);
    setDailyRewardDay(0);
    setLastDailyRewardDate(null);
    setOpenedTaskAt({});
    AsyncStorage.multiRemove(Object.values(KEYS));
  }, []);

  const addCoins = useCallback((amount: number) => {
    setCoins((prev) => {
      const next = prev + amount;
      AsyncStorage.setItem(KEYS.COINS, String(next));
      return next;
    });
  }, []);

  const spendCoins = useCallback(
    (amount: number): boolean => {
      if (coins < amount) return false;
      setCoins((prev) => {
        const next = prev - amount;
        AsyncStorage.setItem(KEYS.COINS, String(next));
        return next;
      });
      return true;
    },
    [coins]
  );

  const markTaskOpened = useCallback((taskId: string) => {
    setOpenedTaskAt((prev) => ({ ...prev, [taskId]: Date.now() }));
  }, []);

  const markTaskCompleted = useCallback((taskId: string) => {
    setCompletedTasks((prev) => {
      const next = [...prev, { taskId, completedAt: Date.now() }];
      AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(next));
      return next;
    });
  }, []);

  const isTaskCompleted = useCallback(
    (taskId: string): boolean => {
      const today = new Date().toDateString();
      return completedTasks.some(
        (t) => t.taskId === taskId && new Date(t.completedAt).toDateString() === today
      );
    },
    [completedTasks]
  );

  const getTaskOpenTime = useCallback(
    (taskId: string): number | undefined => openedTaskAt[taskId],
    [openedTaskAt]
  );

  const canClaimDailyReward = useCallback((): boolean => {
    const today = new Date().toDateString();
    return lastDailyRewardDate !== today;
  }, [lastDailyRewardDate]);

  const claimDailyReward = useCallback((): number | null => {
    if (!canClaimDailyReward()) return null;
    const day = dailyRewardDay >= DAILY_REWARDS.length ? 0 : dailyRewardDay;
    const reward = DAILY_REWARDS[day];
    const nextDay = day + 1 >= DAILY_REWARDS.length ? 0 : day + 1;
    const today = new Date().toDateString();
    setDailyRewardDay(nextDay);
    setLastDailyRewardDate(today);
    addCoins(reward);
    AsyncStorage.multiSet([
      [KEYS.DAILY_DAY, String(nextDay)],
      [KEYS.DAILY_DATE, today],
    ]);
    return reward;
  }, [canClaimDailyReward, dailyRewardDay, addCoins]);

  const updateVip = useCallback(
    (tier: "free" | "plus" | "pro" | "premium") => {
      if (!user) return;
      const updated = { ...user, vipTier: tier };
      setUser(updated);
      AsyncStorage.setItem(KEYS.USER, JSON.stringify(updated));
    },
    [user]
  );

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        user,
        coins,
        completedTasks,
        dailyRewardDay,
        lastDailyRewardDate,
        openedTaskAt,
        login,
        logout,
        addCoins,
        spendCoins,
        markTaskOpened,
        markTaskCompleted,
        isTaskCompleted,
        getTaskOpenTime,
        claimDailyReward,
        canClaimDailyReward,
        updateVip,
        loaded,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
