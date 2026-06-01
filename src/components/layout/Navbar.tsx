import { Activity, BarChart3, CalendarDays, ClipboardPenLine, LibraryBig, LogOut, ShieldCheck, Sparkles, UserRound, X } from "lucide-react";
import type { ElementType } from "react";
import { FormEvent, useState } from "react";
import { useAppData } from "@/app/AppProvider";
import type { PageKey } from "@/types/nutrition";

interface NavbarProps {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
}

const navItems: Array<{ key: PageKey; label: string; icon: ElementType }> = [
  { key: "dashboard", label: "仪表盘", icon: BarChart3 },
  { key: "profile", label: "资料", icon: UserRound },
  { key: "log", label: "记录", icon: ClipboardPenLine },
  { key: "recommendation", label: "推荐", icon: Sparkles },
  { key: "library", label: "食材库", icon: LibraryBig },
  { key: "cycle", label: "每日计划", icon: CalendarDays }
];

export default function Navbar({ activePage, onNavigate }: NavbarProps) {
  const { currentUser, logout } = useAppData();
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-white/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <button
          className="flex items-center gap-3 text-left"
          onClick={() => onNavigate("dashboard")}
          aria-label="返回仪表盘"
        >
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-ink text-white shadow-soft">
            <Activity size={22} />
          </span>
          <span>
            <span className="block text-base font-black text-ink sm:text-lg">AI 减脂饮食规划</span>
            <span className="block text-xs font-medium text-slate-500">营养缺口追踪 · 下一餐智能建议</span>
          </span>
        </button>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <nav className="scrollbar-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:pb-0" aria-label="主导航">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => onNavigate(item.key)}
                  className={`flex min-w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-mint text-white shadow-soft"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-ink"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon size={17} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {currentUser ? (
            <div className="flex min-w-fit items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-bold text-ink shadow-soft ring-1 ring-slate-200">
              <ShieldCheck className="text-mint" size={16} />
              <span>{maskPhone(currentUser.phone)}</span>
              <button
                type="button"
                onClick={logout}
                className="ml-1 grid h-7 w-7 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-ink"
                aria-label="退出登录"
                title="退出登录"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="flex min-w-fit items-center justify-center gap-2 rounded-lg bg-ink px-3 py-2 text-sm font-black text-white shadow-soft transition hover:bg-slate-800"
            >
              <UserRound size={17} />
              登录 / 注册
            </button>
          )}
        </div>
      </div>
      {authOpen ? <AuthModal onClose={() => setAuthOpen(false)} /> : null}
    </header>
  );
}

function AuthModal({ onClose }: { onClose: () => void }) {
  const { authError, login, register } = useAppData();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLocalError("");
    setIsSubmitting(true);
    const success = mode === "login" ? await login(phone.trim(), password) : await register(phone.trim(), password);
    setIsSubmitting(false);
    if (success) onClose();
  }

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setLocalError("");
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/45 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-soft">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-aqua">Account</p>
            <h2 className="mt-1 text-2xl font-black text-ink">{mode === "login" ? "登录账号" : "注册账号"}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">登录后会按手机号自动保存资料、计划和饮食记录。</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-ink"
            aria-label="关闭登录弹窗"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`rounded-lg px-3 py-2 text-sm font-black transition ${mode === "login" ? "bg-white text-ink shadow-soft" : "text-slate-500"}`}
          >
            登录
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`rounded-lg px-3 py-2 text-sm font-black transition ${mode === "register" ? "bg-white text-ink shadow-soft" : "text-slate-500"}`}
          >
            注册
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-black text-ink">手机号</span>
            <input
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="请输入 11 位手机号"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-ink"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-black text-ink">密码</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="至少 8 位，包含 1 个大写字母"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-ink"
            />
          </label>

          <p className="text-xs leading-5 text-slate-500">
            当前版本为前端原型账号存档，数据保存在本浏览器；正式上线跨设备账号需要接入数据库和服务端认证。
          </p>

          {localError || authError ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-bold text-rosewood">{localError || authError}</p> : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-mint px-5 py-3 text-sm font-black text-white shadow-soft transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <ShieldCheck size={18} />
            {isSubmitting ? "处理中..." : mode === "login" ? "登录并读取存档" : "注册并保存当前内容"}
          </button>
        </form>
      </div>
    </div>
  );
}

function maskPhone(phone: string) {
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
}
