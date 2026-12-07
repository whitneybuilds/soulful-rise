import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Reply, studio, Teaching } from './api';
import { BackIcon } from './icons';
import { colors, fonts } from './theme';
import { Button, Card, Label, Orb, s } from './ui';
import { startListening, voiceAvailable } from './voice';

// Rachel's studio. Opened by holding the Soulful Rise name at the top for
// two seconds, then entering her studio code. Everything she saves here
// shapes how the app answers.

const CODE_KEY = 'soulful-rise-studio-code';
const topics = ['triggers', 'anxiety', 'sleep', 'body', 'gut', 'travel', 'grief', 'relationships', 'general'];

type Mode = 'home' | 'teach' | 'try';

export function StudioScreen({ onClose }: { onClose: () => void }) {
  const [code, setCode] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(CODE_KEY).then((c) => {
      setCode(c);
      setChecking(false);
    });
  }, []);

  if (checking) return <ActivityIndicator style={{ marginTop: 40 }} color={colors.goldText} />;
  if (!code) return <Unlock onUnlock={setCode} onClose={onClose} />;
  return (
    <Studio
      code={code}
      onClose={onClose}
      onLock={async () => {
        await AsyncStorage.removeItem(CODE_KEY);
        setCode(null);
      }}
    />
  );
}

function Header({ title, onBack, back = 'Close' }: { title: string; onBack: () => void; back?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Pressable onPress={onBack} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44 }}>
        <BackIcon color={colors.skyText} />
        <Text style={{ fontFamily: fonts.bodySemi, color: colors.skyText, fontSize: 15 }}>{back}</Text>
      </Pressable>
      <Label color={colors.skyText}>Only Rachel sees this</Label>
      <Text style={[s.h1, { fontSize: 30 }]}>{title}</Text>
    </View>
  );
}

function Unlock({ onUnlock, onClose }: { onUnlock: (c: string) => void; onClose: () => void }) {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function go() {
    setBusy(true);
    setErr('');
    try {
      await studio.check(value.trim());
      await AsyncStorage.setItem(CODE_KEY, value.trim());
      onUnlock(value.trim());
    } catch (e: any) {
      setErr(e?.message || 'That code didn’t work.');
    }
    setBusy(false);
  }
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 22, gap: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <Header title="Rachel's studio" onBack={onClose} />
      <Text style={s.muted}>Enter your studio code.</Text>
      <TextInput value={value} onChangeText={setValue} secureTextEntry autoCapitalize="none" style={[s.input, { minHeight: 56 }]} accessibilityLabel="Studio code" />
      {err ? <Text style={[s.muted, { color: '#9A2F1F' }]}>{err}</Text> : null}
      <Button title={busy ? 'Checking' : 'Open studio'} onPress={go} disabled={busy || !value.trim()} />
    </ScrollView>
  );
}

function Studio({ code, onClose, onLock }: { code: string; onClose: () => void; onLock: () => void }) {
  const [mode, setMode] = useState<Mode>('home');
  const [teachings, setTeachings] = useState<Teaching[] | null>(null);

  const load = useCallback(() => {
    studio
      .list(code)
      .then((r) => setTeachings(r.teachings))
      .catch(() => setTeachings([]));
  }, [code]);
  useEffect(load, [load]);

  if (mode === 'teach') return <Teach code={code} onDone={() => { setMode('home'); load(); }} />;
  if (mode === 'try') return <TryIt code={code} onDone={() => { setMode('home'); load(); }} />;

  function confirmDelete(t: Teaching) {
    Alert.alert('Remove this teaching?', t.title, [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => studio.remove(code, t.id).then(load) },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 22, gap: 14, paddingBottom: 32 }}>
      <Header title="Rachel's studio" onBack={onClose} />
      <Text style={s.muted}>Speak into it anytime. Every teaching shapes how Soulful Rise answers.</Text>
      <Button title="Record a teaching" kind="gold" onPress={() => setMode('teach')} style={{ minHeight: 60 }} />
      <Card tone="sky">
        <Text style={[s.body, { fontFamily: fonts.bodyBold }]}>Is this you?</Text>
        <Text style={s.body}>Try a situation and see how the app would answer. If it's not you, say what you'd say instead.</Text>
        <Button title="Try it" kind="outline" onPress={() => setMode('try')} style={{ marginTop: 6 }} />
      </Card>
      <Label color={colors.muted}>{teachings ? `Your teachings · ${teachings.length}` : 'Your teachings'}</Label>
      {teachings === null ? <ActivityIndicator color={colors.goldText} /> : null}
      {teachings?.length === 0 ? <Text style={s.muted}>Nothing yet. Your first teaching is the start of everything.</Text> : null}
      {teachings?.map((t) => (
        <Pressable key={t.id} onLongPress={() => confirmDelete(t)} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 3 }}>
          <Text style={{ fontFamily: fonts.bodySemi, fontSize: 15, color: colors.ink }}>{t.title}</Text>
          <Text style={s.small} numberOfLines={2}>
            {[t.topic, t.source].filter(Boolean).join(' · ')} · {t.body}
          </Text>
        </Pressable>
      ))}
      {teachings && teachings.length > 0 ? <Text style={s.small}>Press and hold a teaching to remove it.</Text> : null}
      <Button title="Lock studio on this phone" kind="outline" onPress={onLock} style={{ marginTop: 10 }} />
    </ScrollView>
  );
}

