import {
  ArrowRight,
  AudioLines,
  Check,
  CheckCircle2,
  Flame,
  Headphones,
  LifeBuoy,
  Mic,
  Sparkles,
} from 'lucide-react';
import {
  getDueUnits,
  getLearnedPhraseCount,
  getStreak,
  getTodayRecordingCount,
  isUnitDue,
  type Progress,
} from '../lib/progress';
import { phraseAudioUrl } from '../lib/audio';
import { formatChineseDate, getGreeting } from '../lib/format';
import {
  getLevel,
  getLevelForUnit,
  getUnitsForLevel,
  levels,
  totalPhrases,
  units,
} from '../data/curriculum';
import type { SessionMode } from '../types';
import { AudioButtons } from './AudioButtons';
import { LevelTabs } from './LevelTabs';
import { SiteFooter } from './SiteFooter';

interface HomeViewProps {
  progress: Progress;
  now: Date;
  selectedLevelId: string;
  onSelectLevel: (levelId: string) => void;
  onStartUnit: (unitId: string, mode: SessionMode) => void;
  onOpenKit: () => void;
}

const METHOD_STEPS = [
  {
    number: '01',
    icon: Headphones,
    title: '先听一句',
    copy: '点「慢速示范」，听清节奏。不用急着懂每个词，先让耳朵熟悉这句话。',
  },
  {
    number: '02',
    icon: AudioLines,
    title: '跟着说三遍',
    copy: '听完停一拍，照着语块念出来。第一遍求完整，第二遍放慢，第三遍带上语气。',
  },
  {
    number: '03',
    icon: Mic,
    title: '录下来回听',
    copy: '这里不打分。回听时只找一个小进步：这一次，是不是比刚才更顺了？',
  },
] as const;

const UNIT_ACCENTS = ['orange', 'green', 'blue', 'yellow', 'rose', 'violet'] as const;

