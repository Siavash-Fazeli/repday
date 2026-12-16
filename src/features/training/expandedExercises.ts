import type { Equipment, MuscleGroup } from './exerciseCatalog';
import type { ExerciseKind } from './model';
import type { ExerciseVideo } from './exerciseVideos';

interface LocalizedText { en: string; tr: string }

export interface ExpandedExercise {
  id: `builtin:${string}`;
  name: LocalizedText;
  kind: ExerciseKind;
  muscleGroup: MuscleGroup;
  equipment: readonly Equipment[];
  video: ExerciseVideo;
  cue: LocalizedText;
}

export const expandedExercises: readonly ExpandedExercise[] = [
  {
    id: 'builtin:goblet-squat', name: { en: "Dumbbell goblet squat", tr: "Dambılla goblet squat" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["dumbbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/goblet-squat" },
    cue: {
      en: "Keep the dumbbell close to your chest as you sit between your hips.",
      tr: "Çömelirken dambılı göğsüne yakın tut.",
    },
  },
  {
    id: 'builtin:kettlebell-goblet-squat', name: { en: "Kettlebell goblet squat", tr: "Kettlebell ile goblet squat" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["kettlebell"],
    video: { provider: "NASM", url: "https://www.nasm.org/resource-center/exercise-library/goblet-squat" },
    cue: {
      en: "Hold the bell at chest height and keep your feet flat throughout.",
      tr: "Kettlebell’i göğüs hizasında, ayak tabanlarını yerde tut.",
    },
  },
  {
    id: 'builtin:front-squat', name: { en: "Barbell front squat", tr: "Barla front squat" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["barbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/front-squat" },
    cue: {
      en: "Keep the elbows high so the bar stays supported on the front of the shoulders.",
      tr: "Bar omuzlarının önünde kalacak şekilde dirseklerini yukarıda tut.",
    },
  },
  {
    id: 'builtin:dumbbell-squat', name: { en: "Dumbbell squat", tr: "Dambılla squat" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["dumbbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/dumbbell-squat" },
    cue: {
      en: "Let the dumbbells hang at your sides and sit down under control.",
      tr: "Dambıllar iki yanında asılı dururken kontrollü biçimde çömel.",
    },
  },
  {
    id: 'builtin:bulgarian-split-squat', name: { en: "Bulgarian split squat", tr: "Bulgar split squat" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["dumbbell", "bench"],
    video: { provider: "NASM", url: "https://www.nasm.org/resource-center/exercise-library/bulgarian-split-squat" },
    cue: {
      en: "Lower over the front leg with the rear foot resting on the bench.",
      tr: "Arka ayağın sehpada dururken ağırlığını ön bacakta tutarak alçal.",
    },
  },
  {
    id: 'builtin:reverse-lunge', name: { en: "Bodyweight reverse lunge", tr: "Geriye adımlı lunge" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/reverse-lunge" },
    cue: {
      en: "Step back, then push through the front foot to return.",
      tr: "Geri adım at, ardından ön ayağınla zemini iterek doğrul.",
    },
  },
  {
    id: 'builtin:dumbbell-reverse-lunge', name: { en: "Dumbbell reverse lunge", tr: "Dambılla geriye lunge" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["dumbbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/dumbbell-reverse-lunge" },
    cue: {
      en: "Keep both weights at your sides as the rear knee lowers.",
      tr: "Arka dizin alçalırken dambılları vücudunun iki yanında tut.",
    },
  },
  {
    id: 'builtin:lateral-lunge', name: { en: "Lateral lunge", tr: "Yana adımlı lunge" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/lateral-lunge" },
    cue: {
      en: "Sit back over the stepping leg and keep the other leg long.",
      tr: "Adım attığın bacağın üzerine geriye otur, öteki bacağını uzun tut.",
    },
  },
  {
    id: 'builtin:step-ups', name: { en: "Bodyweight step-up", tr: "Kutuya adım çıkışı" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["box"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/step-up" },
    cue: {
      en: "Put your entire lead foot on the box and stand through that leg.",
      tr: "Öndeki ayağının tamamını kutuya bas ve o bacakla doğrul.",
    },
  },
  {
    id: 'builtin:romanian-deadlift', name: { en: "Barbell Romanian deadlift", tr: "Barla Romen deadlift" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["barbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/romanian-deadlift" },
    cue: {
      en: "Send the hips back and keep the bar close to your legs.",
      tr: "Kalçanı geriye gönder ve barı bacaklarına yakın tut.",
    },
  },
  {
    id: 'builtin:dumbbell-romanian-deadlift', name: { en: "Dumbbell Romanian deadlift", tr: "Dambılla Romen deadlift" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["dumbbell"],
    video: { provider: "NASM", url: "https://www.nasm.org/resource-center/exercise-library/dumbbell-romanian-deadlift" },
    cue: {
      en: "Hinge at the hips and let the dumbbells travel beside the legs.",
      tr: "Kalçadan eğil ve dambılları bacaklarının yanında indir.",
    },
  },
  {
    id: 'builtin:single-leg-romanian-deadlift', name: { en: "Single-leg Romanian deadlift", tr: "Tek bacak Romen deadlift" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["dumbbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/single-leg-romanian-deadlift" },
    cue: {
      en: "Keep your hips level as the free leg reaches back.",
      tr: "Boştaki bacak geriye uzanırken kalçanı dengeli tut.",
    },
  },
  {
    id: 'builtin:kettlebell-deadlift', name: { en: "Kettlebell deadlift", tr: "Kettlebell ile deadlift" },
    kind: 'STRENGTH', muscleGroup: 'fullBody', equipment: ["kettlebell"],
    video: { provider: "NASM", url: "https://www.nasm.org/resource-center/exercise-library/kettlebell-deadlift" },
    cue: {
      en: "Hold the bell between your feet and stand by extending hips and knees together.",
      tr: "Kettlebell’i ayaklarının arasından kavra, kalçanı ve dizlerini birlikte açarak kalk.",
    },
  },
  {
    id: 'builtin:sumo-deadlift', name: { en: "Barbell sumo deadlift", tr: "Barla sumo deadlift" },
    kind: 'STRENGTH', muscleGroup: 'fullBody', equipment: ["barbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/sumo-deadlift" },
    cue: {
      en: "Set a wide stance and keep the bar close as you stand.",
      tr: "Ayaklarını geniş aç ve kalkarken barı vücuduna yakın tut.",
    },
  },
  {
    id: 'builtin:good-morning', name: { en: "Barbell good morning", tr: "Barla good morning" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["barbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/good-morning" },
    cue: {
      en: "Keep a soft knee bend and hinge without rounding your back.",
      tr: "Dizlerin hafif bükülüyken sırtını yuvarlamadan kalçadan eğil.",
    },
  },
  {
    id: 'builtin:hip-thrusts', name: { en: "Barbell hip thrust", tr: "Barla hip thrust" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["barbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/barbell-hip-thrust" },
    cue: {
      en: "Rest the upper back on the bench and finish with the hips extended.",
      tr: "Sırtının üst kısmını sehpaya daya ve kalçanı açarak yüksel.",
    },
  },
  {
    id: 'builtin:single-leg-glute-bridge', name: { en: "Single-leg glute bridge", tr: "Tek bacak kalça köprüsü" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/single-leg-glute-bridge" },
    cue: {
      en: "Push through the planted foot and keep your pelvis level.",
      tr: "Yerdeki ayağınla it ve kalçanın iki tarafını aynı hizada tut.",
    },
  },
  {
    id: 'builtin:leg-extension', name: { en: "Machine leg extension", tr: "Makinede diz açış" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["machine"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/leg-extension" },
    cue: {
      en: "Set the pad above the ankle and extend the knees under control.",
      tr: "Minderi ayak bileğinin üstüne ayarla ve dizlerini kontrollü aç.",
    },
  },
  {
    id: 'builtin:leg-curl', name: { en: "Lying leg curl", tr: "Yatarak leg curl" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["machine"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/lying-leg-curl" },
    cue: {
      en: "Keep your hips on the pad and curl your heels toward you.",
      tr: "Kalçanı minderden kaldırmadan topuklarını kendine doğru çek.",
    },
  },
  {
    id: 'builtin:seated-leg-curl', name: { en: "Seated leg curl", tr: "Oturarak leg curl" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["machine"],
    video: { provider: "NASM", url: "https://www.youtube.com/watch?v=G5iP_YcDQdE" },
    cue: {
      en: "Keep your thighs under the support while drawing your heels down and back.",
      tr: "Topuklarını aşağı ve geriye çekerken uyluklarını desteğin altında tut.",
    },
  },
  {
    id: 'builtin:hip-abduction-machine', name: { en: "Machine hip abduction", tr: "Makinede kalça yana açış" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["machine"],
    video: { provider: "Muscle & Strength", url: "https://www.muscleandstrength.com/exercises/hip-abduction-machine.html" },
    cue: {
      en: "Press your knees apart without rocking the torso.",
      tr: "Gövdeni sallamadan dizlerini yana aç.",
    },
  },
  {
    id: 'builtin:band-lateral-walk', name: { en: "Banded lateral walk", tr: "Direnç bandıyla yana yürüyüş" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["band"],
    video: { provider: "NASM", url: "https://www.youtube.com/watch?v=M5uxEQH5BUM" },
    cue: {
      en: "Take small side steps while maintaining tension in the band.",
      tr: "Bandın gerginliğini koruyarak yana küçük adımlar at.",
    },
  },
  {
    id: 'builtin:back-extensions', name: { en: "45-degree back extension", tr: "45 derece sırt ekstansiyonu" },
    kind: 'STRENGTH', muscleGroup: 'back', equipment: ["machine"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/hyperextensions" },
    cue: {
      en: "Hinge at the hips and finish with your torso in line with your legs.",
      tr: "Kalçadan eğil ve gövden bacaklarınla aynı hizaya gelene kadar doğrul.",
    },
  },
  {
    id: 'builtin:box-jump', name: { en: "Box jump", tr: "Kutuya sıçrama" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["box"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/box-jump" },
    cue: {
      en: "Land softly on the box with both feet, then step down.",
      tr: "Kutunun üzerine iki ayağınla yumuşak in ve adım atarak aşağı dön.",
    },
  },
  {
    id: 'builtin:dumbbell-chest-press', name: { en: "Flat dumbbell bench press", tr: "Düz sehpada dambıl press" },
    kind: 'STRENGTH', muscleGroup: 'chest', equipment: ["dumbbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/dumbbell-bench-press" },
    cue: {
      en: "Keep your feet planted and lower both dumbbells with control.",
      tr: "Ayaklarını yere bas ve iki dambılı kontrollü biçimde indir.",
    },
  },
  {
    id: 'builtin:incline-dumbbell-press', name: { en: "Incline dumbbell press", tr: "Eğimli sehpada dambıl press" },
    kind: 'STRENGTH', muscleGroup: 'chest', equipment: ["dumbbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/incline-dumbbell-press" },
    cue: {
      en: "Support your back on the incline bench and press both weights upward.",
      tr: "Sırtını eğimli sehpaya daya ve iki dambılı yukarı it.",
    },
  },
  {
    id: 'builtin:incline-bench-press', name: { en: "Incline barbell bench press", tr: "Eğimli sehpada bar press" },
    kind: 'STRENGTH', muscleGroup: 'chest', equipment: ["barbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/incline-bench-press" },
    cue: {
      en: "Lower the bar toward the upper chest with the shoulders supported.",
      tr: "Omuzların destekliyken barı göğsünün üst kısmına doğru indir.",
    },
  },
  {
    id: 'builtin:close-grip-bench-press', name: { en: "Close-grip bench press", tr: "Dar tutuş bench press" },
    kind: 'STRENGTH', muscleGroup: 'chest', equipment: ["barbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/close-grip-bench-press" },
    cue: {
      en: "Use a comfortable narrow grip and keep your wrists over your forearms.",
      tr: "Rahat bir dar tutuş kullan, bileklerini ön kollarınla hizalı tut.",
    },
  },
  {
    id: 'builtin:dumbbell-floor-press', name: { en: "Dumbbell floor press", tr: "Yerde dambıl press" },
    kind: 'STRENGTH', muscleGroup: 'chest', equipment: ["dumbbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/dumbbell-floor-press" },
    cue: {
      en: "Let the upper arms settle gently on the floor before pressing.",
      tr: "Yukarı itmeden önce üst kollarını kontrollü biçimde yere değdir.",
    },
  },
  {
    id: 'builtin:chest-press-machine', name: { en: "Machine chest press", tr: "Makinede göğüs press" },
    kind: 'STRENGTH', muscleGroup: 'chest', equipment: ["machine"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/machine-chest-press" },
    cue: {
      en: "Adjust the seat so the handles start around chest height.",
      tr: "Kollar göğüs hizasından başlayacak şekilde koltuğu ayarla.",
    },
  },
  {
    id: 'builtin:dumbbell-fly', name: { en: "Dumbbell chest fly", tr: "Dambılla göğüs açışı" },
    kind: 'STRENGTH', muscleGroup: 'chest', equipment: ["dumbbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/dumbbell-flyes" },
    cue: {
      en: "Keep the elbows soft as you open your arms and bring them together again.",
      tr: "Kollarını açıp kapatırken dirseklerini hafif bükülü tut.",
    },
  },
  {
    id: 'builtin:pec-deck', name: { en: "Pec deck", tr: "Makinede göğüs açışı" },
    kind: 'STRENGTH', muscleGroup: 'chest', equipment: ["machine"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/machine-pec-deck-fly" },
    cue: {
      en: "Keep your back supported while bringing the handles together.",
      tr: "Kolları birbirine yaklaştırırken sırtını desteğe yasla.",
    },
  },
  {
    id: 'builtin:incline-push-up', name: { en: "Incline push-up", tr: "Yükseltide şınav" },
    kind: 'STRENGTH', muscleGroup: 'chest', equipment: ["bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/incline-push-up" },
    cue: {
      en: "Place your hands on a stable surface and lower your chest toward it.",
      tr: "Ellerini sağlam bir yükseltiye yerleştir ve göğsünü yükseltiye doğru indir.",
    },
  },
  {
    id: 'builtin:decline-push-up', name: { en: "Decline push-up", tr: "Ayaklar yükseltide şınav" },
    kind: 'STRENGTH', muscleGroup: 'chest', equipment: ["bench"],
    video: { provider: "NASM", url: "https://www.youtube.com/watch?v=DBz85WuXqMk" },
    cue: {
      en: "Keep your trunk steady with both feet supported on the bench.",
      tr: "İki ayağın sehpada destekliyken gövdeni sabit tut.",
    },
  },
  {
    id: 'builtin:knee-push-up', name: { en: "Knee push-up", tr: "Dizler yerde şınav" },
    kind: 'STRENGTH', muscleGroup: 'chest', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/knee-push-up" },
    cue: {
      en: "Keep a straight line from the shoulders through the hips to the knees.",
      tr: "Omuz, kalça ve dizlerini aynı hizada tut.",
    },
  },
  {
    id: 'builtin:pike-push-up', name: { en: "Pike push-up", tr: "Kalça yukarıda şınav" },
    kind: 'STRENGTH', muscleGroup: 'shoulders', equipment: ["bodyweight"],
    video: { provider: "NASM", url: "https://www.nasm.org/resource-center/exercise-library/pike-push-up" },
    cue: {
      en: "Keep the hips high as you bend your elbows and lower your head.",
      tr: "Dirseklerini büküp başını indirirken kalçanı yukarıda tut.",
    },
  },
  {
    id: 'builtin:dips', name: { en: "Parallel-bar dip", tr: "Paralel barda dips" },
    kind: 'STRENGTH', muscleGroup: 'arms', equipment: ["parallelBars"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/dip" },
    cue: {
      en: "Lower only as far as you can keep the shoulders steady, then press up.",
      tr: "Omuzlarını sabit tutabildiğin kadar alçal ve kollarınla yukarı it.",
    },
  },
  {
    id: 'builtin:bench-dip', name: { en: "Bench dip", tr: "Sehpada arka kol dips" },
    kind: 'STRENGTH', muscleGroup: 'arms', equipment: ["bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/bench-dip" },
    cue: {
      en: "Keep your hips close to the bench as you bend the elbows.",
      tr: "Dirseklerini bükerken kalçanı sehpaya yakın tut.",
    },
  },
  {
    id: 'builtin:dumbbell-row', name: { en: "One-arm dumbbell row", tr: "Tek kolla dambıl çekiş" },
    kind: 'STRENGTH', muscleGroup: 'back', equipment: ["dumbbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/dumbbell-row" },
    cue: {
      en: "Support your body and drive the working elbow toward your hip.",
      tr: "Vücudunu destekle ve çalışan dirseğini kalçana doğru çek.",
    },
  },
  {
    id: 'builtin:chest-supported-dumbbell-row', name: { en: "Chest-supported dumbbell row", tr: "Göğüs destekli dambıl çekiş" },
    kind: 'STRENGTH', muscleGroup: 'back', equipment: ["dumbbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/chest-supported-row" },
    cue: {
      en: "Keep the chest against the bench as you bring the elbows back.",
      tr: "Dirseklerini geriye çekerken göğsünü sehpada tut.",
    },
  },
  {
    id: 'builtin:seated-cable-row', name: { en: "Seated close-grip cable row", tr: "Oturarak dar tutuş kablo çekiş" },
    kind: 'STRENGTH', muscleGroup: 'back', equipment: ["cable"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/close-grip-cable-row" },
    cue: {
      en: "Pull the handle toward your waist while keeping your torso still.",
      tr: "Gövdeni sabit tutarken tutacağı beline doğru çek.",
    },
  },
  {
    id: 'builtin:inverted-row', name: { en: "Inverted row", tr: "Ters vücut çekişi" },
    kind: 'STRENGTH', muscleGroup: 'back', equipment: ["barbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/inverted-row" },
    cue: {
      en: "Keep the torso straight as you pull your chest up to the bar.",
      tr: "Göğsünü bara doğru çekerken gövdeni düz tut.",
    },
  },
  {
    id: 'builtin:chin-up', name: { en: "Chin-up", tr: "Ters tutuş barfiks" },
    kind: 'STRENGTH', muscleGroup: 'back', equipment: ["pullupBar"],
    video: { provider: "PureGym", url: "https://www.puregym.com/exercises/back/pull-up/chin-ups/" },
    cue: {
      en: "Grip with palms facing you and pull without swinging.",
      tr: "Avuç içlerin sana dönükken kavra ve sallanmadan kendini yukarı çek.",
    },
  },
  {
    id: 'builtin:assisted-pull-up', name: { en: "Machine assisted pull-up", tr: "Makinede destekli barfiks" },
    kind: 'STRENGTH', muscleGroup: 'back', equipment: ["machine"],
    video: { provider: "Planet Fitness", url: "https://vimeo.com/359140560" },
    cue: {
      en: "Keep your knees on the support while driving your elbows down.",
      tr: "Dirseklerini aşağı çekerken dizlerini destek üzerinde tut.",
    },
  },
  {
    id: 'builtin:face-pulls', name: { en: "Cable face pull", tr: "Kabloyla yüze çekiş" },
    kind: 'STRENGTH', muscleGroup: 'shoulders', equipment: ["cable"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/face-pull" },
    cue: {
      en: "Draw the rope toward eye level and finish with the hands apart.",
      tr: "İpi göz hizasına çek ve ellerin birbirinden ayrılmışken hareketi bitir.",
    },
  },
  {
    id: 'builtin:band-pull-apart', name: { en: "Band pull-apart", tr: "Direnç bandıyla kol açışı" },
    kind: 'STRENGTH', muscleGroup: 'shoulders', equipment: ["band"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/band-pull-apart" },
    cue: {
      en: "Hold the band at chest height and pull it apart without shrugging.",
      tr: "Bandı göğüs hizasında tut ve omuzlarını kaldırmadan iki yana aç.",
    },
  },
  {
    id: 'builtin:rear-delt-fly', name: { en: "Bent-over dumbbell rear delt fly", tr: "Öne eğilerek dambılla arka omuz açışı" },
    kind: 'STRENGTH', muscleGroup: 'shoulders', equipment: ["dumbbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/rear-delt-fly" },
    cue: {
      en: "Hinge forward and open the arms without swinging the torso.",
      tr: "Kalçadan öne eğil ve gövdeni sallamadan kollarını iki yana aç.",
    },
  },
  {
    id: 'builtin:arnold-press', name: { en: "Arnold press", tr: "Arnold press" },
    kind: 'STRENGTH', muscleGroup: 'shoulders', equipment: ["dumbbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/arnold-press" },
    cue: {
      en: "Rotate the palms forward as the dumbbells rise and reverse the turn as you lower.",
      tr: "Dambıllar yükselirken avuçlarını öne çevir, indirirken tersine döndür.",
    },
  },
  {
    id: 'builtin:dumbbell-shoulder-press', name: { en: "Seated dumbbell shoulder press", tr: "Oturarak dambıl omuz press" },
    kind: 'STRENGTH', muscleGroup: 'shoulders', equipment: ["dumbbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/seated-dumbbell-press" },
    cue: {
      en: "Press the weights overhead while keeping your back against the support.",
      tr: "Sırtını desteğe yaslı tutarak dambılları başının üstüne it.",
    },
  },
  {
    id: 'builtin:machine-lateral-raise', name: { en: "Machine lateral raise", tr: "Makinede omuz yana açış" },
    kind: 'STRENGTH', muscleGroup: 'shoulders', equipment: ["machine"],
    video: { provider: "FITTR", url: "https://www.fittr.com/exercise-video/machine-lateral-raise-37520/" },
    cue: {
      en: "Set the pads against the upper arms and raise the arms without shrugging.",
      tr: "Minderleri üst kollarına ayarla ve omuzlarını silkmeden kollarını yana kaldır.",
    },
  },
  {
    id: 'builtin:barbell-curl', name: { en: "Barbell curl", tr: "Barla biceps curl" },
    kind: 'STRENGTH', muscleGroup: 'arms', equipment: ["barbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/barbell-curl" },
    cue: {
      en: "Keep your upper arms quiet as the elbows bend to lift the bar.",
      tr: "Barı kaldırmak için dirseklerini bükerken üst kollarını sabit tut.",
    },
  },
  {
    id: 'builtin:hammer-curls', name: { en: "Dumbbell hammer curl", tr: "Dambılla hammer curl" },
    kind: 'STRENGTH', muscleGroup: 'arms', equipment: ["dumbbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/hammer-curl" },
    cue: {
      en: "Keep your palms facing inward and avoid swinging your body.",
      tr: "Avuç içlerini birbirine dönük tut ve gövdeni sallama.",
    },
  },
  {
    id: 'builtin:concentration-curl', name: { en: "Concentration curl", tr: "Dambılla konsantrasyon curl" },
    kind: 'STRENGTH', muscleGroup: 'arms', equipment: ["dumbbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/concentration-curl" },
    cue: {
      en: "Brace the upper arm against the thigh and move only at the elbow.",
      tr: "Üst kolunu uyluğuna daya ve hareketi dirsekten yap.",
    },
  },
  {
    id: 'builtin:incline-dumbbell-curl', name: { en: "Incline dumbbell curl", tr: "Eğimli sehpada dambıl curl" },
    kind: 'STRENGTH', muscleGroup: 'arms', equipment: ["dumbbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/incline-dumbbell-curl" },
    cue: {
      en: "Let the arms hang beneath the shoulders and keep the upper arms still.",
      tr: "Kollarını omuzlarının altında serbest bırak ve üst kollarını sabit tut.",
    },
  },
  {
    id: 'builtin:overhead-triceps-extension', name: { en: "Dumbbell overhead triceps extension", tr: "Dambılla baş üstü arka kol açış" },
    kind: 'STRENGTH', muscleGroup: 'arms', equipment: ["dumbbell"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/overhead-triceps-extension" },
    cue: {
      en: "Point the elbows upward and extend them without changing your torso position.",
      tr: "Dirseklerini yukarı yönelt ve gövdeni oynatmadan kollarını aç.",
    },
  },
  {
    id: 'builtin:skull-crushers', name: { en: "EZ-bar lying triceps extension", tr: "Yatarak EZ bar arka kol açış" },
    kind: 'STRENGTH', muscleGroup: 'arms', equipment: ["barbell", "bench"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/skull-crusher" },
    cue: {
      en: "Lower the bar carefully by bending your elbows, then extend them.",
      tr: "Dirseklerini bükerek barı kontrollü indir, ardından dirseklerini aç.",
    },
  },
  {
    id: 'builtin:plank', name: { en: "Forearm plank", tr: "Ön kol plank" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/plank" },
    cue: {
      en: "Stack the elbows below the shoulders and keep your body in one line.",
      tr: "Dirseklerini omuzlarının altına yerleştir ve vücudunu tek hizada tut.",
    },
  },
  {
    id: 'builtin:side-plank', name: { en: "Side plank", tr: "Yan plank" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/side-plank" },
    cue: {
      en: "Keep your elbow below your shoulder and lift your hips into line.",
      tr: "Dirseğini omzunun altında tut ve kalçanı vücut hizasına kaldır.",
    },
  },
  {
    id: 'builtin:bird-dog', name: { en: "Bird dog", tr: "Bird dog" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["bodyweight"],
    video: { provider: "NASM", url: "https://www.nasm.org/resource-center/exercise-library/bird-dog" },
    cue: {
      en: "Reach with opposite arm and leg while keeping both hips level.",
      tr: "Kalçanı dengeli tutarak karşı kol ve bacağını uzat.",
    },
  },
  {
    id: 'builtin:dead-bug', name: { en: "Dead bug", tr: "Dead bug" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/dead-bug" },
    cue: {
      en: "Lower opposite limbs slowly while keeping your lower back supported.",
      tr: "Belini yerde tutarak karşı kol ve bacağını yavaşça indir.",
    },
  },
  {
    id: 'builtin:bicycle-crunch', name: { en: "Bicycle crunch", tr: "Bisiklet mekik" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/bicycle-crunch" },
    cue: {
      en: "Rotate the chest as the opposite knee comes in.",
      tr: "Karşı diz içeri gelirken göğsünü o tarafa döndür.",
    },
  },
  {
    id: 'builtin:reverse-crunch', name: { en: "Reverse crunch", tr: "Ters mekik" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["bodyweight"],
    video: { provider: "Nerd Fitness", url: "https://www.youtube.com/watch?v=37XhZDLWtJM" },
    cue: {
      en: "Curl the pelvis gently off the floor before lowering slowly.",
      tr: "Kalçanı kontrollü biçimde yerden kaldır, sonra yavaşça indir.",
    },
  },
  {
    id: 'builtin:crunches', name: { en: "Abdominal crunch", tr: "Karın mekik" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/crunch" },
    cue: {
      en: "Lift your shoulder blades by curling the ribs toward the pelvis.",
      tr: "Kaburgalarını kalçana yaklaştırarak kürek kemiklerini yerden kaldır.",
    },
  },
  {
    id: 'builtin:plank-shoulder-tap', name: { en: "Plank shoulder tap", tr: "Plank omuz dokunuşu" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/plank-shoulder-tap" },
    cue: {
      en: "Tap the opposite shoulder without rolling your hips.",
      tr: "Kalçanı döndürmeden karşı omzuna dokun.",
    },
  },
  {
    id: 'builtin:pallof-press', name: { en: "Cable Pallof press", tr: "Kabloyla Pallof press" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["cable"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/pallof-press" },
    cue: {
      en: "Press the handle straight out while resisting the cable’s pull to the side.",
      tr: "Kablonun yana çekişine karşı koyarken tutacağı düz biçimde ileri it.",
    },
  },
  {
    id: 'builtin:ab-wheel-rollout', name: { en: "Kneeling ab wheel rollout", tr: "Dizler yerde karın tekerleği" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["abWheel"],
    video: { provider: "SEQD", url: "https://seqd.app/exercises/kneeling-ab-wheel-rollout/" },
    cue: {
      en: "Roll forward only as far as you can keep the lower back steady.",
      tr: "Belini sabit tutabildiğin mesafeye kadar tekerleği ileri yuvarla.",
    },
  },
  {
    id: 'builtin:hanging-knee-raise', name: { en: "Hanging knee raise", tr: "Asılı diz kaldırma" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["pullupBar"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/hanging-knee-raise" },
    cue: {
      en: "Draw the knees up together without using a swing.",
      tr: "Sallanmadan iki dizini birlikte yukarı çek.",
    },
  },
  {
    id: 'builtin:cable-crunch', name: { en: "Kneeling cable crunch", tr: "Diz üstü kablo mekik" },
    kind: 'STRENGTH', muscleGroup: 'core', equipment: ["cable"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/cable-crunch" },
    cue: {
      en: "Keep the rope by your head and curl your ribs toward your pelvis.",
      tr: "İpi başının yanında tut ve kaburgalarını kalçana doğru kıvır.",
    },
  },
  {
    id: 'builtin:kettlebell-swing', name: { en: "Two-hand kettlebell swing", tr: "İki elle kettlebell swing" },
    kind: 'STRENGTH', muscleGroup: 'fullBody', equipment: ["kettlebell"],
    video: { provider: "StrongFirst", url: "https://www.youtube.com/watch?v=1cVT3ee9mgU" },
    cue: {
      en: "Let hip drive move the bell while your arms guide it.",
      tr: "Kettlebell’i kalçanın itişiyle hareket ettir, kollarınla yönlendir.",
    },
  },
  {
    id: 'builtin:farmers-walk', name: { en: "Dumbbell farmer’s walk", tr: "Dambılla farmer’s walk" },
    kind: 'STRENGTH', muscleGroup: 'fullBody', equipment: ["dumbbell"],
    video: { provider: "Rogue Fitness", url: "https://forgepr.app/exercises/dumbbell-farmers-carry/" },
    cue: {
      en: "Walk upright with both weights hanging beside the body.",
      tr: "İki dambıl da vücudunun yanında asılıyken dik biçimde yürü.",
    },
  },
  {
    id: 'builtin:jumping-jacks', name: { en: "Jumping jack", tr: "Açma kapama sıçrayışı" },
    kind: 'CARDIO', muscleGroup: 'fullBody', equipment: ["bodyweight"],
    video: { provider: "NASM", url: "https://www.nasm.org/resource-center/exercise-library/jumping-jacks" },
    cue: {
      en: "Open your feet and lift the arms together, then return softly.",
      tr: "Ayaklarını açarken kollarını birlikte kaldır ve yumuşak biçimde dön.",
    },
  },
  {
    id: 'builtin:mountain-climbers', name: { en: "Mountain climber", tr: "Dağ tırmanışı" },
    kind: 'CARDIO', muscleGroup: 'fullBody', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/mountain-climber" },
    cue: {
      en: "Alternate bringing a knee forward while keeping your shoulders above your hands.",
      tr: "Omuzlarını ellerinin üzerinde tutarak dizlerini sırayla öne çek.",
    },
  },
  {
    id: 'builtin:burpees', name: { en: "Burpee", tr: "Burpee" },
    kind: 'CARDIO', muscleGroup: 'fullBody', equipment: ["bodyweight"],
    video: { provider: "NASM", url: "https://www.nasm.org/resources/anatomy-of-a-burpee" },
    cue: {
      en: "Set your hands before moving your feet back and land softly on the return.",
      tr: "Ayaklarını geriye atmadan önce ellerini yere yerleştir ve dönüşte yumuşak in.",
    },
  },
  {
    id: 'builtin:jump-squat', name: { en: "Jump squat", tr: "Sıçramalı squat" },
    kind: 'STRENGTH', muscleGroup: 'legs', equipment: ["bodyweight"],
    video: { provider: "Fitbe", url: "https://workouts.fitbe.io/exercises/jump-squat" },
    cue: {
      en: "Jump from the squat and absorb the landing by bending hips and knees.",
      tr: "Squat’tan sıçra, inişte kalça ve dizlerini bükerek darbeyi karşıla.",
    },
  },
  {
    id: 'builtin:jump-rope', name: { en: "Jump rope", tr: "İp atlama" },
    kind: 'CARDIO', muscleGroup: 'fullBody', equipment: ["jumpRope"],
    video: { provider: "Jump Rope Dudes", url: "https://www.youtube.com/watch?v=kDOGb9C5kp0&t=136s" },
    cue: {
      en: "Use small jumps and turn the rope from the wrists.",
      tr: "Küçük sıçramalar yap ve ipi bileklerinden çevir.",
    },
  },
];

const byId = new Map<string, ExpandedExercise>(expandedExercises.map((exercise) => [exercise.id, exercise]));

export function expandedExercise(id: string): ExpandedExercise | undefined {
  return byId.get(id);
}
