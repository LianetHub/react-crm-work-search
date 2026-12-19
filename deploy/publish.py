#!/usr/bin/python3 -I
"""Forced SSH command for the unprivileged onyx-deploy account."""

import fcntl
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile

ROOT = Path("/var/www/onyxhire-frontend")
SITE = "https://onyxhire-crm.com"
MAX_SIZE = 50 * 1024 * 1024


def unpack(stream, destination):
    total = 0
    with tarfile.open(fileobj=stream, mode="r|gz") as archive:
        for item in archive:
            if item.isdir():
                continue
            total += item.size
            if total > MAX_SIZE or not item.isfile():
                raise ValueError("Invalid archive type or size")
            path = Path(item.name)
            if path.is_absolute() or any(part.startswith(".") for part in path.parts):
                raise ValueError("Unsafe path")
            if item.name not in ("index.html", "favicon.svg") and path.parts[0] not in (
                "assets", "design", "fonts", "icons"
            ):
                raise ValueError("Unexpected file in build")
            target = destination / path
            target.parent.mkdir(parents=True, exist_ok=True)
            with archive.extractfile(item) as source, target.open("xb") as output:
                shutil.copyfileobj(source, output)

    html = (destination / "index.html").read_text(encoding="utf-8")
    assets = re.findall(r'(?:src|href)="(/assets/[\w.-]+)"', html)
    if not any(url.endswith(".js") for url in assets):
        raise ValueError("No entry script")
    for url in assets:
        if not (destination / url[1:]).is_file():
            raise ValueError("Missing build asset")


def fetch(path, status=200):
    response = subprocess.run(
        ["curl", "-qsS", "--max-time", "8", "--noproxy", "*",
         "--resolve", "onyxhire-crm.com:443:127.0.0.1",
         "--write-out", "%{http_code}", SITE + path],
        check=True, stdout=subprocess.PIPE,
    ).stdout
    if response[-3:] != str(status).encode():
        raise RuntimeError(f"Unexpected HTTP status for {path}")
    return response[:-3]


def verify(release):
    html = (release / "index.html").read_bytes()
    for path in ("/", "/login", "/app/candidates", "/admin/statistics"):
        if fetch(path) != html:
            raise RuntimeError(f"Wrong frontend at {path}")
    for url in re.findall(r'(?:src|href)="(/assets/[\w.-]+)"', html.decode()):
        if fetch(url) != (release / url[1:]).read_bytes():
            raise RuntimeError(f"Wrong asset at {url}")
    fetch("/api/v1/users/me/", 401)
    if fetch("/admin/login/") == html:
        raise RuntimeError("Django admin is shadowed")


def point(link, target):
    if target is None:
        link.unlink(missing_ok=True)
        return
    temp = link.with_suffix(".next")
    temp.unlink(missing_ok=True)
    temp.symlink_to(target)
    temp.replace(link)


def activate(root, release):
    current = root / "current"
    previous = root / "previous"
    old = current.readlink() if current.is_symlink() else None
    backup = previous.readlink() if previous.is_symlink() else None
    try:
        point(previous, old)
        point(current, release)
        verify(release)
    except BaseException:
        point(current, old)
        point(previous, backup)
        raise


def publish(root, sha, stream):
    releases = root / "releases"
    releases.mkdir(exist_ok=True)
    release = Path(tempfile.mkdtemp(dir=releases, prefix=sha + "-"))
    try:
        unpack(stream, release)
        release.chmod(0o755)
        activate(root, release)
    except BaseException:
        if (root / "current").resolve() != release:
            shutil.rmtree(release)
        raise

    keep = {(root / name).resolve() for name in ("current", "previous")}
    for entry in releases.iterdir():
        if entry not in keep and re.fullmatch(r"[a-f0-9]{40}-[\w-]+", entry.name):
            shutil.rmtree(entry)
    print("Published", sha)


if __name__ == "__main__":
    os.umask(0o022)
    with (ROOT / ".publish.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        command = os.environ.get("SSH_ORIGINAL_COMMAND", "")
        if sys.argv[1:] == ["rollback"] and not command:
            activate(ROOT, (ROOT / "previous").resolve(strict=True))
        elif re.fullmatch(r"publish [0-9a-f]{40}", command):
            publish(ROOT, command.split()[1], sys.stdin.buffer)
        else:
            sys.exit("Expected publish <commit SHA>")
