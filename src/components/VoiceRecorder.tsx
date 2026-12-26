import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Square, X } from 'lucide-react';
import type { Language } from '@/lib/shared/contracts';
import { TranscribeResponseSchema } from '@/lib/shared/contracts';

const MAX_SECONDS = 25;

interface VoiceRecorderProps {
  language: Language;
  onTranscript: (text: string, simulated?: boolean) => void;
  onFallbackFocus?: () => void;
  disabled?: boolean;
}

function pickSupportedMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t));
}

export function VoiceRecorder({
  language,
  onTranscript,
  onFallbackFocus,
  disabled = false,
}: VoiceRecorderProps) {
  const [status, setStatus] = useState<'idle' | 'recording' | 'transcribing' | 'error' | 'unavailable'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(MAX_SECONDS);
  const [feedback, setFeedback] = useState<string>('');
  const [disclosureOpen, setDisclosureOpen] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cancelledRef = useRef(false);

  const stopTracks = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      abortRef.current?.abort();
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      stopTracks();
    };
  }, [stopTracks]);

  const uploadAudio = useCallback(
    async (blob: Blob) => {
      if (cancelledRef.current) return;
      if (blob.size === 0) {
        setStatus('error');
        setFeedback("I couldn't hear a question. Try recording again or type below.");
        return;
      }

      setStatus('transcribing');
      setFeedback('Transcribing your question…');

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const form = new FormData();
        const ext = blob.type.includes('mp4') ? 'mp4' : blob.type.includes('ogg') ? 'ogg' : 'webm';
        form.append('file', blob, `question.${ext}`);
        form.append('language', language);

        const res = await fetch('/api/transcribe', {
          method: 'POST',
          body: form,
          signal: controller.signal,
        });

        if (!res.ok) {
          let message = 'Voice transcription is temporarily unavailable. You can type your question here.';
          let isUnavailable = res.status === 503;
          try {
            const errBody = (await res.json()) as { error?: { code?: string; message?: string } };
            if (errBody?.error?.message) message = errBody.error.message;
            if (errBody?.error?.code === 'UNAVAILABLE') isUnavailable = true;
          } catch {
            // keep safe fallback
          }
          setStatus(isUnavailable ? 'unavailable' : 'error');
          setFeedback(message);
          onFallbackFocus?.();
          return;
        }

        const data: unknown = await res.json();
        const parsed = TranscribeResponseSchema.safeParse(data);
        if (!parsed.success) {
          setStatus('error');
          setFeedback("Could not read the transcript. You can type your question here.");
          return;
        }

        const text = parsed.data.transcript.trim();
        if (!text) {
          setStatus('error');
          setFeedback("I couldn't hear a question. Retry or type your question below.");
          return;
        }

        setStatus('idle');
        setFeedback(
          parsed.data.simulated
            ? 'Simulated transcript ready. Review or edit before pressing Send.'
            : 'Transcript ready. Check technical terms and press Send when ready.'
        );
        onTranscript(text, parsed.data.simulated);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          setStatus('idle');
          setFeedback('Transcription cancelled.');
          return;
        }
        setStatus('error');
        setFeedback('Voice transcription failed. You can type your question here.');
        onFallbackFocus?.();
      } finally {
        abortRef.current = null;
      }
    },
    [language, onFallbackFocus, onTranscript]
  );

  const startRecording = async () => {
    setFeedback('');
    cancelledRef.current = false;

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStatus('error');
      setFeedback('Microphone recording is not supported in this browser. You can type your question here.');
      onFallbackFocus?.();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorderRef.current = recorder;
      chunksRef.current = [];
      setSecondsLeft(MAX_SECONDS);
      setStatus('recording');
      setDisclosureOpen(false);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || mimeType || 'audio/webm';
        stopTracks();
        if (cancelledRef.current) {
          chunksRef.current = [];
          setStatus('idle');
          setFeedback('Recording cancelled.');
          return;
        }
        const blob = new Blob(chunksRef.current, { type: mime });
        chunksRef.current = [];
        void uploadAudio(blob);
      };

      recorder.onerror = () => {
        stopTracks();
        setStatus('error');
        setFeedback('Recording error. You can type your question here.');
        onFallbackFocus?.();
      };

      recorder.start();

      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            if (recorderRef.current && recorderRef.current.state !== 'inactive') {
              recorderRef.current.stop();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch {
      stopTracks();
      setStatus('error');
      setFeedback('You can type your question here.');
      onFallbackFocus?.();
    }
  };

  const stopRecording = () => {
    cancelledRef.current = false;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const cancelAll = () => {
    cancelledRef.current = true;
    abortRef.current?.abort();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    } else {
      stopTracks();
      setStatus('idle');
      setFeedback('Cancelled.');
    }
  };

  return (
    <div style={{ marginBlockEnd: '0.85rem' }}>
      <div className="da-row">
        {status === 'recording' ? (
          <>
            <button
              type="button"
              className="da-btn da-btn-primary da-btn-sm"
              onClick={stopRecording}
            >
              <Square className="da-icon" aria-hidden="true" />
              Stop recording ({secondsLeft}s left)
            </button>
            <button
              type="button"
              className="da-btn da-btn-sm"
              onClick={cancelAll}
            >
              <X className="da-icon" aria-hidden="true" />
              Cancel
            </button>
          </>
        ) : status === 'transcribing' ? (
          <button type="button" className="da-btn da-btn-sm" onClick={cancelAll}>
            <X className="da-icon" aria-hidden="true" />
            Cancel transcription
          </button>
        ) : status === 'unavailable' ? (
          <button
            type="button"
            className="da-btn da-btn-sm"
            disabled
          >
            <MicOff className="da-icon" aria-hidden="true" />
            Voice input unavailable
          </button>
        ) : (
          <>
            <button
              type="button"
              className="da-btn da-btn-sm"
              disabled={disabled}
              onClick={() => setDisclosureOpen(true)}
            >
              <Mic className="da-icon" aria-hidden="true" />
              Speak question
            </button>
            {disclosureOpen && (
              <button
                type="button"
                className="da-btn da-btn-primary da-btn-sm"
                onClick={startRecording}
              >
                Allow mic &amp; start (max 25s)
              </button>
            )}
          </>
        )}
      </div>

      {disclosureOpen && status === 'idle' && (
        <p className="da-hint" style={{ marginTop: '0.4rem' }}>
          Your short audio clip (up to 25 seconds) is sent to Sarvam AI for transcription. You can edit the text before sending it to the mentor.
        </p>
      )}

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="da-hint"
          style={{
            marginTop: '0.4rem',
            color: status === 'error' || status === 'unavailable' ? 'var(--da-danger)' : 'var(--da-text-muted)',
          }}
        >
          {feedback}
        </p>
      )}
    </div>
  );
}
