# Build the TouchDesigner instrument

Use a fresh project or a saved copy for your first test. This is a source distribution. The installer creates operators in the current project. It does not install an application or write a project to disk.

## Build from a Text DAT

1. Unzip the project. In TouchDesigner, enter an editable network such as `/project1`. Press Tab, choose DAT, then Text. Place it in the network.
2. Open `touchdesigner/install.py` in a plain-text editor. Copy its entire contents into the Text DAT, replacing the default text. Right-click the DAT and choose **Run Script**. Do this once. If a component named `mawja` exists, the script stops to protect it.
3. Select the new **mawja** Base COMP. Press P to inspect its **Mawja** page. Scene starts at **6**, which is black. Set it to **0**. Inside the component, enable the viewer on **OUT**. The component also has a TOP output via **out1**.
4. Start the timeline, click empty network space, then tap **1**, **2**, **6** and **B**. Check that B leaves an opaque black image. The next number reveals the corresponding look. Try X while a scene is visible. B in this patch always cuts to black. It never restarts sound.
5. For a reusable component, return to the parent network, set Scene to 6 and save the component as a .tox using the component context menu. Save a .toe copy too. Keyboard operators listen to the application, so avoid duplicate active copies.

### If the builder reports a parameter mismatch

Open Dialogs → Textport and look for the first error. Save the build number and the name of the failing parameter. The following manual path works independently of the Python builder.

1. Create a **Text DAT** named `LOOM`. Paste the content of `touchdesigner/loom.frag`.
2. Create a **GLSL TOP**. Set Pixel Shader to `LOOM`, leave the vertex shader at its default and set the output to custom 1280 × 720. Use a **Null TOP** after the GLSL TOP and name it `OUT`.
3. On the GLSL TOP Vectors page set the first uniform name to `uLive`. Use the following values in order. Put expressions in Python expression mode and numeric values in constant mode.

| Vector | Meaning | First test |
| --- | --- | --- |
| X | Clock in seconds | `absTime.seconds` |
| Y | Scene | 0 through 5, or 6 to black out |
| Z | Energy | 0.0, then 0.8 |
| W | Pressure | 0.0, then 1.0 |

If the picture is black, check Y first. If there is a red error, connect an Info DAT to the GLSL TOP and check the compiler message. Use the full combined shader, including its output wrapper. For the keyboard path, inspect the KEYS CHOP. Channels should be k1 through k6, kb and kx. Set naming to **By Key Name**. Check that CUES watches KEYS and only Off to On is enabled.

### Use your own drawing or movie

Add a Movie File In TOP and choose a still or clip. Connect it to a second GLSL TOP. Use `shaders/artwork.frag` as its pixel shader, via a Text DAT. Set the same uLive vector. At Z = W = 0 the image passes through. Raise W to offset horizontal bands and Z to zoom and split color edges. Test Y = 6. If you build your own switch, put an opaque black Constant TOP in the final slot, switch blending off and route its output directly to OUT.

## Connect sound

In the parent network, load a local WAV in an **Audio File In CHOP**. Branch it through an **Audio Filter CHOP** in low-pass mode around 150 Hz, an **Analyze CHOP** on RMS Power, then **Math** to average channels. Watch the quiet and loud values. Use another **Math** to map those values to 0–1, then **Limit** to clamp and **Lag** for a smooth fall. Finish with a **Null CHOP** named `ENERGY`.

Set the Base COMP Energy parameter to the expression `op('ENERGY')[0].eval()` for a sibling CHOP. Check its value at quiet and loud moments. For monitoring, connect the original unfiltered sound to one Audio Device Out CHOP at low volume. The installer leaves audio routing to you. Use one playback source at a time.

## Connect a hand

1. Add an **OSC In CHOP** beside the Base COMP. Set the UDP port to **9010**, leave the address scope open for the first check and activate it. Choose loopback as the local interface if available.
2. In Terminal, type `cd `, drag the unzipped project folder into Terminal and press Return. Run `python3 bridge/hand.py --seconds 12`. A repeating level should appear on the incoming channel for `/mawja/pressure`. To test the calculation without any socket, add `--dry-run`.
3. Select that channel into a Null CHOP named `PINCH`. Set the Base COMP Pressure parameter to the expression `op('PINCH')[0].eval()`. Run the simulator again. If no channel appears, match the ports, check that one receiver owns the port and verify local UDP is allowed. Avoid referencing PINCH until a channel exists.
4. For a real camera, use a separate Python virtual environment outside TouchDesigner. Python 3.11 is a suggested starting point. Install the optional packages and obtain the **Hand Landmarker** task bundle from the [official model guide](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker?tab=Python). Place it at the repository root as `hand_landmarker.task`.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r bridge/requirements.txt
python3 bridge/hand.py --camera --model hand_landmarker.task
```

Allow camera access only if you choose to run camera mode. Pinch thumb and index finger together to raise pressure. Open your hand to lower it. The program uses one hand and compensates for image aspect ratio and palm width. Frames stay in memory. Only a float leaves the process, sent to 127.0.0.1 by UDP. Press Control+C to stop. The bridge sends a final zero on normal exit. UDP delivery is not guaranteed. If it stops unexpectedly, set Pressure back to constant zero before a show.

## References

[GLSL TOP](https://docs.derivative.ca/GLSL_TOP) · [Shader authoring](https://docs.derivative.ca/Write_a_GLSL_TOP) · [Keyboard In](https://docs.derivative.ca/Keyboard_In_CHOP) · [CHOP Execute](https://docs.derivative.ca/CHOP_Execute_DAT) · [OSC In](https://docs.derivative.ca/OSC_In_CHOP)
