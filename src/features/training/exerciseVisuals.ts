// Original schematic artwork. Coordinates describe key positions, not a measured motion path.
// Reference pages and review scope are recorded in docs/EXERCISE_VISUALS.md.
export type Point = readonly [number, number];
export interface BodyPose {
  head: Point;
  shoulders: readonly [Point, Point]; hips: readonly [Point, Point];
  elbows: readonly [Point, Point]; hands: readonly [Point, Point];
  knees: readonly [Point, Point]; ankles: readonly [Point, Point]; feet: readonly [Point, Point];
  facing: 'front' | 'right';
}
type Copy = { en: string; tr: string };
export interface VisualFrame { title: Copy; cue: Copy; pose: BodyPose; arrow?: readonly [Point, Point] }
export type VisualScene = 'squat' | 'bench' | 'deadlift' | 'row' | 'pulldown' | 'shoulder' | 'legpress' | 'curl' | 'triceps' | 'lunge' | 'pullup' | 'pushup' | 'rowing';
export interface ExerciseVisual { scene: VisualScene; variant: Copy; frames: readonly VisualFrame[] }
export interface ExerciseVideo { provider: string; url: string }

const copy = (en: string, tr: string): Copy => ({ en, tr });
const shift = ([x, y]: Point): Point => [x - 9, y - 2];
function side(head: Point, shoulder: Point, hip: Point, elbow: Point, hand: Point, knee: Point, ankle: Point, far?: { knee: Point; ankle: Point; foot?: Point }, foot?: Point): BodyPose {
  return { head, shoulders: [shift(shoulder), shoulder], hips: [shift(hip), hip], elbows: [shift(elbow), elbow], hands: [shift(hand), hand],
    knees: [far?.knee ?? shift(knee), knee], ankles: [far?.ankle ?? shift(ankle), ankle],
    feet: [far?.foot ?? (far ? [far.ankle[0] + 16, far.ankle[1] + 6] : shift(foot ?? [ankle[0] + 17, ankle[1] + 6])), foot ?? [ankle[0] + 17, ankle[1] + 6]], facing: 'right' };
}
function front(head: Point, shoulderY: number, hipY: number, elbows: readonly [Point, Point], hands: readonly [Point, Point], seated = false): BodyPose {
  return { head, shoulders: [[142, shoulderY], [178, shoulderY]], hips: [[150, hipY], [170, hipY]], elbows, hands,
    knees: seated ? [[130, 183], [190, 183]] : [[146, hipY + 31], [174, hipY + 31]],
    ankles: seated ? [[130, 216], [190, 216]] : [[140, hipY + 63], [180, hipY + 63]],
    feet: seated ? [[117, 222], [203, 222]] : [[127, hipY + 69], [193, hipY + 69]], facing: 'front' };
}
const frame = (pose: BodyPose, enTitle: string, trTitle: string, enCue: string, trCue: string, arrow?: readonly [Point, Point]): VisualFrame => ({ pose, title: copy(enTitle, trTitle), cue: copy(enCue, trCue), arrow });
const stand = side([150, 43], [146, 72], [145, 143], [177, 112], [209, 120], [145, 179], [145, 216]);
const squat = side([164, 83], [147, 107], [103, 168], [180, 114], [217, 120], [167, 168], [145, 216]);
const benchTop = side([63, 132], [91, 144], [173, 144], [104, 107], [109, 69], [215, 170], [210, 216]);
const benchLow = { ...benchTop, elbows: [[138, 160], [147, 162]], hands: [[116, 122], [125, 124]] } satisfies BodyPose;
const deadliftLow = side([187, 78], [167, 102], [115, 152], [169, 152], [169, 205], [158, 179], [148, 216]);
const deadliftTop = side([151, 43], [150, 72], [147, 143], [161, 110], [166, 148], [146, 179], [146, 216]);
const rowLow = side([182, 87], [159, 108], [104, 141], [165, 144], [170, 179], [146, 177], [133, 216]);
const rowHigh = { ...rowLow, elbows: [[117, 126], [126, 128]], hands: [[149, 136], [158, 138]] } satisfies BodyPose;
const pulldownTop = front([160, 75], 103, 161, [[129, 68], [191, 68]], [[115, 36], [205, 36]], true);
const pulldownLow = { ...pulldownTop, elbows: [[108, 139], [212, 139]], hands: [[115, 108], [205, 108]] } satisfies BodyPose;
const shoulderLow = front([160, 72], 100, 151, [[112, 129], [208, 129]], [[111, 99], [209, 99]]);
const shoulderTop = { ...shoulderLow, elbows: [[129, 64], [191, 64]], hands: [[121, 28], [199, 28]] } satisfies BodyPose;
const pressLow = side([65, 72], [86, 97], [117, 159], [98, 138], [113, 176], [164, 107], [200, 151], undefined, [211, 145]);
const pressHigh = { ...pressLow, knees: [[179, 144], [188, 146]], ankles: [[242, 151], [251, 153]], feet: [[253, 145], [262, 147]] } satisfies BodyPose;
const curlLow = side([149, 45], [146, 74], [145, 145], [151, 112], [155, 153], [145, 181], [145, 216]);
const curlHigh = { ...curlLow, hands: [[173, 80], [182, 82]] } satisfies BodyPose;
const tricepsHigh = side([126, 44], [124, 73], [124, 144], [138, 109], [174, 96], [128, 180], [124, 216]);
const tricepsLow = { ...tricepsHigh, hands: [[135, 149], [144, 151]] } satisfies BodyPose;
const lungeLow = side([149, 71], [149, 100], [148, 162], [159, 134], [150, 159], [203, 163], [203, 216], { knee: [104, 207], ankle: [73, 201], foot: [88, 223] });
const pullupLow = front([160, 78], 106, 161, [[128, 70], [192, 70]], [[112, 35], [208, 35]]);
const pullupHigh = front([160, 22], 50, 105, [[118, 73], [202, 73]], [[112, 35], [208, 35]]);
const pushupTop = side([238, 125], [214, 145], [144, 168], [217, 181], [221, 216], [93, 189], [53, 213], undefined, [47, 225]);
const pushupLow = side([249, 170], [225, 186], [151, 198], [187, 206], [221, 216], [99, 205], [53, 213], undefined, [47, 225]);
const rowingCatch = side([180, 91], [168, 118], [143, 172], [201, 128], [232, 140], [207, 134], [207, 180], undefined, [220, 190]);
const rowingDrive = side([133, 92], [121, 118], [92, 172], [154, 128], [190, 140], [152, 175], [207, 180], undefined, [220, 190]);
const rowingFinish = side([67, 89], [74, 116], [92, 172], [80, 149], [121, 139], [152, 175], [207, 180], undefined, [220, 190]);

