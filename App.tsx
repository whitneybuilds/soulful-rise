import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts, Outfit_500Medium, Outfit_600SemiBold } from '@expo-google-fonts/outfit';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import * as Haptics from 'expo-haptics';
import { TalkScreen } from './src/TalkScreen';
import { ToolkitScreen } from './src/ToolkitScreen';
import { StudioScreen } from './src/StudioScreen';
import { MicIcon, SunIcon } from './src/icons';
import { colors, fonts } from './src/theme';

type Tab = 'talk' | 'toolkit';

export default function App() {
  const [loaded] = useFonts({ Outfit_500Medium, Outfit_600SemiBold, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold });
  const [tab, setTab] = useState<Tab>('talk');
  const [studioOpen, setStudioOpen] = useState(false);
  const [talkKey, setTalkKey] = useState(0);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.ground }} />;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.ground }} edges={['top', 'bottom']}>
        <View style={{ height: 56, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable
            delayLongPress={2000}
            onLongPress={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
              setStudioOpen(true);
            }}
            accessibilityLabel="Soulful Rise"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
          >
            <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: colors.gold, shadowColor: colors.gold, shadowOpacity: 0.8, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } }}>
              <View style={{ position: 'absolute', top: 3, left: 4, width: 14, height: 14, borderRadius: 7, backgroundColor: colors.goldSoft }} />
            </View>
            <Text style={{ fontFamily: fonts.displayBold, fontSize: 19, color: colors.ink, letterSpacing: -0.2 }}>Soulful Rise</Text>
          </Pressable>
          <Text style={{ fontFamily: fonts.body, fontSize: 13, color: colors.muted }}>with Rachel</Text>
        </View>

        <View style={{ flex: 1 }}>
          {studioOpen ? (
            <StudioScreen onClose={() => setStudioOpen(false)} />
          ) : tab === 'talk' ? (
            <TalkScreen key={talkKey} />
          ) : (
            <ToolkitScreen />
          )}
        </View>

        {studioOpen ? null : (
          <View style={{ height: 64, flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.line, paddingHorizontal: 40 }}>
            {(
              [
                { id: 'talk', label: 'Talk', Icon: MicIcon },
                { id: 'toolkit', label: 'Toolkit', Icon: SunIcon },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = tab === id;
              const color = active ? colors.goldText : colors.muted;
              return (
                <Pressable
                  key={id}
                  onPress={() => {
                    if (id === 'talk' && tab === 'talk') setTalkKey((k) => k + 1);
                    setTab(id);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 }}
                >
                  <Icon color={color} />
                  <Text style={{ fontFamily: fonts.bodySemi, fontSize: 12, color }}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
