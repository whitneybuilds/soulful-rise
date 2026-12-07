import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { askRachel, Reply } from './api';
import { feelings, safetyLine } from './content';
import { MicIcon } from './icons';
import { speak, stopSpeaking } from './speak';
import { colors } from './theme';
import { Button, Card, Chip, Label, Orb, s } from './ui';
import { startListening, voiceAvailable } from './voice';

type Step = 'home' | 'listening' | 'thinking' | 'reply' | 'error';

export function TalkScreen() {
  const [step, setStep] = useState<Step>('home');
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [reply, setReply] = useState<Reply | null>(null);
  const [error, setError] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const stopRef = useRef<() => void>(() => {});
  const baseText = useRef('');

  useEffect(() => () => {
    stopRef.current();
    stopSpeaking();
  }, []);

  async function begin(prefill = '') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setText(prefill);
    baseText.current = prefill ? prefill + ' ' : '';
    setNote(null);
    setStep('listening');
    if (!voiceAvailable()) {
      setNote('Type it out, or tap the mic on your keyboard to speak.');
      return;
    }
    setListening(true);
    stopRef.current = await startListening({
      onText: (t) => setText(baseText.current + t),
      onEnd: () => setListening(false),
      onError: (m) => {
        setListening(false);
        setNote(m);
      },
    });
  }

  function stopMic() {
    stopRef.current();
    stopRef.current = () => {};
    setListening(false);
  }

  async function send() {
    const said = text.trim();
    if (!said) return;
    stopMic();
    setStep('thinking');
    try {
      const r = await askRachel(said);
      setReply(r);
      setStep('reply');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e: any) {
      setError(e?.message || 'Something went quiet. Try again.');
      setStep('error');
    }
  }

  function reset() {
    stopMic();
    stopSpeaking();
    setSpeaking(false);
    setText('');
    setReply(null);
    setStep('home');
  }

  function toggleSpeak() {
    if (!reply || reply.kind !== 'reply') return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speak([reply.hear, 'Right now. ' + reply.now, 'For your body. ' + reply.body, 'One small step. ' + reply.step], () => setSpeaking(false));
  }

  if (step === 'home') {
    return (
      <ScrollView contentContainerStyle={{ alignItems: 'center', paddingHorizontal: 22, paddingBottom: 32, paddingTop: 8 }}>
        <Text style={[s.h1, { textAlign: 'center' }]}>Hey love.{'\n'}What's coming up?</Text>
        <Text style={[s.muted, { marginTop: 10, textAlign: 'center', fontSize: 16 }]}>Say it out loud. Messy is fine.</Text>
        <Pressable onPress={() => begin()} accessibilityRole="button" accessibilityLabel="Tap to talk" style={{ marginTop: 4 }}>
          <Orb>
            <MicIcon size={44} color="#7A4E00" />
          </Orb>
        </Pressable>
        <Text style={[s.label, { color: colors.goldText, fontSize: 14, letterSpacing: 0.5, textTransform: 'none', marginTop: -6 }]}>Tap and talk</Text>
        <Text style={[s.muted, { marginTop: 26, marginBottom: 12, fontSize: 13 }]}>Or start with a feeling</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
          {feelings.map((f) => (
            <Chip key={f.label} title={f.label} onPress={() => begin(f.prompt)} />
          ))}
        </View>
      </ScrollView>
    );
  }

  if (step === 'listening') {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 32, gap: 16 }} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: 'center' }}>
            <Label>{listening ? 'Listening' : 'Say it your way'}</Label>
            <Pressable onPress={listening ? stopMic : () => begin(text)} accessibilityRole="button" accessibilityLabel={listening ? 'Stop listening' : 'Listen again'}>
              <Orb size={120} fast={listening} />
            </Pressable>
          </View>
          {note ? <Text style={[s.muted, { textAlign: 'center' }]}>{note}</Text> : null}
          <TextInput
            value={text}
            onChangeText={(t) => {
              setText(t);
              baseText.current = t ? t + ' ' : '';
            }}
            onFocus={stopMic}
            multiline
            autoFocus={!voiceAvailable()}
            placeholder="What's going on?"
            placeholderTextColor={colors.muted}
            style={s.input}
            accessibilityLabel="What you want to say"
          />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Button title="Start over" kind="outline" onPress={reset} style={{ flex: 1 }} />
            <Button title="That's it" onPress={send} disabled={!text.trim()} style={{ flex: 1.4 }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  if (step === 'thinking') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80 }}>
        <Orb size={120} fast />
        <Text style={[s.muted, { marginTop: 8 }]}>Sitting with what you said</Text>
      </View>
    );
  }

  if (step === 'error') {
    return (
      <View style={{ flex: 1, padding: 22, justifyContent: 'center', gap: 16 }}>
        <Text style={s.h2}>{error}</Text>
        <Button title="Try again" onPress={send} />
        <Button title="Start over" kind="outline" onPress={reset} />
      </View>
    );
  }

  // Reply
  if (reply?.kind === 'crisis') {
    return (
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 32, gap: 14 }}>
        <Label color={colors.skyText}>You matter</Label>
        <Text style={s.h2}>{reply.message}</Text>
        <Button title="Call 988 (US)" onPress={() => Linking.openURL('tel:988')} />
        <Button title="Text 988 (US)" kind="outline" onPress={() => Linking.openURL('sms:988')} />
        <Text style={s.muted}>Outside the US, call your local emergency number. If you can, reach out to someone you trust and tell them how you're feeling.</Text>
        <Button title="Back" kind="soft" onPress={reset} />
      </ScrollView>
    );
  }

  if (!reply) return null;
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 32, gap: 14 }}>
      <Text style={s.h2}>{reply.hear}</Text>
      <Button title={speaking ? 'Stop reading' : 'Hear it read aloud'} kind="soft" onPress={toggleSpeak} />
      <Card>
        <Label>Right now</Label>
        <Text style={s.body}>{reply.now}</Text>
      </Card>
      <Card tone="sky">
        <Label color={colors.skyText}>For your body</Label>
        <Text style={s.body}>{reply.body}</Text>
      </Card>
      <Card>
        <Label>One small step</Label>
        <Text style={s.body}>{reply.step}</Text>
      </Card>
      <Button title="Talk again" onPress={reset} />
      <Text style={[s.small, { marginTop: 4 }]}>{safetyLine}</Text>
    </ScrollView>
  );
}
