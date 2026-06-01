import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { FoodLogEntry, UserProfile } from "@/types/nutrition";
import { calculateTargets, defaultProfile, isProfileComplete, sumLogs, zeroTargets } from "@/lib/nutrition/nutrition";

interface SavedPlannerData {
  profile: UserProfile;
  isPlanGenerated: boolean;
  logs: FoodLogEntry[];
}

interface StoredAccount {
  phone: string;
  passwordHash: string;
  salt: string;
  savedData: SavedPlannerData;
}

interface AuthUser {
  phone: string;
}

interface AppContextValue {
  profile: UserProfile;
  targets: ReturnType<typeof calculateTargets>;
  isPlanGenerated: boolean;
  logs: FoodLogEntry[];
  totals: ReturnType<typeof sumLogs>;
  currentUser: AuthUser | null;
  authError: string;
  register: (phone: string, password: string) => Promise<boolean>;
  login: (phone: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (profile: UserProfile) => void;
  addLog: (entry: FoodLogEntry) => void;
  clearLogs: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);
const ACCOUNTS_KEY = "ai-diet-planner-accounts-v1";
const SESSION_KEY = "ai-diet-planner-session-v1";
const emptySavedData: SavedPlannerData = {
  profile: defaultProfile,
  isPlanGenerated: false,
  logs: []
};

export function AppProvider({ children }: { children: ReactNode }) {
  const initialState = useMemo(loadInitialState, []);
  const [profile, setProfile] = useState<UserProfile>(initialState.profile);
  const [isPlanGenerated, setIsPlanGenerated] = useState(initialState.isPlanGenerated);
  const [logs, setLogs] = useState<FoodLogEntry[]>(initialState.logs);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(initialState.currentUser);
  const [authError, setAuthError] = useState("");

  const targets = useMemo(() => (isPlanGenerated ? calculateTargets(profile) : zeroTargets), [isPlanGenerated, profile]);
  const totals = useMemo(() => sumLogs(logs), [logs]);

  useEffect(() => {
    if (!currentUser) return;
    updateStoredAccount(currentUser.phone, {
      profile,
      isPlanGenerated,
      logs
    });
  }, [currentUser, profile, isPlanGenerated, logs]);

  async function register(phone: string, password: string) {
    const validationError = validateCredentials(phone, password);
    if (validationError) {
      setAuthError(validationError);
      return false;
    }

    const accounts = readAccounts();
    if (accounts[phone]) {
      setAuthError("这个手机号已经注册，请直接登录。");
      return false;
    }

    const salt = crypto.randomUUID();
    accounts[phone] = {
      phone,
      salt,
      passwordHash: await hashPassword(password, salt),
      savedData: {
        profile,
        isPlanGenerated,
        logs
      }
    };
    writeAccounts(accounts);
    localStorage.setItem(SESSION_KEY, phone);
    setCurrentUser({ phone });
    setAuthError("");
    return true;
  }

  async function login(phone: string, password: string) {
    const validationError = validateCredentials(phone, password);
    if (validationError) {
      setAuthError(validationError);
      return false;
    }

    const account = readAccounts()[phone];
    if (!account) {
      setAuthError("账号不存在，请先注册。");
      return false;
    }

    const passwordHash = await hashPassword(password, account.salt);
    if (passwordHash !== account.passwordHash) {
      setAuthError("手机号或密码不正确。");
      return false;
    }

    applySavedData(account.savedData);
    localStorage.setItem(SESSION_KEY, phone);
    setCurrentUser({ phone });
    setAuthError("");
    return true;
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    setCurrentUser(null);
    setAuthError("");
  }

  function applySavedData(savedData: SavedPlannerData) {
    setProfile(savedData.profile);
    setIsPlanGenerated(savedData.isPlanGenerated);
    setLogs(savedData.logs);
  }

  const value = useMemo<AppContextValue>(
    () => ({
      profile,
      targets,
      isPlanGenerated,
      logs,
      totals,
      currentUser,
      authError,
      register,
      login,
      logout,
      updateProfile: (nextProfile) => {
        setProfile(nextProfile);
        setIsPlanGenerated(isProfileComplete(nextProfile));
      },
      addLog: (entry) => setLogs((current) => [entry, ...current]),
      clearLogs: () => setLogs([])
    }),
    [profile, targets, isPlanGenerated, logs, totals, currentUser, authError]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppData must be used inside AppProvider");
  }
  return context;
}

function loadInitialState(): SavedPlannerData & { currentUser: AuthUser | null } {
  const phone = localStorage.getItem(SESSION_KEY);
  if (!phone) return { ...emptySavedData, currentUser: null };

  const account = readAccounts()[phone];
  if (!account) {
    localStorage.removeItem(SESSION_KEY);
    return { ...emptySavedData, currentUser: null };
  }

  return {
    profile: account.savedData.profile,
    isPlanGenerated: account.savedData.isPlanGenerated,
    logs: account.savedData.logs,
    currentUser: { phone }
  };
}

function readAccounts(): Record<string, StoredAccount> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, StoredAccount>) : {};
  } catch {
    return {};
  }
}

function writeAccounts(accounts: Record<string, StoredAccount>) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function updateStoredAccount(phone: string, savedData: SavedPlannerData) {
  const accounts = readAccounts();
  const account = accounts[phone];
  if (!account) return;
  accounts[phone] = { ...account, savedData };
  writeAccounts(accounts);
}

function validateCredentials(phone: string, password: string) {
  if (!/^1[3-9]\d{9}$/.test(phone)) return "请输入 11 位中国大陆手机号。";
  if (password.length < 8) return "密码至少需要 8 位。";
  if (!/[A-Z]/.test(password)) return "密码至少需要包含 1 个大写字母。";
  return "";
}

async function hashPassword(password: string, salt: string) {
  const payload = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", payload);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
