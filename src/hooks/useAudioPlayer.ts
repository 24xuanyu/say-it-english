import { useSyncExternalStore } from 'react';
import {
  getAudioSnapshot,
  playAudio,
  stopAudio,
  subscribeAudio,
} from '../lib/audioPlayer';

export function useAudioPlayer() {
  const audio = useSyncExternalStore(
    subscribeAudio,
    getAudioSnapshot,
    getAudioSnapshot,
  );
  return { ...audio, play: playAudio, stop: stopAudio };
}
