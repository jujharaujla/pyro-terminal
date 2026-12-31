# Pyro

[Open Pyro Desktop](https://jujharaujla.github.io/pyro-terminal/) · [Progress and gaps](https://jujharaujla.github.io/pyro-terminal/status.html) · [Terms and privacy](https://jujharaujla.github.io/pyro-terminal/about.html)

Pyro is a browser desktop for students who need a graphing calculator. Open it as a guest, try a problem and move the same live session from a handheld to a presentation screen. Everything needed for the built-in calculator runs on the device.

[![Pyro desktop, calculator and a notebook](docs/desktop.png)](https://jujharaujla.github.io/pyro-terminal/)

[Engineering tour](docs/engineering.md) · [Calculator source](calculator/) · [Reproduce the build](#development) · [Offline kit](#offline)

The window manager supports dragging, resizing, zoom, minimizing and focus switching. The wallpaper is drawn with Canvas. A phone uses the same windows one at a time. Open **Settings** to pick a theme, hide the welcome window or start directly in a classic view. [Classic terminal](https://jujharaujla.github.io/pyro-terminal/#home).

## Start here

Three different views share a single emulator session.

| Key | Command | App |
| --- | --- | --- |
| 1 | `calc` | [Calculator](https://jujharaujla.github.io/pyro-terminal/#calculator) runs the Firebird handheld in the current tab. |
| 2 | `studio` | [Studio](https://jujharaujla.github.io/pyro-terminal/#studio) adds document controls, a larger LCD, presentation mode and local screen comparisons. |
| 3 | `control` | [Controller](https://jujharaujla.github.io/pyro-terminal/#controller) gives the built-in calculator a second keypad. |
| | `usb` | [Handheld USB](https://jujharaujla.github.io/pyro-terminal/#usb) opens the browser’s device picker on request. |

The Pyro logo returns to the prompt in the classic view. Try `help`, `status`, `clear`, `progress` or `source`. All three views reuse one calculator iframe. If a calculator is already open in a different tab, choose **Help → Open Pyro controller** in that calculator to attach a keypad without starting a second instance.

### Terminal

Type `lessons` and then `example 6`. An editable system of equations appears in Scratchpad. Press Enter to solve it. Try `example 14` next, press Enter and use Ctrl + T for the graph’s table.

| Command | Result |
| --- | --- |
| `run beam` or `run hop` | Play an original game. Esc returns to the draft. |
| `ls` or `pwd` | List items in Files or show the current folder. |
| `cd Study group` or `cd ..` | Enter a folder or return to the root. |
| `cat Day 1` | Read a saved note in this tab. |
| `open Day 1` | Edit it in Notepad. Use `open ./calc` for a note with an app name. |
| `clear` | Clear the log and command history and return to the root folder. |

Tab completes a name and the arrow keys recall recognized commands. Terminal understands Pyro commands and local notes only. It has no operating-system shell.

## Programs and boot options

- [Programs](https://jujharaujla.github.io/pyro-terminal/#desktop/programs) includes 14 searchable practice prompts and two original ARM puzzles. Beam Grove uses mirrors to guide a beam. Number Hop asks you to find a path to a sum. Use the arrows and Enter, R to retry and Esc to exit to your work.
- Both games run inside the Firebird worker. The [native game pack](https://jujharaujla.github.io/pyro-terminal/pyro-samples.zip) includes source, controls, credits and experimental builds for an already compatible Ndless environment. The two games ran through 22 matching frames between Firebird and a separate ARM926 test harness with simulated I/O. Real hardware is unverified.
- [Boot options](https://jujharaujla.github.io/pyro-terminal/#desktop/boot) switches existing setups or configures a default for sign-in. The standard and Ndless groups are separate user-supplied configurations. Pyro does not install Ndless. The built-in calculator starts without any of these files.
- The catalog compares user-selected files locally against 43 CX II series releases referenced by [TI-Planet](https://tiplanet.org/forum/archives_list.php?cat=OS+Nspire). A matching file is not a license. Use only software you are authorized to use with emulators.
- **Files** stores plain-text notes in this browser, shared across local calculator profiles. Export important work before clearing browser storage.

## A short lesson

[![Studio with the live calculator and pinned screens](docs/studio.png)](https://jujharaujla.github.io/pyro-terminal/#studio)

1. Open Controller and send `1/2+1/3`. Auto mode displays an exact fraction.
2. Switch to Studio, choose **Pin screen**, and confirm on the calculator LCD. Pin an additional screen, select two thumbnail captions and click **Compare**.
3. Click an image to review it or download a PNG. Close the review with Escape. **Present** enlarges the live display. **Pop out** in Controller can drive it from another window.
4. Studio’s **New** creates a document with an application picker. **Save** names a draft and keeps it locally. The **Mac files** option opens Firebird’s local importer for supported display resources that you have permission to use.

Use **Load PNG** to add a local LCD capture (4:3, 320 to 3840 pixels wide, 8 MiB maximum). Choose two screen labels, then open **Compare**. Drag the **Wipe** divider to check alignment. **Difference** marks changed pixels in amber after scaling both captures to 320 × 240. Color depth and antialiasing affect this number. A pixel count alone cannot prove parity.

## Scope

Pyro and [Firebird Calculator](https://github.com/jujharaujla/firebird-calculator) have independent releases. The simulator's built-in ARM program and browser UI implement a subset of handheld behavior. The [progress report](./status.html) lists tested workflows and remaining differences. Studio is an independent application. Neither project distributes TI’s desktop software, ROM, operating system, activation data or installer artwork.

The USB picker filters TI-Nspire product IDs using [n-link](https://github.com/lights0123/n-link) and [libnspire-rs](https://github.com/lights0123/libnspire-rs) as references. The connection check opens and closes the chosen device without sending any keys. After choosing a CX II, **Start CX II session** selects configuration 1, restarts the USB connection and exchanges NNSE and NavNet packets. The calculator must be running its normal OS. Device information, screen capture and individual keys have been tested with simulated devices. Physical testing is pending. Disconnect before opening [TI’s CX II Connect](https://nspireconnect.ti.com/nsc/) for transfers.

On the browser keypad, **ABC** reveals the remaining letters, exponent and symbol keys. On the handheld panel, **Letters and more math keys** expands the individual controls for letters, powers, trigonometry and related symbols. Key behavior can vary by handheld.

**Capture LCD** reads a 320 × 240 RGB565 image. You can save a PNG or pin it to Studio. Manual keys are off by default and turn off when you leave the tab. When enabled, each deliberate tap sends one key, with a pause between presses. The panel rejects an overlapping press and never automatically repeats a key event. Check the physical screen before confirming anything. **Refresh LCD after each tap** adds a screenshot request after each key. Disconnect clears the unpinned image.

The client uses the [protocol documented by MattFor](https://github.com/MattFor/nspire-driver/blob/a909701d76f0012313a8f609a84ad7df7a89f189/docs/protocol.md) and [published key codes](https://github.com/MattFor/nspire-driver/blob/a909701d76f0012313a8f609a84ad7df7a89f189/crates/nspire-link/src/keys.rs). See [NOTICE.txt](./NOTICE.txt). The app has no arbitrary USB command console, installation or file-management routines.

## Offline

[Download the two-app offline kit](https://jujharaujla.github.io/pyro-terminal/pyro-offline.zip) for a computer with Node.js 20 or newer. Extract the entire folder, run `node start.mjs` in it and open the local URL it prints. The loopback server and both sites work without installing dependencies. With the same browser, profile, hostname and port, you can come back to your saved documents. Saves are separate from the hosted site. For just the calculator, [download the standalone ZIP](https://jujharaujla.github.io/firebird-calculator/firebird-offline.zip) and open the extracted index.html.

Run `npm run kit` in a Git checkout after installing the development dependencies below. Packaging also requires Python 3.10 or newer, tar and zip. The script verifies both service-worker manifests, packages the source and license notices and writes `kit/pyro-offline.zip` separately from the site. Copy it alongside dist/index.html when deploying a release.

## Development

### Run from a single checkout

Install Node.js 20 or later. Everything needed for a first run ships in the repository, including the compiled WebAssembly emulator and the original built-in calculator program. No npm dependencies, account, license file or other repository are required for this step.

```sh
git clone https://github.com/jujharaujla/pyro-terminal.git
cd pyro-terminal
npm start
```

Open [Pyro on localhost](http://127.0.0.1:8791/pyro-terminal/). The server listens on loopback only. Set `PYRO_PORT` to change the port. Edit the desktop at the root or the calculator in [calculator/web](./calculator/web), then reload. Restart after adding a new file. Use a separate port when testing release builds so a development tab cannot pick up an older service worker.

### Test and package

```sh
npm ci --ignore-scripts
npx playwright install chromium firefox webkit
npm run verify
```

`npm run verify` builds both sites using tar, runs both Node.js suites and exercises Pyro in three browser engines. `npm run verify:all` also creates the offline kit and exercises the calculator's full browser suite. `npm run start:release` serves the built sites. No development dependencies ship with the apps.

The [calculator source](./calculator/) includes upstream Firebird, the browser bridge, our ARM firmware, rebuild instructions and test fixtures. `npm run check:calculator` compares the checkout against the file digests in [calculator-release.json](./calculator-release.json). Use that optional check before edits or after a release sync. Maintainers can refresh a clean calculator subtree with `python3 scripts/sync-calculator.py /path/to/reviewed-release` after running `npm run release` in the source project. A local `FIREBIRD_ROOT` override points the launcher at an already-built sibling site for integration testing.

To add an independent simulated CX II with Rust and Cargo installed, run the following locally. The development helper wraps the in-memory nspire-sim implementation. It tests CX II, CAS, T and T CAS profiles through the browser client's transport. The browser integration uses only loopback origins. The Rust helper and simulator stay out of the website.

```sh
npm run test:sim
PYRO_SIM=1 npm run test:e2e -- tests/paired-device.spec.js
```

To test against an already deployed site, set `PYRO_URL` to the complete HTTPS or localhost URL including the final slash. Set `PW_CHANNEL=chrome` to use installed Chrome. The tests use simulated USB devices and fresh browser profiles. Never include personal files in a fixture.

`npm run build` emits two allowlisted static sites. Publish `dist/` at `/pyro-terminal/` and `calculator/dist/` at `/firebird-calculator/` on the same origin. Keep both source directories off the web server. Each worker caches its own versioned static assets. Visit both once online before using offline. Clearing site data can erase saved work.

## Connection and privacy

- A same-origin, path-checked parent or an explicitly opened keypad gets a dedicated MessagePort. There is no device server, pairing database or cloud account. The app never accepts shell commands, code or arbitrary URLs.
- The calculator checks keys and commands. A detached keypad can insert math and send keys. Dialogs block input. A Studio screen requires an explicit confirmation on the LCD. The pin gallery and recent keypad labels are in tab memory only.
- Same-origin checks are a convenience boundary. Only serve trusted projects on a shared origin. Browser storage can be visible to other applications on it. Use a dedicated browser profile for shared devices, export important work, and keep backups private.
- [Report issues](https://github.com/jujharaujla/pyro-terminal/issues) with your browser, mode and shortest reproducible key sequence. Omit identifiers, classroom records, private backups, ROMs and licensed content.

## License and credits

Pyro is available under the [GNU GPL v3](./LICENSE). [Firebird](https://github.com/nspire-emus/firebird) has its own [licenses and source](https://jujharaujla.github.io/firebird-calculator/licenses.html). Thanks to the upstream calculator and USB communities. This independent project has no affiliation with or endorsement from Texas Instruments, Firebird, TI-Planet or Ndless.
