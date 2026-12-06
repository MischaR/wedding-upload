#!/usr/bin/env python3
"""Download the wedding / invite UI from GitHub into the running immich-drop container.

First run, inside the container:
    python -c "import urllib.request; urllib.request.urlretrieve('https://raw.githubusercontent.com/MischaR/wedding-upload/main/update-ui.py', '/data/update-ui.py')"
    python /data/update-ui.py

Later runs only need:
    python /data/update-ui.py

The script downloads a new copy of itself first. If GitHub has a newer version,
it replaces /data/update-ui.py and restarts with that version before updating the site.
/data survives container recreate. The frontend overlay itself does not.
"""

import hashlib
import os
import shutil
import sys
import urllib.error
import urllib.request

BASE = "https://raw.githubusercontent.com/MischaR/wedding-upload/main"
DEST = "/immich_drop/frontend"
SAVED = "/data/update-ui.py"
TMP = "/tmp/wedding-ui"
SELF = "update-ui.py"

FILES = [
    "index.html",
    "invite.html",
    "wedding.css",
    "wedding-i18n.js",
    "couple.webp",
    "rohlederit.css",
    "rohlederit-logo.png",
    "menu.html",
    "wedding-og.jpg",
    "invite-og.jpg",
]

MIN_BYTES = {
    "index.html": 1000,
    "invite.html": 1000,
    "wedding.css": 500,
    "wedding-i18n.js": 1000,
    "couple.webp": 1000,
    "rohlederit.css": 500,
    "rohlederit-logo.png": 500,
    "menu.html": 1000,
    "wedding-og.jpg": 1000,
    "invite-og.jpg": 1000,
    SELF: 500,
}


def digest(path: str) -> str:
    if not os.path.exists(path):
        return ""
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def download(name: str) -> str:
    url = f"{BASE}/{name}"
    path = os.path.join(TMP, name)
    try:
        urllib.request.urlretrieve(url, path)
    except urllib.error.HTTPError as exc:
        raise SystemExit(f"GitHub returned HTTP {exc.code} for {name}") from exc
    except urllib.error.URLError as exc:
        raise SystemExit(f"Could not download {name}: {exc.reason}") from exc

    size = os.path.getsize(path)
    if size < MIN_BYTES[name]:
        raise SystemExit(f"{name} is only {size} bytes; GitHub file looks wrong")
    with open(path, "rb") as fh:
        head = fh.read(200).lstrip().lower()
    looks_like_html = head.startswith(b"<!doctype") or head.startswith(b"<html")
    if name.endswith(".html"):
        if not looks_like_html:
            raise SystemExit(f"{name} download is not the expected HTML file")
    elif looks_like_html or head.startswith(b"404"):
        raise SystemExit(f"{name} download is not the expected file")
    print(f"downloaded {name} ({size} bytes)")
    return path


def refresh_self() -> None:
    """Replace the saved script when GitHub has a different version, then restart."""
    if "--updated" in sys.argv:
        return
    downloaded = download(SELF)
    if digest(downloaded) == digest(SAVED) and digest(downloaded) == digest(os.path.abspath(__file__)):
        print("update script is already current")
        return
    os.makedirs(os.path.dirname(SAVED), exist_ok=True)
    shutil.copy2(downloaded, SAVED)
    print(f"updated {SAVED}; restarting with the new script")
    os.execv(sys.executable, [sys.executable, SAVED, "--updated"])


def install(name: str) -> None:
    live = os.path.join(DEST, name)
    backup = live + ".stock"
    if os.path.exists(live) and not os.path.exists(backup):
        shutil.copy2(live, backup)
    shutil.copy2(os.path.join(TMP, name), live)
    print(f"installed {live}")


def check_served(name: str) -> None:
    url = f"http://127.0.0.1:8080/static/{name}"
    with urllib.request.urlopen(url, timeout=5) as response:
        if response.status != 200:
            raise SystemExit(f"{url} returned HTTP {response.status}")
        print(f"served {name}: HTTP {response.status} {response.headers.get('content-type')}")


def main() -> int:
    if not os.path.isdir(DEST):
        raise SystemExit(f"{DEST} not found; run this inside the immich-drop container")

    os.makedirs(TMP, exist_ok=True)
    refresh_self()

    for name in FILES:
        download(name)
    for name in FILES:
        install(name)

    for name in ("wedding-og.jpg", "invite-og.jpg", "couple.webp", "rohlederit-logo.png"):
        check_served(name)

    home = urllib.request.urlopen("http://127.0.0.1:8080/", timeout=5).read().decode("utf-8", "replace")
    if "wedding-og.jpg" not in home or "Angie" not in home:
        raise SystemExit("home page is missing the wedding UI or Open Graph image")
    print("done")
    return 0


if __name__ == "__main__":
    sys.exit(main())
