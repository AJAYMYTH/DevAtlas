import type { ChatRequest, ChatResponse, Language } from '@/lib/shared/contracts';
import { getLessonById } from './lesson-index';

/**
 * Explicit local fixtures used ONLY in offline tests / Playwright e2e when
 * DEVATLAS_TEST_FIXTURE=true and NODE_ENV !== 'production'.
 * Never used silently when live Sarvam calls fail (docs/09-SAFETY.md).
 */
export function buildFixtureChatReply(input: ChatRequest): Pick<ChatResponse, 'answer' | 'followUp'> {
  const lesson = getLessonById(input.lessonId);
  const lessonTitle = lesson?.title ?? input.lessonId;

  const lang = input.language;
  if (input.mode === 'review' && input.review) {
    if (lang === 'kn-IN') {
      return {
        answer: `[Simulated fixture] ನಿಮ್ಮ "${input.review.title}" draft ನಲ್ಲಿ ಬದಲಾವಣೆಯ ಉದ್ದೇಶ ಚೆನ್ನಾಗಿದೆ. ಆದರೆ README.md ನಲ್ಲಿ ಯಾವ file path ಬದಲಾಗಿದೆ (examples/start.py -> examples/hello.py) ಮತ್ತು ನೀವು ಏನು ಪರಿಶೀಲಿಸಿದ್ದೀರಿ ಎಂಬುದನ್ನು ಸೇರಿಸಿ.`,
        followUp: 'ನೀವು diff ಮತ್ತು file tree ಎರಡನ್ನೂ ಹೋಲಿಸಿದ್ದೀರಾ?',
      };
    }
    if (lang === 'hi-IN') {
      return {
        answer: `[Simulated fixture] आपके "${input.review.title}" draft की दिशा सही है। कृपया README.md में बदला हुआ path (examples/start.py -> examples/hello.py) और आपने क्या जांच की, यह स्पष्ट लिखें।`,
        followUp: 'क्या आपने diff और file tree दोनों की तुलना की है?',
      };
    }
    return {
      answer: `[Simulated fixture] Good start on "${input.review.title}". To make it clearer for a reviewer, name the exact path change in README.md (examples/start.py to examples/hello.py) and state your manual verification step honestly.`,
      followUp: 'Did you compare both the diff and the repository file tree?',
    };
  }

  if (input.mode === 'hint') {
    if (lang === 'kn-IN') {
      return {
        answer: `[Simulated fixture] "${lessonTitle}" ಪಾಠದ ಪ್ರಕಾರ, ಮೊದಲು ಯಾವ filename ಬದಲಾಗಿದೆ ಎಂಬುದನ್ನು diff ನಲ್ಲಿ ಗಮನಿಸಿ. ಉದಾಹರಣೆಗೆ git switch -c docs/fix-readme-path ಬಳಸಿ ಕೇಂದ್ರೀಕೃತ ಬದಲಾವಣೆ ಮಾಡಿ.`,
        followUp: 'ನೀವು ಯಾವ ಎರಡು file paths ಹೋಲಿಸಿದ್ದೀರಿ?',
      };
    }
    if (lang === 'hi-IN') {
      return {
        answer: `[Simulated fixture] "${lessonTitle}" पाठ के अनुसार, पहले diff में देखिए कि कौन-सा filename बदला है। उदाहरण के लिए git switch -c docs/fix-readme-path जैसे फोकस्ड branch का उपयोग करें।`,
        followUp: 'आपने किन दो file paths की तुलना की?',
      };
    }
    return {
      answer: `[Simulated fixture] From "${lessonTitle}": check the removed and added lines in the diff first. Keep technical commands exact, such as git switch -c docs/fix-readme-path.`,
      followUp: 'Which exact filename changed between the old and new lines?',
    };
  }

  // explain mode
  if (lang === 'kn-IN') {
    return {
      answer: `[Simulated fixture] "${lessonTitle}" ಪಾಠದ ಸಾರಾಂಶ: pull request ಎಂದರೆ ನಿಮ್ಮ ಬದಲಾವಣೆಯನ್ನು merge ಮಾಡುವ ಮೊದಲು reviewer ಪರಿಶೀಲಿಸಲು ಕೇಳುವುದು. ನೀವು ಏನು ಬದಲಿಸಿದ್ದೀರಿ, ಯಾಕೆ ಮುಖ್ಯ, ಮತ್ತು ಹೇಗೆ ಪರಿಶೀಲಿಸಿದ್ದೀರಿ ಎಂಬುದನ್ನು ತಿಳಿಸಿ. (ಉದಾ: git branch, README.md)`,
      followUp: 'ನೀವು ಇನ್ನೂ ಯಾವ command ಅಥವಾ check ಬಗ್ಗೆ ತಿಳಿಯಲು ಬಯಸುತ್ತೀರಿ?',
    };
  }
  if (lang === 'hi-IN') {
    return {
      answer: `[Simulated fixture] "${lessonTitle}" पाठ का सार: pull request का मतलब है अपने बदलाव को merge करने से पहले reviewer से जांच करवाना। बताएं कि क्या बदला, क्यों ज़रूरी है, और आपने कैसे जांचा। (उदा: git branch, README.md)`,
      followUp: 'क्या आप किसी और command या verification step के बारे में पूछना चाहते हैं?',
    };
  }
  return {
    answer: `[Simulated fixture] From "${lessonTitle}": a pull request explains what changed, why it helps users, and how you actually checked it. Keep exact terms like git branch and README.md unchanged.`,
    followUp: 'Which verification step can you honestly report for your draft?',
  };
}

export function buildFixtureTranscript(language: Language): string {
  if (language === 'kn-IN') return 'Git ನಲ್ಲಿ branch ಯಾಕೆ ಬೇಕು?';
  if (language === 'hi-IN') return 'Git में branch क्यों बनाते हैं?';
  return 'Why should I explain my manual check in a pull request?';
}

// Tiny valid silent MP3 frame sequence (~0.1s) for offline audio lifecycle tests
const MINIMAL_MP3_BYTES = new Uint8Array([
  0xff, 0xfb, 0x90, 0x64, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0xff, 0xfb, 0x90, 0x64, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
]);

export function buildFixtureMp3Base64(): string {
  return Buffer.from(MINIMAL_MP3_BYTES).toString('base64');
}
