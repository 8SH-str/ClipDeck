"""Build the extension ZIP, offline HTML and checksums with Python 3.10+ and Node 22+."""
from hashlib import sha256
from pathlib import Path
from subprocess import run
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "dist"
FILES = (
    "LICENSE", "PRIVACY.md", "manifest.json", "index.html", "app.css", "app.js",
    "background.js", "library.js", "model.js", "pack.js", "transfer.js",
    "icons/icon16.png", "icons/icon48.png", "icons/icon128.png", "icons/logo.svg",
    "icons/stack.svg",
    *(f"samples/{n}.{ext}" for n in range(3) for ext in ("jpg", "webm")),
)


def main():
    OUT.mkdir(exist_ok=True)
    extension = OUT / "ClipDeck-extension.zip"
    offline = OUT / "ClipDeck.html"
    with ZipFile(extension, "w", compression=ZIP_DEFLATED) as archive:
        for name in FILES:
            archive.write(ROOT / name, arcname=f"ClipDeck/{name}")
    with ZipFile(extension) as archive:
        if archive.testzip() is not None:
            raise RuntimeError("Invalid extension archive")
    run(["node", "tools/standalone.cjs", str(offline)], cwd=ROOT, check=True)
    with (OUT / "SHA256SUMS.txt").open("w", encoding="utf-8", newline="\n") as file:
        for path in (extension, offline):
            print(sha256(path.read_bytes()).hexdigest(), path.name, sep="  ", file=file)


if __name__ == "__main__":
    main()
