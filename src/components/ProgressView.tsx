import { useEffect, useRef, useState, type ComponentType } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  Check,
  Flame,
  Lock,
  MessageCircle,
  Mic,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  getLevel,
  getUnitsForLevel,
  levels,
  totalPhrases,
  units,
} from '../data/curriculum';
import {
  getCompletedUnitCount,
  getDueUnits,
  getLearnedPhraseCount,
  getRecentDays,
  getStreak,
  isUnitDue,
  type Progress,
} from '../lib/progress';
import { formatDueLabel, formatDuration, weekdayShort } from '../lib/format';
import type { SessionMode } from '../types';
import { LevelTabs } from './LevelTabs';
import { SiteFooter } from './SiteFooter';

interface ProgressViewProps {
  progress: Progress;
  now: Date;
  selectedLevelId: string;
  onSelectLevel: (levelId: string) => void;
  onStartUnit: (unitId: string, mode: SessionMode) => void;
  onReset: () => void;
}

interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean }>;
  unlocked: boolean;
  tone: 'orange' | 'green' | 'yellow' | 'blue';
}

interface ResetDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const examLevelIds = new Set(
  levels.filter((level) => level.exam).map((level) => level.id),
);
const examUnits = units.filter((unit) => examLevelIds.has(unit.levelId));

