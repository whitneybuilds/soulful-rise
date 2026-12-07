import * as Speech from 'expo-speech';

// Reads text aloud in a calm voice on the phone itself. Free, no account.
let chosenVoice: string | undefined;
let looked = false;

async function pickVoice() {
  if (looked) return chosenVoice;
  looked = true;
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const english = voices.filter((v) => v.language?.startsWith('en'));
    const best =
      english.find((v) => v.quality === Speech.VoiceQuality.Enhanced && /Ava|Zoe|Samantha|Allison|Serena|Karen|Moira/.test(v.name)) ||
      english.find((v) => v.quality === Speech.VoiceQuality.Enhanced) ||
      english.find((v) => /Samantha|Karen|Moira/.test(v.name));
    chosenVoice = best?.identifier;
  } catch {}
  return chosenVoice;
}

export async function speak(parts: string[], onDone?: () => void) {
  Speech.stop();
  const voice = await pickVoice();
  parts.forEach((text, i) => {
    Speech.speak(text, {
      voice,
      rate: 0.92,
      pitch: 1.0,
      onDone: i === parts.length - 1 ? onDone : undefined,
      onStopped: i === parts.length - 1 ? onDone : undefined,
    });
  });
}

export function stopSpeaking() {
  Speech.stop();
}
