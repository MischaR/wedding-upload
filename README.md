# wedding-upload

Guest upload UI for Immich Drop: wedding page on `/`, Rohleder IT skin on invite links.

## Deploy to the live Immich Drop frontend

Run this on the host that serves Immich Drop. It downloads the current files from GitHub, keeps a one-time `.stock` backup, and installs them into `/immich_drop/frontend`.

```python
python - <<'PY'
import os, shutil, urllib.request
base = "https://raw.githubusercontent.com/MischaR/wedding-upload/main"
dest = "/immich_drop/frontend"
files = [
    "index.html",
    "invite.html",
    "wedding.css",
    "wedding-i18n.js",
    "couple.webp",
    "rohlederit.css",
    "rohlederit-logo.png",
    "menu.html",
]
tmp = "/tmp/wedding-ui"
os.makedirs(tmp, exist_ok=True)
for name in files:
    url = f"{base}/{name}"
    path = os.path.join(tmp, name)
    urllib.request.urlretrieve(url, path)
    size = os.path.getsize(path)
    if size < 200:
        raise SystemExit(f"download too small, GitHub may be missing {name} ({size} bytes)")
    print("downloaded", name, size, "bytes")
checks = {
    "index.html": b"couple.webp",
    "invite.html": b"rohlederit.css",
    "wedding.css": b".couple",
    "wedding-i18n.js": b"data-brand",
    "rohlederit.css": b"Rohleder IT skin",
    "menu.html": b'id="password"',
}
for name, needle in checks.items():
    data = open(os.path.join(tmp, name), "rb").read()
    if needle not in data:
        raise SystemExit(f"{name} does not look like the current version")
for name in files:
    live = os.path.join(dest, name)
    bak = live + ".stock"
    if os.path.exists(live) and not os.path.exists(bak):
        shutil.copy2(live, bak)
    shutil.copy2(os.path.join(tmp, name), live)
    print("installed", live, os.path.getsize(live), "bytes")
home = urllib.request.urlopen("http://127.0.0.1:8080/", timeout=5).read().decode("utf-8", "replace")
invite = urllib.request.urlopen("http://127.0.0.1:8080/invite/check", timeout=5).read().decode("utf-8", "replace")
print("home wedding UI:", "Angie" in home and "couple.webp" in home)
print("invite Rohleder UI:", "rohlederit.css" in invite and "Rohleder IT" in invite)
print("done")
PY
```
