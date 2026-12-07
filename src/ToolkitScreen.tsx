import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Practice, practices } from './content';
import { BackIcon, PlayIcon } from './icons';
import { speak, stopSpeaking } from './speak';
import { colors, fonts } from './theme';
import { Button, Card, Label, s } from './ui';

export function ToolkitScreen() {
  const [open, setOpen] = useState<Practice | null>(null);
  if (open) return <PracticeView practice={open} onBack={() => setOpen(null)} />;

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 32, gap: 12 }}>
      <Text style={[s.h1, { fontSize: 30 }]}>Rachel's toolkit</Text>
      <Text style={s.muted}>Practices she'd walk you through. Tap one and follow along.</Text>
      <View style={{ gap: 10, marginTop: 6 }}>
        {practices.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => setOpen(p)}
            accessibilityRole="button"
            style={({ pressed }) => [
              {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                minHeight: 64,
                paddingVertical: 12,
                paddingHorizontal: 18,
                borderRadius: 18,
                borderWidth: 1,
                borderColor: colors.line,
                backgroundColor: colors.card,
              },
              pressed && { opacity: 0.8 },
            ]}
          >
            <View style={{ gap: 3, flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodySemi, fontSize: 16, color: colors.ink }}>{p.title}</Text>
              <Text style={{ fontFamily: fonts.body, fontSize: 13, color: colors.muted }}>
                {p.minutes} · {p.tag}
              </Text>
            </View>
            <PlayIcon color={colors.goldText} />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

function PracticeView({ practice, onBack }: { practice: Practice; onBack: () => void }) {
  const [i, setI] = useState(-1); // -1 = intro
  const [voiceOn, setVoiceOn] = useState(true);
  const done = i >= practice.steps.length;
  const current = i < 0 ? practice.intro : done ? 'Well done. Notice how you feel now.' : practice.steps[i];

  useEffect(() => {
    if (voiceOn) speak([current]);
    return () => stopSpeaking();
  }, [current, voiceOn]);

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 32, gap: 16 }}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back to toolkit" style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 2 }}>
        <BackIcon color={colors.goldText} />
        <Text style={{ fontFamily: fonts.bodySemi, color: colors.goldText, fontSize: 15 }}>Toolkit</Text>
      </Pressable>
      <Label>
        {practice.minutes} · {practice.tag}
      </Label>
      <Text style={[s.h1, { fontSize: 30 }]}>{practice.title}</Text>
      <Card style={{ minHeight: 180, justifyContent: 'center', padding: 24 }}>
        {i >= 0 && !done ? <Label>{`Step ${i + 1} of ${practice.steps.length}`}</Label> : null}
        <Text style={[s.h2, { fontSize: 22 }]}>{current}</Text>
      </Card>
      {done ? (
        <Button title="Back to toolkit" onPress={onBack} />
      ) : (
        <Button title={i < 0 ? 'Begin' : 'Next'} onPress={() => setI(i + 1)} />
      )}
      <Button title={voiceOn ? 'Reading aloud: on' : 'Reading aloud: off'} kind="outline" onPress={() => setVoiceOn(!voiceOn)} />
    </ScrollView>
  );
}
