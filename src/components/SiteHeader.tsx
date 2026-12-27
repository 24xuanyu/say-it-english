import { LifeBuoy } from 'lucide-react';
import type { AppView } from '../types';
import { LogoMark } from './LogoMark';

interface SiteHeaderProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
  onOpenKit: () => void;
}

export function SiteHeader({ view, onNavigate, onOpenKit }: SiteHeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <button
          type="button"
          className="brand"
          onClick={() => onNavigate('home')}
        >
          <LogoMark size={44} />
          <span className="brand__text">
            <span className="brand__cn">开口说</span>
            <span className="brand__en">SAY IT</span>
          </span>
        </button>

        <nav className="main-nav" aria-label="主导航">
          <button
            type="button"
            className={`nav-pill ${view === 'home' ? 'is-active' : ''}`}
            aria-current={view === 'home' ? 'page' : undefined}
            onClick={() => onNavigate('home')}
          >
            今天
          </button>
          <button
            type="button"
            className={`nav-pill ${view === 'progress' ? 'is-active' : ''}`}
            aria-current={view === 'progress' ? 'page' : undefined}
            onClick={() => onNavigate('progress')}
          >
            我的进步
          </button>
          <button
            type="button"
            className={`nav-pill ${view === 'answers' ? 'is-active' : ''}`}
            aria-current={view === 'answers' ? 'page' : undefined}
            onClick={() => onNavigate('answers')}
          >
            我的回答
          </button>
        </nav>

        <button type="button" className="kit-button" onClick={onOpenKit}>
          <LifeBuoy size={18} strokeWidth={2.2} aria-hidden="true" />
          <span>开口急救包</span>
          <span className="kit-count" aria-label="4 句救场短句">
            4
          </span>
        </button>
      </div>
    </header>
  );
}
