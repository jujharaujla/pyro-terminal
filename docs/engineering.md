# How one calculator powers three views

[Launch Pyro](https://jujharaujla.github.io/pyro-terminal/) · [Source](../README.md) · [Try the calculator alone](https://jujharaujla.github.io/firebird-calculator/)

Type `example 6` in Pyro Terminal. Press Enter on the calculator. You should see two stacked thirds. Switch to Studio, pin the screen, approve the capture on the LCD, then open Controller and send `ans[2]`. A single third is the second value of the same answer.

## Follow the input

```mermaid
flowchart TD
    terminal[Terminal and Programs] -->|checked draft| link
    pad[Controller] -->|keys or expression| link
    studio[Studio] -->|view or capture request| link
    link[Pyro MessagePort] -->|typed request| frame[One calculator frame]
    frame -->|structured math| doc[Scratchpad or document]
    doc -->|numeric evaluation| worker[Web Worker]
    worker --> core[Firebird C++ core compiled to WebAssembly]
    core --> guest[Original ARM calculator firmware]
    doc -->|save| local[(Browser IndexedDB)]
    frame -->|LCD approval| album[Studio gallery in memory]
```

1. [commands.js](../commands.js) recognizes an exercise number. It looks up the draft in [programs.js](../programs.js). The terminal has no access to an OS shell. Its file commands resolve IDs from [Files](../files.js).
2. [main.js](../main.js) opens the live calculator if necessary. [link.js](../link.js) connects one same-origin iframe using a MessagePort. Switching layouts resizes this instance. Only the front window handles keystrokes.
3. [controller.js](../calculator/web/controller.js) checks the sender, request kind and arguments. A lesson must match the formula and destination independently. Existing work takes priority over a new draft. Enter is a separate user action. A detached keypad has fewer permissions than the desktop.
4. [calculator.js](../calculator/web/calculator.js) manages editing and history. [operations.js](../calculator/web/operations.js) handles structured operations such as systems and matrices. [rational.js](../calculator/web/rational.js) preserves bounded exact results. Numeric expressions and plot samples can run in [the worker](../calculator/web/worker.js) via [the Firebird engine](../calculator/web/engine.js) and the [built-in ARM program](../calculator/firmware/calculator.c).
5. [storage.js](../calculator/web/storage.js) handles IndexedDB. Guest work and Pyro text notes are shared with other users of the same browser profile. An optional local calculator profile protects its saved data with a passphrase. A cookie can remember a session preference. Files notes are separate and remain plain text.

## What happens when something goes wrong

| Try this | Expected result | Regression coverage |
| --- | --- | --- |
| Open two calculator tabs | The second tab warns before creating new work in temporary storage. Export or recover it as a copy. | [Recovery](../calculator/tests/recovery.spec.js) |
| Reload immediately after a result | The saved result returns even if writing encrypted data takes longer. | [Persistence](../calculator/tests/persistence.spec.js) |
| Enter a partial expression, then choose another lesson | Pyro shows the earlier entry and asks you to finish it. | [Terminal](../tests/terminal.spec.js) |
| Edit the same note in two tabs | Pyro saves the later edit as a copy when it detects a conflict. | [Windows](../tests/windows.spec.js) |
| Select a long graph label | The label stays inside the plot and opens the full expression. | [Structured input](../calculator/tests/fields.spec.js) |
| Turn off networking after the first complete load | The two installed service workers can reopen their respective sites. | [Offline](../tests/site.spec.js) |

## Reproduce the math checks

The browser tests exercise the practice prompts and the keypad. A separate [Python check](../scripts/compare-distributions.py) compares the JavaScript probability functions directly against SciPy. It samples densities or masses, interval probabilities and selected inverse functions. It uses a fixed seed and tests both continuous and discrete distributions.

From the repository root, on macOS or Linux with Node.js and Python 3.11 or newer, run the following optional check.

```sh
python3 -m venv /tmp/pyro-scipy
/tmp/pyro-scipy/bin/python -m pip install scipy==1.17.1
/tmp/pyro-scipy/bin/python scripts/compare-distributions.py
```

For 2,660 cases with SciPy 1.17.1 the maximum of `abs(result − expected) / max(1, abs(expected))` was about `2.56 × 10⁻¹³`. The check fails at `10⁻⁹`. These cases cover a sample of the distribution routines. They do not measure the entire calculator’s accuracy.

## What the project reuses

[Firebird](https://github.com/nspire-emus/firebird) supplies the emulator core. Pyro adds the desktop, presentation and controller views. The bundled calculator uses an original educational ARM program plus web math and interface code. The two [original games](../calculator/web/games.js) also have source and experimental native builds in the [game pack](../pyro-samples.zip).

The simulator and its tests do not establish exact CX II parity. The [progress page](https://jujharaujla.github.io/pyro-terminal/status.html) distinguishes browser features, simulated USB checks and checks still requiring physical hardware. The public project includes no TI operating system, Boot1, desktop executable or Ndless installer.
