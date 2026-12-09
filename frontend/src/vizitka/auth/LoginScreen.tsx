import React, { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { BACKEND_URL, apiError, http } from "../api/client";
import { useAuth } from "./AuthContext";
import { Field } from "../components/Field";

const OAUTH_ERRORS: Record<string, string> = {
  cancelled: "Вход отменён",
  state: "Сессия входа устарела, попробуйте ещё раз",
  token: "Провайдер не подтвердил вход",
  profile: "Не удалось получить профиль",
};

const OAuthButtons = () => {
  const [providers, setProviders] = useState({ yandex: false, vk: false });
  useEffect(() => {
    http.get("/auth/providers").then((r) => setProviders(r.data)).catch(() => undefined);
  }, []);
  const btn = "flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors";
  const items = [
    { key: "yandex" as const, label: "Войти с Яндекс ID", cls: "border-stone-200 hover:bg-[#fff1ec]", mark: "Я", markCls: "bg-[#fc3f1d]" },
    { key: "vk" as const, label: "Войти с VK ID", cls: "border-stone-200 hover:bg-[#eef4ff]", mark: "VK", markCls: "bg-[#0077ff]" },
  ];
  return (
    <div className="space-y-2">
      {items.map((p) =>
        providers[p.key] ? (
          <a key={p.key} data-testid={`login-${p.key}-button`} href={`${BACKEND_URL}/api/auth/${p.key}/start`} className={`${btn} ${p.cls}`}>
            <span className={`grid h-5 w-5 place-items-center rounded text-[9px] font-bold text-white ${p.markCls}`}>{p.mark}</span> {p.label}
          </a>
        ) : (
          <button key={p.key} data-testid={`login-${p.key}-button`} disabled className={`${btn} cursor-not-allowed border-stone-200 text-stone-400`}>
            <span className="grid h-5 w-5 place-items-center rounded bg-stone-300 text-[9px] font-bold text-white">{p.mark}</span> {p.label}
            <span className="text-xs">· скоро</span>
          </button>
        )
      )}
    </div>
  );
};

export default function LoginScreen() {
  const { user, loading, login } = useAuth();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(OAUTH_ERRORS[params.get("auth_error") ?? ""] ?? "");

  if (!loading && user) return <Navigate to="/" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password, mode);
    } catch (err) {
      setError(apiError(err, "Не удалось войти"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-[#f3f2ee] px-4 py-10 font-body">
      <div data-testid="login-screen" className="w-full max-w-sm">
        <div className="mb-8">
          <div className="font-display text-2xl font-semibold text-stone-900">Визитки БФР</div>
          <p className="mt-2 text-sm text-stone-500">Конструктор страниц-визиток для хозяев квартир.</p>
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
          <div className="grid grid-cols-2 rounded-full bg-stone-100 p-1 text-sm font-medium">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                data-testid={`login-tab-${m}`}
                onClick={() => setMode(m)}
                className={`rounded-full py-1.5 transition-colors ${mode === m ? "bg-white text-stone-900 shadow-sm" : "text-stone-500"}`}
              >
                {m === "login" ? "Вход" : "Регистрация"}
              </button>
            ))}
          </div>
          <Field label="Email" testId="login-email-input" value={email} onChange={setEmail} placeholder="you@example.com" />
          <Field label="Пароль" type="password" testId="login-password-input" value={password} onChange={setPassword} placeholder="Минимум 8 символов" />
          {error && <p data-testid="login-error" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button
            data-testid="login-submit-button"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "Войти" : "Зарегистрироваться"}
          </button>
          <div className="flex items-center gap-3 text-xs text-stone-400">
            <span className="h-px flex-1 bg-stone-200" /> или <span className="h-px flex-1 bg-stone-200" />
          </div>
          <OAuthButtons />
        </form>
      </div>
    </div>
  );
}
