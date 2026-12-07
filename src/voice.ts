// Speech to text, done on the phone by Apple's own speech recognition.
// It needs the real app build (TestFlight). Inside Expo Go the module is
// missing, so the app falls back to typing (the keyboard mic still works).

type Listener = { remove: () => void };

let mod: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  mod = require('expo-speech-recognition').ExpoSpeechRecognitionModule;
  if (!mod || typeof mod.start !== 'function') mod = null;
} catch {
  mod = null;
}

export const voiceAvailable = (): boolean => {
  if (!mod) return false;
  try {
    return mod.isRecognitionAvailable?.() ?? true;
  } catch {
    return false;
  }
};

export async function startListening(handlers: {
  onText: (text: string) => void;
  onEnd: () => void;
  onError: (message: string) => void;
}): Promise<() => void> {
  if (!mod) {
    handlers.onError('Voice works in the TestFlight app. For now, type it or use the keyboard mic.');
    return () => {};
  }
  const perm = await mod.requestPermissionsAsync();
  if (!perm.granted) {
    handlers.onError('Soulful Rise needs the microphone to hear you. You can turn it on in Settings.');
    return () => {};
  }
  const subs: Listener[] = [
    mod.addListener('result', (e: any) => {
      const text = e?.results?.[0]?.transcript;
      if (text) handlers.onText(text);
    }),
    mod.addListener('end', () => handlers.onEnd()),
    mod.addListener('error', (e: any) => {
      if (e?.error !== 'no-speech' && e?.error !== 'aborted') {
        handlers.onError('I lost you for a second. Try again, or type it.');
      }
    }),
  ];
  mod.start({ lang: 'en-US', interimResults: true, continuous: true, addsPunctuation: true });
  return () => {
    try {
      mod.stop();
    } catch {}
    subs.forEach((s) => s.remove());
  };
}
