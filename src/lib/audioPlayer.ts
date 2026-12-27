export interface AudioState {
  playingSrc: string | null;
  error: string | null;
}

interface CurrentClip {
  src: string;
  text: string;
  slow: boolean;
}

let audioElement: HTMLAudioElement | null = null;
let currentClip: CurrentClip | null = null;
let speechToken = 0;
let state: AudioState = { playingSrc: null, error: null };
const listeners = new Set<() => void>();

function emit(next: AudioState): void {
  state = next;
  for (const listener of listeners) listener();
}

function stopBrowserSpeech(): void {
  speechToken += 1;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Some browsers expose the API but reject cancel().
    }
  }
}

function speakFallback(clip: CurrentClip): void {
  speechToken += 1;
  const token = speechToken;
  const speechAvailable =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  if (!speechAvailable) {
    currentClip = null;
    emit({
      playingSrc: null,
      error: '示范音频暂时无法播放，请刷新页面后重试。',
    });
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clip.text);
    utterance.lang = 'en-US';
    utterance.rate = clip.slow ? 0.72 : 0.88;
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((item) => item.lang === 'en-US' && item.localService) ??
      voices.find((item) => item.lang === 'en-US') ??
      voices.find((item) => item.lang.startsWith('en'));
    if (voice) utterance.voice = voice;

    utterance.onend = () => {
      if (token !== speechToken) return;
      currentClip = null;
      emit({ playingSrc: null, error: null });
    };
    utterance.onerror = () => {
      if (token !== speechToken) return;
      currentClip = null;
      emit({
        playingSrc: null,
        error: '示范音频暂时无法播放，请刷新页面后重试。',
      });
    };

    emit({ playingSrc: clip.src, error: null });
    window.speechSynthesis.speak(utterance);
  } catch {
    currentClip = null;
    emit({
      playingSrc: null,
      error: '示范音频暂时无法播放，请刷新页面后重试。',
    });
  }
}

function getAudioElement(): HTMLAudioElement | null {
  if (audioElement || typeof Audio === 'undefined') return audioElement;
  audioElement = new Audio();
  audioElement.preload = 'auto';
  audioElement.addEventListener('ended', () => {
    currentClip = null;
    emit({ playingSrc: null, error: null });
  });
  audioElement.addEventListener('error', () => {
    const failed = currentClip;
    currentClip = null;
    if (failed) speakFallback(failed);
  });
  return audioElement;
}

export function getAudioSnapshot(): AudioState {
  return state;
}

export function subscribeAudio(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Play one bundled clip at a time across the whole app. */
export function playAudio(src: string, text: string, slow: boolean): void {
  const audio = getAudioElement();
  if (!audio) return;

  if (state.playingSrc === src) {
    audio.pause();
    stopBrowserSpeech();
    currentClip = null;
    emit({ playingSrc: null, error: null });
    return;
  }

  audio.pause();
  stopBrowserSpeech();
  currentClip = { src, text, slow };
  emit({ playingSrc: src, error: null });

  audio.src = src;
  try {
    audio.currentTime = 0;
  } catch {
    // Not fatal: the clip will start from its beginning.
  }

  const playback = audio.play();
  if (playback && typeof playback.catch === 'function') {
    playback.catch(() => {
      if (currentClip?.src !== src) return;
      const failed = currentClip;
      currentClip = null;
      speakFallback(failed);
    });
  }
}

export function stopAudio(): void {
  audioElement?.pause();
  stopBrowserSpeech();
  currentClip = null;
  if (state.playingSrc !== null || state.error !== null) {
    emit({ playingSrc: null, error: null });
  }
}