function useDictation(setText: (fn: (prev: string) => string) => void) {
  const [on, setOn] = useState(false);
  const stop = useRef<() => void>(() => {});
  const base = useRef('');
  async function toggle(current: string) {
    if (on) {
      stop.current();
      setOn(false);
      return;
    }
    base.current = current ? current + ' ' : '';
    setOn(true);
    stop.current = await startListening({
      onText: (t) => setText(() => base.current + t),
      onEnd: () => setOn(false),
      onError: (m) => {
        setOn(false);
        Alert.alert(m);
      },
    });
  }
  useEffect(() => () => stop.current(), []);
  return { on, toggle, stop: () => { stop.current(); setOn(false); } };
}

function Teach({ code, onDone, initial }: { code: string; onDone: () => void; initial?: { title: string; body: string; source: string } }) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [body, setBody] = useState(initial?.body ?? '');
  const [topic, setTopic] = useState('general');
  const [busy, setBusy] = useState(false);
  const [usedVoice, setUsedVoice] = useState(false);
  const dict = useDictation((fn) => setBody(fn));
  const hasVoice = voiceAvailable();

  async function save() {
    dict.stop();
    setBusy(true);
    try {
      await studio.add(code, { title: title.trim() || body.trim().slice(0, 48), body: body.trim(), topic, source: initial?.source ?? (usedVoice ? 'voice' : 'written') });
      onDone();
    } catch (e: any) {
      Alert.alert(e?.message || 'Could not save. Try again.');
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, gap: 14, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <Header title="New teaching" onBack={onDone} back="Studio" />
        <Text style={s.muted}>Talk the way you would to a client. What's happening, what you'd say, what you'd have them do.</Text>
        {hasVoice ? (
          <Pressable
            onPress={() => {
              setUsedVoice(true);
              dict.toggle(body);
            }}
            accessibilityRole="button"
            accessibilityLabel={dict.on ? 'Stop recording' : 'Start recording'}
            style={{ alignItems: 'center' }}
          >
            <Orb size={100} fast={dict.on} />
            <Text style={[s.label, { color: colors.goldText, marginTop: -8 }]}>{dict.on ? 'Listening · tap to pause' : 'Tap to speak'}</Text>
          </Pressable>
        ) : null}
        <TextInput value={title} onChangeText={setTitle} placeholder="Short title, e.g. Panic on a plane" placeholderTextColor={colors.muted} style={[s.input, { minHeight: 56 }]} />
        <TextInput value={body} onChangeText={setBody} onFocus={dict.stop} multiline placeholder="Your teaching" placeholderTextColor={colors.muted} style={[s.input, { minHeight: 200 }]} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {topics.map((t) => (
            <Pressable
              key={t}
              onPress={() => setTopic(t)}
              accessibilityRole="button"
              accessibilityState={{ selected: topic === t }}
              style={[s.chip, topic === t && { backgroundColor: colors.ink, borderColor: colors.ink }]}
            >
              <Text style={[s.chipText, topic === t && { color: colors.ground }]}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <Button title={busy ? 'Saving' : 'Save teaching'} onPress={save} disabled={busy || body.trim().length < 10} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function TryIt({ code, onDone }: { code: string; onDone: () => void }) {
  const [situation, setSituation] = useState('');
  const [reply, setReply] = useState<Reply | null>(null);
  const [busy, setBusy] = useState(false);
  const [fixing, setFixing] = useState(false);

  async function run() {
    setBusy(true);
    setReply(null);
    try {
      setReply(await studio.tryOut(code, situation.trim()));
    } catch (e: any) {
      Alert.alert(e?.message || 'Could not get a reply.');
    }
    setBusy(false);
  }

  if (fixing && reply) {
    return (
      <Teach
        code={code}
        onDone={onDone}
        initial={{
          title: `When someone says: ${situation.trim().slice(0, 40)}`,
          body: `When someone says "${situation.trim()}", here's what I'd actually say: `,
          source: 'correction',
        }}
      />
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, gap: 14, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <Header title="Is this you?" onBack={onDone} back="Studio" />
        <TextInput value={situation} onChangeText={setSituation} multiline placeholder="Type what a client might say" placeholderTextColor={colors.muted} style={s.input} />
        <Button title={busy ? 'Thinking' : 'See the reply'} onPress={run} disabled={busy || situation.trim().length < 4} />
        {reply?.kind === 'crisis' ? (
          <Card tone="sky">
            <Label color={colors.skyText}>Safety reply</Label>
            <Text style={s.body}>{reply.message}</Text>
          </Card>
        ) : null}
        {reply?.kind === 'reply' ? (
          <>
            <Text style={s.h2}>{reply.hear}</Text>
            <Card><Label>Right now</Label><Text style={s.body}>{reply.now}</Text></Card>
            <Card tone="sky"><Label color={colors.skyText}>For your body</Label><Text style={s.body}>{reply.body}</Text></Card>
            <Card><Label>One small step</Label><Text style={s.body}>{reply.step}</Text></Card>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title="That's me" kind="soft" onPress={onDone} style={{ flex: 1 }} />
              <Button title="Not me" onPress={() => setFixing(true)} style={{ flex: 1 }} />
            </View>
          </>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

