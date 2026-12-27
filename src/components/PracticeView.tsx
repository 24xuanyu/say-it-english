import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Clock3,
  Headphones,
  LifeBuoy,
  Lightbulb,
  LoaderCircle,
  Lock,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  Trophy,
} from 'lucide-react';
import {
  getLevel,
  getUnit,
  levels,
} from '../data/curriculum';
import { useRecorder } from '../hooks/useRecorder';
import { stopAudio } from '../lib/audioPlayer';
import {
  challengeAudioUrl,
  phraseAudioUrl,
} from '../lib/audio';
import { formatClock } from '../lib/format';
import type {
  AppView,
  Challenge,
  Level,
  Phrase,
  PracticeSession,
  SessionMode,
  Unit,
} from '../types';
import { AudioButtons } from './AudioButtons';

interface PracticeViewProps {
  session: PracticeSession;
  onExit: (target: AppView) => void;
  onRecorded: (durationMs: number) => void;
  onCompleteSession: (unitId: string, mode: SessionMode) => void;
  onOpenKit: () => void;
}

interface RecordingPanelProps {
  recorder: ReturnType<typeof useRecorder>;
  hasRecordedCurrent: boolean;
}

export function RecordingPanel({
  recorder,
  hasRecordedCurrent,
}: RecordingPanelProps) {
  const {
    status,
    elapsedMs,
    recordingUrl,
    error,
    start,
    stop,
    maxDurationMs,
  } = recorder;
  const isRecording = status === 'recording';
  const isRequesting = status === 'requesting';

  const buttonLabel = isRequesting
    ? '正在请求麦克风权限'
    : isRecording
      ? '结束录音'
      : recordingUrl
        ? '再录一次'
        : '开始录音';

  const caption = isRequesting
    ? '请在浏览器弹窗里点「允许」'
    : isRecording
      ? '点击结束录音'
      : recordingUrl
        ? '再录一次'
        : '点击开始录音';

  return (
    <aside
      className={`record-card ${isRecording ? 'is-recording' : ''}`}
      aria-label="录音练习"
    >
      <div className="record-card__head">
        <div>
          <p className="record-card__eyebrow">
            <Mic size={15} strokeWidth={2.2} aria-hidden="true" />
            换你开口
          </p>
          <h2>录下这一句</h2>
        </div>
        <span className={`record-card__flag ${hasRecordedCurrent ? 'is-done' : ''}`}>
          {hasRecordedCurrent ? (
            <>
              <Check size={13} strokeWidth={2.8} aria-hidden="true" />
              已开口
            </>
          ) : (
            '等你开口'
          )}
        </span>
      </div>

      <div className="record-stage" aria-live="polite">
        {isRecording ? (
          <>
            <div className="wave-bars" aria-hidden="true">
              {Array.from({ length: 27 }, (_, index) => (
                <span
                  key={index}
                  style={{
                    height: `${30 + ((index * 13) % 55)}%`,
                    animationDelay: `${-0.12 * (index % 7)}s`,
                  }}
                />
              ))}
            </div>
            <div className="record-timer">
              <strong>{formatClock(elapsedMs)}</strong>
              <span>正在录音</span>
            </div>
          </>
        ) : recordingUrl ? (
          <>
            <div className="recording-ready">
              <span>
                <CheckCircle2 size={19} strokeWidth={2.4} aria-hidden="true" />
                已经录下来了
              </span>
              <span className="recording-ready__time">{formatClock(elapsedMs)}</span>
            </div>
            <audio
              className="recorded-audio"
              controls
              src={recordingUrl}
              aria-label="我的录音回放"
            />
            <p className="recording-compare">
              再听一遍示范，找找哪里可以更像一点。
            </p>
          </>
        ) : (
          <div className="record-idle">
            <span className="record-idle__icon" aria-hidden="true">
              <Headphones size={30} strokeWidth={1.8} />
            </span>
            <p>
              {isRequesting
                ? '在浏览器弹窗里点「允许」，就能开始录音。'
                : '先听两遍示范，再跟着念 2–3 遍。准备好了，就点下面的按钮。'}
            </p>
          </div>
        )}

        {error && (
          <div className="record-error" role="alert">
            <span>{error}</span>
          </div>
        )}
      </div>

      <div className="mic-zone">
        <button
          type="button"
          className={`mic-button ${isRecording ? 'is-recording' : ''} ${recordingUrl ? 'is-ready' : ''}`}
          onClick={() => {
            if (isRequesting) return;
            if (isRecording) {
              stop();
            } else {
              void start();
            }
          }}
          disabled={isRequesting}
          aria-label={buttonLabel}
          aria-pressed={isRecording}
        >
          {isRequesting ? (
            <LoaderCircle className="spin" size={32} strokeWidth={2} aria-hidden="true" />
          ) : isRecording ? (
            <Square size={26} strokeWidth={2.4} fill="currentColor" aria-hidden="true" />
          ) : recordingUrl ? (
            <RotateCcw size={29} strokeWidth={2.1} aria-hidden="true" />
          ) : (
            <Mic size={32} strokeWidth={2.1} aria-hidden="true" />
          )}
        </button>
        <span className="mic-caption">{caption}</span>
      </div>

      <p className="record-card__foot">
        <Lock size={14} strokeWidth={2.2} aria-hidden="true" />
        最长 {Math.round(maxDurationMs / 1000)} 秒 · 录音不上传，也不会被打分
      </p>
    </aside>
  );
}

