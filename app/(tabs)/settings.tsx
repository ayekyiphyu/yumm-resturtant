import type { ReactNode } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { Check, ChevronRight, Flag, Mail, Store } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

import { useApp } from '../../src/AppContext';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { LOCALES, LOCALE_FLAGS, LOCALE_LABELS } from '../../src/i18n';
import { LINE_HEIGHT_MY, color, font, radius, space, type } from '../../src/theme';
import { MAX_TEXT_WIDTH, useLayout, useUIText } from '../../src/ui';

/** Where the contact rows send mail. Set in .env; the rows are disabled without it. */
const CONTACT_EMAIL = process.env.EXPO_PUBLIC_CONTACT_EMAIL;

/** Always in all three languages, so anyone can find the switch. */
const LANGUAGE_HEADING = '言語 · LANGUAGE · ဘာသာစကား';

/** 2026-09-25T… -> 2026/09/25 */
function formatDate(iso: string | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())}`;
}

export default function SettingsScreen() {
  const { locale, setLocale, t, bundle } = useApp();
  const tx = useUIText();
  const { pad } = useLayout();
  const side = pad(MAX_TEXT_WIDTH);

  const mail = (subject: string) => {
    if (!CONTACT_EMAIL) return;
    Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[Yummy] ${subject}`)}`);
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={t.tabSettings} maxWidth={MAX_TEXT_WIDTH} />
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: side }]}>

        {/* Always has Burmese in it, so always needs the taller line. */}
        <Text style={[styles.sectionTitle, styles.languageHeading]}>{LANGUAGE_HEADING}</Text>
        <View style={styles.group}>
          {LOCALES.map((l, i) => {
            const active = locale === l;
            return (
              <Pressable
                key={l}
                onPress={() => setLocale(l)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                style={[styles.row, i > 0 && styles.rowDivider, active && styles.rowActive]}
              >
                <Text style={styles.flag}>{LOCALE_FLAGS[l]}</Text>
                <Text
                  style={[
                    styles.rowText,
                    active && styles.rowTextActive,
                    l === 'my' && (active ? styles.myBold : styles.my),
                  ]}
                >
                  {LOCALE_LABELS[l]}
                </Text>
                {active ? <Check color={color.paper} size={20} /> : null}
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.note, tx(styles.note)]}>{t.namesNote}</Text>

        <Text style={[styles.sectionTitle, tx(styles.sectionTitle)]}>{t.contact}</Text>
        <View style={styles.group}>
          <LinkRow icon={Mail} label={t.contactDeveloper} onPress={() => mail(t.contactDeveloper)} />
          <LinkRow icon={Flag} label={t.reportError} onPress={() => mail(t.reportError)} divider />
          <LinkRow icon={Store} label={t.requestListing} onPress={() => mail(t.requestListing)} divider />
        </View>

        <Text style={[styles.sectionTitle, tx(styles.sectionTitle)]}>{t.about}</Text>
        <View style={styles.group}>
          <InfoRow label={t.appVersion}>{Constants.expoConfig?.version ?? '—'}</InfoRow>
          <InfoRow label={t.dataUpdated} divider>
            {formatDate(bundle?.updatedAt)}
          </InfoRow>
        </View>
      </ScrollView>
    </View>
  );
}

function LinkRow({
  icon: Icon,
  label,
  onPress,
  divider,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  divider?: boolean;
}) {
  const disabled = !CONTACT_EMAIL;
  const tx = useUIText();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="link"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.row,
        divider && styles.rowDivider,
        pressed && styles.rowPressed,
        disabled && styles.rowDisabled,
      ]}
    >
      <Icon color={color.laphet} size={20} />
      <Text style={[styles.rowText, tx(styles.rowText)]}>{label}</Text>
      <ChevronRight color={color.inkSoft} size={18} />
    </Pressable>
  );
}

function InfoRow({
  label,
  children,
  divider,
}: {
  label: string;
  children: ReactNode;
  divider?: boolean;
}) {
  const tx = useUIText();
  return (
    <View style={[styles.row, divider && styles.rowDivider]}>
      <Text style={[styles.rowText, styles.infoLabel, tx(styles.rowText)]}>{label}</Text>
      <Text style={styles.infoValue}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.canvas },
  content: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xxl },
  sectionTitle: {
    ...type.caption,
    fontFamily: font.jaBold,
    fontWeight: '700',
    color: color.inkSoft,
    marginTop: space.lg,
    marginBottom: space.sm,
  },
  languageHeading: { lineHeight: Math.ceil(13 * LINE_HEIGHT_MY) },
  group: {
    borderRadius: radius.lg,
    backgroundColor: color.paper,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 56,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  rowDivider: { borderTopWidth: 1, borderTopColor: color.border },
  rowActive: { backgroundColor: color.laphet, borderTopColor: color.laphet },
  rowPressed: { backgroundColor: color.border },
  rowDisabled: { opacity: 0.5 },
  flag: { fontSize: 20, lineHeight: 26 },
  rowText: { ...type.body, flex: 1, fontFamily: font.ja, color: color.ink },
  rowTextActive: { color: color.paper, fontFamily: font.jaBold },
  my: { fontFamily: font.my, lineHeight: 17 * LINE_HEIGHT_MY },
  myBold: { fontFamily: font.myBold, fontWeight: 'normal', lineHeight: 17 * LINE_HEIGHT_MY },
  infoLabel: { color: color.inkSoft },
  infoValue: { ...type.body, fontFamily: font.ja, color: color.ink },
  note: {
    ...type.caption,
    fontFamily: font.ja,
    color: color.inkSoft,
    marginTop: space.sm,
  },
});
