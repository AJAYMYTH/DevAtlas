export interface RuntimeConfig {
  sarvamApiKey: string;
  sarvamModel: string;
  sarvamSttModel: string;
  sarvamTtsModel: string;
  sarvamSpeaker: string;
  aiEnabled: boolean;
  allowLiveSmoke: boolean;
  fixtureMode: boolean;
  isProduction: boolean;
}

function envStr(name: string, fallback = ''): string {
  const val = typeof process !== 'undefined' ? process.env[name] : undefined;
  return typeof val === 'string' ? val.trim() : fallback;
}

/**
 * Reads server-only environment configuration at request time.
 * Flags are parsed strictly by exact comparison with "true" (docs/09-SAFETY.md).
 * Test fixtures are strictly disabled in production.
 */
export function getRuntimeConfig(): RuntimeConfig {
  const nodeEnv = envStr('NODE_ENV');
  const isProduction = nodeEnv === 'production';
  const aiEnabled = envStr('AI_ENABLED') === 'true';
  const allowLiveSmoke = envStr('ALLOW_LIVE_SMOKE') === 'true';
  const fixtureRequested = envStr('DEVATLAS_TEST_FIXTURE') === 'true';

  return {
    sarvamApiKey: envStr('SARVAM_API_KEY'),
    sarvamModel: envStr('SARVAM_MODEL', 'sarvam-105b') || 'sarvam-105b',
    sarvamSttModel: envStr('SARVAM_STT_MODEL', 'saaras:v4') || 'saaras:v4',
    sarvamTtsModel: envStr('SARVAM_TTS_MODEL', 'bulbul:v4-flash') || 'bulbul:v4-flash',
    sarvamSpeaker: envStr('SARVAM_SPEAKER', 'simran_en_customer') || 'simran_en_customer',
    aiEnabled,
    allowLiveSmoke,
    fixtureMode: !isProduction && fixtureRequested,
    isProduction,
  };
}
