import { View, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { useAppTheme } from '@/theme/theme';

const SIZE = 148;
const STROKE = 13;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface GoalDialProps {
  percentage: number;
  pacePercentage: number;
  workoutDays: number;
  goal: number;
  accessibilityLabel: string;
}

export function GoalDial({ percentage, pacePercentage, workoutDays, goal, accessibilityLabel }: GoalDialProps) {
  const { colors } = useAppTheme();
  const boundedProgress = Math.min(100, Math.max(0, percentage));
  const boundedPace = Math.min(100, Math.max(0, pacePercentage));
  const angle = (boundedPace / 100) * Math.PI * 2 - Math.PI / 2;
  const markerX = SIZE / 2 + RADIUS * Math.cos(angle);
  const markerY = SIZE / 2 + RADIUS * Math.sin(angle);

  return (
    <View accessibilityRole="progressbar" accessibilityLabel={accessibilityLabel} style={styles.root}>
      <Svg width={SIZE} height={SIZE}>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke={colors.surfaceMuted} strokeWidth={STROKE} />
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={percentage >= 100 ? colors.success : colors.primary}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          strokeDashoffset={CIRCUMFERENCE * (1 - boundedProgress / 100)}
          rotation={-90}
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
        {pacePercentage > 0 && pacePercentage < 100 ? (
          <Circle cx={markerX} cy={markerY} r={5} fill={colors.surface} stroke={colors.warning} strokeWidth={3} />
        ) : null}
      </Svg>
      <View pointerEvents="none" style={styles.center}>
        <AppText variant="hero" style={{ color: percentage >= 100 ? colors.success : colors.primary }}>{percentage}%</AppText>
        <AppText variant="caption" muted>{workoutDays} / {goal}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' },
});
