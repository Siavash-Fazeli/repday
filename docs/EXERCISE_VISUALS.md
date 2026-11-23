# Exercise visual guides

Added and source pages checked on 2026-10-13. The exercise detail page includes original SVG schematics for all 12 built-in strength movements and the rowing ergometer. They show discrete key positions, equipment and movement-direction arrows. They are not recordings, motion-capture data or a personalized form assessment. Existing text guides remain available for all 18 built-ins and custom technique notes remain separate.

## Content and sources

The drawings and concise English/Turkish captions were authored for RepDay. No third-party photographs, artwork or video files were copied into the repository. These public reference pages informed the depicted movement; listing a provider does not imply its endorsement of RepDay or professional review of the artwork.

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
| Rowing machine | Catch, leg drive, finish and recovery, side view | [Concept2 video and technique](https://www.concept2.com/training/rowing-technique) |

Video links are offered for ten exercises. Each opens the provider's English-language page after an explicit tap. The UI states that internet is required. There are no remote thumbnails, embedded players, prefetches, video downloads, tracking SDKs or extra native dependencies. Opening the guide itself makes no media request. Video-page opening errors stay inline and do not interrupt the local guide; a browser opening an unavailable external page is outside the app's reachability detection.

Walking, running, cycling, elliptical and swimming currently retain their bundled text guides without a visual sequence. Custom exercises never receive a built-in drawing based on a matching name. Future demonstrations should match the exact variation and be reviewed for technique and reuse rights before shipping.

## Interaction and accessibility

- Open a movement from the library or its name inside the program/workout editor. The visual guide appears only in the detail page, not the picker or editor rows.
- Each position has a numbered, selected-state button, a text cue and a descriptive SVG accessibility label. Previous/next controls stop at the sequence bounds.
- Play steps advances every 2.8 seconds and stops after the last position. This is a reading interval, not an exercise tempo prescription. Playing again from the end starts at the first position; selecting a position pauses playback.
- Nothing autoplays on open. Leaving the route, backgrounding, enabling reduced motion or tapping the external video button stops playback. Resuming the app does not restart it automatically.
- Reduced motion disables automatic advancement; all manual controls remain available. Automatic playback does not send repeated live-region announcements.
- Captions and controls support Turkish/English, with English fallback for the other existing app languages. Drawings follow the app's light/dark palette. Flexible controls and text can wrap on narrow screens.

## Implementation and verification scope

`src/features/training/exerciseVisuals.ts` holds the pose coordinates, captions, exact ID mapping and reviewed link list. `ExerciseDrawing.tsx` renders the original figure/equipment with the already installed `react-native-svg`. `ExerciseVisualGuide.tsx` controls the position, playback and external linking. All state is temporary; profiles, programs, saved logs, drafts, database schema and backup versions are unchanged.

Automated data checks cover the supported catalog, localization/fallback, finite in-canvas joints/arrows, fixed supporting joints, rowing phase order and the explicit HTTPS video-provider list. Browser interaction checks and native JavaScript exports are documented in [TRAINING.md](TRAINING.md). Geometric assertions are not a professional technique review. Before release, have a qualified trainer review each illustrated variation, then complete native screen-reader, large-text, device backgrounding and external-browser checks on iOS and Android.
