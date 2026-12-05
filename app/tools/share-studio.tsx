import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { Text } from '@/components/ui';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { getAyahs, getSurah, getSurahTranslations } from '@/db/queries';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/ThemeContext';
import { radius, space } from '@/theme/tokens';

type Template = 'minimal' | 'ornate' | 'dark';

export default function ShareStudioScreen() {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const rtl = i18n.language.startsWith('ar');
  const { defaultTranslation } = useSettings();

  const [surahId, setSurahId] = useState(1);
  const [ayahNo, setAyahNo] = useState(1);
  const [surah, setSurah] = useState<any>(null);
  const [verses, setVerses] = useState<any[]>([]);
  const [translation, setTranslation] = useState('');
  const [template, setTemplate] = useState<Template>('minimal');
  const [busy, setBusy] = useState(false);
  const cardRef = useRef<View>(null);

  const rtlFont = rtl ? 'Amiri_400Regular' : 'Inter_400Regular';

  const load = async (s: number) => {
    const [sRow, ayahs] = await Promise.all([getSurah(s), getAyahs(s)]);
    setSurah(sRow);
    setVerses(ayahs);
    setAyahNo(1);
    const tr = await getSurahTranslations(s, defaultTranslation ?? 'en.sahih').catch(() => []);
    setTranslation('');
  };
  // load translation for current ayah
  const loadTranslation = async () => {
    try {
      const tr = await getSurahTranslations(surahId, defaultTranslation ?? 'en.sahih');
      const row = tr.find((r: any) => r.ayah === ayahNo);
      setTranslation(row?.text ?? '');
    } catch {
      setTranslation('');
    }
  };

  useEffect(() => {
    load(surahId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadTranslation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surahId, ayahNo, verses]);

  const verse = verses.find((v: any) => v.ayah === ayahNo) ?? verses[0];

  const capture = async (): Promise<string | null> => {
    if (!cardRef.current) return null;
    try {
      return await captureRef(cardRef.current, { format: 'png', quality: 1 });
    } catch (e) {
      Alert.alert(t('shareStudio.error'));
      return null;
    }
  };

  const handleShare = async () => {
    setBusy(true);
    const uri = await capture();
    if (uri) {
      const ok = await Sharing.isAvailableAsync();
      if (ok) await Sharing.shareAsync(uri, { mimeType: 'image/png' });
    }
    setBusy(false);
  };

  const handleSave = async () => {
    setBusy(true);
    const uri = await capture();
    if (uri) {
      const perm = await MediaLibrary.requestPermissionsAsync();
      if (perm.granted) {
        await MediaLibrary.saveToLibraryAsync(uri);
        Alert.alert(t('shareStudio.saved'));
      } else {
        Alert.alert(t('shareStudio.permission'));
      }
    }
    setBusy(false);
  };

  const bg =
    template === 'dark'
      ? '#0E0F11'
      : template === 'ornate'
      ? '#F4EFE3'
      : '#FFFFFF';
  const textColor =
    template === 'dark' ? '#F5F1E8' : template === 'ornate' ? '#1C1A14' : '#141517';
  const accent = template === 'dark' ? '#C9A227' : '#8A6A12';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title={t('shareStudio.title')} onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space[4], paddingBottom: insets.bottom + space[8] }}>
        {/* controls */}
        <View style={styles.row}>
          <Pressable onPress={() => { const n = Math.max(1, surahId - 1); setSurahId(n); load(n); }} style={styles.navBtn}>
            <Ionicons name="chevron-back" size={18} color={colors.text} />
          </Pressable>
          <Text variant="bodySmall" font="uiBold" style={{ flex: 1, textAlign: 'center' }}>
            {surah ? (rtl ? surah.name : surah.english_name) : '…'} · {ayahNo}
          </Text>
          <Pressable onPress={() => { const n = Math.min(114, surahId + 1); setSurahId(n); load(n); }} style={styles.navBtn}>
            <Ionicons name="chevron-forward" size={18} color={colors.text} />
          </Pressable>
        </View>

        {verses.length > 0 ? (
          <View style={styles.row}>
            <Pressable onPress={() => setAyahNo((a) => Math.max(1, a - 1))} style={styles.navBtn}>
              <Ionicons name="chevron-back" size={18} color={colors.text} />
            </Pressable>
            <Text variant="caption" color="secondary" style={{ flex: 1, textAlign: 'center' }}>
              {t('shareStudio.ayah')} {ayahNo} / {verses.length}
            </Text>
            <Pressable onPress={() => setAyahNo((a) => Math.min(verses.length, a + 1))} style={styles.navBtn}>
              <Ionicons name="chevron-forward" size={18} color={colors.text} />
            </Pressable>
          </View>
        ) : (
          <ActivityIndicator style={{ marginTop: space[4] }} />
        )}

        <View style={{ flexDirection: 'row', gap: space[2], marginTop: space[4] }}>
          {(['minimal', 'ornate', 'dark'] as Template[]).map((tpl) => (
            <Pressable
              key={tpl}
              onPress={() => setTemplate(tpl)}
              style={[
                styles.chip,
                {
                  borderColor: template === tpl ? colors.primary : colors.hairline,
                  backgroundColor: template === tpl ? colors.primarySoft : colors.card,
                },
              ]}
            >
              <Text variant="micro" font="uiBold" color={template === tpl ? 'primary' : 'secondary'}>
                {t(`shareStudio.tpl_${tpl}`)}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* preview card */}
        <View style={{ alignItems: 'center', marginTop: space[5] }}>
          <View ref={cardRef} collapsable={false} style={[styles.card, { backgroundColor: bg, width: 320 }]}>
            <Text style={[styles.arabic, { color: textColor }]} numberOfLines={6}>
              {verse?.text ?? ''}
            </Text>
            {translation ? (
              <Text style={[styles.translation, { color: textColor, opacity: 0.78 }]}>
                {translation}
              </Text>
            ) : null}
            <View style={[styles.footer, { borderTopColor: accent }]}>
              <Text style={[styles.surah, { color: accent }]}>
                {surah ? (rtl ? surah.name : surah.english_name) : ''} · {ayahNo}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: space[3], marginTop: space[5] }}>
          <Pressable
            onPress={handleShare}
            disabled={busy}
            style={[styles.btn, { backgroundColor: colors.primary, flex: 1, opacity: busy ? 0.6 : 1 }]}
          >
            <Ionicons name="share-outline" size={18} color={colors.textOnEmphasis} />
            <Text variant="bodySmall" font="uiBold" style={{ color: colors.textOnEmphasis }}>{t('shareStudio.share')}</Text>
          </Pressable>
          <Pressable
            onPress={handleSave}
            disabled={busy}
            style={[styles.btn, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.hairline, flex: 1, opacity: busy ? 0.6 : 1 }]}
          >
            <Ionicons name="download-outline" size={18} color={colors.text} />
            <Text variant="bodySmall" font="uiBold">{t('shareStudio.save')}</Text>
          </Pressable>
        </View>

        <Text variant="micro" color="tertiary" style={{ textAlign: 'center', marginTop: space[4] }}>
          {t('shareStudio.hint')}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2], marginTop: space[3] },
  navBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(127,127,127,0.25)' },
  chip: { paddingHorizontal: space[3], paddingVertical: space[2], borderRadius: 999, borderWidth: 1 },
  card: { padding: 24, borderRadius: 20, minHeight: 260, justifyContent: 'space-between' },
  arabic: { fontFamily: 'Amiri_400Regular', fontSize: 22, lineHeight: 40, textAlign: 'center', writingDirection: 'rtl' },
  translation: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 12 },
  footer: { marginTop: 16, paddingTop: 12, borderTopWidth: 1, alignItems: 'center' },
  surah: { fontFamily: 'Inter_600SemiBold', fontSize: 12, letterSpacing: 0.6 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: space[3], borderRadius: radius.md },
});
