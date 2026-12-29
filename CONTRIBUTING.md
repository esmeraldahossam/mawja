# Contributing to Mawja

A useful contribution could be a precise bug report, a more natural Arabic label, a new shader experiment or a measured improvement to frame rate. Include a short description of the problem you tested, what changed and how another person can verify it.

Start by opening Mawja.html. For code changes, edit the files in src, shaders, touchdesigner/network.py or bridge. Run the following from the repository root.

```sh
python3 build.py
python3 -m unittest discover -s tests -v
node --test tests/*.test.js
python3 bridge/hand.py --dry-run --seconds 2
```

Include regenerated entry points. Only share source, original artwork or assets you have permission to redistribute. Keep model files, webcam footage, private recordings and machine-specific paths out of commits. Describe significant code-generation assistance and the parts you personally reviewed. Submissions use the MIT license included with this project.

## Manual release checks

Record the OS, browser and version, GPU, output size and any TouchDesigner build used. Mark unknown checks as pending.

- Open the downloaded file offline. Confirm a visible preview and change to Arabic and back. Check the guide, numeric shortcuts and sliders.
- Start a set. Check each transition at 0, 7.5, 15, 22.5, 37.5 and 52.5 seconds. Confirm automatic black at 60.
- Press B during cue 2 and wait for the next automatic cue. The output should stay black. Reveal the picture, take cue 6 manually and then re-enable automatic cues.
- Load a short WAV. Seek, pause and restart. Confirm a silent tail with no repeated sound. Hold X and release. Check that bass sensitivity affects only the visuals.
- Load a wide image and a portrait image on different cues. Check center cropping and restore each shader. Save a 1280 × 720 PNG. Verify the image contains no buttons.
- Test F and Esc, a second display if available and a lower resolution. Check performance during a full one-minute run.
- Run the builder in an empty TouchDesigner network. Confirm black startup, numbers, X, B, OSC simulator and real camera separately. Save a .tox and import it into a fresh project. Log any broken reference or frame drop.

## First feedback session

Ask a designer to load a drawing, cut to black and return to their image without prompting. Record where they get stuck, with their permission. A link to a project that reuses one of these modules is more informative than a general endorsement.
