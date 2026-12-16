// Original concise technique summaries. Sources are optional external references;
// all guide content is bundled and works without a network connection.
interface GuideCopy { equipment: string; steps: string[]; tip: string }
interface Guide { en: GuideCopy; tr: GuideCopy; source: string }
const nasm = 'https://www.nasm.org/resource-center/exercise-library/';
const ace = 'https://www.acefitness.org/resources/everyone/exercise-library/';
const guides: Record<string, Guide> = {
  squat: {
    source: `${ace}135/bodyweight-squat/`,
    en: { equipment: 'Bodyweight; optional external load', steps: ['Stand with feet comfortably apart and brace your trunk.', 'Bend hips and knees together, keeping feet planted and knees following your toes.', 'Push the floor away to stand back up with control.'], tip: 'Use a depth you can control without lifting your heels or collapsing your trunk.' },
    tr: { equipment: 'Vücut ağırlığı; isteğe bağlı ek yük', steps: ['Ayaklarını rahat bir genişlikte aç ve gövdeni sabitle.', 'Ayak tabanlarını yerde tutarak kalça ve dizlerini bük; dizlerin ayak uçlarınla aynı yönde ilerlesin.', 'Zemini iterek kontrollü biçimde ayağa kalk.'], tip: 'Topukların kalkmadan ve gövden kontrolünü kaybetmeden inebildiğin derinliği kullan.' },
  },
  bench: {
    source: `${nasm}barbell-bench-press`,
    en: { equipment: 'Barbell, flat bench, rack and safety supports', steps: ['Lie on the bench with feet planted and shoulder blades stable.', 'Hold the bar securely and lower it toward the chest under control.', 'Press upward while keeping your hips supported.'], tip: 'Avoid bouncing the bar. Use suitable safeties or a competent spotter.' },
    tr: { equipment: 'Bar, düz sehpa, rack ve güvenlik destekleri', steps: ['Ayaklarını yere bas, sehpaya uzan ve kürek kemiklerini sabitle.', 'Barı güvenli biçimde kavra ve göğsüne doğru kontrollü indir.', 'Kalçan sehpadayken barı yukarı it.'], tip: 'Barı göğsünden sektirme. Uygun güvenlik desteği veya yetkin bir yardımcı kullan.' },
  },
  deadlift: {
    source: `${nasm}barbell-deadlift`,
    en: { equipment: 'Barbell and plates', steps: ['Position the bar over midfoot, hinge at the hips and grip it.', 'Brace your trunk and push through the floor, keeping the bar close.', 'Stand tall, then hinge and bend your knees to lower with control.'], tip: 'Avoid jerking the bar or leaning backward at the top.' },
    tr: { equipment: 'Bar ve plakalar', steps: ['Barı ayağının orta kısmı üzerine hizala, kalçadan eğil ve kavra.', 'Gövdeni sabitle; bar vücuduna yakınken zemini iterek kalk.', 'Dik duruşa gel; kalçanı geriye alıp dizlerini bükerek kontrollü indir.'], tip: 'Barı silkerek kaldırma ve tepede geriye yaslanma.' },
  },
  row: {
    source: `${ace}12/bent-over-row/`,
    en: { equipment: 'Barbell', steps: ['Hinge forward with knees slightly bent and trunk steady.', 'Pull the bar toward your abdomen, moving elbows backward.', 'Lower the bar slowly while keeping the same torso position.'], tip: 'Avoid swinging your body to move the weight.' },
    tr: { equipment: 'Bar', steps: ['Dizlerini hafif bükerek kalçadan öne eğil ve gövdeni sabitle.', 'Dirseklerini geriye götürerek barı karnına doğru çek.', 'Gövde açını koruyarak barı yavaşça indir.'], tip: 'Ağırlığı kaldırmak için gövdeni savurma.' },
  },
  pulldown: {
    source: 'https://www.acefitness.org/continuing-education/certified/april-2018/6959/ace-sponsored-research-what-is-the-best-back-exercise/',
    en: { equipment: 'Lat pulldown machine', steps: ['Adjust the thigh pad and sit with feet supported.', 'Draw elbows downward, bringing the bar toward the upper chest.', 'Let the bar rise slowly without losing trunk control.'], tip: 'Pull in front of the head; avoid rocking backward.' },
    tr: { equipment: 'Lat pulldown makinesi', steps: ['Uyluk desteğini ayarla, ayakların destekliyken otur.', 'Dirseklerini aşağı çekerek barı üst göğsüne yaklaştır.', 'Gövdeni sabit tutarak barın yavaşça yükselmesine izin ver.'], tip: 'Barı başının önünde çek; geriye doğru sallanma.' },
  },
  shoulder: {
    source: `${ace}71/standing-shoulder-press/`,
    en: { equipment: 'Barbell and rack', steps: ['Hold the bar at the front of your shoulders with a secure grip.', 'Brace your trunk and press the bar overhead.', 'Return it to shoulder level with control.'], tip: 'Avoid excessive lower-back arching or pressing behind the neck.' },
    tr: { equipment: 'Bar ve rack', steps: ['Barı omuzlarının önünde güvenli biçimde tut.', 'Gövdeni sabitle ve barı başının üzerine it.', 'Kontrollü biçimde omuz hizasına indir.'], tip: 'Belini aşırı çukurlaştırma ve barı ense arkasına indirme.' },
  },
  legpress: {
    source: `${nasm}leg-press`,
    en: { equipment: 'Leg press machine', steps: ['Adjust the seat and place feet evenly on the platform.', 'Release the safety following the machine instructions and press through both feet.', 'Bend your knees slowly while keeping your pelvis supported.'], tip: 'Avoid forcefully locking your knees or lowering until your pelvis rolls off the pad.' },
    tr: { equipment: 'Leg press makinesi', steps: ['Koltuğu ayarla ve ayaklarını platforma dengeli yerleştir.', 'Makinenin talimatına göre güvenliği aç, iki ayağınla it.', 'Kalçan destekten ayrılmadan dizlerini yavaşça bük.'], tip: 'Dizlerini sertçe kilitleme; kalçanın minderden kalkacağı kadar derine inme.' },
  },
  curl: {
    source: 'https://www.acefitness.org/resources/everyone/blog/5241/4-upper-body-movements-for-beginners/?topicScope=fitness',
    en: { equipment: 'Dumbbells', steps: ['Stand tall with weights by your sides and palms forward.', 'Bend your elbows to raise the weights toward your shoulders.', 'Lower slowly, keeping upper arms close to your sides.'], tip: 'Keep your torso still; avoid using momentum.' },
    tr: { equipment: 'Dambıl', steps: ['Dik dur; dambıllar yanında, avuçların ileri baksın.', 'Dirseklerini bükerek ağırlıkları omuzlarına yaklaştır.', 'Üst kolların gövdene yakınken yavaşça indir.'], tip: 'Gövdeni sabit tut; ağırlıkları savurarak kaldırma.' },
  },
  triceps: {
    source: 'https://cstud-prod-lwc.mayo.edu/wp-content/uploads/2019/10/mc2972.pdf#page=12',
    en: { equipment: 'High cable pulley and bar or rope', steps: ['Face the cable and hold the attachment with elbows near your ribs.', 'Straighten your elbows to push the attachment downward.', 'Allow the elbows to bend again with control.'], tip: 'Keep upper arms steady instead of pressing with your whole body.' },
    tr: { equipment: 'Üst kablo, bar veya halat', steps: ['Kabloya dön; tutacağı kavra, dirseklerini gövdene yaklaştır.', 'Dirseklerini açarak tutacağı aşağı it.', 'Dirseklerinin kontrollü biçimde tekrar bükülmesine izin ver.'], tip: 'Üst kollarını sabit tut; tüm vücudunla bastırma.' },
  },
  lunge: {
    source: `${ace}8/forward-lunge/`,
    en: { equipment: 'Bodyweight; optional external load', steps: ['Stand tall, then step forward with one foot.', 'Lower under control by bending both knees.', 'Push through the front foot to return, then repeat on the other side.'], tip: 'Keep the front knee following your toes and your trunk stable. Record reps per side consistently.' },
    tr: { equipment: 'Vücut ağırlığı; isteğe bağlı ek yük', steps: ['Dik dur ve bir ayağınla ileri adım at.', 'İki dizini bükerek kontrollü alçal.', 'Öndeki ayağınla iterek başlangıca dön; diğer tarafla tekrarla.'], tip: 'Ön dizin ayak ucunla aynı yönde olsun. Tekrarları her zaman aynı şekilde, taraf başına kaydet.' },
  },
  pullup: {
    source: `${nasm}pull-up`,
    en: { equipment: 'Secure pull-up bar', steps: ['Grip the bar securely and steady your trunk.', 'Drive elbows downward to raise your body toward the bar.', 'Lower yourself under control to the starting position.'], tip: 'Avoid swinging or reaching with your neck. Record added external load; 0 kg means bodyweight.' },
    tr: { equipment: 'Sağlam barfiks barı', steps: ['Barı güvenli kavra ve gövdeni sabitle.', 'Dirseklerini aşağı çekerek vücudunu bara yaklaştır.', 'Başlangıç konumuna kontrollü in.'], tip: 'Sallanma ve boynunu uzatarak yetişmeye çalışma. Ek yükü kaydet; 0 kg vücut ağırlığı demektir.' },
  },
  pushup: {
    source: `${nasm}push-up`,
    en: { equipment: 'Floor or stable raised support', steps: ['Place hands slightly wider than shoulders and align your body.', 'Bend elbows and lower the chest without sagging at the hips.', 'Push the floor away to return.'], tip: 'Use a stable raised surface if needed; keep elbows from flaring straight out.' },
    tr: { equipment: 'Zemin veya sabit yükselti', steps: ['Ellerini omuzlarından biraz geniş yerleştir; vücudunu hizala.', 'Kalçanı düşürmeden dirseklerini bük ve göğsünü alçalt.', 'Zemini iterek başlangıca dön.'], tip: 'Gerekirse ellerini sabit bir yükseltiye koy. Dirseklerini doğrudan yanlara açma.' },
  },
  bridge: {
    source: `${nasm}floor-bridge`,
    en: { equipment: 'Floor or exercise mat', steps: ['Lie on your back with knees bent and feet flat.', 'Press through your feet to lift your hips until shoulders, hips and knees form a line.', 'Lower your pelvis with control.'], tip: 'Keep your upper back supported and avoid arching your lower back.' },
    tr: { equipment: 'Zemin veya egzersiz matı', steps: ['Dizlerin bükülü, ayak tabanların yerde olacak şekilde sırtüstü uzan.', 'Ayaklarınla zemini it ve omuz, kalça ve dizlerin aynı hizaya gelene kadar kalçanı kaldır.', 'Kalçanı kontrollü biçimde indir.'], tip: 'Sırtının üst kısmını yerde tut ve belini aşırı çukurlaştırma.' },
  },
  lateralraise: {
    source: `${ace}26/lateral-raise/`,
    en: { equipment: 'Two dumbbells', steps: ['Stand tall with a dumbbell at each side and a slight bend in each elbow.', 'Raise the weights out to the sides until the arms are about shoulder height.', 'Lower both weights smoothly.'], tip: 'Use a load that lets you keep the torso still throughout.' },
    tr: { equipment: 'İki dambıl', steps: ['Her iki yanında bir dambıl tutarak dik dur ve dirseklerini hafifçe bük.', 'Kolların omuz hizasına gelene kadar dambılları yana kaldır.', 'İki dambılı da kontrollü biçimde indir.'], tip: 'Hareket boyunca gövdeni sabit tutabileceğin bir ağırlık kullan.' },
  },
  calfraise: {
    source: 'https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/calf-raise/vid-20084681',
    en: { equipment: 'Flat floor and optional dumbbells', steps: ['Stand with both feet flat and your weight evenly distributed.', 'Rise onto the balls of your feet, lifting both heels.', 'Lower your heels slowly until both feet are flat.'], tip: 'Use a stable support for balance if needed.' },
    tr: { equipment: 'Düz zemin ve isteğe bağlı dambıl', steps: ['Ayak tabanların yerde, ağırlığın iki ayağına eşit dağılmış biçimde dur.', 'Ağırlığını ayaklarının ön kısmına aktararak iki topuğunu kaldır.', 'Ayak tabanların tekrar yere basana kadar topuklarını yavaşça indir.'], tip: 'Gerekirse dengeni korumak için sağlam bir destek kullan.' },
  },
  run: {
    source: 'https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/',
    en: { equipment: 'Suitable shoes and a safe route or treadmill', steps: ['Begin with easy walking.', 'Move into a comfortable jog; alternate walking and jogging as needed.', 'Finish by gradually slowing down.'], tip: 'Build duration gradually. Use the treadmill safety clip when available.' },
    tr: { equipment: 'Uygun ayakkabı ve güvenli parkur veya koşu bandı', steps: ['Hafif yürüyüşle başla.', 'Rahat bir koşuya geç; gerekirse yürüyüş ve koşuyu dönüşümlü yap.', 'Bitirirken hızını kademeli azalt.'], tip: 'Süreyi aşamalı artır. Koşu bandında varsa güvenlik klipsini kullan.' },
  },
  walk: {
    source: 'https://www.nhs.uk/live-well/exercise/walking-for-health/',
    en: { equipment: 'Comfortable shoes and a safe route', steps: ['Start at an easy pace.', 'Build to a brisk pace with relaxed shoulders.', 'Slow down toward the end.'], tip: 'Choose a pace where you can still talk comfortably.' },
    tr: { equipment: 'Rahat ayakkabı ve güvenli parkur', steps: ['Rahat bir tempoyla başla.', 'Omuzlarını gevşek tutarak tempolu yürüyüşe geç.', 'Son bölümde hızını azalt.'], tip: 'Rahatça konuşabildiğin bir tempo seç.' },
  },
  bike: {
    source: 'https://www.cyclinguk.org/article/campaigns-guide/cycling-tips-24-essential-pieces-riding-advice-beginners',
    en: { equipment: 'Bicycle or stationary bike', steps: ['Adjust the bike to fit you before starting.', 'Pedal easily, then gradually increase effort.', 'Reduce resistance and pace to finish.'], tip: 'Keep pedalling smooth. Outdoors, follow road rules and wear a properly fitted helmet.' },
    tr: { equipment: 'Bisiklet veya sabit bisiklet', steps: ['Başlamadan bisikleti vücuduna göre ayarla.', 'Hafif pedal çevirerek başla, eforu kademeli artır.', 'Bitirirken direnci ve tempoyu azalt.'], tip: 'Akıcı pedal çevir. Dışarıda trafik kurallarına uy ve uygun kask kullan.' },
  },
  rowing: {
    source: 'https://www.concept2.com/training/improve-your-rowing-technique',
    en: { equipment: 'Rowing ergometer', steps: ['Secure your feet, hold the handle lightly and extend the arms.', 'Drive with legs, then open the hips and pull the handle toward the lower ribs.', 'Return arms first, then hinge forward and bend the knees.'], tip: 'Keep wrists relaxed; avoid pulling with the arms before driving with the legs.' },
    tr: { equipment: 'Kürek ergometresi', steps: ['Ayaklarını sabitle, tutacağı hafifçe kavra ve kollarını uzat.', 'Önce bacaklarınla it; sonra kalçadan açıl ve tutacağı alt kaburgalarına çek.', 'Dönüşte önce kollarını uzat, öne eğil ve ardından dizlerini bük.'], tip: 'Bileklerini rahat tut; bacaklarla itmeden önce kollarla çekme.' },
  },
  elliptical: {
    source: 'https://www.acefitness.org/resources/everyone/blog/5779/the-common-mistakes-people-make-when-warming-up/',
    en: { equipment: 'Elliptical trainer', steps: ['Hold the supports while stepping onto the pedals.', 'Begin slowly at low resistance.', 'Increase effort gradually and slow down before stepping off.'], tip: 'Stay upright and keep the movement smooth.' },
    tr: { equipment: 'Eliptik bisiklet', steps: ['Destekleri tutarak pedallara çık.', 'Düşük dirençte yavaş başla.', 'Eforu kademeli artır; inmeden önce yavaşla.'], tip: 'Dik dur ve hareketi akıcı tut.' },
  },
  swim: {
    source: 'https://www.swimming.org/learntoswim/learning-to-swim-articles/learn-to-swim-tips-and-advice/',
    en: { equipment: 'Supervised pool and suitable swimwear', steps: ['Choose a stroke you can perform comfortably.', 'Start with easy lengths and rest as needed.', 'Finish with slower swimming.'], tip: 'Follow pool rules. Learn stroke and breathing technique with a swimming instructor if unfamiliar.' },
    tr: { equipment: 'Gözetimli havuz ve uygun yüzme kıyafeti', steps: ['Rahatça yapabildiğin bir yüzme stili seç.', 'Hafif tempoda başla ve gerektiğinde dinlen.', 'Son bölümü daha yavaş yüz.'], tip: 'Havuz kurallarına uy. Bilmiyorsan stil ve nefes tekniğini yüzme eğitmeniyle öğren.' },
  },
};
export function exerciseGuide(id: string, language: string) {
  const guide = guides[id.replace(/^builtin:/, '')];
  return id.startsWith('builtin:') && guide ? { ...guide[language === 'tr' ? 'tr' : 'en'], source: guide.source } : null;
}
