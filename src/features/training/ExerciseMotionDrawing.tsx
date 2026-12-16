import { useId, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useAppTheme } from '@/theme/theme';
import { motionGeometry } from './motion/geometry';
import { cameraAngle, fitCamera, projectSolids, SCENE_HEIGHT, SCENE_WIDTH, ScreenPoint } from './motion/projection';
import { mix } from './motion/rig';
import type { ExerciseMotion, Material } from './motion/sequence';

const palette: Record<Material, readonly [highlight: string, midtone: string, shade: string]> = {
  skin: ['#F7D5B6', '#CB9472', '#7F5145'],
  shirt: ['#83E7C3', '#3FAA90', '#155458'],
  shorts: ['#8C9FB7', '#4E657E', '#25364E'],
  shoe: ['#FAFBEE', '#AFC2BF', '#557076'],
  hair: ['#748590', '#425662', '#283844'],
  metal: ['#C4D3D7', '#73959F', '#3C566A'],
  pad: ['#7797AA', '#385769', '#213345'],
  load: ['#8EA4B3', '#506C82', '#273948'],
  accent: ['#F8D997', '#DCA965', '#975924'],
  cable: ['#BCD3D4', '#8AAAB3', '#4E6673'],
};
const materials = Object.entries(palette) as [Material, (typeof palette)[Material]][];
const gridValues = [-160, -120, -80, -40, 0, 40, 80, 120, 160];
const positionString = ([x, y]: ScreenPoint) => `${x.toFixed(1)} ${y.toFixed(1)}`;

export function ExerciseMotionDrawing({ motion, position, alternateAngle, label }: {
  motion: ExerciseMotion; position: number; alternateAngle: boolean; label: string;
}) {
  const { dark } = useAppTheme();
  const id = `motion-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const angle = cameraAngle(motion, alternateAngle);
  const camera = useMemo(() => fitCamera(motion, angle), [angle, motion]);
  const { rig, solids } = motionGeometry(motion, position);
  const sceneShapes = projectSolids(solids, camera);
  const { project } = camera;
  const water = motion.surface === 'water';
  const grid = useMemo(() => water
    ? [-46, -23, 24, 48, 72].map((lane) =>
      `M${positionString(project([-200, -58, lane]))}L${positionString(project([200, -58, lane]))}`).join('')
    : gridValues.flatMap((position) => [
    `M${positionString(project([-170, 0, position]))}L${positionString(project([170, 0, position]))}`,
    `M${positionString(project([position, 0, -170]))}L${positionString(project([position, 0, 170]))}`,
  ]).join(''), [project, water]);
  const center = mix(rig.hip, rig.chest, 0.42);
  const [shadowX, shadowY] = project([center[0], 0, center[2]]);
  const bodyShadowWidth = Math.min(87, 30 + Math.abs(rig.head[0] - rig.hip[0]) * 0.9);

  return <View style={[styles.stage, { backgroundColor: dark ? '#14242B' : '#E5F3EE' }]}>
    <Svg width="100%" height={286} viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      accessibilityRole="image" accessibilityLabel={label}>
      <Defs>
        <ClipPath id={`${id}-clip`}><Rect width={SCENE_WIDTH} height={SCENE_HEIGHT} rx={14} /></ClipPath>
        <LinearGradient id={`${id}-wall`} x1="20%" y1="0%" x2="95%" y2="100%">
          <Stop offset="0" stopColor={water ? (dark ? '#305B74' : '#E5F8FF') : (dark ? '#2E4951' : '#F6FFFB')} />
          <Stop offset="0.62" stopColor={water ? (dark ? '#174963' : '#B4E5F6') : (dark ? '#192F39' : '#DDEFE8')} />
          <Stop offset="1" stopColor={water ? (dark ? '#123247' : '#91CBE1') : (dark ? '#10212B' : '#CDDFDD')} />
        </LinearGradient>
        <RadialGradient id={`${id}-shadow`}>
          <Stop offset="0" stopColor="#0A1A26" stopOpacity={dark ? 0.68 : 0.28} />
          <Stop offset="1" stopColor="#0A1A26" stopOpacity={0} />
        </RadialGradient>
        {materials.map(([material, [light, mid, shade]]) => (
          <LinearGradient key={material} id={`${id}-${material}`} x1="0%" y1="12%" x2="100%" y2="87%">
            <Stop offset="0" stopColor={light} />
            <Stop offset="0.51" stopColor={mid} />
            <Stop offset="1" stopColor={shade} />
          </LinearGradient>
        ))}
      </Defs>
      <G clipPath={`url(#${id}-clip)`}>
        <Rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill={`url(#${id}-wall)`} />
        <Path d={grid} fill="none" stroke={dark ? '#8AB8B6' : '#5F9694'} strokeWidth={water ? 1.4 : 0.75} opacity={water ? 0.34 : 0.21} />
        {!water && <Ellipse cx={shadowX} cy={shadowY + 1} rx={bodyShadowWidth * camera.zoom} ry={10 * camera.zoom}
          fill={`url(#${id}-shadow)`} />}
        {sceneShapes.map(({ path, material, light, border }, index) => {
          const colors = palette[material];
          const fill = light === 'surface' ? `url(#${id}-${material})` : colors[light === 'light' ? 0 : 2];
          return <Path key={index} d={path} fill={fill} stroke={colors[2]} strokeWidth={border ? 0.65 : 0.38} />;
        })}
      </G>
    </Svg>
  </View>;
}

const styles = StyleSheet.create({ stage: { borderRadius: 14, overflow: 'hidden', width: '100%', maxWidth: 620, alignSelf: 'center' } });
