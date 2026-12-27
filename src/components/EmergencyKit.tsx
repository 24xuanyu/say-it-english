import { useEffect, useRef } from 'react';
import { ChevronDown, LifeBuoy, Lightbulb, Lock, X } from 'lucide-react';
import { firstAid } from '../data/curriculum';
import { phraseAudioUrl } from '../lib/audio';
import { AudioButtons } from './AudioButtons';

interface EmergencyKitProps {
  open: boolean;
  onClose: () => void;
}

export function EmergencyKit({ open, onClose }: EmergencyKitProps) {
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
      className="kit-dialog"
      aria-labelledby="kit-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      <div className="kit-dialog__panel">
        <div className="kit-dialog__glow" aria-hidden="true" />
        <header className="kit-dialog__header">
          <span className="kit-dialog__badge" aria-hidden="true">
            <LifeBuoy size={26} strokeWidth={2.1} />
          </span>
          <div>
            <p className="eyebrow">开口急救包</p>
            <h2 id="kit-title">不会说？先用这四句救场。</h2>
            <p className="kit-dialog__intro">
              不用背完再用。哪句卡住，就点哪句听。能把「我不会」说成一句英语，已经很勇敢。
            </p>
          </div>
          <button
            type="button"
            className="icon-button kit-dialog__close"
            onClick={() => dialogRef.current?.close()}
            aria-label="关闭开口急救包"
          >
            <X size={22} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </header>

        <div className="kit-grid">
          {firstAid.map((phrase, index) => (
            <article key={phrase.id} className="kit-item">
              <div className="kit-item__head">
                <span className="kit-item__number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="kit-item__meaning">{phrase.meaning}</span>
              </div>
              <p className="kit-item__text" lang="en">
                {phrase.text}
              </p>
              <p className="kit-item__phonetic">{phrase.phonetic}</p>
              <AudioButtons
                normalSrc={phraseAudioUrl(phrase.id, 'normal')}
                slowSrc={phraseAudioUrl(phrase.id, 'slow')}
                text={phrase.text}
                tone="compact"
              />
              <details className="kit-item__tip">
                <summary>
                  <span>
                    <Lightbulb size={15} strokeWidth={2.2} aria-hidden="true" />
                    发音小提示
                  </span>
                  <ChevronDown
                    className="kit-item__chevron"
                    size={16}
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </summary>
                <p>{phrase.tip}</p>
              </details>
            </article>
          ))}
        </div>

        <footer className="kit-dialog__footer">
          <Lock size={15} strokeWidth={2.2} aria-hidden="true" />
          这些示范音频会随项目一起离线保存，不需要联网，也不会调用麦克风。
        </footer>
      </div>
    </dialog>
  );
}
