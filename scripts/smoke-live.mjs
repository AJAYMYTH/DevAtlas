/**
 * Opt-in bounded live smoke test against Sarvam AI APIs (and optional GitHub read).
 * Never runs automatically in CI. Logs status, model, language, and latency ONLY — no keys or raw payloads.
 *
 * Usage:
 *   ALLOW_LIVE_SMOKE=true node --env-file=.env.local scripts/smoke-live.mjs
 *   ALLOW_LIVE_SMOKE=true node --env-file=.env.local scripts/smoke-live.mjs --lang=hi-IN
 *   ALLOW_LIVE_SMOKE=true node --env-file=.env.local scripts/smoke-live.mjs --all-langs --repo
 */

if (process.env.ALLOW_LIVE_SMOKE !== 'true') {
  console.log('Skipped: set ALLOW_LIVE_SMOKE=true explicitly to run bounded live checks.');
  process.exit(0);
}

const args = process.argv.slice(2);
const allLangs = args.includes('--all-langs');
const checkRepo = args.includes('--repo');
const langArg = args.find((a) => a.startsWith('--lang='))?.split('=')[1];
const ALLOWED_LANGS = new Set(['en-IN', 'hi-IN', 'kn-IN']);

if (langArg && !ALLOWED_LANGS.has(langArg)) {
  console.error('Blocked: --lang must be one of en-IN, hi-IN, kn-IN.');
  process.exit(1);
}

const languages = allLangs ? ['en-IN', 'hi-IN', 'kn-IN'] : [langArg || 'kn-IN'];

const apiKey = (process.env.SARVAM_API_KEY || '').trim();
if (!apiKey) {
  console.error('Blocked: SARVAM_API_KEY is not set in the runtime environment.');
  process.exit(1);
}

const base = 'https://api.sarvam.ai';
const chatModel = process.env.SARVAM_MODEL || 'sarvam-105b';
const ttsModel = process.env.SARVAM_TTS_MODEL || 'bulbul:v4-flash';
const speaker = process.env.SARVAM_SPEAKER || 'simran_en_customer';

const PROMPTS = {
  'en-IN': {
    chat: 'Why include a verification step in a pull request?',
    tts: 'Which file did you change in this pull request?',
  },
  'hi-IN': {
    chat: 'Git में branch क्यों बनाते हैं? Keep Git and branch exact.',
    tts: 'आपने इस pull request में कौन सी file बदली?',
  },
  'kn-IN': {
    chat: 'Git ನಲ್ಲಿ branch ಯಾಕೆ ಬೇಕು? Keep Git and branch exact.',
    tts: 'ನೀವು ಬದಲಿಸಿದ file ಯಾವುದು?',
  },
};

async function checkChat(language) {
  const start = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const res = await fetch(`${base}/v2/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': apiKey,
      },
      body: JSON.stringify({
        model: chatModel,
        messages: [
          {
            role: 'system',
            content: `Reply briefly in ${language} plain text only. No JSON, no backticks.`,
          },
          { role: 'user', content: PROMPTS[language].chat },
        ],
        max_tokens: 3072,
        stream: false,
      }),
    });
    const ms = Date.now() - start;
    const ok = res.ok;
    let hasText = false;
    let hasRawJson = false;
    if (ok) {
      const json = await res.json();
      const content = String(json?.choices?.[0]?.message?.content ?? '').trim();
      hasText = content.length > 0;
      hasRawJson = content.startsWith('{') && content.includes('"answer"');
    }
    console.log(
      JSON.stringify({ check: 'chat', model: chatModel, language, status: res.status, latencyMs: ms, ok: ok && hasText, hasRawJson })
    );
    return ok && hasText;
  } finally {
    clearTimeout(timer);
  }
}

async function checkTts(language) {
  const start = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  try {
    const res = await fetch(`${base}/text-to-speech`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': apiKey,
      },
      body: JSON.stringify({
        text: PROMPTS[language].tts,
        language_code: language,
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
    console.log(
      JSON.stringify({ check: 'tts', model: ttsModel, language, status: res.status, latencyMs: ms, ok: ok && hasAudio })
    );
    return ok && hasAudio;
  } finally {
    clearTimeout(timer);
  }
}

async function checkGitHubRepo() {
  const start = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch('https://api.github.com/repos/octocat/Hello-World', {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'DevAtlas-SmokeCheck' },
    });
    const ms = Date.now() - start;
    console.log(
      JSON.stringify({ check: 'github', repo: 'octocat/Hello-World', status: res.status, latencyMs: ms, ok: res.ok })
    );
    return res.ok;
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  for (const lang of languages) {
    const chatOk = await checkChat(lang);
    if (!chatOk) process.exit(1);
    const ttsOk = await checkTts(lang);
    if (!ttsOk) process.exit(1);
  }
  if (checkRepo) {
    const repoOk = await checkGitHubRepo();
    if (!repoOk) process.exit(1);
  }
  console.log(
    `Live smoke checks passed (${languages.join(', ')}${checkRepo ? ' + github' : ''}). Exercise Saaras STT in the browser with real mic audio.`
  );
}

main().catch((err) => {
  console.error('Live smoke failed:', err?.message || 'unexpected error');
  process.exit(1);
});
