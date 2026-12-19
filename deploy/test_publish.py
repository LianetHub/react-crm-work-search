import io
from pathlib import Path
import tarfile
import tempfile
import unittest
from unittest.mock import patch

import publish

HTML = b'<script type="module" src="/assets/app.js"></script>'


def archive(extra=None):
    stream = io.BytesIO()
    with tarfile.open(fileobj=stream, mode="w:gz") as tar:
        for name, body in {"index.html": HTML, "assets/app.js": b"app"}.items():
            item = tarfile.TarInfo(name)
            item.size = len(body)
            tar.addfile(item, io.BytesIO(body))
        if extra:
            tar.addfile(extra)
    stream.seek(0)
    return stream


class Deployment(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.current = self.root / "current"
        self.previous = self.root / "previous"

    @patch("publish.verify")
    def test_release_and_rollback(self, verify):
        publish.publish(self.root, "a" * 40, archive())
        first = self.current.resolve()
        publish.publish(self.root, "b" * 40, archive())
        second = self.current.resolve()
        self.assertEqual(self.previous.resolve(), first)
        verify.side_effect = RuntimeError("health check failed")
        with self.assertRaises(RuntimeError):
            publish.publish(self.root, "c" * 40, archive())
        self.assertEqual(self.current.resolve(), second)
        self.assertEqual(self.previous.resolve(), first)
        verify.side_effect = None
        publish.activate(self.root, self.previous.resolve())
        self.assertEqual(self.current.resolve(), first)
        self.assertEqual(self.previous.resolve(), second)
        publish.publish(self.root, "d" * 40, archive())
        self.assertFalse(second.exists())
        self.assertTrue(first.exists())

    def test_bad_archive_never_goes_live(self):
        link = tarfile.TarInfo("assets/link")
        link.type = tarfile.SYMTYPE
        link.linkname = "/etc/passwd"
        for item in [link, tarfile.TarInfo("assets/../../escape"), tarfile.TarInfo(".env")]:
            with self.assertRaises(ValueError):
                publish.publish(self.root, "a" * 40, archive(item))
        self.assertFalse(self.current.is_symlink())

    @patch("publish.fetch", return_value=HTML)
    def test_missing_asset_rolls_back_first_release(self, _fetch):
        with self.assertRaisesRegex(RuntimeError, "Wrong asset"):
            publish.publish(self.root, "a" * 40, archive())
        self.assertFalse(self.current.is_symlink())