function ResetDialog({ open, onClose, onConfirm }: ResetDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="reset-title"
      aria-describedby="reset-description"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      <div className="confirm-dialog__panel">
        <span className="confirm-dialog__icon" aria-hidden="true">
          <Trash2 size={24} strokeWidth={2.1} />
        </span>
        <h2 id="reset-title">要重置学习进度吗？</h2>
        <p id="reset-description">
          连续天数、已学课程、开口次数和复习安排都会清零，而且没法恢复。你的练习音频本来就不会被保存。
        </p>
        <div className="confirm-dialog__actions">
          <button
            type="button"
            className="button button--quiet"
            onClick={() => dialogRef.current?.close()}
          >
            先不重置
          </button>
          <button
            type="button"
            className="button button--danger"
            onClick={() => {
              onConfirm();
              dialogRef.current?.close();
            }}
          >
            <Trash2 size={17} strokeWidth={2.2} aria-hidden="true" />
            确认重置
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function ProgressView({
  progress,
  now,
  selectedLevelId,
  onSelectLevel,
  onStartUnit,
  onReset,
}: ProgressViewProps) {
  const [resetOpen, setResetOpen] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);
  const streak = getStreak(progress.activityDays, now);
  const completedCount = getCompletedUnitCount(progress);
  const learned = getLearnedPhraseCount(progress, units);
  const dueCount = getDueUnits(progress, units, now).length;
  const recentDays = getRecentDays(progress.activityDays, now, 7);
  const activeThisWeek = recentDays.filter((day) => day.active).length;
  const selectedLevel = getLevel(selectedLevelId) ?? levels[0];
  const levelUnits = getUnitsForLevel(selectedLevel.id);
  const completedInLevel = levelUnits.filter(
    (unit) => progress.completedUnits[unit.id],
  ).length;
  const examCompletedCount = examUnits.filter(
    (unit) => progress.completedUnits[unit.id],
  ).length;

  useEffect(() => {
    if (!resetNotice) return;
    const timer = window.setTimeout(() => setResetNotice(false), 3200);
    return () => window.clearTimeout(timer);
  }, [resetNotice]);

  const badges: BadgeDefinition[] = [
    {
      id: 'first-sound',
      title: '第一声',
      description: '完成第一次录音',
      icon: Mic,
      unlocked: progress.recordingCount >= 1,
      tone: 'orange',
    },
    {
      id: 'three-days',
      title: '坚持三天',
      description: '连续开口 3 天',
      icon: Flame,
      unlocked: streak >= 3,
      tone: 'yellow',
    },
    {
      id: 'interview-start',
      title: '复试起步',
      description: '完成任意 1 个复试课程',
      icon: MessageCircle,
      unlocked: examCompletedCount >= 1,
      tone: 'green',
    },
    {
      id: 'interview-finish',
      title: '复试通关',
      description: `完成全部 ${examUnits.length} 个复试课程`,
      icon: Award,
      unlocked: examCompletedCount >= examUnits.length,
      tone: 'blue',
    },
  ];

  const stats = [
    {
      label: '连续开口',
      value: streak,
      suffix: '天',
      icon: Flame,
      tone: 'orange',
      note: streak > 0 ? '今天也开口了，真不错' : '今天开口一句，就算开始',
    },
    {
      label: '学完短句',
      value: learned,
      suffix: `/ ${totalPhrases} 句`,
      icon: BookOpen,
      tone: 'green',
      note: `已完成 ${completedCount} / ${units.length} 课`,
    },
    {
      label: '累计开口',
      value: progress.recordingCount,
      suffix: '次',
      icon: Mic,
      tone: 'yellow',
      note: `录音共 ${formatDuration(progress.totalRecordingMs)}`,
    },
    {
      label: '待复习',
      value: dueCount,
      suffix: '课',
      icon: RotateCcw,
      tone: 'blue',
      note: dueCount > 0 ? '趁热再开口一次吧' : '暂时没有到期的复习',
    },
  ];

  return (
    <>
      <main className="page progress-page">
        <section className="progress-hero" aria-labelledby="progress-title">
          <div className="progress-hero__copy">
            <p className="eyebrow">我的进步</p>
            <h1 id="progress-title">
              每一次开口，
              <br />
              <span>都算数。</span>
            </h1>
            <p>
              这里没有分数，也不和别人比较。
              <br />
              只记录你愿意开口的每一次。
            </p>
          </div>
          <div className="progress-hero__stamp" aria-hidden="true">
            <svg viewBox="0 0 140 140" width="140" height="140">
              <defs>
                <path
                  id="stamp-circle"
                  d="M70,70 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0"
                />
              </defs>
              <text>
                <textPath href="#stamp-circle" startOffset="0%">
                  KEEP GOING · SAY IT OUT LOUD ·
                </textPath>
              </text>
              <path
                d="M48 72c7-12 14-12 21 0s14 12 21 0"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </section>

        <section className="stats-grid" aria-label="学习概览">
          {stats.map(({ label, value, suffix, icon: Icon, tone, note }) => (
            <article key={label} className={`stat-card stat-card--${tone}`}>
              <div className="stat-card__top">
                <span className="stat-card__label">{label}</span>
                <span className="stat-card__icon" aria-hidden="true">
                  <Icon size={21} strokeWidth={2} />
                </span>
              </div>
              <p className="stat-card__value">
                <strong>{value}</strong>
                <span>{suffix}</span>
              </p>
              <p className="stat-card__note">{note}</p>
            </article>
          ))}
        </section>

        <div className="insight-grid">
          <section className="panel week-panel" aria-labelledby="week-title">
            <div className="panel__head">
              <div>
                <p className="eyebrow">最近 7 天</p>
                <h2 id="week-title">开口足迹</h2>
              </div>
              <span className="panel__badge">
                <Sparkles size={15} strokeWidth={2.2} aria-hidden="true" />
                已开口 {activeThisWeek} 天
              </span>
            </div>
            <div className="week-row" role="list" aria-label="最近七天的开口记录">
              {recentDays.map((day) => (
                <div
                  key={day.key}
                  role="listitem"
                  className={`week-day ${day.active ? 'is-active' : ''} ${day.isToday ? 'is-today' : ''}`}
                  aria-label={`${day.date.getMonth() + 1} 月 ${day.dayOfMonth} 日，${day.active ? '已开口' : '还没开口'}${day.isToday ? '，今天' : ''}`}
                >
                  <span className="week-day__weekday">{weekdayShort(day.weekdayIndex)}</span>
                  <span className="week-day__circle">
                    {day.active ? (
                      <Check size={19} strokeWidth={2.8} aria-hidden="true" />
                    ) : (
                      day.dayOfMonth
                    )}
                  </span>
                  <span className="week-day__today">{day.isToday ? '今天' : '\u00a0'}</span>
                </div>
              ))}
            </div>
            <p className="week-panel__note">
              {activeThisWeek > 0
                ? '不用每天都做到满分。哪怕只开口一句，这一天就算数。'
                : '还没有记录也没关系。打开麦克风，说一句就会点亮今天。'}
            </p>
          </section>

          <section className="panel badges-panel" aria-labelledby="badges-title">
            <div className="panel__head">
              <div>
                <p className="eyebrow">小小里程碑</p>
                <h2 id="badges-title">勇气徽章</h2>
              </div>
              <span className="panel__count">
                {badges.filter((badge) => badge.unlocked).length} / {badges.length}
              </span>
            </div>
            <div className="badge-grid">
              {badges.map(({ id, title, description, icon: Icon, unlocked, tone }) => (
                <article
                  key={id}
                  className={`badge-card badge-card--${tone} ${unlocked ? 'is-unlocked' : 'is-locked'}`}
                  aria-label={`${title}，${description}，${unlocked ? '已点亮' : '未点亮'}`}
                >
                  <span className="badge-card__icon" aria-hidden="true">
                    <Icon size={23} strokeWidth={2} />
                    {!unlocked && (
                      <span className="badge-card__lock">
                        <Lock size={11} strokeWidth={2.6} />
                      </span>
                    )}
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        <section className="panel units-panel" aria-labelledby="units-title">
          <div className="panel__head panel__head--wrap">
            <div>
              <p className="eyebrow">等级课程进度</p>
              <h2 id="units-title">按等级，一级一级往上走</h2>
            </div>
            <p className="panel__aside">
              完成一课后，会在 1、3、7、14、30 天后提醒复习。
              <br />
              重练一次也算复习，间隔会往后延。
            </p>
          </div>
          <LevelTabs
            selectedLevelId={selectedLevel.id}
            onSelect={onSelectLevel}
            progress={progress}
            now={now}
          />
          <div className="progress-level-summary">
            <p>
              <strong>
                {selectedLevel.code} · {selectedLevel.name}
              </strong>
              <span>{selectedLevel.tagline}</span>
            </p>
            <span>
              已完成 {completedInLevel} / {levelUnits.length} 课
            </span>
          </div>
          <ol className="progress-unit-list">
            {levelUnits.map((unit) => {
              const record = progress.completedUnits[unit.id];
              const completed = Boolean(record);
              const due = isUnitDue(record, now);
              return (
                <li key={unit.id} className={`progress-unit ${completed ? 'is-done' : ''}`}>
                  <span className="progress-unit__number" aria-hidden="true">
                    {unit.number}
                  </span>
                  <div className="progress-unit__main">
                    <div className="progress-unit__title">
                      <h3>{unit.title}</h3>
                      <span lang="en">{unit.englishTitle}</span>
                    </div>
                    <div className="progress-unit__bar">
                      <div className="progress-track progress-track--light">
                        <span style={{ width: completed ? '100%' : '0%' }} />
                      </div>
                      <span>
                        {completed
                          ? `${unit.phrases.length} / ${unit.phrases.length} 句已学完`
                          : `${unit.phrases.length} 句 · 还没开始`}
                      </span>
                    </div>
                  </div>
                  <div className="progress-unit__side">
                    <span className={`progress-unit__review ${completed && due ? 'is-due' : ''}`}>
                      <CalendarDays size={15} strokeWidth={2.1} aria-hidden="true" />
                      {completed && record
                        ? due
                          ? '今天该复习'
                          : `下次复习：${formatDueLabel(record.nextReviewAt, now)}`
                        : '完成一课后安排复习'}
                    </span>
                    <button
                      type="button"
                      className={`button button--small ${completed ? 'button--outline' : 'button--ink'}`}
                      onClick={() => onStartUnit(unit.id, completed ? 'review' : 'lesson')}
                    >
                      {completed ? (due ? '去复习' : '再练一次') : '开始练习'}
                      <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="panel data-panel" aria-labelledby="data-title">
          <div className="data-panel__icon" aria-hidden="true">
            <ShieldCheck size={26} strokeWidth={2} />
          </div>
          <div className="data-panel__copy">
            <p className="eyebrow">关于你的数据</p>
            <h2 id="data-title">只属于你的练习记录</h2>
            <p>
              没有账号，没有排行榜。录音只在当前页面里回放，切换句子或离开后自动释放；
              学习进度保存在这台设备的浏览器里，不会上传到服务器。
            </p>
            <p className="data-panel__saved">
              <TrendingUp size={15} strokeWidth={2.2} aria-hidden="true" />
              换浏览器或清除站点数据后，进度不会跟着走。
            </p>
          </div>
          <div className="data-panel__actions">
            <button
              type="button"
              className="button button--ghost-danger button--small"
              onClick={() => setResetOpen(true)}
            >
              <Trash2 size={16} strokeWidth={2.2} aria-hidden="true" />
              重置学习进度
            </button>
            <span className="data-panel__notice" role="status">
              {resetNotice ? '学习记录已重置。' : ''}
            </span>
          </div>
        </section>
      </main>
      <SiteFooter />
      <ResetDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          onReset();
          setResetNotice(true);
        }}
      />
    </>
  );
}
