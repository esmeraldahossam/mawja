# Mawja · موجة

**Six scenes, one minute, one keyboard.** Rehearse your first live visual set with your own drawings and recordings. The player runs offline and switches between English and Arabic.

**Project lead** · [Esmeralda Hossam Eldin](https://github.com/esmeraldahossam) (@esmeraldahossam)

**v0.1.0 preview** · [العربية](docs/AR.md) · [Learn GLSL](docs/LAB.md) · [TouchDesigner](docs/TOUCHDESIGNER.md) · [Contribute](CONTRIBUTING.md) · [MIT](LICENSE)

![Mawja shader frames in order, from a folded surface and pressure wave to orbit, fracture, iris and drift](examples/looks.jpg)

## Start in a browser

Open [Mawja.html](Mawja.html) on GitHub and choose **Download raw file**. If you downloaded a ZIP, extract it first. Double-click the HTML file to open it locally. No installation, account or microphone is required.

Press **G** to start. At 7.5 seconds, the folded surface becomes a wave. Hold **X** to bend it. Press **B** just before the next change, wait until the clock passes 15 seconds, then press **B** again. You should see Orbit. The whole sequence ends on black at 60 seconds.

<details>
<summary><strong>Bring your own artwork and sound</strong></summary>

1. Choose **Load audio** and select your own recording. Start at a low listening volume and press **G** again. Adjust Bass sensitivity until the meter moves without staying full. The first 60 seconds play once. Shorter files end in silence.
2. Choose a numbered cue and **Use my artwork** to replace its picture with a PNG, JPEG or WebP. The player crops from the center to fill 16∶9. Choose **Restore shader** to undo it. **PNG** saves a frame at the selected output size. Local images, audio and settings clear on reload.

The program does not upload media, request a microphone or bundle music. Browsers decode audio into memory. Keep recordings short. The file-size limit is 100 MiB. A separate Python tool uses the camera only with an explicit flag.

</details>

## Choose a starting point

| You want to | Start here |
| --- | --- |
| Draw a wave and perform it | [First shader exercise, English and Arabic](docs/LAB.md) |
| Build a reusable TouchDesigner component | [Network setup and manual shader path](docs/TOUCHDESIGNER.md) |
| Use hand tracking | [Camera-free simulator and optional webcam](docs/TOUCHDESIGNER.md#connect-a-hand) |
| Report a rehearsal result | [What to test](CONTRIBUTING.md#manual-release-checks) |
| See what is included in this preview | [v0.1.0 notes](release/v0.1.0.md) |

## Perform

| Control | Player behavior |
| --- | --- |
| G | Restart from zero with automatic cues and picture on |
| Space | Pause or resume playback |
| 1 through 6 | Take a cue immediately and switch to manual |
| Auto cues | Follow the clock again, keeping any blackout |
| B | Cut or restore the picture independently of audio |
| X, drag up or Pressure | Increase the deformation |
| F | Enter or leave stage view |
| Esc | Leave stage view |
| PNG | Save the clean stage image |

The clock stops on black at 60 seconds. Press G to begin again. In some file viewers the fullscreen button fills the available pane. Move the pointer to reveal the exit button. Use the resolution selector at the bottom to reduce GPU load. A Canvas 2D renderer draws simpler moving wire studies when WebGL 2 is unavailable. The preview honors reduced motion by waiting for playback.

<details>
<summary><strong>Score and frame numbers</strong></summary>


This study uses 32 bars of 4/4 at 128 BPM. Cue timing is fixed and independent of playback volume. One four-bar phrase is 7.5 seconds or 180 frames at 24 fps. Automatic cue timing belongs to the browser. The TouchDesigner component uses manual switches and a free-running clock.

| Key | Seconds | Frame at 24 fps | Scene | Exercise |
| --- | ---: | ---: | --- | --- |
| 1 | 0 | 0 | Fold | Sketch an outline that reads from across the room. |
| 2 | 7.5 | 180 | Pressure | Isolate the low frequencies and check the meter. |
| 3 | 15 | 360 | Orbit | Let one gesture open the center. |
| 4 | 22.5 | 540 | Fracture | Replace the image with a word you drew. |
| 5 | 37.5 | 900 | Iris | Try one sustained increase in pressure. |
| 6 | 52.5 | 1260 | Drift | Reduce motion speed to zero. |
| B | 60 | 1440 | Black | End the picture. |

</details>

## Reuse one part

- **shaders/loom.glsl** contains the procedural drawing functions. Call `loom(uv, live, ink)` with normalized UV coordinates, `vec4(seconds, scene, energy, pressure)` and an RGB accent from 0 to 1. Scenes 0 through 5 are visible and 6 is opaque black in the output wrappers.
- **shaders/artwork.frag** is an independent TouchDesigner effect for an image or movie input. It shifts horizontal slices and separates color channels.
- **src/control.js** holds the timing, blackout and audio envelope logic. **src/renderer.js** contains both renderers. **src/player.js** wires the device controls and file inputs. **src/language.js** holds the interface translations.
- **touchdesigner/install.py** builds a new Base COMP with a shader, keyboard controls and output. **touchdesigner/loom.frag** is the combined shader for a manual build.
- **bridge/hand.py** converts a pinch into a single OSC float. Test without the camera using `python3 bridge/hand.py --dry-run --seconds 2`. See the [connection guide](docs/TOUCHDESIGNER.md).
- **examples/** holds six rendered reference frames. Use them as stills for testing. All example artwork comes from the shader. Replace it with your own designs for a personal set.

## Build

Run these commands from the folder containing this README. Rebuilding needs Python 3.9 or newer and its standard library. JavaScript tests need Node 18 or newer. Neither is required to open the built player.

```sh
python3 build.py
python3 -m unittest discover -s tests
node --test tests/*.test.js
```

Edit the source files, then rebuild. The build overwrites the player, the combined shader and the TouchDesigner installer. The six source thumbnails are static reference renders. When adding a design, refresh its thumbnail manually.

To run the checks and assemble both downloads with a checksum file, use `python3 tools/package_release.py`. See [Preparing a release](release/README.md).

## Release status

0.1.0 is a rehearsal prototype. The six procedural looks were rendered using desktop OpenGL. The timing, envelope, OSC bytes, callback logic and generated files have automated checks. The player has had simulated control and audio-routing tests. Code, test scaffolding and documentation were developed with assistance from OpenAI Codex. A live browser playback check, a TouchDesigner host test and a real webcam and OSC round trip are still pending. Rehearse locally and keep a backup before a live event.

The included source and original examples use the [MIT license](LICENSE). Third-party software and optional model files have their own terms. No TouchDesigner binary, model weights, personal artwork or recordings are included.
