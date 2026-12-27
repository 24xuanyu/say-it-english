import { useEffect, useState } from 'react';
import { AnswersView } from './components/AnswersView';
import { EmergencyKit } from './components/EmergencyKit';
import { HomeView } from './components/HomeView';
import { PracticeView } from './components/PracticeView';
import { ProgressView } from './components/ProgressView';
import { SiteHeader } from './components/SiteHeader';
import {
  DEFAULT_LEVEL_ID,
  getLevel,
  getUnit,
} from './data/curriculum';
import { stopAudio } from './lib/audioPlayer';
import {
  completeUnit,
  createEmptyProgress,
  loadProgress,
  recordSpeaking,
  saveProgress,
  STORAGE_KEY,
  type Progress,
} from './lib/progress';
import type {
  AppView,
  PracticeSession,
  SessionMode,
} from './types';

const HOME_TITLE = '开口说 · Say It — 考研复试与机器人专业英语';
const PROGRESS_TITLE = '我的进步 · 开口说';
const ANSWERS_TITLE = '我的回答 · 开口说';
const LEVEL_STORAGE_KEY = 'say-it-level-v1';

function readSavedLevel(): string {
  try {
    const saved = window.localStorage.getItem(LEVEL_STORAGE_KEY);
    return saved && getLevel(saved) ? saved : DEFAULT_LEVEL_ID;
  } catch {
    return DEFAULT_LEVEL_ID;
  }
}

export function App() {
  const [view, setView] = useState<AppView>('home');
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [kitOpen, setKitOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [selectedLevelId, setSelectedLevelId] = useState(readSavedLevel);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LEVEL_STORAGE_KEY, selectedLevelId);
    } catch {
      // A blocked storage area should not prevent level switching.
    }
  }, [selectedLevelId]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (session) {
      const unit = getUnit(session.unitId);
      document.title = unit ? `${unit.title} · 开口说` : '练习 · 开口说';
    } else {
      document.title =
        view === 'home'
          ? HOME_TITLE
          : view === 'progress'
            ? PROGRESS_TITLE
            : ANSWERS_TITLE;
    }
  }, [view, session]);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'auto' });

  const navigate = (nextView: AppView) => {
    stopAudio();
    setSession(null);
    setView(nextView);
    setNow(new Date());
    scrollTop();
  };

  const startSession = (unitId: string, mode: SessionMode) => {
    stopAudio();
    const unit = getUnit(unitId);
    if (unit) setSelectedLevelId(unit.levelId);
    setSession({
      unitId,
      mode,
      startedAt: Date.now(),
      returnView: view,
    });
    setNow(new Date());
    scrollTop();
  };

  const exitSession = (target: AppView) => {
    stopAudio();
    setSession(null);
    setView(target);
    setNow(new Date());
    scrollTop();
  };

  const handleRecorded = (durationMs: number) => {
    const moment = new Date();
    setProgress((previous) => recordSpeaking(previous, moment, durationMs));
    setNow(moment);
  };

  const handleCompleteSession = (unitId: string, _mode: SessionMode) => {
    const moment = new Date();
    setProgress((previous) => completeUnit(previous, unitId, moment));
    setNow(moment);
  };

  const handleOpenKit = () => {
    stopAudio();
    setKitOpen(true);
  };

  const resetProgress = () => {
    setProgress(createEmptyProgress());
    setNow(new Date());
  };

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setProgress(loadProgress());
        setNow(new Date());
      }
      if (event.key === LEVEL_STORAGE_KEY) setSelectedLevelId(readSavedLevel());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <>
      {!session && (
        <SiteHeader view={view} onNavigate={navigate} onOpenKit={handleOpenKit} />
      )}

      {session ? (
        <PracticeView
          key={`${session.mode}-${session.unitId}-${session.startedAt}`}
          session={session}
          onExit={exitSession}
          onRecorded={handleRecorded}
          onCompleteSession={handleCompleteSession}
          onOpenKit={handleOpenKit}
        />
      ) : view === 'home' ? (
        <HomeView
          progress={progress}
          now={now}
          selectedLevelId={selectedLevelId}
          onSelectLevel={setSelectedLevelId}
          onStartUnit={startSession}
          onOpenKit={handleOpenKit}
        />
      ) : view === 'progress' ? (
        <ProgressView
          progress={progress}
          now={now}
          selectedLevelId={selectedLevelId}
          onSelectLevel={setSelectedLevelId}
          onStartUnit={startSession}
          onReset={resetProgress}
        />
      ) : (
        <AnswersView onRecorded={handleRecorded} />
      )}

      <EmergencyKit open={kitOpen} onClose={() => setKitOpen(false)} />
    </>
  );
}
