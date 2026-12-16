import type { ExerciseMotion, MotionCopy } from './sequence';

const copy = (en: string, tr: string): MotionCopy => ({ en, tr });
const instruction = (enTitle: string, trTitle: string, enCue: string, trCue: string) => ({
  title: copy(enTitle, trTitle),
  cue: copy(enCue, trCue),
});

const demonstrations = {
  squat: { variant: copy('Bodyweight squat', 'Vücut ağırlığıyla squat'), instructions: [
    instruction('Set up', 'Hazırlık', 'Set your feet and steady your trunk. Arms can help you balance.', 'Ayaklarını yerleştir ve gövdeni sabitle. Kolların dengene yardımcı olabilir.'),
    instruction('Lower', 'Alçal', 'Bend at your hips and knees. Keep your heels supported at a comfortable depth.', 'Kalça ve dizlerinden bükül. Rahat bir derinlikte topuklarını yerde tut.'),
    instruction('Stand', 'Doğrul', 'Press through your feet and return smoothly to standing.', 'Ayaklarınla zemini it ve kontrollü biçimde dik duruşa dön.'),
  ] },
  bench: { variant: copy('Barbell bench press', 'Bar ile bench press'), instructions: [
    instruction('Set up', 'Hazırlık', 'Keep your feet planted, hips on the bench and shoulder blades steady. Use safeties or a spotter.', 'Ayaklarını yere bas, kalçanı sehpada ve kürek kemiklerini sabit tut. Güvenlik desteği veya yardımcı kullan.'),
    instruction('Lower', 'İndir', 'Bring the bar toward your chest with control; do not bounce it.', 'Barı göğsüne doğru kontrollü indir; sektirme.'),
    instruction('Press', 'İt', 'Press back up while keeping your body supported.', 'Vücudun destekli kalırken barı yeniden yukarı it.'),
  ] },
  deadlift: { variant: copy('Barbell deadlift', 'Bar ile deadlift'), instructions: [
    instruction('Set up', 'Hazırlık', 'Bring the bar close to your shins, hinge at your hips and brace your trunk.', 'Barı kaval kemiklerine yakın tut, kalçadan eğil ve gövdeni sabitle.'),
    instruction('Lift', 'Kaldır', 'Extend hips and knees together. Finish tall without leaning backward.', 'Kalça ve dizlerini birlikte aç. Geriye yaslanmadan dik dur.'),
    instruction('Return', 'Geri dön', 'Move your hips back, then bend your knees to return the bar to the floor.', 'Kalçanı geriye al, ardından dizlerini bükerek barı yere indir.'),
  ] },
  row: { variant: copy('Bent-over barbell row', 'Öne eğilerek bar çekiş'), instructions: [
    instruction('Set up', 'Hazırlık', 'Hinge forward with soft knees. Keep the same trunk angle throughout.', 'Dizlerini hafif büküp kalçadan öne eğil. Hareket boyunca gövde açını koru.'),
    instruction('Pull', 'Çek', 'Draw the bar toward your abdomen by moving your elbows backward.', 'Dirseklerini geriye götürerek barı karnına yaklaştır.'),
    instruction('Lower', 'İndir', 'Extend your arms slowly without swinging your trunk.', 'Gövdeni savurmadan kollarını kontrollü uzat.'),
  ] },
  pulldown: { variant: copy('Lat pulldown', 'Lat pulldown'), instructions: [
    instruction('Set up', 'Hazırlık', 'Sit with your feet supported and the thigh pad adjusted.', 'Ayaklarını destekle ve uyluk minderini ayarlayarak otur.'),
    instruction('Pull', 'Çek', 'Bring the bar in front of your head toward the upper chest. Keep your torso steady.', 'Barı başının önünden üst göğsüne doğru çek. Gövdeni sabit tut.'),
    instruction('Release', 'Kontrollü bırak', 'Allow the bar to rise with control instead of letting the weight pull you up.', 'Ağırlığın seni yukarı çekmesine izin vermeden barı kontrollü yükselt.'),
  ] },
  shoulder: { variant: copy('Standing barbell press', 'Ayakta bar ile omuz press'), instructions: [
    instruction('Set up', 'Hazırlık', 'Hold the bar at the front of your shoulders with your trunk braced.', 'Gövdeni sabitle ve barı omuzlarının önünde tut.'),
    instruction('Press', 'İt', 'Press overhead without leaning backward or arching your lower back.', 'Geriye yaslanmadan ve belini aşırı çukurlaştırmadan başının üzerine it.'),
    instruction('Lower', 'İndir', 'Return to the front of your shoulders with control.', 'Barı omuzlarının önüne kontrollü biçimde indir.'),
  ] },
  legpress: { variant: copy('Seated leg press', 'Oturarak leg press'), instructions: [
    instruction('Set up', 'Hazırlık', 'Keep your back and pelvis on the pads and both feet on the platform. Follow your machine’s setup instructions.', 'Sırtını ve kalçanı mindere, iki ayağını platforma yerleştir. Kendi makinenin ayar talimatını izle.'),
    instruction('Press', 'İt', 'Push the platform away without forcefully locking your knees.', 'Dizlerini sertçe kilitlemeden platformu it.'),
    instruction('Return', 'Geri dön', 'Bend your knees with control; keep your pelvis on the pad.', 'Dizlerini kontrollü bük; kalçanı minderden ayırma.'),
  ] },
  curl: { variant: copy('Dumbbell curl', 'Dambıl ile biceps curl'), instructions: [
    instruction('Set up', 'Hazırlık', 'Stand steadily, with upper arms close to your sides and palms facing forward.', 'Dengeli dur; üst kolların gövdene yakın, avuçların ileri dönük olsun.'),
    instruction('Curl', 'Kaldır', 'Bend your elbows without swinging your body. Keep your wrists aligned.', 'Vücudunu savurmadan dirseklerini bük. Bileklerini düz tut.'),
    instruction('Lower', 'İndir', 'Lower slowly while keeping your upper arms in place.', 'Üst kollarının konumunu koruyarak yavaşça indir.'),
  ] },
  triceps: { variant: copy('Cable pushdown', 'Kablo ile triceps pushdown'), instructions: [
    instruction('Set up', 'Hazırlık', 'Face the high cable with your elbows close to your ribs.', 'Üst kabloya dön ve dirseklerini gövdene yakın tut.'),
    instruction('Push down', 'Aşağı it', 'Extend at the elbows while keeping your upper arms still.', 'Üst kolların sabitken dirseklerini açarak tutacağı aşağı it.'),
    instruction('Return', 'Geri dön', 'Bend your elbows with control; avoid rocking your whole body.', 'Tüm vücudunu sallamadan dirseklerini kontrollü bük.'),
  ] },
  lunge: { variant: copy('Forward lunge', 'Öne adımlı lunge'), instructions: [
    instruction('Set up', 'Hazırlık', 'Stand balanced and prepare to take a comfortable step forward.', 'Dengeli dur ve rahat bir ileri adım için hazırlan.'),
    instruction('Step and lower', 'Adım at ve alçal', 'Bend both knees, keeping your front foot planted and trunk steady.', 'Öndeki ayak tabanın yerde ve gövden sabitken iki dizini bük.'),
    instruction('Return', 'Geri dön', 'Push through your front foot to return. Repeat on the other side.', 'Öndeki ayağınla iterek başlangıca dön. Diğer tarafla tekrarla.'),
  ] },
  pullup: { variant: copy('Pull-up', 'Barfiks'), instructions: [
    instruction('Set up', 'Hazırlık', 'Hold a secure bar and steady your body before pulling.', 'Sağlam barı kavra ve çekişten önce vücudunu sabitle.'),
    instruction('Pull up', 'Yukarı çek', 'Draw elbows downward as your body rises. Avoid reaching with your neck.', 'Vücudun yükselirken dirseklerini aşağı çek. Boynunu uzatarak yetişmeye çalışma.'),
    instruction('Lower', 'İn', 'Lower with control and avoid swinging.', 'Sallanmadan kontrollü biçimde aşağı in.'),
  ] },
  pushup: { variant: copy('Floor push-up', 'Yerde şınav'), instructions: [
    instruction('Set up', 'Hazırlık', 'Support your body on hands and toes, keeping head, trunk and legs aligned.', 'Ellerinden ve ayak uçlarından destek al; başını, gövdeni ve bacaklarını hizala.'),
    instruction('Lower', 'Alçal', 'Bend your elbows without letting your hips sag.', 'Kalçanı düşürmeden dirseklerini bük.'),
    instruction('Press', 'İt', 'Push the floor away while keeping the same body alignment.', 'Vücut hizanı koruyarak zemini it.'),
  ] },
  bridge: { variant: copy('Bodyweight glute bridge', 'Vücut ağırlığıyla kalça köprüsü'), instructions: [
    instruction('Set up', 'Hazırlık', 'Lie on your back with feet planted and knees bent.', 'Ayak tabanların yerde ve dizlerin bükülü olacak şekilde sırtüstü uzan.'),
    instruction('Lift your hips', 'Kalçanı kaldır', 'Press into your feet to lift your hips while your shoulders stay supported.', 'Omuzların yerde kalırken ayaklarınla zemini iterek kalçanı kaldır.'),
    instruction('Lower', 'İndir', 'Lower your hips smoothly until they return to the floor.', 'Kalçanı kontrollü biçimde indir ve zemine dön.'),
  ] },
  lateralraise: { variant: copy('Dumbbell lateral raise', 'Dambılla yana açış'), instructions: [
    instruction('Set up', 'Hazırlık', 'Hold the dumbbells at your sides with a soft bend at the elbows.', 'Dirseklerin hafif bükülüyken dambılları iki yanında tut.'),
    instruction('Raise', 'Yana kaldır', 'Lift both arms out to the sides to about shoulder height.', 'Her iki kolu da yaklaşık omuz hizasına kadar yana kaldır.'),
    instruction('Lower', 'İndir', 'Bring the dumbbells back down without swaying your torso.', 'Gövdeni sallamadan dambılları kontrollü biçimde indir.'),
  ] },
  calfraise: { variant: copy('Standing calf raise', 'Ayakta topuk kaldırma'), instructions: [
    instruction('Set up', 'Hazırlık', 'Stand evenly on both feet with your heels on the floor.', 'Topukların yerdeyken ağırlığını iki ayağına eşit dağıt.'),
    instruction('Raise your heels', 'Topuklarını kaldır', 'Rise onto the balls of both feet while keeping your balance.', 'Dengeni koruyarak ağırlığını ayaklarının ön kısmına aktar ve topuklarını kaldır.'),
    instruction('Lower', 'İndir', 'Return both heels slowly to the floor.', 'Her iki topuğunu da yavaşça yere indir.'),
  ] },
  rowing: { variant: copy('Rowing ergometer', 'Kürek ergometresi'), instructions: [
    instruction('Catch', 'Başlangıç', 'Reach with straight arms and hinge from the hips; keep your shoulders relaxed.', 'Kollarını uzat ve kalçadan öne eğil; omuzlarını rahat tut.'),
    instruction('Leg drive', 'Bacakla itiş', 'Push with your legs first, keeping your arms long.', 'Önce bacaklarınla it; kollarını uzun tut.'),
    instruction('Finish', 'Çekişi bitir', 'Open at the hips, then draw the handle toward your lower ribs. Keep wrists straight.', 'Kalçadan açıl, ardından tutacağı alt kaburgalarına çek. Bileklerini düz tut.'),
    instruction('Recovery', 'Dönüş', 'Extend arms, hinge forward, then bend your knees once the handle clears them to return to the catch.', 'Önce kollarını uzat ve öne eğil. Tutacak dizlerini geçince dizlerini bükerek başlangıca dön.'),
  ] },
  walk: { variant: copy('Walking', 'Yürüyüş'), instructions: [
    instruction('Contact', 'Yere temas', 'The lead heel touches down as the opposite arm swings forward.', 'Öndeki topuk yere değerken karşı kol öne gelir.'),
    instruction('Pass through', 'Ağırlığı aktar', 'Shift your weight over the supporting foot as the other leg swings through.', 'Diğer bacak öne gelirken ağırlığını destek ayağının üzerine aktar.'),
    instruction('Other side', 'Diğer taraf', 'The other heel touches down. Let your shoulders stay relaxed.', 'Diğer topuk yere değer. Omuzlarını gevşek tut.'),
    instruction('Pass through', 'Ağırlığı aktar', 'Continue with a comfortable stride and a natural arm swing.', 'Rahat adımlarla devam et ve kollarını doğal biçimde hareket ettir.'),
    instruction('Next stride', 'Sonraki adım', 'Return to the first side as the next stride begins.', 'Yeni adım başlarken ilk tarafa dön.'),
  ] },
  run: { variant: copy('Easy jog', 'Hafif koşu'), instructions: [
    instruction('Land', 'Yere bas', 'Land with a soft knee and keep your arms relaxed.', 'Dizini hafif bükerek yere bas, kollarını gevşek tut.'),
    instruction('Push off', 'Zemini it', 'Push off as the opposite knee and arm swing through.', 'Karşı taraftaki diz ve kol öne gelirken zemini it.'),
    instruction('Other side', 'Diğer taraf', 'Land on the other foot with the same relaxed rhythm.', 'Aynı rahat ritimle diğer ayağının üzerine in.'),
    instruction('Push off', 'Zemini it', 'Let the arms alternate naturally as you move into the next step.', 'Sonraki adıma geçerken kollarının sırayla doğal biçimde hareket etmesine izin ver.'),
    instruction('Next stride', 'Sonraki adım', 'Continue at a pace you can sustain comfortably.', 'Rahatça sürdürebileceğin bir tempoda devam et.'),
  ] },
  bike: { variant: copy('Stationary bike', 'Sabit bisiklet'), instructions: [
    instruction('Forward', 'Öne', 'Sit on the saddle and rest your hands lightly on the bars.', 'Seleye otur ve ellerini gidona hafifçe yerleştir.'),
    instruction('Down', 'Aşağı', 'Keep a slight bend in the knee at the bottom of the pedal stroke.', 'Pedal en alttayken dizini hafif bükülü tut.'),
    instruction('Back', 'Geri', 'Let the returning pedal rise while the other leg presses.', 'Diğer bacak iterken gerideki pedalın yükselmesine izin ver.'),
    instruction('Up', 'Yukarı', 'Keep your hips steady as the pedal comes back to the top.', 'Pedal yeniden en üst noktaya gelirken kalçanı sabit tut.'),
    instruction('Next turn', 'Sonraki tur', 'Continue the smooth turn without rocking side to side.', 'Sağa sola sallanmadan pedalı akıcı biçimde çevirmeye devam et.'),
  ] },
  elliptical: { variant: copy('Elliptical trainer', 'Eliptik bisiklet'), instructions: [
    instruction('Forward glide', 'Öne kay', 'Stay upright with both feet supported by the pedals.', 'İki ayağın da pedallarla desteklenirken dik dur.'),
    instruction('Mid-stride', 'Adımın ortası', 'Follow the pedals smoothly and hold the moving handles lightly.', 'Pedalları akıcı biçimde takip et ve hareketli kolları hafifçe tut.'),
    instruction('Switch sides', 'Taraf değiştir', 'Let the opposite foot advance as the first foot glides back.', 'Bir ayak geriye kayarken diğer ayağın öne ilerlemesine izin ver.'),
    instruction('Mid-stride', 'Adımın ortası', 'Keep your shoulders relaxed as the handles change direction.', 'Hareketli kollar yön değiştirirken omuzlarını gevşek tut.'),
    instruction('Next stride', 'Sonraki adım', 'Continue the cycle at a comfortable resistance.', 'Rahat bir direnç düzeyinde döngüyü sürdür.'),
  ] },
  swim: { variant: copy('Freestyle', 'Serbest stil'), instructions: [
    instruction('Reach', 'İleri uzan', 'Reach ahead near the surface while the other arm finishes its push.', 'Diğer kol suyu itmeyi bitirirken yüzeye yakın biçimde ileri uzan.'),
    instruction('Catch', 'Suyu yakala', 'Tip the reaching hand and forearm down to catch the water.', 'Suyu yakalamak için ileri uzanan elini ve ön kolunu aşağı yönelt.'),
    instruction('Pull', 'Çek', 'Press the water back under you as the other arm recovers.', 'Diğer kol su üstünden dönerken suyu gövdenin altından geriye it.'),
    instruction('Exit', 'Sudan çık', 'Finish the push past your hip as the opposite hand enters.', 'Karşı el suya girerken itişi kalçanın yanında tamamla.'),
    instruction('Recovery', 'Kol dönüşü', 'Bring the recovering arm forward above the surface with a relaxed shoulder.', 'Omzunu gevşek tutarak kolunu suyun üstünden yeniden öne getir.'),
    instruction('Next stroke', 'Sonraki kulaç', 'Reach forward again and keep the kick small and steady.', 'Yeniden ileri uzan ve küçük, ritmik ayak vuruşlarına devam et.'),
  ] },
};

export function withInstructions(
  id: keyof typeof demonstrations,
  motion: ExerciseMotion,
  instructionOrder?: readonly (number | null)[],
): ExerciseMotion {
  const { variant, instructions } = demonstrations[id];
  return {
    ...motion,
    variant,
    frames: motion.frames.map((frame, index) => {
      const instructionIndex = instructionOrder ? instructionOrder[index] : index;
      return typeof instructionIndex === 'number' ? { ...frame, instruction: instructions[instructionIndex] } : frame;
    }),
  };
}
