/**
 * Opt-in bounded live smoke test against Sarvam AI APIs.
 * Never runs automatically in CI. Logs status, model, and latency ONLY — no keys or raw payloads.
 *
 * Usage:
 *   ALLOW_LIVE_SMOKE=true node --env-file=.env.local scripts/smoke-live.mjs
 */

if (process.env.ALLOW_LIVE_SMOKE !== 'true') {
  console.log('Skipped: set ALLOW_LIVE_SMOKE=true explicitly to run bounded live checks.');
  process.exit(0);
}

const apiKey = (process.env.SARVAM_API_KEY || '').trim();
if (!apiKey) {
  console.error('Blocked: SARVAM_API_KEY is not set in the runtime environment.');
  process.exit(1);
}

const base = 'https://api.sarvam.ai';
const chatModel = process.env.SARVAM_MODEL || 'sarvam-105b';
const ttsModel = process.env.SARVAM_TTS_MODEL || 'bulbul:v4-flash';
const speaker = process.env.SARVAM_SPEAKER || 'simran_en_customer';

async function checkChat() {
  const start = Date.now();
  const res = await fetch(`${base}/v2/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-subscription-key': apiKey,
    },
    body: JSON.stringify({
      model: chatModel,
      messages: [
        { role: 'system', content: 'Explain one developer concept in plain English.' },
        { role: 'user', content: 'Why include a verification step in a pull request?' },
      ],
      max_tokens: 2048,
      stream: false,
    }),
  });
  const ms = Date.now() - start;
  const ok = res.ok;
  let hasText = false;
  if (ok) {
    const json = await res.json();
    hasText = Boolean(json?.choices?.[0]?.message?.content?.trim());
  }
  console.log(JSON.stringify({ check: 'chat', model: chatModel, status: res.status, latencyMs: ms, ok: ok && hasText }));
  return ok && hasText;
}

async function checkTts() {
  const start = Date.now();
  const res = await fetch(`${base}/text-to-speech`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-subscription-key': apiKey,
    },
    body: JSON.stringify({
      text: 'ನೀವು ಬದಲಿಸಿದ file ಯಾವುದು?',
      language_code: 'kn-IN',
      model: ttsModel,
      speaker,
      output_audio_codec: 'mp3',
    }),
  });
  const ms = Date.now() - start;
  const ok = res.ok;
  let hasAudio = false;
  if (ok) {
    const json = await res.json();
    hasAudio = Boolean(json?.audios?.[0]?.length);
  }
  console.log(JSON.stringify({ check: 'tts', model: ttsModel, language: 'kn-IN', status: res.status, latencyMs: ms, ok: ok && hasAudio }));
  return ok && hasAudio;
}

async function main() {
  const chatOk = await checkChat();
  if (!chatOk) process.exit(1);
  const ttsOk = await checkTts();
  if (!ttsOk) process.exit(1);
  console.log('Live smoke checks passed (chat + tts). Exercise Saaras STT in the browser with real mic audio.');
}

main().catch((err) => {
  console.error('Live smoke failed:', err?.message || 'unexpected error');
  process.exit(1);
});
