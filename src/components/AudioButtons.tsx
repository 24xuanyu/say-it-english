import { AudioLines, Volume2 } from 'lucide-react';
import { useAudioPlayer } from '../hooks/useAudioPlayer';

interface AudioButtonsProps {
  normalSrc: string;
  slowSrc: string;
  text: string;
  tone?: 'default' | 'onCream' | 'compact';
  className?: string;
}

export function AudioButtons({
  normalSrc,
  slowSrc,
  text,
  tone = 'default',
  className = '',
}: AudioButtonsProps) {
  const { playingSrc, error, play } = useAudioPlayer();
  const slowPlaying = playingSrc === slowSrc;
  const normalPlaying = playingSrc === normalSrc;
  const compact = tone === 'compact';
  const slowVisible = compact ? '慢速' : '慢速示范';
  const normalVisible = compact ? '原速' : '正常示范';
  const slowName = `${slowPlaying ? '停止' : '播放'}${slowVisible}${compact ? '' : ' 0.7×'}：${text}`;
  const normalName = `${normalPlaying ? '停止' : '播放'}${normalVisible}${compact ? '示范' : ''}：${text}`;

  return (
    <div className={`audio-controls audio-controls--${tone} ${className}`.trim()}>
      <div className="audio-buttons">
        <button
          type="button"
          className={`audio-button audio-button--slow ${slowPlaying ? 'is-playing' : ''}`}
          aria-label={slowName}
          aria-pressed={slowPlaying}
          onClick={() => play(slowSrc, text, true)}
        >
          {slowPlaying ? (
            <AudioLines size={18} strokeWidth={2.4} aria-hidden="true" />
          ) : (
            <Volume2 size={18} strokeWidth={2.2} aria-hidden="true" />
          )}
          <span>{slowVisible}</span>
          {!compact && <span className="audio-speed">0.7×</span>}
        </button>
        <button
          type="button"
          className={`audio-button audio-button--normal ${normalPlaying ? 'is-playing' : ''}`}
          aria-label={normalName}
          aria-pressed={normalPlaying}
          onClick={() => play(normalSrc, text, false)}
        >
          {normalPlaying ? (
            <AudioLines size={18} strokeWidth={2.4} aria-hidden="true" />
          ) : (
            <Volume2 size={18} strokeWidth={2.2} aria-hidden="true" />
          )}
          <span>{normalVisible}</span>
        </button>
      </div>
      {error && (
        <p className="audio-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
