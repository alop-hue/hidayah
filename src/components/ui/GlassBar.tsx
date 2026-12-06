import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';

// Blur is optional so the bar degrades gracefully where the native module is
// missing (older dev builds, web).
let BlurView: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  BlurView = require('expo-blur').BlurView;
} catch {
  BlurView = null;
}

/**
 * Liquid-glass surface shared by every floating top bar, so the app's headers
 * speak the same frosted language as the dock: real blur when a BlurTarget is
 * in scope, a frosted tint + top specular highlight everywhere else.
 */
export function GlassBar({
  children,
  style,
  blurTarget,
  radius = 24,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  blurTarget?: React.RefObject<View | null>;
  radius?: number;
}) {
  const { colors, mode } = useTheme();
  const canBlur = Boolean(BlurView && blurTarget);
  return (
    <View
      style={[
        styles.bar,
        {
          borderRadius: radius,
          borderColor: colors.glassBorder,
          shadowColor: '#000',
        },
        style,
      ]}
    >
      {canBlur ? (
        <BlurView
          blurTarget={blurTarget}
          intensity={Platform.OS === 'android' ? 80 : 40}
          tint={mode === 'light' ? 'light' : 'dark'}
          blurMethod={
            Platform.OS === 'android'
              ? (Platform.Version as number) >= 31
                ? 'dimezisBlurViewSdk31Plus'
                : 'dimezisBlurView'
              : undefined
          }
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: colors.glass, opacity: canBlur ? 0.4 : 1 },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.specular,
          { backgroundColor: mode === 'light' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.16)' },
        ]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth * 2,
    shadowOpacity: 0.26,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  specular: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: StyleSheet.hairlineWidth * 2,
    opacity: 0.8,
  },
});
