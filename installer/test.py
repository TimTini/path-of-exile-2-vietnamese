"""Run with Python 3.11+ and a clean source directory. Only modify temporary copies."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

here = Path(__file__).resolve().parent
exe = here / "dist/final/PoE2-VietHoa.exe"
original = json.loads((here / "original.json").read_bytes())
target = json.loads((here.parent / "checksums.json").read_bytes())["files"]


def verify(root, manifest):
    for key, expected in manifest.items():
        with (root / key).open("rb") as stream:
            if hashlib.file_digest(stream, "sha256").hexdigest() != expected:
                raise ValueError(key)


def run(action, folder, expected=0):
    result = subprocess.run([exe, action, folder], capture_output=True, timeout=900)
    print(result.stdout.decode("utf8", errors="replace"))
    if result.returncode != expected:
        raise RuntimeError(action, result.returncode, result.stderr)


if __name__ == "__main__":
    if len(sys.argv) != 2 or not exe.is_file():
        sys.exit("Build the installer first, then run python installer/test.py <clean-game>")
    source = Path(sys.argv[1]).resolve(strict=True)
    with tempfile.TemporaryDirectory() as temp:
        game = Path(temp) / "Trò chơi & thử nghiệm (01)" / "Lưu đày [Epic]"
        for key in original:
            (game / key).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source / key, game / key)
        verify(game, original)
        run("install", game.parent, 1)
        index = game / "Bundles2/_.index.bin"
        index.write_bytes(b"unsupported")
        run("install", game, 1)
        shutil.copyfile(source / "Bundles2/_.index.bin", index)
        run("check", game)
        run("install", game)
        verify(game, target)
        backup = next(game.with_name(game.name + ".PoE2-VietHoa").glob("original-*"))
        verify(Path("\\\\?\\" + str(backup)), original)
        run("install", game)
        run("restore", game)
        verify(game, original)
        verify(source, original)
        print("PASS", len(original))
