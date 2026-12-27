import { useEffect, useId, useRef, useState } from 'react';
import {
  BookOpen,
  Brain,
  ChevronDown,
  Cpu,
  FolderGit2,
  GitBranch,
  GitPullRequest,
  Globe,
  Layers,
  MessageSquare,
  Terminal,
  TrendingUp,
  Wrench,
} from 'lucide-react';

type MenuKey = 'docs' | 'practice' | null;

const DOC_ITEMS = [
  {
    href: '/mindset/problem-solving/',
    title: 'Developer Mindset',
    meta: '3 lessons · Problem solving, debugging & docs',
    icon: Brain,
  },
  {
    href: '/developer-tools/terminal/',
    title: 'Developer Tools',
    meta: '4 lessons · Terminal, Linux, editors & lockfiles',
    icon: Wrench,
  },
  {
    href: '/git-github/pull-requests/',
    title: 'Git & GitHub',
    meta: '4 lessons · Basics, branches, PRs & reviews',
    icon: GitBranch,
  },
  {
    href: '/open-source/contributing/',
    title: 'Open Source',
    meta: '3 lessons · Discovery, guides & maintaining',
    icon: Globe,
  },
  {
    href: '/technology-stacks/architecture/',
    title: 'Stacks & Engineering',
    meta: '4 lessons · Architecture, testing, CI/CD & deploy',
    icon: Layers,
  },
  {
    href: '/ai/mcp/',
    title: 'AI & MCP Engineering',
    meta: '2 lessons · Coding agents & MCP tool calls',
    icon: Cpu,
  },
] as const;

const PRACTICE_ITEMS = [
  {
    href: '/practice/first-pr/',
    title: 'First PR Lab',
    meta: 'Draft, check & compare Issue #17 revisions',
    icon: GitPullRequest,
  },
  {
    href: '/practice/simulator/',
    title: 'Engineering Simulator',
    meta: '4 incident, CI/CD, Git & AI-review scenarios',
    icon: Terminal,
  },
  {
    href: '/explorer/',
    title: 'Public Repo Explorer',
    meta: 'Inspect root files, README & CONTRIBUTING.md',
    icon: FolderGit2,
  },
  {
    href: '/progress/',
    title: 'Progress Tracker',
    meta: 'Track completed lessons & simulator checks',
    icon: TrendingUp,
  },
] as const;

/**
 * Animated desktop header menu dropdowns (transitions.dev origin-aware reveal,
 * staggered items, rotating chevrons, click-outside & Escape handling).
 */
export function LandingNavMenus() {
  const docsMenuId = useId();
  const practiceMenuId = useId();
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenu]);

  const toggle = (key: Exclude<MenuKey, null>) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  return (
    <nav className="da-lp-nav-links" aria-label="Primary" ref={navRef}>
      <a href="#how-developers-think" onClick={() => setOpenMenu(null)}>
        How devs think
      </a>

      <div className="t-nav-drop">
        <button
          type="button"
          className="t-nav-trigger"
          aria-expanded={openMenu === 'docs'}
          aria-controls={docsMenuId}
          aria-haspopup="menu"
          onClick={() => toggle('docs')}
        >
          <BookOpen className="da-icon" aria-hidden="true" />
          <span>Docs</span>
          <ChevronDown
            className={`da-icon t-dropdown-chevron ${openMenu === 'docs' ? 'is-open' : ''}`}
            aria-hidden="true"
          />
        </button>

        {openMenu === 'docs' && (
          <div id={docsMenuId} role="menu" className="t-nav-popover t-nav-popover-wide">
            <ul className="t-nav-list t-nav-list-2col">
              {DOC_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <li key={item.href} role="none" style={{ '--item-i': idx } as React.CSSProperties}>
                    <a
                      href={item.href}
                      role="menuitem"
                      className="t-nav-item"
                      onClick={() => setOpenMenu(null)}
                    >
                      <span className="t-nav-item-icon">
                        <Icon className="da-icon" aria-hidden="true" />
                      </span>
                      <span className="t-nav-item-copy">
                        <strong>{item.title}</strong>
                        <span>{item.meta}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <div className="t-nav-popover-foot">
              <a href="#curriculum" onClick={() => setOpenMenu(null)}>
                View all 20 lessons on this page
              </a>
            </div>
          </div>
        )}
      </div>

      <div className="t-nav-drop">
        <button
          type="button"
          className="t-nav-trigger"
          aria-expanded={openMenu === 'practice'}
          aria-controls={practiceMenuId}
          aria-haspopup="menu"
          onClick={() => toggle('practice')}
        >
          <Terminal className="da-icon" aria-hidden="true" />
          <span>Practice</span>
          <ChevronDown
            className={`da-icon t-dropdown-chevron ${openMenu === 'practice' ? 'is-open' : ''}`}
            aria-hidden="true"
          />
        </button>

        {openMenu === 'practice' && (
          <div id={practiceMenuId} role="menu" className="t-nav-popover">
            <ul className="t-nav-list">
              {PRACTICE_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <li key={item.href} role="none" style={{ '--item-i': idx } as React.CSSProperties}>
                    <a
                      href={item.href}
                      role="menuitem"
                      className="t-nav-item"
                      onClick={() => setOpenMenu(null)}
                    >
                      <span className="t-nav-item-icon">
                        <Icon className="da-icon" aria-hidden="true" />
                      </span>
                      <span className="t-nav-item-copy">
                        <strong>{item.title}</strong>
                        <span>{item.meta}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <a href="/mentor/" onClick={() => setOpenMenu(null)}>
        <MessageSquare className="da-icon" aria-hidden="true" />
        <span>Mentor</span>
      </a>
    </nav>
  );
}
