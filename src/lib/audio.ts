export type AudioSpeed = 'normal' | 'slow';

const audioRoot = `${import.meta.env.BASE_URL}audio`;

export function phraseAudioUrl(phraseId: string, speed: AudioSpeed): string {
  return `${audioRoot}/${phraseId}-${speed}.mp3`;
}

export function challengeAudioUrl(
  unitId: string,
  speed: AudioSpeed = 'normal',
): string {
  return `${audioRoot}/${unitId}-challenge${speed === 'slow' ? '-slow' : ''}.mp3`;
}

export function speechRate(speed: AudioSpeed): number {
  return speed === 'slow' ? 0.72 : 0.88;
}
