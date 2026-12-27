import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Monitor, Moon, Sun } from 'lucide-react';

export type ThemeChoice = 'dark' | 'light' | 'auto';

const OPTIONS: readonly { value: ThemeChoice; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'auto', label: 'Auto' },
];

const THEME_EVENT = 'devatlas:theme-change';

function resolveTheme(choice: ThemeChoice): 'dark' | 'light' {
  if (choice === 'dark' || choice === 'light') return choice;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function readStoredChoice(): ThemeChoice {
  if (typeof window === 'undefined') return 'auto';
  try {
    const raw = window.localStorage.getItem('starlight-theme');
    if (raw === 'dark' || raw === 'light') return raw;
    return 'auto';
  } catch {
    return 'auto';
  }
}

function applyTheme(choice: ThemeChoice, broadcast = true): void {
  if (typeof document === 'undefined') return;
  const resolved = resolveTheme(choice);
  document.documentElement.dataset.theme = resolved;
  try {
    // Matches Starlight's storage convention: '' means follow system preference (auto)
    window.localStorage.setItem('starlight-theme', choice === 'auto' ? '' : choice);
  } catch {
    // ignore blocked storage
  }
  if (broadcast && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<ThemeChoice>(THEME_EVENT, { detail: choice }));
  }
}

function ThemeIcon({ choice, className }: { choice: ThemeChoice; className?: string }) {
  if (choice === 'dark') return <Moon className={className} aria-hidden="true" />;
  if (choice === 'light') return <Sun className={className} aria-hidden="true" />;
  return <Monitor className={className} aria-hidden="true" />;
}

/**
 * Custom animated theme menu dropdown (Dark / Light / Auto) replacing Starlight's
 * native OS <select>. Syncs with localStorage('starlight-theme') and across instances.
 */
export function ThemeMenu() {
  const autoId = useId();
  const triggerId = `${autoId}-trigger`;
  const menuId = `${autoId}-menu`;

  const [choice, setChoice] = useState<ThemeChoice>('auto');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [iconKey, setIconKey] = useState(0);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const stored = readStoredChoice();
    setChoice(stored);
    applyTheme(stored, false);

    const onSync = (ev: Event) => {
      const next = (ev as CustomEvent<ThemeChoice>).detail;
      if (next === 'dark' || next === 'light' || next === 'auto') {
        setChoice(next);
        setIconKey((k) => k + 1);
      }
    };

    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onMediaChange = () => {
      if (readStoredChoice() === 'auto') {
        document.documentElement.dataset.theme = media.matches ? 'dark' : 'light';
      }
    };

    window.addEventListener(THEME_EVENT, onSync);
    media?.addEventListener('change', onMediaChange);
    return () => {
      window.removeEventListener(THEME_EVENT, onSync);
      media?.removeEventListener('change', onMediaChange);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const openMenu = () => {
    const idx = Math.max(0, OPTIONS.findIndex((o) => o.value === choice));
    setActiveIndex(idx);
    setOpen(true);
  };

  const selectAt = (index: number) => {
    const opt = OPTIONS[index];
    if (!opt) return;
    setChoice(opt.value);
    setIconKey((k) => k + 1);
    applyTheme(opt.value, true);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % OPTIONS.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + OPTIONS.length) % OPTIONS.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(OPTIONS.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectAt(activeIndex);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  const currentLabel = OPTIONS.find((o) => o.value === choice)?.label ?? 'Auto';

  return (
    <div className="t-theme-wrap" ref={wrapRef} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className="t-theme-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Color theme: ${currentLabel}`}
        onClick={() => (open ? setOpen(false) : openMenu())}
      >
        <span key={iconKey} className="t-theme-icon-swap">
          <ThemeIcon choice={choice} className="da-icon" />
        </span>
        <span className="t-theme-label">{currentLabel}</span>
        <ChevronDown
          className={`da-icon t-dropdown-chevron ${open ? 'is-open' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul id={menuId} role="menu" aria-labelledby={triggerId} className="t-theme-menu">
          {OPTIONS.map((opt, idx) => {
            const isSelected = opt.value === choice;
            const isActive = idx === activeIndex;
            return (
              <li key={opt.value} role="none" style={{ '--item-i': idx } as React.CSSProperties}>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  className={`t-theme-option ${isSelected ? 'is-selected' : ''} ${isActive ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectAt(idx)}
                >
                  <span className="t-theme-option-left">
                    <ThemeIcon choice={opt.value} className="da-icon t-theme-option-icon" />
                    <span>{opt.label}</span>
                  </span>
                  {isSelected && <Check className="da-icon t-dropdown-check" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