const visuals: Record<VisualScene, ExerciseVisual> = {
  squat: { scene: 'squat', variant: copy('Bodyweight squat · side view', 'Vücut ağırlığıyla squat · yandan'), frames: [
    frame(stand, 'Set up', 'Hazırlık', 'Set your feet and steady your trunk. Arms can help you balance.', 'Ayaklarını yerleştir ve gövdeni sabitle. Kolların dengene yardımcı olabilir.'),
    frame(squat, 'Lower', 'Alçal', 'Bend at your hips and knees. Keep your heels supported at a comfortable depth.', 'Kalça ve dizlerinden bükül. Rahat bir derinlikte topuklarını yerde tut.', [[245, 97], [245, 164]]),
    frame(stand, 'Stand', 'Doğrul', 'Press through your feet and return smoothly to standing.', 'Ayaklarınla zemini it ve kontrollü biçimde dik duruşa dön.', [[244, 164], [244, 97]]),
  ] },
  bench: { scene: 'bench', variant: copy('Barbell bench press · side view', 'Bar ile bench press · yandan'), frames: [
    frame(benchTop, 'Set up', 'Hazırlık', 'Keep your feet planted, hips on the bench and shoulder blades steady. Use safeties or a spotter.', 'Ayaklarını yere bas, kalçanı sehpada ve kürek kemiklerini sabit tut. Güvenlik desteği veya yardımcı kullan.'),
    frame(benchLow, 'Lower', 'İndir', 'Bring the bar toward your chest with control; do not bounce it.', 'Barı göğsüne doğru kontrollü indir; sektirme.', [[240, 75], [240, 125]]),
    frame(benchTop, 'Press', 'İt', 'Press back up while keeping your body supported.', 'Vücudun destekli kalırken barı yeniden yukarı it.', [[240, 125], [240, 75]]),
  ] },
  deadlift: { scene: 'deadlift', variant: copy('Barbell deadlift · side view', 'Bar ile deadlift · yandan'), frames: [
    frame(deadliftLow, 'Set up', 'Hazırlık', 'Bring the bar close to your shins, hinge at your hips and brace your trunk.', 'Barı kaval kemiklerine yakın tut, kalçadan eğil ve gövdeni sabitle.'),
    frame(deadliftTop, 'Lift', 'Kaldır', 'Extend hips and knees together. Finish tall without leaning backward.', 'Kalça ve dizlerini birlikte aç. Geriye yaslanmadan dik dur.', [[219, 194], [219, 134]]),
    frame(deadliftLow, 'Return', 'Geri dön', 'Move your hips back, then bend your knees to return the bar to the floor.', 'Kalçanı geriye al, ardından dizlerini bükerek barı yere indir.', [[219, 134], [219, 194]]),
  ] },
  row: { scene: 'row', variant: copy('Bent-over barbell row · side view', 'Öne eğilerek bar çekiş · yandan'), frames: [
    frame(rowLow, 'Set up', 'Hazırlık', 'Hinge forward with soft knees. Keep the same trunk angle throughout.', 'Dizlerini hafif büküp kalçadan öne eğil. Hareket boyunca gövde açını koru.'),
    frame(rowHigh, 'Pull', 'Çek', 'Draw the bar toward your abdomen by moving your elbows backward.', 'Dirseklerini geriye götürerek barı karnına yaklaştır.', [[222, 181], [222, 129]]),
    frame(rowLow, 'Lower', 'İndir', 'Extend your arms slowly without swinging your trunk.', 'Gövdeni savurmadan kollarını kontrollü uzat.', [[222, 129], [222, 181]]),
  ] },
  pulldown: { scene: 'pulldown', variant: copy('Lat pulldown · front view', 'Lat pulldown · önden'), frames: [
    frame(pulldownTop, 'Set up', 'Hazırlık', 'Sit with your feet supported and the thigh pad adjusted.', 'Ayaklarını destekle ve uyluk minderini ayarlayarak otur.'),
    frame(pulldownLow, 'Pull', 'Çek', 'Bring the bar in front of your head toward the upper chest. Keep your torso steady.', 'Barı başının önünden üst göğsüne doğru çek. Gövdeni sabit tut.', [[239, 45], [239, 109]]),
    frame(pulldownTop, 'Release', 'Kontrollü bırak', 'Allow the bar to rise with control instead of letting the weight pull you up.', 'Ağırlığın seni yukarı çekmesine izin vermeden barı kontrollü yükselt.', [[239, 109], [239, 45]]),
  ] },
  shoulder: { scene: 'shoulder', variant: copy('Standing barbell press · front view', 'Ayakta bar ile omuz press · önden'), frames: [
    frame(shoulderLow, 'Set up', 'Hazırlık', 'Hold the bar at the front of your shoulders with your trunk braced.', 'Gövdeni sabitle ve barı omuzlarının önünde tut.'),
    frame(shoulderTop, 'Press', 'İt', 'Press overhead without leaning backward or arching your lower back.', 'Geriye yaslanmadan ve belini aşırı çukurlaştırmadan başının üzerine it.', [[244, 99], [244, 34]]),
    frame(shoulderLow, 'Lower', 'İndir', 'Return to the front of your shoulders with control.', 'Barı omuzlarının önüne kontrollü biçimde indir.', [[244, 34], [244, 99]]),
  ] },
  legpress: { scene: 'legpress', variant: copy('Seated leg press · side view', 'Oturarak leg press · yandan'), frames: [
    frame(pressLow, 'Set up', 'Hazırlık', 'Keep your back and pelvis on the pads and both feet on the platform. Follow your machine’s setup instructions.', 'Sırtını ve kalçanı mindere, iki ayağını platforma yerleştir. Kendi makinenin ayar talimatını izle.'),
    frame(pressHigh, 'Press', 'İt', 'Push the platform away without forcefully locking your knees.', 'Dizlerini sertçe kilitlemeden platformu it.', [[205, 83], [266, 83]]),
    frame(pressLow, 'Return', 'Geri dön', 'Bend your knees with control; keep your pelvis on the pad.', 'Dizlerini kontrollü bük; kalçanı minderden ayırma.', [[266, 83], [205, 83]]),
  ] },
  curl: { scene: 'curl', variant: copy('Dumbbell curl · side view', 'Dambıl ile biceps curl · yandan'), frames: [
    frame(curlLow, 'Set up', 'Hazırlık', 'Stand steadily, with upper arms close to your sides and palms facing forward.', 'Dengeli dur; üst kolların gövdene yakın, avuçların ileri dönük olsun.'),
    frame(curlHigh, 'Curl', 'Kaldır', 'Bend your elbows without swinging your body. Keep your wrists aligned.', 'Vücudunu savurmadan dirseklerini bük. Bileklerini düz tut.', [[226, 150], [226, 87]]),
    frame(curlLow, 'Lower', 'İndir', 'Lower slowly while keeping your upper arms in place.', 'Üst kollarının konumunu koruyarak yavaşça indir.', [[226, 87], [226, 150]]),
  ] },
  triceps: { scene: 'triceps', variant: copy('Cable pushdown · side view', 'Kablo ile triceps pushdown · yandan'), frames: [
    frame(tricepsHigh, 'Set up', 'Hazırlık', 'Face the high cable with your elbows close to your ribs.', 'Üst kabloya dön ve dirseklerini gövdene yakın tut.'),
    frame(tricepsLow, 'Push down', 'Aşağı it', 'Extend at the elbows while keeping your upper arms still.', 'Üst kolların sabitken dirseklerini açarak tutacağı aşağı it.', [[200, 115], [200, 166]]),
    frame(tricepsHigh, 'Return', 'Geri dön', 'Bend your elbows with control; avoid rocking your whole body.', 'Tüm vücudunu sallamadan dirseklerini kontrollü bük.', [[200, 166], [200, 115]]),
  ] },
  lunge: { scene: 'lunge', variant: copy('Forward lunge · side view', 'Öne adımlı lunge · yandan'), frames: [
    frame(stand, 'Set up', 'Hazırlık', 'Stand balanced and prepare to take a comfortable step forward.', 'Dengeli dur ve rahat bir ileri adım için hazırlan.'),
    frame(lungeLow, 'Step and lower', 'Adım at ve alçal', 'Bend both knees, keeping your front foot planted and trunk steady.', 'Öndeki ayak tabanın yerde ve gövden sabitken iki dizini bük.', [[253, 104], [253, 168]]),
    frame(stand, 'Return', 'Geri dön', 'Push through your front foot to return. Repeat on the other side.', 'Öndeki ayağınla iterek başlangıca dön. Diğer tarafla tekrarla.', [[253, 168], [253, 104]]),
  ] },
  pullup: { scene: 'pullup', variant: copy('Pull-up · front view', 'Barfiks · önden'), frames: [
    frame(pullupLow, 'Set up', 'Hazırlık', 'Hold a secure bar and steady your body before pulling.', 'Sağlam barı kavra ve çekişten önce vücudunu sabitle.'),
    frame(pullupHigh, 'Pull up', 'Yukarı çek', 'Draw elbows downward as your body rises. Avoid reaching with your neck.', 'Vücudun yükselirken dirseklerini aşağı çek. Boynunu uzatarak yetişmeye çalışma.', [[246, 125], [246, 59]]),
    frame(pullupLow, 'Lower', 'İn', 'Lower with control and avoid swinging.', 'Sallanmadan kontrollü biçimde aşağı in.', [[246, 59], [246, 125]]),
  ] },
  pushup: { scene: 'pushup', variant: copy('Floor push-up · side view', 'Yerde şınav · yandan'), frames: [
    frame(pushupTop, 'Set up', 'Hazırlık', 'Support your body on hands and toes, keeping head, trunk and legs aligned.', 'Ellerinden ve ayak uçlarından destek al; başını, gövdeni ve bacaklarını hizala.'),
    frame(pushupLow, 'Lower', 'Alçal', 'Bend your elbows without letting your hips sag.', 'Kalçanı düşürmeden dirseklerini bük.', [[276, 129], [276, 179]]),
    frame(pushupTop, 'Press', 'İt', 'Push the floor away while keeping the same body alignment.', 'Vücut hizanı koruyarak zemini it.', [[276, 179], [276, 129]]),
  ] },
  rowing: { scene: 'rowing', variant: copy('Rowing ergometer · side view', 'Kürek ergometresi · yandan'), frames: [
    frame(rowingCatch, 'Catch', 'Başlangıç', 'Reach with straight arms and hinge from the hips; keep your shoulders relaxed.', 'Kollarını uzat ve kalçadan öne eğil; omuzlarını rahat tut.'),
    frame(rowingDrive, 'Leg drive', 'Bacakla itiş', 'Push with your legs first, keeping your arms long.', 'Önce bacaklarınla it; kollarını uzun tut.', [[158, 210], [94, 210]]),
    frame(rowingFinish, 'Finish', 'Çekişi bitir', 'Open at the hips, then draw the handle toward your lower ribs. Keep wrists straight.', 'Kalçadan açıl, ardından tutacağı alt kaburgalarına çek. Bileklerini düz tut.', [[183, 90], [126, 90]]),
    frame(rowingDrive, 'Recovery', 'Dönüş', 'Extend arms, hinge forward, then bend your knees once the handle clears them to return to the catch.', 'Önce kollarını uzat ve öne eğil. Tutacak dizlerini geçince dizlerini bükerek başlangıca dön.', [[94, 210], [158, 210]]),
  ] },
};

