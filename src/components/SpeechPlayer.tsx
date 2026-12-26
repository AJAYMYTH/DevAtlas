import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Square, Volume2 } from 'lucide-react';
import type { Language } from '@/lib/shared/contracts';
import { SpeechResponseSchema } from '@/lib/shared/contracts';

interface SpeechPlayerProps {
  text: string;
  language: Language;
}

/**
 * Strips code fences and URLs and trims cleanly at a sentence boundary <= 320 chars
 * for faster Bulbul synthesis and lower credit usage.
 */
function prepareSpokenText(raw: string): string {
  const cleaned = raw
    .replace(/^\s*\{\s*"answer"\s*:\s*"?/i, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`/g, '')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length <= 320) return cleaned;
  const slice = cleaned.slice(0, 320);
  const boundary = Math.max(
    slice.lastIndexOf('. '),
    slice.lastIndexOf('? '),
    slice.lastIndexOf('। '),
    slice.lastIndexOf('! ')
  );
  return boundary > 80 ? slice.slice(0, boundary + 1).trim() : slice.trim();
}

function base64ToMp3Blob(b64: string): Blob {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: 'audio/mpeg' });
}

export function SpeechPlayer({ text, language }: SpeechPlayerProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing' | 'blocked' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [retryable, setRetryable] = useState(false);
  const [simulated, setSimulated] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<{ key: string; url: string; simulated: boolean } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const spokenText = prepareSpokenText(text);
  const cacheKey = `${language}:${spokenText}`;

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (cacheRef.current) {
        URL.revokeObjectURL(cacheRef.current.url);
        cacheRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // Stop and revoke old audio whenever text or language changes
    abortRef.current?.abort();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (cacheRef.current && cacheRef.current.key !== cacheKey) {
      URL.revokeObjectURL(cacheRef.current.url);
      cacheRef.current = null;
      setSimulated(false);
    }
    setStatus('idle');
    setMessage('');
    setRetryable(false);
  }, [cacheKey]);

  const playUrl = async (url: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(url);
    audioRef.current = audio;

    audio.onended = () => {
      setStatus('idle');
      setMessage('Playback finished.');
    };
    audio.onerror = () => {
      setStatus('error');
      setMessage('Audio playback failed. The full text answer stays available above.');
    };

    try {
      await audio.play();
      setStatus('playing');
      setMessage('Playing spoken summary.');
    } catch {
      setStatus('blocked');
      setMessage('Browser blocked autoplay. Press Play audio to listen.');
    }
  };

  const handleListen = async () => {
    if (!spokenText) return;
    setMessage('');

    // Reuse cached blob for unchanged response (avoid duplicate synthesis calls)
    if (cacheRef.current && cacheRef.current.key === cacheKey) {
      setSimulated(cacheRef.current.simulated);
      await playUrl(cacheRef.current.url);
      return;
    }

    setStatus('loading');
    setRetryable(false);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: spokenText, language }),
        signal: controller.signal,
      });

      if (!res.ok) {
        let errMsg = 'Voice playback is temporarily unavailable. The written answer remains available.';
        let canRetry = false;
        try {
          const errBody = (await res.json()) as {
            error?: { code?: string; message?: string; retryable?: boolean };
          };
          if (errBody?.error?.message) errMsg = errBody.error.message;
          if (errBody?.error?.retryable) canRetry = true;
          if (errBody?.error?.code === 'TIMEOUT') {
            errMsg = 'Voice playback timed out. You can press Retry audio or read the answer above.';
            canRetry = true;
          }
        } catch {
          // keep fallback
        }
        setStatus('error');
        setRetryable(canRetry);
        setMessage(errMsg);
        return;
      }

      const raw: unknown = await res.json();
      const parsed = SpeechResponseSchema.safeParse(raw);
      if (!parsed.success) {
        setStatus('error');
        setMessage('Received invalid audio. The written answer remains available.');
        return;
      }

      let blob: Blob;
      try {
        blob = base64ToMp3Blob(parsed.data.audioBase64);
      } catch {
        setStatus('error');
        setMessage('Audio could not be decoded. The written answer remains available.');
        return;
      }

      if (blob.size === 0) {
        setStatus('error');
        setMessage('Received empty audio. The written answer remains available.');
        return;
      }

      if (cacheRef.current) {
        URL.revokeObjectURL(cacheRef.current.url);
      }
      const url = URL.createObjectURL(blob);
      const isSim = Boolean(parsed.data.simulated);
      cacheRef.current = { key: cacheKey, url, simulated: isSim };
      setSimulated(isSim);

      await playUrl(url);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setStatus('idle');
        setMessage('');
        return;
      }
      setStatus('error');
      setMessage('Could not load spoken playback. The written answer remains available.');
    } finally {
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setStatus('idle');
    setMessage('Stopped.');
  };

  if (!spokenText) return null;

  return (
    <div style={{ marginTop: '0.75rem' }}>
      <div className="da-row">
        {status === 'playing' || status === 'loading' ? (
          <button type="button" className="da-btn da-btn-sm" onClick={handleStop}>
            <Square className="da-icon" aria-hidden="true" />
            {status === 'loading' ? 'Cancel audio' : 'Stop audio'}
          </button>
        ) : (
          <button type="button" className="da-btn da-btn-sm" onClick={handleListen}>
            {status === 'error' && retryable ? (
              <RotateCcw className="da-icon" aria-hidden="true" />
            ) : (
              <Volume2 className="da-icon" aria-hidden="true" />
            )}
            {status === 'blocked'
              ? 'Play audio'
              : status === 'error' && retryable
                ? 'Retry audio'
                : cacheRef.current?.key === cacheKey
                  ? 'Replay answer'
                  : 'Listen'}
          </button>
        )}
        {simulated && <span className="da-badge da-badge-sample">Simulated audio</span>}
      </div>
      {message && (
        <p role="status" aria-live="polite" className="da-hint" style={{ marginTop: '0.35rem' }}>
          {message}
        </p>
      )}
    </div>
  );
}
