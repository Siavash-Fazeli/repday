import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Polyline, Rect } from 'react-native-svg';
import { useAppTheme } from '@/theme/theme';
import { BodyPose, Point, VisualFrame, VisualScene } from './exerciseVisuals';

const pair = (p: Point) => p.join(',');
const points = (list: readonly Point[]) => list.map(pair).join(' ');
const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

function Person({ pose }: { pose: BodyPose }) {
  const { colors, dark } = useAppTheme();
  const skin = '#BF8967', trousers = dark ? '#90A7BB' : '#445F76', shoe = dark ? '#BCCCD7' : '#283D50';
  const shoulder = middle(...pose.shoulders), hip = middle(...pose.hips);
  const length = Math.hypot(hip[0] - shoulder[0], hip[1] - shoulder[1]);
  const nx = (hip[1] - shoulder[1]) / length, ny = -(hip[0] - shoulder[0]) / length;
  const torso: Point[] = pose.facing === 'front' ? [[136, shoulder[1]], [184, shoulder[1]], [180, hip[1]], [140, hip[1]]] : [
    [shoulder[0] - nx * 14, shoulder[1] - ny * 14], [shoulder[0] + nx * 14, shoulder[1] + ny * 14],
    [hip[0] + nx * 11, hip[1] + ny * 11], [hip[0] - nx * 11, hip[1] - ny * 11],
  ];
  const leg = (index: 0 | 1) => <G opacity={index === 0 && pose.facing === 'right' ? 0.55 : 1}>
    <Polyline points={points([pose.hips[index], pose.knees[index], pose.ankles[index]])} fill="none" stroke={trousers} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
    <Line x1={pose.ankles[index][0]} y1={pose.ankles[index][1]} x2={pose.feet[index][0]} y2={pose.feet[index][1]} stroke={shoe} strokeWidth={9} strokeLinecap="round" />
  </G>;
  const arm = (index: 0 | 1) => {
    const sleeve = middle(pose.shoulders[index], pose.elbows[index]);
    return <G opacity={index === 0 && pose.facing === 'right' ? 0.55 : 1}>
      <Polyline points={points([pose.shoulders[index], pose.elbows[index], pose.hands[index]])} fill="none" stroke={skin} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <Line x1={pose.shoulders[index][0]} y1={pose.shoulders[index][1]} x2={sleeve[0]} y2={sleeve[1]} stroke={colors.primary} strokeWidth={13} strokeLinecap="round" />
      <Circle cx={pose.hands[index][0]} cy={pose.hands[index][1]} r={5} fill={skin} />
    </G>;
  };
  return <G>
    {leg(0)}{arm(0)}
    <Line x1={shoulder[0]} y1={shoulder[1]} x2={pose.head[0]} y2={pose.head[1]} stroke={skin} strokeWidth={10} strokeLinecap="round" />
    <Polygon points={points(torso)} fill={colors.primary} stroke={colors.primary} strokeWidth={6} strokeLinejoin="round" />
    {leg(1)}
    <Circle cx={pose.head[0]} cy={pose.head[1]} r={13} fill={skin} />
    <Path d={`M ${pose.head[0] - 12} ${pose.head[1] - 3} Q ${pose.head[0] - 13} ${pose.head[1] - 18} ${pose.head[0] + 5} ${pose.head[1] - 12}`} stroke={shoe} strokeWidth={5} fill="none" strokeLinecap="round" />
    <Circle cx={pose.head[0] + (pose.facing === 'front' ? -4 : 6)} cy={pose.head[1] - 1} r={1.3} fill={shoe} />
    {pose.facing === 'front' && <Circle cx={pose.head[0] + 4} cy={pose.head[1] - 1} r={1.3} fill={shoe} />}
    {arm(1)}
  </G>;
}

