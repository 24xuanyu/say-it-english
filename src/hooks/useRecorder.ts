import { useCallback, useEffect, useRef, useState } from 'react';

export type RecorderStatus =
  | 'idle'
  | 'requesting'
  | 'recording'
  | 'ready'
  | 'error';

interface UseRecorderOptions {
  onRecorded?: (durationMs: number) => void;
  maxDurationMs?: number;
}

function getMimeType(): string {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  if (typeof MediaRecorder === 'undefined') return '';
  return (
    candidates.find((type) => {
      try {
        return MediaRecorder.isTypeSupported(type);
      } catch {
        return false;
      }
    }) ?? ''
  );
}

function describeMicrophoneError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return '麦克风权限没有打开。请点击地址栏左侧的权限图标，允许使用麦克风后再试。';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return '没有找到可用的麦克风，请检查设备是否连接好。';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return '麦克风正被其他程序占用，关掉占用它的程序后再试。';
  }
  if (name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError') {
    return '选中的麦克风现在不可用，请换一个麦克风，或改回「系统默认」后再试。';
  }
  return '没能打开麦克风，请检查权限后再试一次。';
}

/**
 * Record a short clip on this device. No audio ever leaves the browser, and
 * the object URL is released whenever the step changes or the hook unmounts.
 */
export function useRecorder({
  onRecorded,
  maxDurationMs = 45000,
}: UseRecorderOptions = {}) {
  const [status, setStatus] = useState<RecorderStatus>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeDeviceLabel, setActiveDeviceLabel] = useState<string | null>(null);

  const onRecordedRef = useRef(onRecorded);
  onRecordedRef.current = onRecorded;
  const statusRef = useRef<RecorderStatus>('idle');
  statusRef.current = status;
  const mountedRef = useRef(true);
  const sessionRef = useRef(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const urlRef = useRef<string | null>(null);

  const revokeRecording = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const clear = useCallback(() => {
    sessionRef.current += 1;
    const recorder = recorderRef.current;
    recorderRef.current = null;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        // The recorder might already be closing.
      }
    }
    const cleanup = cleanupRef.current;
    cleanupRef.current = null;
    cleanup?.();
    revokeRecording();
    setRecordingUrl(null);
    setElapsedMs(0);
    setError(null);
    setActiveDeviceLabel(null);
    setStatus('idle');
  }, [revokeRecording]);

  const stop = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        // Ignore a double stop.
      }
    }
  }, []);

  const start = useCallback(async (deviceId?: string) => {
    if (statusRef.current === 'requesting' || statusRef.current === 'recording') {
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setError(
        '当前浏览器无法录音。请使用最新版 Chrome 或 Edge，并通过 http://localhost 打开。',
      );
      setStatus('error');
      return;
    }

    sessionRef.current += 1;
    const sessionId = sessionRef.current;
    const previous = recorderRef.current;
    recorderRef.current = null;
    if (previous && previous.state !== 'inactive') {
      try {
        previous.stop();
      } catch {
        // The previous recorder is already closing.
      }
    }
    cleanupRef.current?.();
    cleanupRef.current = null;
    revokeRecording();
    setRecordingUrl(null);
    setElapsedMs(0);
    setError(null);
    setActiveDeviceLabel(null);
    setStatus('requesting');

    let stream: MediaStream;
    try {
      const audio: MediaTrackConstraints = {
        echoCancellation: true,
        noiseSuppression: true,
      };
      if (deviceId) audio.deviceId = { exact: deviceId };
      stream = await navigator.mediaDevices.getUserMedia({
        audio,
      });
    } catch (caught) {
      if (sessionId !== sessionRef.current || !mountedRef.current) return;
      setError(describeMicrophoneError(caught));
      setStatus('error');
      return;
    }

    if (sessionId !== sessionRef.current || !mountedRef.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    setActiveDeviceLabel(stream.getAudioTracks()[0]?.label || null);

    try {
      const mimeType = getMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;
      const chunks: Blob[] = [];
      let startedAt = performance.now();
      let timer = 0;
      let maxTimer = 0;

      const cleanup = () => {
        window.clearInterval(timer);
        window.clearTimeout(maxTimer);
        stream.getTracks().forEach((track) => track.stop());
        if (recorderRef.current === recorder) recorderRef.current = null;
        if (cleanupRef.current === cleanup) cleanupRef.current = null;
      };
      cleanupRef.current = cleanup;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };

      recorder.onerror = () => {
        cleanup();
        if (sessionId !== sessionRef.current || !mountedRef.current) return;
        setError('录音中断了，请再试一次。');
        setStatus('error');
      };

      recorder.onstop = () => {
        const durationMs = performance.now() - startedAt;
        cleanup();
        if (sessionId !== sessionRef.current || !mountedRef.current) return;

        const blob = new Blob(chunks, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (blob.size === 0) {
          setError('没有录到声音，靠近麦克风再试一次。');
          setStatus('error');
          return;
        }

        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        setRecordingUrl(url);
        setElapsedMs(durationMs);
        setError(null);
        setStatus('ready');
        onRecordedRef.current?.(durationMs);
      };

      recorder.start(100);
      startedAt = performance.now();
      setElapsedMs(0);
      setStatus('recording');

      timer = window.setInterval(() => {
        if (sessionId === sessionRef.current) {
          setElapsedMs(performance.now() - startedAt);
        }
      }, 100);
      maxTimer = window.setTimeout(() => {
        if (recorder.state !== 'inactive') recorder.stop();
      }, maxDurationMs);
    } catch {
      stream.getTracks().forEach((track) => track.stop());
      if (sessionId === sessionRef.current && mountedRef.current) {
        setError('浏览器没有成功开始录音，请再试一次。');
        setStatus('error');
      }
    }
  }, [maxDurationMs, revokeRecording]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      sessionRef.current += 1;
      const recorder = recorderRef.current;
      recorderRef.current = null;
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          // Ignore cleanup errors while unmounting.
        }
      }
      cleanupRef.current?.();
      cleanupRef.current = null;
      revokeRecording();
    };
  }, [revokeRecording]);

  return {
    status,
    elapsedMs,
    recordingUrl,
    error,
    activeDeviceLabel,
    start,
    stop,
    clear,
    maxDurationMs,
  };
}
