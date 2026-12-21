# Anime Academy Adventure

A mobile-first, browser-based 3D learning adventure built with Three.js.

## Run it

This is a static website; no build step is required.

1. Open the repository in GitHub and go to **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/(root)`, then save.
4. Wait for the Pages deployment and open the URL GitHub provides.

For local development, serve this folder with any static HTTP server. Because the game uses JavaScript modules, opening `index.html` directly as a `file://` URL may be blocked by the browser.

## Current prototype

- Three.js 3D island scene with a friendly original pirate-adventurer mascot.
- Story dialogue is presented in separate beats; the child chooses when to continue.
- Five short activities: word recognition, syllable blending and addition within 20.
- Correct answers recover one of five golden key pieces. The final sequence assembles the key, brings it to the chest, turns the lock and opens the treasure chest.
- Wrong answers trigger a gentle character reaction and a supportive retry hint.
- A dedicated audio button replays the complete target word; it does not spell the word letter by letter.
- Portuguese speech uses browser speech synthesis, preferring a `pt-PT` voice when available.
- The 3D scene reduces pixel density and disables real-time shadows on lower-powered devices, with wider camera framing in portrait mode.
- Responsive layout for portrait and landscape mobile screens.

## Project structure

- `index.html` — application shell.
- `styles.css` — responsive interface.
- `src/main.js` — Three.js scene, story flow, audio and exercises.
- `.github/workflows/ci.yml` — lightweight source validation.

## Important notes

The current character is an original, simple 3D prototype made from geometric shapes. It is a placeholder for a later character/animation asset pass; no external character artwork is bundled. Speech quality and available voices depend on the Android browser and installed system voices.

## Next milestones

1. Replace geometric prototypes with polished, optimized character models and animation clips.
2. Add more themed worlds and a gradual reading curriculum.
3. Add optional progress saving and a parent/teacher settings area.
4. Add visual and audio accessibility options.
5. Test on the target Android tablet and tune rendering quality for its hardware.
