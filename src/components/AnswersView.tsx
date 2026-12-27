import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  Clock3,
  Download,
  FileJson,
  Lock,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRecorder } from '../hooks/useRecorder';
import {
  MAX_ANSWER_BANK_BYTES,
  PersonalAnswerBankError,
  clearPersonalAnswerBank,
  loadPersonalAnswerBank,
  parsePersonalAnswerBank,
  savePersonalAnswerBank,
  serializePersonalAnswerBank,
} from '../lib/personalAnswers';
import type {
  PersonalAnswer,
  PersonalAnswerBank,
} from '../types';
import { RecordingPanel } from './PracticeView';
import { SiteFooter } from './SiteFooter';

interface AnswersViewProps {
  onRecorded: (durationMs: number) => void;
}

interface PracticeProps {
  answer: PersonalAnswer;
  index: number;
  total: number;
  onBack: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRecorded: (durationMs: number) => void;
}

function AnswerPractice({
  answer,
  index,
  total,
  onBack,
  onPrev,
  onNext,
  onRecorded,
}: PracticeProps) {
  const [revealed, setRevealed] = useState(false);
  const [recordedCount, setRecordedCount] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const recorder = useRecorder({
    maxDurationMs: 150000,
    onRecorded: (durationMs) => {
      setRecordedCount((count) => count + 1);
      setRevealed(true);
      onRecorded(durationMs);
    },
  });
  const busy =
    recorder.status === 'recording' || recorder.status === 'requesting';
  const isLast = index === total - 1;

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <section className="answers-detail" aria-labelledby="answer-question">
      <div className="answers-detail__top">
        <button
          type="button"
          className="practice-back answers-back"
          onClick={onBack}
          disabled={busy}
        >
          <ArrowLeft size={19} strokeWidth={2.3} aria-hidden="true" />
          <span>返回题目列表</span>
        </button>
        <span className="answers-detail__count">
          第 {index + 1} / {total} 题 · 目标约 {answer.targetSeconds} 秒
        </span>
      </div>

      <p className="eyebrow answer-eyebrow">
        <Lock size={13} strokeWidth={2.2} aria-hidden="true" />
        我的回答 · 只保存在这台设备
      </p>
      <h1
        id="answer-question"
        ref={headingRef}
        tabIndex={-1}
        className="answer-question"
        lang="en"
      >
        {answer.question}
      </h1>
      <p className="answer-zh">{answer.zhTitle}</p>

      <div className="practice-card answers-card">
        <div className="practice-card__main">
          <div className="answer-keywords">
            <div className="answer-section-label">
              开口提示
              <span>先只看关键词，试着说完整</span>
            </div>
            {answer.keywords.length > 0 ? (
              <ul>
                {answer.keywords.map((keyword) => (
                  <li key={keyword}>{keyword}</li>
                ))}
              </ul>
            ) : (
              <p className="answer-no-keywords">这题还没有关键词，直接开口试试。</p>
            )}
          </div>

          {revealed ? (
            <>
              <div className="answer-script-card">
                <div className="answer-script-head">
                  <span className="eyebrow">我的答案</span>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setRevealed(false)}
                  >
                    收起答案
                  </button>
                </div>
                <div className="answer-script">
                  {answer.answer.split(/\n\s*\n/).map((paragraph, paragraphIndex) => (
                    <p key={paragraphIndex}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {answer.notes.length > 0 && (
                <aside className="answer-notes" aria-label="面试前核对">
                  <div className="answer-notes__head">
                    <ShieldCheck size={16} strokeWidth={2.2} aria-hidden="true" />
                    面试前核对
                  </div>
                  <ul>
                    {answer.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </aside>
              )}

              {answer.references && answer.references.length > 0 && (
                <p className="answer-refs">
                  <span>资料核对：</span>
                  {answer.references.map((reference, referenceIndex) => (
                    <span key={reference.url}>
                      {referenceIndex > 0 && ' · '}
                      <a
                        href={reference.url}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        {reference.label}
                      </a>
                    </span>
                  ))}
                </p>
              )}
            </>
          ) : (
            <button
              type="button"
              className="sample-toggle answer-reveal"
              onClick={() => setRevealed(true)}
            >
              <span>
                <span className="sample-toggle__mark" aria-hidden="true">
                  ?
                </span>
                先自己说一遍，再看我的答案
              </span>
              <ChevronDown size={19} strokeWidth={2.2} aria-hidden="true" />
            </button>
          )}
        </div>

        <RecordingPanel
          recorder={recorder}
          hasRecordedCurrent={recordedCount > 0}
        />
      </div>

      <nav className="practice-nav answers-nav" aria-label="切换题目">
        {index > 0 ? (
          <button
            type="button"
            className="button button--quiet"
            onClick={onPrev}
            disabled={busy}
          >
            <ChevronLeft size={18} strokeWidth={2.3} aria-hidden="true" />
            上一题
          </button>
        ) : (
          <span />
        )}
        <div className="practice-nav__right">
          <button
            type="button"
            className="button button--primary button--large"
            onClick={() => {
              if (isLast) onBack();
              else onNext();
            }}
            disabled={busy}
          >
            {isLast ? '完成，回到题目列表' : '下一题'}
            <ArrowRight size={19} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </nav>
    </section>
  );
}

export function AnswersView({ onRecorded }: AnswersViewProps) {
  const [bank, setBank] = useState<PersonalAnswerBank | null>(() =>
    loadPersonalAnswerBank(),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedIndex =
    bank && selectedId
      ? bank.answers.findIndex((item) => item.id === selectedId)
      : -1;
  const selectedAnswer =
    bank && selectedIndex >= 0 ? bank.answers[selectedIndex] : null;

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size > MAX_ANSWER_BANK_BYTES) {
      setMessage(null);
      setError('回答库文件过大，请控制在 500 KB 以内。');
      return;
    }

    try {
      const imported = parsePersonalAnswerBank(await file.text());
      if (
        bank &&
        !window.confirm('导入文件会替换这台设备上现有的回答库，继续吗？')
      ) {
        return;
      }
      if (!savePersonalAnswerBank(imported)) {
        throw new PersonalAnswerBankError(
          '浏览器没有保存成功，可能是存储空间已满或被禁用，请检查浏览器设置。',
        );
      }
      setBank(imported);
      setSelectedId(null);
      setError(null);
      setMessage(`已导入 ${imported.answers.length} 题，只保存在这台设备的浏览器里。`);
    } catch (caught) {
      setMessage(null);
      setError(
        caught instanceof PersonalAnswerBankError
          ? caught.message
          : '读取文件失败，请确认文件是有效的 JSON 后重试。',
      );
    }
  };

  const handleExport = () => {
    if (!bank) return;
    const blob = new Blob([serializePersonalAnswerBank(bank)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'my-interview-answers.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setMessage('已导出回答库备份，请把文件保管在安全的位置。');
  };

  const handleClear = () => {
    if (!bank) return;
    if (
      !window.confirm(
        '确定移除这台设备上的回答库吗？移除后需要重新导入 JSON 才能继续练习。',
      )
    ) {
      return;
    }
    clearPersonalAnswerBank();
    setBank(null);
    setSelectedId(null);
    setError(null);
    setMessage('本机回答库已移除。');
  };

  if (selectedAnswer && bank && selectedIndex >= 0) {
    return (
      <>
        <main className="page answers-page">
          <AnswerPractice
            key={selectedAnswer.id}
            answer={selectedAnswer}
            index={selectedIndex}
            total={bank.answers.length}
            onBack={() => setSelectedId(null)}
            onPrev={() =>
              setSelectedId(bank.answers[Math.max(0, selectedIndex - 1)].id)
            }
            onNext={() =>
              setSelectedId(
                bank.answers[Math.min(bank.answers.length - 1, selectedIndex + 1)]
                  .id,
              )
            }
            onRecorded={onRecorded}
          />
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <main className="page answers-page">
        <section className="answers-hero" aria-labelledby="answers-title">
          <div>
            <p className="eyebrow">我的回答 · 本机专用</p>
            <h1 id="answers-title">把你的经历，说成自己的答案。</h1>
            <p>
              把个人复试回答放在这里：先看关键词，不看稿子说一遍，录音回听，再对照全文和核对提示。
              这些内容只保存在当前浏览器，不会上传，也不会提交到公开仓库。
            </p>
          </div>
          <span className="answers-lock">
            <Lock size={15} strokeWidth={2.2} aria-hidden="true" />
            只保存在这台设备
          </span>
        </section>

        <div className="answers-toolbar">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="answers-file-input sr-only"
            aria-label="选择本机回答库 JSON 文件"
            tabIndex={-1}
            onChange={handleImport}
          />
          <button
            type="button"
            className="button button--primary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={17} strokeWidth={2.3} aria-hidden="true" />
            {bank ? '更新本机回答库' : '导入本机回答库'}
          </button>
          {bank && (
            <button
              type="button"
              className="button button--outline"
              onClick={handleExport}
            >
              <Download size={17} strokeWidth={2.3} aria-hidden="true" />
              导出备份
            </button>
          )}
          {bank && (
            <button
              type="button"
              className="button button--ghost-danger button--small"
              onClick={handleClear}
            >
              <Trash2 size={15} strokeWidth={2.2} aria-hidden="true" />
              移除本机回答库
            </button>
          )}
        </div>

        {message && (
          <p className="answers-notice is-success" role="status">
            {message}
          </p>
        )}
        {error && (
          <p className="answers-notice is-error" role="alert">
            {error}
          </p>
        )}

        {bank ? (
          <section className="answers-library" aria-labelledby="answers-list-title">
            <div className="answers-list-head">
              <div>
                <p className="eyebrow">回答库</p>
                <h2 id="answers-list-title">{bank.title}</h2>
              </div>
              <span className="panel__count">{bank.answers.length} 题</span>
            </div>
            <div className="answer-grid">
              {bank.answers.map((answer, index) => (
                <article key={answer.id} className="answer-list-card">
                  <div className="answer-list-card__top">
                    <span className="answer-list-card__num" aria-hidden="true">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="answer-list-card__time">
                      <Clock3 size={14} strokeWidth={2.1} aria-hidden="true" />
                      目标约 {answer.targetSeconds} 秒
                    </span>
                  </div>
                  <h3 lang="en">{answer.question}</h3>
                  <p className="answer-list-card__zh">{answer.zhTitle}</p>
                  {answer.keywords.length > 0 && (
                    <p className="answer-list-card__cues">
                      {answer.keywords.slice(0, 3).join(' · ')}
                      {answer.keywords.length > 3 ? ' · …' : ''}
                    </p>
                  )}
                  <button
                    type="button"
                    className="unit-card__start answer-list-card__start"
                    onClick={() => setSelectedId(answer.id)}
                    aria-label={`练这题：${answer.zhTitle}`}
                  >
                    练这题
                    <ArrowRight size={17} strokeWidth={2.5} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section className="empty-vault" aria-labelledby="empty-vault-title">
            <span className="empty-vault__icon" aria-hidden="true">
              <FileJson size={28} strokeWidth={1.8} />
            </span>
            <h2 id="empty-vault-title">导入你的本机回答库</h2>
            <p>
              选择一个 JSON 回答库文件，它会保存在这台设备的浏览器里。公开网页和仓库里不会出现你的个人回答。
            </p>
            <ol className="empty-vault__steps">
              <li>
                <span>1</span>点击上方「导入本机回答库」
              </li>
              <li>
                <span>2</span>选择 JSON 文件
              </li>
              <li>
                <span>3</span>打开一道题，开始录音
              </li>
            </ol>
          </section>
        )}

        <p className="answers-privacy-note">
          <ShieldCheck size={16} strokeWidth={2.1} aria-hidden="true" />
          <span>
            个人回答以未加密文本保存在浏览器 localStorage 的{' '}
            <code>say-it-personal-answers-v1</code>{' '}
            项里；请勿在公共电脑上使用。清除站点数据或换浏览器后，需要重新导入；导入前请保留导出的备份。
          </span>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