function Equipment({ scene, pose, foreground = false }: { scene: VisualScene; pose: BodyPose; foreground?: boolean }) {
  const { colors } = useAppTheme();
  const metal = colors.textMuted, pad = colors.text, handle = colors.strength;
  const hand = middle(...pose.hands);
  if (foreground) {
    if (['bench', 'deadlift', 'row', 'shoulder'].includes(scene)) {
      const left = Math.min(...pose.hands.map((p) => p[0])) - 18, right = Math.max(...pose.hands.map((p) => p[0])) + 18;
      return <G><Line x1={left - 5} y1={hand[1]} x2={right + 5} y2={hand[1]} stroke={metal} strokeWidth={4} /><Rect x={left - 3} y={hand[1] - 14} width={7} height={28} rx={2} fill={handle} /><Rect x={right - 4} y={hand[1] - 14} width={7} height={28} rx={2} fill={handle} /></G>;
    }
    if (scene === 'curl') return <G>{pose.hands.map(([x, y], index) => <G key={index} opacity={index === 0 ? 0.55 : 1}><Line x1={x - 12} y1={y} x2={x + 12} y2={y} stroke={metal} strokeWidth={4} /><Rect x={x - 15} y={y - 9} width={6} height={18} rx={2} fill={handle} /><Rect x={x + 9} y={y - 9} width={6} height={18} rx={2} fill={handle} /></G>)}</G>;
    if (scene === 'pulldown') return <G><Line x1={160} y1={19} x2={160} y2={hand[1] - 4} stroke={metal} strokeWidth={2} /><Polyline points={points([[pose.hands[0][0] - 10, hand[1] + 4], pose.hands[0], [160, hand[1] - 4], pose.hands[1], [pose.hands[1][0] + 10, hand[1] + 4]])} stroke={handle} strokeWidth={5} fill="none" strokeLinecap="round" /></G>;
    if (scene === 'triceps') return <G><Line x1={249} y1={35} x2={hand[0]} y2={hand[1]} stroke={metal} strokeWidth={2} /><Line x1={hand[0] - 15} y1={hand[1]} x2={hand[0] + 15} y2={hand[1]} stroke={handle} strokeWidth={5} strokeLinecap="round" /></G>;
    if (scene === 'rowing') return <G><Line x1={258} y1={148} x2={hand[0]} y2={hand[1]} stroke={metal} strokeWidth={2} /><Line x1={hand[0]} y1={hand[1] - 7} x2={hand[0]} y2={hand[1] + 7} stroke={handle} strokeWidth={5} strokeLinecap="round" /></G>;
    return null;
  }
  if (scene === 'bench') return <G>
    <Path d="M 45 226 V 45 H 55 M 45 140 H 139 M 65 164 V 226 M 174 164 V 226" stroke={metal} strokeWidth={5} fill="none" strokeLinejoin="round" />
    <Rect x={44} y={156} width={144} height={10} rx={5} fill={pad} />
  </G>;
  if (scene === 'pulldown') return <G>
    <Path d="M 78 226 V 18 H 242 V 226 M 160 176 V 226" fill="none" stroke={metal} strokeWidth={5} strokeLinejoin="round" />
    <Rect x={131} y={167} width={58} height={10} rx={4} fill={pad} /><Rect x={114} y={172} width={24} height={8} rx={4} fill={pad} /><Rect x={182} y={172} width={24} height={8} rx={4} fill={pad} /><Circle cx={160} cy={18} r={5} fill={pad} />
  </G>;
  if (scene === 'pullup') return <G><Path d="M 76 244 V 35 H 244 V 244" stroke={metal} strokeWidth={5} fill="none" strokeLinejoin="round" /><Line x1={94} y1={35} x2={225} y2={35} stroke={handle} strokeWidth={6} strokeLinecap="round" /></G>;
  if (scene === 'legpress') {
    const plate = pose.feet[1][0] + 4;
    return <G><Path d="M 43 222 H 286 M 62 104 L 99 176 H 134 M 102 178 V 221" fill="none" stroke={metal} strokeWidth={6} strokeLinejoin="round" /><Path d="M 60 98 L 98 170 H 133" fill="none" stroke={pad} strokeWidth={13} strokeLinejoin="round" /><Line x1={plate} y1={110} x2={plate} y2={179} stroke={pad} strokeWidth={9} strokeLinecap="round" /><Line x1={plate} y1={180} x2={plate + 8} y2={221} stroke={metal} strokeWidth={5} /></G>;
  }
  if (scene === 'triceps') return <G><Path d="M 280 225 V 29 H 249" stroke={metal} strokeWidth={6} fill="none" /><Rect x={263} y={127} width={32} height={79} rx={4} fill={colors.border} />{[142, 156, 170, 184].map((y) => <Line key={y} x1={267} y1={y} x2={291} y2={y} stroke={metal} strokeWidth={2} />)}<Circle cx={249} cy={35} r={7} stroke={metal} strokeWidth={3} fill={colors.surfaceMuted} /></G>;
  if (scene === 'rowing') return <G><Path d="M 43 196 H 250 M 53 196 V 223 M 251 196 V 223" stroke={metal} strokeWidth={5} fill="none" /><Circle cx={267} cy={176} r={28} stroke={metal} strokeWidth={5} fill={colors.border} /><Circle cx={267} cy={176} r={16} stroke={metal} strokeWidth={2} fill="none" /><Line x1={205} y1={165} x2={226} y2={199} stroke={pad} strokeWidth={6} /><Rect x={pose.hips[1][0] - 21} y={183} width={33} height={9} rx={4} fill={pad} /></G>;
  return null;
}

export function ExerciseDrawing({ scene, frame, label }: { scene: VisualScene; frame: VisualFrame; label: string }) {
  const { colors } = useAppTheme();
  const arrow = frame.arrow;
  const ground = scene === 'pullup' ? 244 : 228;
  const direction = arrow ? Math.atan2(arrow[1][1] - arrow[0][1], arrow[1][0] - arrow[0][0]) : 0;
  const arrowhead: Point[] = arrow ? [arrow[1], [arrow[1][0] - Math.cos(direction - 0.5) * 11, arrow[1][1] - Math.sin(direction - 0.5) * 11], [arrow[1][0] - Math.cos(direction + 0.5) * 11, arrow[1][1] - Math.sin(direction + 0.5) * 11]] : [];
  return <Svg width="100%" height={248} viewBox="0 0 320 248" accessibilityRole="image" accessibilityLabel={label}>
    <Rect x={0} y={0} width={320} height={248} rx={16} fill={colors.surfaceMuted} />
    <Ellipse cx={160} cy={ground + 1} rx={117} ry={scene === 'pullup' ? 3 : 7} fill={colors.border} />
    <Line x1={23} y1={ground} x2={298} y2={ground} stroke={colors.border} strokeWidth={2} />
    <Equipment scene={scene} pose={frame.pose} />
    <Person pose={frame.pose} />
    <Equipment scene={scene} pose={frame.pose} foreground />
    {arrow && <G><Line x1={arrow[0][0]} y1={arrow[0][1]} x2={arrow[1][0]} y2={arrow[1][1]} stroke={colors.primary} strokeWidth={3} strokeDasharray="4 4" strokeLinecap="round" /><Polygon points={points(arrowhead)} fill={colors.primary} /></G>}
  </Svg>;
}
