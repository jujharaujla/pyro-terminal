# Pyro

[Open the terminal](https://jujharaujla.github.io/pyro-terminal/) · [Progress and gaps](https://jujharaujla.github.io/pyro-terminal/status.html) · [Terms and privacy](https://jujharaujla.github.io/pyro-terminal/about.html)

Pyro puts three browser tools behind a small keyboard-driven launcher. Open an app with the arrow keys and Enter, press a number, or type a command and press Enter. The prompt understands a fixed list of commands. It does not execute shell code.

| Key | Command | App |
| --- | --- | --- |
| 1 | `calc` | [Calculator](https://jujharaujla.github.io/pyro-terminal/#calculator) runs the Firebird handheld in the current tab. |
| 2 | `studio` | [Studio](https://jujharaujla.github.io/pyro-terminal/#studio) adds document controls, a larger LCD, presentation mode and local screen comparisons. |
| 3 | `control` | [Controller](https://jujharaujla.github.io/pyro-terminal/#controller) gives the built-in calculator a second keypad. |
| | `usb` | [Handheld USB](https://jujharaujla.github.io/pyro-terminal/#usb) opens the browser’s device picker on request. |

The Pyro logo returns to the prompt. Try `help`, `status`, `clear`, `progress` or `source`. All three views reuse one calculator iframe. If a calculator is already open in a different tab, choose **Help → Open Pyro controller** in that calculator to attach a keypad without starting a second instance.

## A short lesson

1. Open Controller and send `1/2+1/3`. Auto mode displays an exact fraction.
2. Switch to Studio, choose **Pin screen**, and confirm on the calculator LCD. Pin an additional screen, select two thumbnail captions and click **Compare**.
3. Click an image to review it or download a PNG. Close the review with Escape. **Present** enlarges the live display. **Pop out** in Controller can drive it from another window.
4. Studio’s **New** creates a document with an application picker. **Save** names a draft and keeps it locally. The **Mac files** option opens Firebird’s local importer for supported display resources that you have permission to use.

## Scope

Pyro and [Firebird Calculator](https://github.com/jujharaujla/firebird-calculator) have independent releases. The simulator's built-in ARM program and browser UI implement a subset of handheld behavior. The [progress report](./status.html) lists tested workflows and remaining differences. Studio is an independent application. Neither project distributes TI’s desktop software, ROM, operating system, activation data or installer artwork.

The USB picker filters TI-Nspire product IDs using [n-link](https://github.com/lights0123/n-link) and [libnspire-rs](https://github.com/lights0123/libnspire-rs) as references. The connection check opens and closes the chosen device without issuing transfer commands. Physical hardware verification is pending. Use [TI’s CX II Connect](https://nspireconnect.ti.com/nsc/) for transfers after disconnecting here.

## Development

Use Node.js 20 or later. Both apps need to share the same origin and serve their expected sibling paths. Supply a built calculator release **3.8 or later** at `../ti-nspire-browser/dist`. You can also point `FIREBIRD_ROOT` at a local checkout of the [published calculator](https://github.com/jujharaujla/firebird-calculator) or build the [corresponding source](https://jujharaujla.github.io/firebird-calculator/firebird-source.tar.gz) with `npm ci` and `npm run release`.

```sh
npm ci --ignore-scripts
npm start
```

Open [localhost](http://127.0.0.1:8791/pyro-terminal/). The server listens on loopback only. Set `PYRO_PORT` to change the port. The production build has no runtime package dependencies.

```sh
npx playwright install chromium firefox webkit
npm run verify
```

To test against an already deployed site, set `PYRO_URL` to the complete HTTPS or localhost URL including the final slash. Set `PW_CHANNEL=chrome` to use installed Chrome. The tests use simulated USB devices and fresh browser profiles. Never include personal files in a fixture.

`npm run build` emits an allowlisted static site under `dist/`. Publish only that directory at `/pyro-terminal/`. Keep the calculator release at `/firebird-calculator/`. Each worker caches its own versioned static assets. Visit both once online before using offline. Clearing site data can erase saved work.

## Connection and privacy

- A same-origin, path-checked parent or an explicitly opened keypad gets a dedicated MessagePort. There is no device server, pairing database or cloud account. The app never accepts shell commands, code or arbitrary URLs.
- The calculator checks keys and commands. A detached keypad can insert math and send keys. Dialogs block input. A Studio screen requires an explicit confirmation on the LCD. The pin gallery and recent keypad labels are in tab memory only.
- Same-origin checks are a convenience boundary. Only serve trusted projects on a shared origin. Browser storage can be visible to other applications on it. Use a dedicated browser profile for shared devices, export important work, and keep backups private.
- [Report issues](https://github.com/jujharaujla/pyro-terminal/issues) with your browser, mode and shortest reproducible key sequence. Omit identifiers, classroom records, private backups, ROMs and licensed content.

## License and credits

Pyro is available under the [GNU GPL v3](./LICENSE). [Firebird](https://github.com/nspire-emus/firebird) has its own [licenses and source](https://jujharaujla.github.io/firebird-calculator/licenses.html). Thanks to the upstream calculator and USB communities. This independent project has no affiliation with or endorsement from Texas Instruments, Firebird, TI-Planet or Ndless.
