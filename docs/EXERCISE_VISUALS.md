# Exercise visual guides

All 96 built-in exercises have offline 3D playback with two viewing angles and English and Turkish technique cues. Each animation shows a complete repetition or a full cycle for continuous activities. The 149 bundled reference poses can be opened separately on the exercises that include them. Every built-in exercise has a specific external technique video. Custom exercises display their technique notes.

The added illustrations use selected positions from Open Exercise Illustrations and work offline. The frames are synthetic illustrations. The linked videos show the movement from a separate source. [Image attribution and license](../assets/exercises/NOTICE.md)

## Content and sources

RepDay's original animations and their concise English and Turkish captions use the technique references below. The artwork notice lists the source and license for the additional pose illustrations.

| Exercise | Depicted variation | Technique reference / optional video page |
| --- | --- | --- |
| Squat | Bodyweight, side view | [Mayo Clinic video](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/squat/vid-20084663), [ACE reference](https://www.acefitness.org/resources/everyone/exercise-library/135/bodyweight-squat/) |
| Bench press | Flat barbell bench, side view | [NASM video page](https://www.nasm.org/resource-center/exercise-library/barbell-bench-press) |
| Deadlift | Barbell from floor, side view | [NASM video page](https://www.nasm.org/resource-center/exercise-library/barbell-deadlift) |
| Barbell row | Bent-over, side view | [ACE reference](https://www.acefitness.org/resources/everyone/exercise-library/12/bent-over-row/) |
| Lat pulldown | Seated, bar in front, front view | [Mayo Clinic video](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/lat-pull-down/vid-20084683) |
| Shoulder press | Standing barbell, front view | [ACE reference](https://www.acefitness.org/resources/everyone/exercise-library/71/standing-shoulder-press/) |
| Leg press | Seated horizontal machine, side view | [Mayo Clinic video](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/leg-press/vid-20084684) |
| Biceps curl | Dumbbells, side view | [Mayo Clinic video](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/biceps-curl/vid-20084675) |
| Triceps pushdown | High cable, side view | [Mayo Clinic strength exercise reference, page 12](https://cstud-prod-lwc.mayo.edu/wp-content/uploads/2019/10/mc2972.pdf#page=12) |
| Lunge | Forward bodyweight lunge, side view | [Mayo Clinic video](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/lunge/vid-20084662) |
| Pull-up | Fixed overhead bar, front view | [NASM video page](https://www.nasm.org/resource-center/exercise-library/pull-up) |
| Push-up | Floor, side view | [NASM video page](https://www.nasm.org/resource-center/exercise-library/push-up) |
| Glute bridge | Bodyweight floor bridge, side view | [NASM floor bridge](https://www.nasm.org/resource-center/exercise-library/floor-bridge) |
| Dumbbell lateral raise | Standing with two dumbbells, front view | [ACE lateral raise](https://www.acefitness.org/resources/everyone/exercise-library/26/lateral-raise/) |
| Standing calf raise | Two feet on the floor, side view | [Mayo Clinic calf raise](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/calf-raise/vid-20084681) |
| Rowing machine | Catch, leg drive, finish and recovery, side view | [Concept2 video and technique](https://www.concept2.com/training/rowing-technique) |
| Walking | Contact and passing, alternating sides | [AAPM&R gait phases](https://now.aapmr.org/biomechanics-normal-gait/) |
| Running | Easy jog with alternating contact and flight | [Running gait mechanics](https://pmc.ncbi.nlm.nih.gov/articles/PMC4000471/) |
| Cycling | One seated stationary-bike pedal revolution | [ACSM stationary bicycle guide](https://bpb-us-e2.wpmucdn.com/websites.umass.edu/dist/a/2523/files/2009/07/SelectingandEffectivelyUsingAStationaryBicycle.pdf) |
| Elliptical | One cycle using moving handles | [Stationary bike and elliptical movement comparison](https://pmc.ncbi.nlm.nih.gov/articles/PMC10972514/) |
| Swimming | Freestyle reach, catch, pull, exit and recovery | [Swim England freestyle guide](https://www.swimming.org/masters/improving-front-crawl-technique/4/), [US Masters Swimming technique](https://lanemate.usms.org/fitness-and-training/articles-and-videos/articles/how-to-swim-freestyle) |

The video button opens an external provider after an explicit tap. Fitbe and NASM provide most of the video demonstrations, with other providers chosen for specific variations such as swimming and indoor cycling. Each exercise lists its own provider and the internet requirement. The local guide displays bundled artwork on open. The app shows an inline error if the system fails to open a video link.

Custom exercises never receive a built-in drawing based on a matching name. The lighting and shadows follow the visual approach of shaded sports models, while the illustrated forms and equipment were drawn for RepDay. [Sports visual reference](https://dribbble.com/shots/18272630-3D-Icons-2-Sports)

## Interaction and accessibility

- Open a movement from the library or its name inside the program/workout editor. The visual guide appears only in the detail page, not the picker or editor rows.
- Each position has a numbered, selected-state button, a text cue and a descriptive SVG accessibility label. Previous/next controls stop at the sequence bounds.
- Play movement animates between the key positions and stops after one sequence. Pause holds the current pose. Playing from the end restarts the sequence, and choosing a step pauses playback at that position. The animation timing is illustrative.
- Nothing autoplays on open. Leaving the route, backgrounding, enabling reduced motion or tapping the external video button stops playback. Resuming the app does not restart it automatically.
- Reduced motion disables automatic advancement; all manual controls remain available. Automatic playback does not send repeated live-region announcements.
- Captions and controls support Turkish/English, with English fallback for the other existing app languages. Drawings follow the app's light/dark palette. Flexible controls and text can wrap on narrow screens.

## Implementation and verification scope

The `motion` directory defines the 96 three-dimensional sequences, solves the limb joints, and projects the figure and equipment for the selected camera. `ExerciseMotionDrawing.tsx` renders the projected geometry with `react-native-svg`. `ExerciseVisualGuide.tsx` controls offline playback and manual steps. `exerciseIllustrations.ts` maps exercise IDs to their reference images, and `exerciseVideos.ts` resolves the links opened by `ExerciseVideoLink.tsx`.

Automated checks cover both viewing angles for all 96 sequences, intermediate positions, planted contacts, pedal paths, rowing and freestyle phases, and HTTPS video destinations. Professional technique review and native screen-reader, large-text, backgrounding, and external-browser checks are pending.