export function HomeView({
  progress,
  now,
  selectedLevelId,
  onSelectLevel,
  onStartUnit,
  onOpenKit,
}: HomeViewProps) {
  const selectedLevel = getLevel(selectedLevelId) ?? levels[0];
  const levelUnits = getUnitsForLevel(selectedLevel.id);
  const dueUnits = getDueUnits(progress, units, now);
  const dueInLevel = dueUnits.filter((unit) => unit.levelId === selectedLevel.id);
  const nextIncomplete = levelUnits.find((unit) => !progress.completedUnits[unit.id]);
  const completedInLevel = levelUnits.filter(
    (unit) => progress.completedUnits[unit.id],
  ).length;
  const primaryUnit = dueInLevel[0] ?? nextIncomplete ?? levelUnits[0];
  const primaryMode: SessionMode =
    dueInLevel.length > 0 || progress.completedUnits[primaryUnit.id] ? 'review' : 'lesson';
  const primaryLabel =
    dueInLevel.length > 0
      ? `复习第 ${primaryUnit.number} 课`
      : nextIncomplete
        ? completedInLevel === 0
          ? '开始今天 10 分钟'
          : `继续第 ${primaryUnit.number} 课`
        : `再练第 ${primaryUnit.number} 课`;
  const dueLevel = dueUnits[0] ? getLevelForUnit(dueUnits[0]) : undefined;

  const streak = getStreak(progress.activityDays, now);
  const learned = getLearnedPhraseCount(progress, units);
  const todayCount = getTodayRecordingCount(progress, now);
  const todayPhrase = primaryUnit.phrases[0];
  const todayPhraseSize =
    todayPhrase.text.length >= 56
      ? 'is-long'
      : todayPhrase.text.length >= 38
        ? 'is-medium'
        : '';

  return (
    <>
      <main className="page home-page">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__glow" aria-hidden="true" />
          <div className="hero__copy">
            <p className="eyebrow eyebrow--light">
              <span>{getGreeting(now)}</span>
              <span className="eyebrow__dot" aria-hidden="true" />
              <span>{formatChineseDate(now)}</span>
            </p>
            <h1 id="hero-title" className="hero__title">
              别怕说错，
              <br />
              <span className="hero__title-accent">先开口。</span>
            </h1>
            <p className="hero__lead">
              从四级基础到考研复试：先练自我介绍、读研动机和研究计划，再用英语讲清自动控制、嵌入式与机器人。
              每天 10 分钟，听一句、跟一句、录一句。
            </p>
            <p className="hero__level">
              <span className="hero__level-label">当前等级</span>
              <strong>
                <span className="hero__level-code">{selectedLevel.code}</span>
                {selectedLevel.name}
              </strong>
              <span className="hero__level-tagline">{selectedLevel.tagline}</span>
            </p>
            <div className="hero__actions">
              <button
                type="button"
                className="button button--butter button--large"
                onClick={() => onStartUnit(primaryUnit.id, primaryMode)}
              >
                {primaryLabel}
                <ArrowRight size={20} strokeWidth={2.4} aria-hidden="true" />
              </button>
              <button type="button" className="button button--ghost-light" onClick={onOpenKit}>
                <LifeBuoy size={19} strokeWidth={2.1} aria-hidden="true" />
                卡住了？打开急救包
              </button>
            </div>
            <dl className="hero__stats" aria-label="我的开口记录">
              <div>
                <dt>
                  <Flame size={16} strokeWidth={2.3} aria-hidden="true" />
                  连续开口
                </dt>
                <dd>
                  <strong>{streak}</strong>
                  <span>天</span>
                </dd>
              </div>
              <div>
                <dt>学完短句</dt>
                <dd>
                  <strong>{learned}</strong>
                  <span>/ {totalPhrases} 句</span>
                </dd>
              </div>
              <div>
                <dt>今天已开口</dt>
                <dd>
                  <strong>{todayCount}</strong>
                  <span>次</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="hero__art" aria-label="今日开口句">
            <div className="hero__ring" aria-hidden="true" />
            <span className="hero__note hero__note--one" aria-hidden="true">
              say it
              <br />
              out loud
            </span>
            <span className="hero__note hero__note--two" aria-hidden="true">
              one
              <br />
              small step
            </span>
            <article className="today-card">
              <div className="today-card__tilt" aria-hidden="true" />
              <header className="today-card__top">
                <span className="today-card__label">
                  <Sparkles size={15} strokeWidth={2.2} aria-hidden="true" />
                  今日开口句
                </span>
                <span className="today-card__day">
                  {selectedLevel.code} · {primaryUnit.number}
                </span>
              </header>
              <div className="today-card__sentence">
                <span className="today-card__quote" aria-hidden="true">
                  “
                </span>
                <p lang="en" className={todayPhraseSize}>
                  {todayPhrase.text}
                </p>
              </div>
              <p className="today-card__meaning">{todayPhrase.meaning}</p>
              <AudioButtons
                normalSrc={phraseAudioUrl(todayPhrase.id, 'normal')}
                slowSrc={phraseAudioUrl(todayPhrase.id, 'slow')}
                text={todayPhrase.text}
                tone="onCream"
              />
              <p className="today-card__hint">
                {primaryUnit.id === 'hello' ? (
                  <>
                    把 <span lang="en">Lina</span> 换成你的名字，再说一遍。
                  </>
                ) : (
                  <>这句来自第 {primaryUnit.number} 课，先听一遍，找找感觉。</>
                )}
              </p>
              <div className="today-card__wave" aria-hidden="true">
                {Array.from({ length: 28 }, (_, index) => (
                  <span key={index} style={{ height: `${18 + ((index * 17) % 34)}%` }} />
                ))}
              </div>
            </article>
          </div>
        </section>

        {dueUnits.length > 0 && (
          <section className="review-banner" aria-labelledby="review-title">
            <div className="review-banner__icon">
              <CheckCircle2 size={24} strokeWidth={2.2} aria-hidden="true" />
            </div>
            <div className="review-banner__copy">
              <span className="eyebrow">该复习了</span>
              <h2 id="review-title">趁热再开口，记忆才留得住。</h2>
              <p>
                {dueLevel?.code} {dueLevel?.name} · 第 {dueUnits[0].number} 课《
                {dueUnits[0].title}》已到复习时间
                {dueUnits.length > 1 ? `，还有 ${dueUnits.length - 1} 课也在等你。` : '。'}
              </p>
            </div>
            <button
              type="button"
              className="button button--ink"
              onClick={() => onStartUnit(dueUnits[0].id, 'review')}
            >
              复习第 {dueUnits[0].number} 课
              <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </section>
        )}

        <section className="path-section" aria-labelledby="path-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">学习路径</p>
              <h2 id="path-title">从四级基础，练到复试开口</h2>
            </div>
            <p className="section-heading__aside">
              {levels.length} 个等级 · {units.length} 个场景 · {totalPhrases} 句
              <br />
              机器人方向直接练 L5；通用复试从 L3 开始。
            </p>
          </div>

          <LevelTabs
            selectedLevelId={selectedLevel.id}
            onSelect={onSelectLevel}
            progress={progress}
            now={now}
          />

          <div className={`level-intro level-intro--${selectedLevel.id}`}>
            <div className="level-intro__main">
              <p className="eyebrow">
                当前等级 · {selectedLevel.code}
              </p>
              <h3>
                {selectedLevel.name}
                <span>{selectedLevel.tagline}</span>
              </h3>
              <p>{selectedLevel.description}</p>
            </div>
            <div className="level-intro__outcome">
              <span className="level-intro__outcome-label">这一等级的目标</span>
              <p>{selectedLevel.outcome}</p>
            </div>
          </div>

          <div className="unit-grid">
            {levelUnits.map((unit, index) => {
              const record = progress.completedUnits[unit.id];
              const completed = Boolean(record);
              const due = isUnitDue(record, now);
              const recommended = nextIncomplete?.id === unit.id;
              const status = due
                ? '该复习了'
                : completed
                  ? '已学完'
                  : recommended
                    ? '推荐从这里开始'
                    : '待开始';
              const actionLabel = due
                ? '去复习'
                : completed
                  ? '再练一次'
                  : '开始这一课';
              const accent = UNIT_ACCENTS[index % UNIT_ACCENTS.length];

              return (
                <article
                  key={unit.id}
                  className={`unit-card unit-card--${accent} ${completed ? 'is-completed' : ''}`}
                >
                  <div className="unit-card__top">
                    <span className="unit-card__number" aria-hidden="true">
                      {unit.number}
                    </span>
                    <span
                      className={`unit-card__status ${due ? 'is-due' : completed ? 'is-done' : recommended ? 'is-recommended' : ''}`}
                    >
                      {completed && !due && (
                        <Check size={13} strokeWidth={3} aria-hidden="true" />
                      )}
                      {due && <Flame size={13} strokeWidth={2.6} aria-hidden="true" />}
                      {recommended && !completed && (
                        <Sparkles size={13} strokeWidth={2.4} aria-hidden="true" />
                      )}
                      {status}
                    </span>
                  </div>
                  <div className="unit-card__body">
                    <h3>{unit.title}</h3>
                    <p className="unit-card__en" lang="en">
                      {unit.englishTitle}
                    </p>
                    <p className="unit-card__desc">{unit.description}</p>
                    <p className="unit-card__preview" lang="en">
                      “{unit.phrases[0].text}”
                    </p>
                  </div>
                  <div className="unit-card__footer">
                    <div className="unit-card__progress">
                      <div className="progress-track progress-track--light">
                        <span style={{ width: completed ? '100%' : '0%' }} />
                      </div>
                      <span>
                        {completed ? unit.phrases.length : 0} / {unit.phrases.length} 句
                      </span>
                    </div>
                    <button
                      type="button"
                      className="unit-card__start"
                      onClick={() => onStartUnit(unit.id, completed ? 'review' : 'lesson')}
                      aria-label={`${actionLabel}：${unit.title}`}
                    >
                      {actionLabel}
                      <ArrowRight size={17} strokeWidth={2.5} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="method-section" aria-labelledby="method-title">
          <div className="method-section__head">
            <div>
              <p className="eyebrow eyebrow--light">每一次练习</p>
              <h2 id="method-title">一句话说出口，只要三步</h2>
            </div>
            <p>不用背整篇课文。听到、跟上、录下来，就已经在进步。</p>
          </div>
          <div className="method-grid">
            {METHOD_STEPS.map(({ number, icon: Icon, title, copy }) => (
              <article key={number} className="method-card">
                <div className="method-card__top">
                  <span className="method-card__number">{number}</span>
                  <span className="method-card__icon">
                    <Icon size={24} strokeWidth={2} aria-hidden="true" />
                  </span>
                </div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
          <div className="cheer-strip">
            <span className="cheer-strip__mark" aria-hidden="true">
              “
            </span>
            <p>
              说得慢没关系，说错也没关系。
              <strong>愿意开口，就是进步。</strong>
            </p>
            <span className="cheer-strip__script" lang="en" aria-hidden="true">
              You can say it.
            </span>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
