"""Build a portable kit from reviewed Pyro and Firebird releases."""
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import zipfile

root = Path(__file__).resolve().parents[1]
pyro = root / "dist"
firebird = Path(os.environ.get("FIREBIRD_ROOT", root / "calculator/dist")).resolve()
output = root / "kit/pyro-offline.zip"
entries = {}


def add(file, data):
    if file in entries or ".." in file.split("/") or not re.fullmatch(r"[A-Za-z0-9._/-]+", file):
        raise ValueError("Invalid kit path " + file)
    if re.search(rb"/Use" rb"rs/|PRIVATE " rb"KEY-----|gh[pousr]_[A-Za-z0-9]{30,}", data):
        raise ValueError("Unexpected private data in " + file)
    entries[file] = data


def site(folder, prefix, manifest):
    for path, expected in manifest.items():
        parts = path.split("/")
        if path == "pyro-samples.zip" and prefix == "pyro-terminal":
            pass
        elif not re.fullmatch(r"[\w./-]+\.(js|css|html|png|svg|woff2|txt|webmanifest|wasm|bin)", path) or \
                any(p.startswith(".") or not p for p in parts) or \
                (path.endswith(".bin") and parts[-1] != "calculator.bin"):
            raise ValueError("Unexpected manifest path " + path)
        data = (folder / path).read_bytes()
        actual = "sha256-" + base64.b64encode(hashlib.sha256(data).digest()).decode()
        if expected != actual:
            raise ValueError("Mismatched site file " + path)
        add(prefix + "/" + path, data)
    add(prefix + "/sw.js", (folder / "sw.js").read_bytes())


# Only collect the files indexed by each release, independent of what else
# might be in the checkout, including prior inactive releases.
manifest = (pyro / "sw.js").read_text().splitlines()[0].split("assets=", 1)[1]
site(pyro, "pyro-terminal", json.loads(manifest.removesuffix(";")))
worker = (firebird / "sw.js").read_text()
paths, hashes = (json.loads(re.search(r"const " + name + r" = (\[.*\]);", worker)[1])
                 for name in ("FILES", "HASHES"))
site(firebird, "firebird-calculator", dict(zip(paths, hashes, strict=True)))
for name in ("firebird-source.tar.gz", "firebird-offline.zip"):
    add("firebird-calculator/" + name, (firebird / name).read_bytes())

# Tracked, reviewable Pyro sources only. Exclude the simulator build tree,
# user imports, application state and all development dependencies.
paths = subprocess.check_output(["git", "ls-files", "-z"], cwd=root).decode().split("\0")
for path in filter(None, paths):
    # The corresponding source for the bundled calculator already travels
    # inside firebird-source.tar.gz. Do not duplicate it or collect builds.
    if path.startswith(("calculator/", "docs/")):
        continue
    if path in (".gitignore", ".gitattributes", ".nojekyll", "pyro-samples.zip"):
        continue
    if (not re.fullmatch(r"(?:(?:scripts|tests|tests/handheld-sim|tests/handheld-sim/src)/)?"
                         r"(?:LICENSE|[\w.-]+\.(?:m?js|css|html|svg|py|md|rs|toml|lock|json|txt))", path)
            or (root / path).is_symlink()):
        raise ValueError("Review the new source path before packing " + path)
    add("source/pyro-terminal/" + path, (root / path).read_bytes())
for required in ("scripts/kit.py", "LICENSE", "NOTICE.txt", "scripts/serve.mjs"):
    if "source/pyro-terminal/" + required not in entries:
        raise ValueError("Missing tracked source " + required)
add("scripts/serve.mjs", (root / "scripts/serve.mjs").read_bytes())
add("start.mjs", b"process.argv.push('--offline-kit');\nawait import('./scripts/serve.mjs');\n")
add("READ-ME.txt", """Pyro and Firebird Calculator

1. Extract the entire Pyro folder. Use Node.js 20 or newer.
2. In a terminal inside this folder, run node start.mjs
3. Open http://127.0.0.1:8791/pyro-terminal/ in your browser.
   The server listens only on this computer. Press Ctrl+C to stop it.
   If that port is busy, set PYRO_PORT to a different port before starting.

No npm install, Internet account or TI files are needed. Calculator opens
directly. Choose Studio for the larger screen, captures and optional keypad.
USB requires a compatible browser. Real-device support is experimental.

If you only want the calculator, extract firebird-calculator/firebird-offline.zip
and open the index.html inside that folder without running a local server.

Use the same browser profile and local address each time. Work stays in
browser storage, separate from the public website and the standalone app.
Back up your work before clearing site data. Transfer work between copies
with Export workspace and Settings > Storage > Import as copies. Exported
JSON and screenshots are private. Keep them out of the server folders.

The built-in calculator is a simulation. Neither project ships the TI OS,
ROM images, Teacher Software or licensed activation data. Check results
independently. The About, Terms, Privacy and Licenses pages are included.
External links and source repositories may require an Internet connection.

Sources and notices
  source/pyro-terminal/README.md, LICENSE and NOTICE.txt
  pyro-terminal/pyro-samples.zip (native games and their sources)
  firebird-calculator/firebird-source.tar.gz
  firebird-calculator/licenses.html and licenses/
""".encode())
add("SHA256SUMS.txt", "".join(hashlib.sha256(data).hexdigest() + "  " + path + "\n"
                             for path, data in sorted(entries.items())).encode())
output.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(output, "w") as archive:
    for name, data in sorted(entries.items()):
        info = zipfile.ZipInfo("Pyro/" + name, date_time=(2026, 1, 1, 0, 0, 0))
        info.external_attr = 0o100644 << 16
        archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
print(f"Packed {len(entries)} files in {output.name} ({output.stat().st_size:,} bytes)")
