import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AnimatedPressable } from '@/components/ui/AnimatedPressable';
import { GlassBar } from '@/components/ui/GlassBar';
import { Text } from '@/components/ui';
import { useTheme } from '@/theme/ThemeContext';
import { space } from '@/theme/tokens';

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backIcon?: keyof typeof Ionicons.glyphMap;
  right?: ReactNode;
  /** Larger editorial title used on top-level screens. */
  large?: boolean;
};

/**
 * Shared page header rendered as a floating liquid-glass bar: a circular glass
 * back button, a title and optional trailing action. The frosted surface makes
 * every screen's top bar match the dock's language.
 */
export function ScreenHeader({ title, subtitle, onBack, backIcon = 'chevron-back', right, large = true }: Props) {
  const { colors } = useTheme();
  return (
    <GlassBar style={styles.wrap}>
      {onBack ? (
        <AnimatedPressable
          onPress={onBack}
          accessibilityRole="button"
          style={[styles.iconBtn, { backgroundColor: colors.card }]}
        >
          <Ionicons name={backIcon} size={20} color={colors.text} />
        </AnimatedPressable>
      ) : (
        <View style={styles.iconBtn} />
      )}
      <View style={{ flex: 1 }}>
        <Text variant={large ? 'title' : 'subheading'} font="uiBold" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color="secondary" numberOfLines={1} style={{ marginTop: 1 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ?? <View style={styles.iconBtn} />}
    </GlassBar>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    marginHorizontal: space[4],
    marginTop: space[2],
    marginBottom: space[2],
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
