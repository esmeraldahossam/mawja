# Preparing a release

From the repository root, use Python 3.9+ and Node.js 18+. The packaging script uses only their standard libraries. The optional webcam dependencies are unnecessary for this step.

```sh
python3 tools/package_release.py
```

The script builds a ZIP from the explicit list in **release/files.txt** and tests its contents in a temporary directory. It checks relative documentation links, the player, the score, the OSC message and the TouchDesigner callback. It rebuilds the generated files and checks that they match. Only after the checks pass does it put three files into **dist/**.

| Asset | Audience |
| --- | --- |
| Mawja.html | People who want to play immediately |
| Mawja-v0.1.0.zip | Developers, TouchDesigner users and workshop facilitators |
| SHA256SUMS.txt | Anyone verifying their downloads |

On macOS, put the three files together, open Terminal in that folder and run `shasum -a 256 -c SHA256SUMS.txt`. Both filenames should show OK.

## Maintainer checklist

1. Review the [rehearsal checklist](../CONTRIBUTING.md#manual-release-checks). List any pending hardware tests in the release notes.
2. For a new version, update VERSION, the footer in src/player.html, README, this asset list, the Arabic guide, CHANGELOG and the versioned notes. Add any intended new source files to release/files.txt in sorted order. Keep personal recordings, environment files and generated downloads out of it.
3. Run `python3 build.py`, review the changes and run the packaging command above. Confirm the downloaded HTML opens directly on a real device.
4. Use a reviewed commit on the intended repository. Set its version tag to match VERSION with a leading v. Use the matching notes from this directory. Attach the three files from dist. For a preview, select **Set as a pre-release**. Save the draft and check it again before publishing.

The check workflow has read access to repository contents. It runs the build and verifies checksums. It does not create tags, publish releases or upload your media.

[GitHub release guide](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository) · [Social preview setup](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview)