const mayo = 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/';
const nasm = 'https://www.nasm.org/resource-center/exercise-library/';
// Optional external video pages; none are fetched or embedded by the app.
const videos: Partial<Record<VisualScene, ExerciseVideo>> = {
  squat: { provider: 'Mayo Clinic', url: `${mayo}squat/vid-20084663` },
  bench: { provider: 'NASM', url: `${nasm}barbell-bench-press` },
  deadlift: { provider: 'NASM', url: `${nasm}barbell-deadlift` },
  pulldown: { provider: 'Mayo Clinic', url: `${mayo}lat-pull-down/vid-20084683` },
  legpress: { provider: 'Mayo Clinic', url: `${mayo}leg-press/vid-20084684` },
  curl: { provider: 'Mayo Clinic', url: `${mayo}biceps-curl/vid-20084675` },
  lunge: { provider: 'Mayo Clinic', url: `${mayo}lunge/vid-20084662` },
  pullup: { provider: 'NASM', url: `${nasm}pull-up` },
  pushup: { provider: 'NASM', url: `${nasm}push-up` },
  rowing: { provider: 'Concept2', url: 'https://www.concept2.com/training/rowing-technique' },
};

export function exerciseVisual(id: string) {
  if (!id.startsWith('builtin:')) return null;
  const key = id.slice(8) as VisualScene;
  return Object.hasOwn(visuals, key) ? visuals[key] : null;
}
export function exerciseVideo(id: string) {
  if (!id.startsWith('builtin:')) return null;
  const key = id.slice(8) as VisualScene;
  return Object.hasOwn(videos, key) ? videos[key] ?? null : null;
}
export const visualCopy = (value: Copy, language: string) => value[language === 'tr' ? 'tr' : 'en'];
