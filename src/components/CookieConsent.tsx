import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  CONSENT_OPEN_EVENT,
  CONSENT_STORAGE_KEY,
  consentSettings,
  type ConsentPreferences,
} from "@/lib/gtm";

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const CONSENT_DAYS = 180;

function readPreferences(): ConsentPreferences | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;

    // Compatibilidade com a escolha binária armazenada pela versão anterior.
    if (raw === "granted" || raw === "denied") {
      const allowed = raw === "granted";
      return {
        version: 1,
        analytics: allowed,
        advertising: allowed,
        updatedAt: new Date().toISOString(),
        expiresAt: Date.now() + CONSENT_DAYS * 24 * 60 * 60 * 1000,
      };
    }

    const parsed = JSON.parse(raw) as ConsentPreferences;
    if (
      parsed.version !== 1 ||
      typeof parsed.analytics !== "boolean" ||
      typeof parsed.advertising !== "boolean" ||
      typeof parsed.expiresAt !== "number" ||
      parsed.expiresAt <= Date.now()
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const [error, setError] = useState("");
  const regionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = readPreferences();
    if (saved) {
      setAnalytics(saved.analytics);
      setAdvertising(saved.advertising);
      window.gtag?.("consent", "update", consentSettings(saved));
      try {
        window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(saved));
      } catch {
        // A escolha já foi aplicada em memória; o painel continuará disponível para alteração.
      }
    } else {
      setVisible(true);
    }

    const openConsent = () => {
      const current = readPreferences();
      setAnalytics(current?.analytics ?? false);
      setAdvertising(current?.advertising ?? false);
      setCustomizing(true);
      setVisible(true);
      requestAnimationFrame(() => regionRef.current?.focus());
    };

    window.addEventListener(CONSENT_OPEN_EVENT, openConsent);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, openConsent);
  }, []);

  const savePreferences = (nextAnalytics: boolean, nextAdvertising: boolean) => {
    const now = Date.now();
    const preferences: ConsentPreferences = {
      version: 1,
      analytics: nextAnalytics,
      advertising: nextAdvertising,
      updatedAt: new Date(now).toISOString(),
      expiresAt: now + CONSENT_DAYS * 24 * 60 * 60 * 1000,
    };

    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      setError(
        "Não foi possível salvar sua escolha neste navegador. Verifique as configurações de armazenamento e tente novamente.",
      );
      return;
    }

    window.gtag?.("consent", "update", consentSettings(preferences));
    setAnalytics(nextAnalytics);
    setAdvertising(nextAdvertising);
    setError("");
    setVisible(false);
    setCustomizing(false);
  };

  if (!visible) return null;

  return (
    <div
      ref={regionRef}
      role="region"
      aria-label="Preferências de privacidade e cookies"
      aria-live="polite"
      tabIndex={-1}
      className="fixed inset-x-4 bottom-4 z-[60] mx-auto max-w-3xl outline-none"
    >
      <div className="glass flex flex-col gap-4 rounded-xl p-4 shadow-2xl sm:p-5">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Sua privacidade importa
          </h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
            Utilizamos armazenamento necessário para o funcionamento do site. Com sua autorização,
            também podemos permitir tecnologias de análise e publicidade do Google por meio do
            Gerenciador de tags. Você pode aceitar, rejeitar ou configurar essas categorias.
            Consulte a{" "}
            <Link
              to="/politica-de-privacidade"
              className="text-[color:var(--primary-cyan)] underline underline-offset-2"
            >
              Política de Privacidade
            </Link>.
          </p>
        </div>

        {customizing && (
          <div className="space-y-3 rounded-lg border border-[var(--glass-border)] p-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Necessários</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Preferências essenciais para segurança e funcionamento. Sempre ativos.
                </p>
              </div>
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Ativos</span>
            </div>
            <label className="flex items-start justify-between gap-4">
              <span>
                <span className="block text-sm font-medium text-[var(--text-primary)]">
                  Estatísticos
                </span>
                <span className="block text-xs text-[var(--text-secondary)]">
                  Permitem medir visitas e compreender o uso do portal.
                </span>
              </span>
              <input
                type="checkbox"
                checked={analytics}
                onChange={(event) => setAnalytics(event.target.checked)}
                className="mt-1 h-4 w-4 accent-[var(--primary-cyan)]"
              />
            </label>
            <label className="flex items-start justify-between gap-4">
              <span>
                <span className="block text-sm font-medium text-[var(--text-primary)]">
                  Publicidade
                </span>
                <span className="block text-xs text-[var(--text-secondary)]">
                  Permitem armazenamento e utilização de dados para medição e personalização de
                  anúncios.
                </span>
              </span>
              <input
                type="checkbox"
                checked={advertising}
                onChange={(event) => setAdvertising(event.target.checked)}
                className="mt-1 h-4 w-4 accent-[var(--primary-cyan)]"
              />
            </label>
          </div>
        )}

        {error && (
          <p role="alert" className="text-xs text-red-400">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          {!customizing ? (
            <>
              <button
                type="button"
                onClick={() => savePreferences(false, false)}
                className="rounded-md border border-[var(--glass-border)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-cyan)]"
              >
                Rejeitar opcionais
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomizing(true);
                  setAnalytics(false);
                  setAdvertising(false);
                }}
                className="rounded-md border border-[var(--glass-border)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-cyan)]"
              >
                Configurar
              </button>
              <button
                type="button"
                onClick={() => savePreferences(true, true)}
                className="rounded-md bg-[var(--primary-cyan)] px-4 py-2 text-sm font-semibold text-[var(--bg-primary)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-cyan)]"
              >
                Aceitar todos
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setCustomizing(false);
                  setError("");
                }}
                className="rounded-md border border-[var(--glass-border)] px-4 py-2 text-sm font-medium text-[var(--text-primary)]"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={() => savePreferences(analytics, advertising)}
                className="rounded-md bg-[var(--primary-cyan)] px-4 py-2 text-sm font-semibold text-[var(--bg-primary)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary-cyan)]"
              >
                Salvar preferências
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