interface PhraseContentProps {
  phrase: Phrase;
  stepIndex: number;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

function PhraseContent({ phrase, stepIndex, headingRef }: PhraseContentProps) {
  const lengthClass =
    phrase.text.length >= 58
      ? 'is-long'
      : phrase.text.length >= 38
        ? 'is-medium'
        : '';
  return (
    <>
      <div className="phrase-meta">
        <span className="step-chip">短句 {String(stepIndex + 1).padStart(2, '0')}</span>
        <span className="phrase-meta__hint">先听，再跟读</span>
      </div>
      <h2
        id="practice-step-title"
        ref={headingRef}
        tabIndex={-1}
        className={`phrase-text ${lengthClass}`}
        lang="en"
        aria-label={phrase.text}
      >
        {phrase.chunks.map((chunk, index) => (
          <Fragment key={`${chunk}-${index}`}>
            <span className="phrase-chunk">{chunk}</span>
            {index < phrase.chunks.length - 1 && (
              <span className="phrase-slash" aria-hidden="true">
                /
              </span>
            )}
          </Fragment>
        ))}
      </h2>
      <p className="phrase-meaning">{phrase.meaning}</p>
      <p className="phrase-phonetic">
        <span>音标</span>
        <span lang="en">{phrase.phonetic}</span>
      </p>
      <AudioButtons
        normalSrc={phraseAudioUrl(phrase.id, 'normal')}
        slowSrc={phraseAudioUrl(phrase.id, 'slow')}
        text={phrase.text}
      />
      <div className="tip-box">
        <span className="tip-box__icon" aria-hidden="true">
          <Lightbulb size={20} strokeWidth={2.1} />
        </span>
        <div>
          <h3>发音小提示</h3>
          <p>{phrase.tip}</p>
        </div>
      </div>
    </>
  );
}

interface ChallengeContentProps {
  unit: Unit;
  challenge: Challenge;
  showSample: boolean;
  onShowSample: () => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

function ChallengeContent({
  unit,
  challenge,
  showSample,
  onShowSample,
  headingRef,
}: ChallengeContentProps) {
  return (
    <>
      <div className="phrase-meta">
        <span className="step-chip step-chip--challenge">
          <Sparkles size={14} strokeWidth={2.2} aria-hidden="true" />
          最后一步
        </span>
        <span className="phrase-meta__hint">把学过的用一次</span>
      </div>
      <h2
        id="practice-step-title"
        ref={headingRef}
        tabIndex={-1}
        className="challenge-title"
      >
        换你开口说。
      </h2>
      <p className="challenge-prompt">{challenge.prompt}</p>

      <ol className="challenge-steps">
        {challenge.steps.map((step, index) => (
          <li key={step}>
            <span aria-hidden="true">{index + 1}</span>
            <p>{step}</p>
          </li>
        ))}
      </ol>

      <div className="sample-area">
        {showSample ? (
          <div className="sample-card">
            <div className="sample-card__head">
              <span className="eyebrow">参考回答</span>
              <span>说完再对照，不用一字不差</span>
            </div>
            <p className="sample-card__en" lang="en">
              {challenge.sample}
            </p>
            <p className="sample-card__cn">{challenge.sampleTranslation}</p>
            {challenge.adapt && (
              <p className="sample-card__adapt">
                <Lightbulb size={15} strokeWidth={2.1} aria-hidden="true" />
                <span>{challenge.adapt}</span>
              </p>
            )}
            <AudioButtons
              normalSrc={challengeAudioUrl(unit.id)}
              slowSrc={challengeAudioUrl(unit.id, 'slow')}
              text={challenge.sample}
              tone="compact"
            />
          </div>
        ) : (
          <button type="button" className="sample-toggle" onClick={onShowSample}>
            <span>
              <span className="sample-toggle__mark" aria-hidden="true">
                ?
              </span>
              先说完，再看参考回答
            </span>
            <ChevronDown size={19} strokeWidth={2.2} aria-hidden="true" />
          </button>
        )}
      </div>
    </>
  );
}

interface CompletionProps {
  unit: Unit;
  level: Level;
  mode: SessionMode;
  recordedCount: number;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onBackHome: () => void;
  onViewProgress: () => void;
  onRestart: () => void;
}

function Completion({
  unit,
  level,
  mode,
  recordedCount,
  headingRef,
  onBackHome,
  onViewProgress,
  onRestart,
}: CompletionProps) {
  const didSpeak = recordedCount > 0;
  return (
    <section className="completion" aria-labelledby="completion-title">
      <div className="completion-card">
        <span className="completion-card__scribble" aria-hidden="true">
          say it!
        </span>
        <div className={`completion-card__burst ${didSpeak ? '' : 'is-quiet'}`} aria-hidden="true">
          <span className="completion-card__badge">
            {didSpeak ? (
              <Trophy size={42} strokeWidth={1.9} />
            ) : (
              <Headphones size={42} strokeWidth={1.9} />
            )}
          </span>
        </div>
        <p className="eyebrow">
          {mode === 'review'
            ? `复习完成 · ${level.code} ${level.name}`
            : `${level.code} ${level.name} · 第 ${unit.number} 课完成`}
        </p>
        <h1 id="completion-title" ref={headingRef} tabIndex={-1}>
          {didSpeak
            ? mode === 'review'
              ? '又开口一次，记得更牢了。'
              : '这一课，说下来了。'
            : '先收藏，下次再开口。'}
        </h1>
        <p className="completion-card__copy">
          {didSpeak ? (
            <>
              你完成了《{unit.title}》的 {unit.phrases.length} 句练习
              {recordedCount > 0 ? `，一共开口 ${recordedCount} 次` : ''}。
              <br />
              下一次复习已经帮你记在「今天」页，不用自己算。
            </>
          ) : (
            <>
              这一课已经收进你的学习路径。等方便的时候，打开麦克风，
              <br />
              先从第一句 <span lang="en">{unit.phrases[0].text}</span> 开始。
            </>
          )}
        </p>

        <div className="completion-stats">
          <div>
            <strong>{unit.phrases.length}</strong>
            <span>句口语表达</span>
          </div>
          <div>
            <strong>{recordedCount}</strong>
            <span>次开口录音</span>
          </div>
          <div>
            <strong>1</strong>
            <span>次小小的勇敢</span>
          </div>
        </div>

        <div className="completion-actions">
          <button
            type="button"
            className="button button--primary button--large"
            onClick={onBackHome}
          >
            回到今天
            <ArrowRight size={19} strokeWidth={2.4} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="button button--outline"
            onClick={onViewProgress}
          >
            看看我的进步
          </button>
        </div>
        <button type="button" className="text-button completion-card__again" onClick={onRestart}>
          <RotateCcw size={15} strokeWidth={2.2} aria-hidden="true" />
          再练一遍这一课
        </button>
      </div>
    </section>
  );
}

export function PracticeView({
  session,
  onExit,
  onRecorded,
  onCompleteSession,
  onOpenKit,
}: PracticeViewProps) {
  const unit = getUnit(session.unitId);
  const [stepIndex, setStepIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [recordedCount, setRecordedCount] = useState(0);
  const [recordedSteps, setRecordedSteps] = useState<string[]>([]);
  const [showSample, setShowSample] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const completedRef = useRef(false);

  const phrases = unit?.phrases ?? [];
  const totalSteps = phrases.length + 1;
  const isChallenge = stepIndex >= phrases.length;
  const stepKey = isChallenge ? 'challenge' : (phrases[stepIndex]?.id ?? '');
  const stepKeyRef = useRef(stepKey);
  stepKeyRef.current = stepKey;

  const recorder = useRecorder({
    maxDurationMs: 45000,
    onRecorded: (durationMs) => {
      const key = stepKeyRef.current;
      onRecorded(durationMs);
      setRecordedCount((count) => count + 1);
      setRecordedSteps((previous) =>
        previous.includes(key) ? previous : [...previous, key],
      );
      if (key === 'challenge') setShowSample(true);
    },
  });
  const { clear: clearRecording } = recorder;
  const isRecorderBusy =
    recorder.status === 'recording' || recorder.status === 'requesting';
  const hasRecordedCurrent = recordedSteps.includes(stepKey);

  useEffect(() => {
    stopAudio();
    clearRecording();
    setShowSample(false);
  }, [stepIndex, finished, clearRecording]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [stepIndex, finished]);

  if (!unit) {
    return (
      <div className="practice-shell">
        <main className="practice-missing">
          <h1>没有找到这一课</h1>
          <p>它可能换了名字。回到今天，重新选一课吧。</p>
          <button type="button" className="button button--ink" onClick={() => onExit('home')}>
            回到今天
          </button>
        </main>
      </div>
    );
  }

  const level = getLevel(unit.levelId) ?? levels[0];
  const progressPercent = finished
    ? 100
    : Math.round((stepIndex / totalSteps) * 100);
  const stepCounter = finished
    ? '练习完成'
    : isChallenge
      ? '最后一步 · 换你说'
      : `短句 ${stepIndex + 1} / ${phrases.length}`;

  const finishSession = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteSession(unit.id, session.mode);
    setFinished(true);
  };

  const restartSession = () => {
    completedRef.current = false;
    clearRecording();
    setRecordedCount(0);
    setRecordedSteps([]);
    setShowSample(false);
    setStepIndex(0);
    setFinished(false);
  };

  return (
    <div className="practice-shell">
      <header className="practice-header">
        <div className="practice-header__inner">
          <button
            type="button"
            className="practice-back"
            onClick={() => onExit(session.returnView)}
          >
            <ArrowLeft size={19} strokeWidth={2.3} aria-hidden="true" />
            <span>退出练习</span>
          </button>

          <div className="practice-progress">
            <div className="practice-progress__meta">
              <span>
                {session.mode === 'review'
                  ? `复习 · ${level.code} ${level.name}`
                  : `${level.code} ${level.name}`}{' '}
                · 第 {unit.number} 课 · {unit.title}
              </span>
              <span>{stepCounter}</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="本课练习进度"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
            >
              <span style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          <button
            type="button"
            className="practice-kit"
            onClick={onOpenKit}
            disabled={isRecorderBusy}
            title={isRecorderBusy ? '录音结束后再打开急救包' : undefined}
          >
            <LifeBuoy size={18} strokeWidth={2.1} aria-hidden="true" />
            <span>开口急救包</span>
          </button>
        </div>
      </header>

      <main className="practice-main">
        {finished ? (
          <Completion
            unit={unit}
            level={level}
            mode={session.mode}
            recordedCount={recordedCount}
            headingRef={headingRef}
            onBackHome={() => onExit('home')}
            onViewProgress={() => onExit('progress')}
            onRestart={restartSession}
          />
        ) : (
          <>
            <section className="practice-intro">
              <div>
                <p className="eyebrow">
                  {session.mode === 'review'
                    ? '复习时间'
                    : `${level.code} ${level.name}`}
                  <span className="eyebrow__sep">/</span>
                  <span lang="en">{unit.englishTitle}</span>
                </p>
                <h1>{unit.title}</h1>
              </div>
              <p className="practice-intro__note">
                {session.mode === 'review'
                  ? '不赶时间。先听一遍，再慢慢跟读，把熟悉感找回来。'
                  : `今天只练这 ${unit.phrases.length} 句。先听，再跟着说，最后录下来。`}
              </p>
            </section>

            <section
              className={`practice-card ${isChallenge ? 'is-challenge' : ''}`}
              aria-labelledby="practice-step-title"
            >
              <div className="practice-card__main">
                {isChallenge ? (
                  <ChallengeContent
                    unit={unit}
                    challenge={unit.challenge}
                    showSample={showSample}
                    onShowSample={() => setShowSample(true)}
                    headingRef={headingRef}
                  />
                ) : (
                  phrases[stepIndex] && (
                    <PhraseContent
                      phrase={phrases[stepIndex]}
                      stepIndex={stepIndex}
                      headingRef={headingRef}
                    />
                  )
                )}
              </div>

              <RecordingPanel
                recorder={recorder}
                hasRecordedCurrent={hasRecordedCurrent}
              />
            </section>

            <nav className="practice-nav" aria-label="本句操作">
              {stepIndex > 0 ? (
                <button
                  type="button"
                  className="button button--quiet"
                  onClick={() => setStepIndex((index) => Math.max(0, index - 1))}
                  disabled={isRecorderBusy}
                >
                  <ChevronLeft size={18} strokeWidth={2.3} aria-hidden="true" />
                  上一句
                </button>
              ) : (
                <span className="practice-nav__encouragement">
                  <Clock3 size={16} strokeWidth={2.1} aria-hidden="true" />
                  慢慢来，一句话练顺了再往下走。
                </span>
              )}

              <div className="practice-nav__right">
                {isChallenge ? (
                  <>
                    {recordedCount === 0 && (
                      <span className="practice-nav__hint">先录一句，再完成本课</span>
                    )}
                    <div className="practice-nav__finish">
                      <button
                        type="button"
                        className="button button--primary button--large"
                        onClick={finishSession}
                        disabled={recordedCount === 0 || isRecorderBusy}
                      >
                        完成本课
                        <Check size={19} strokeWidth={2.6} aria-hidden="true" />
                      </button>
                    </div>
                    {recordedCount === 0 && (
                      <button
                        type="button"
                        className="text-button practice-nav__skip"
                        onClick={finishSession}
                        disabled={isRecorderBusy}
                      >
                        没法录音？直接完成
                        <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                      </button>
                    )}
                  </>
                ) : hasRecordedCurrent ? (
                  <button
                    type="button"
                    className="button button--primary button--large"
                    onClick={() => setStepIndex((index) => index + 1)}
                    disabled={isRecorderBusy}
                  >
                    下一句
                    <ArrowRight size={19} strokeWidth={2.4} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="text-button practice-nav__skip"
                    onClick={() => setStepIndex((index) => index + 1)}
                    disabled={isRecorderBusy}
                  >
                    先跳过，下一句
                    <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                  </button>
                )}
              </div>
            </nav>

            <p className="practice-footnote">
              <Lock size={14} strokeWidth={2.2} aria-hidden="true" />
              你的录音只在这台设备的当前页面里，切换句子或离开后会释放。
            </p>
          </>
        )}
      </main>
    </div>
  );
}
