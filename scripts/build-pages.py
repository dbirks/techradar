#!/usr/bin/env python3
"""Assemble all slide sites into a single GitHub Pages artifact."""

import html
import os
from pathlib import Path
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "_site"
BASE = "/" + os.environ.get("PAGES_BASE_PATH", "/techradar/").strip("/") + "/"
if BASE == "//":
    BASE = "/"


def write_index(path, title, entries):
    links = "\n".join(
        f'<li><a href="{html.escape(href, quote=True)}">{html.escape(label)}</a></li>'
        for href, label in entries
    )
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        '<!doctype html>\n<html lang="en"><meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        f'<title>{html.escape(title)}</title>\n'
        '<style>body{font:1rem system-ui;max-width:45rem;margin:3rem auto;padding:0 1rem}'
        'li{margin:.6rem 0}</style>\n'
        f'<h1>{html.escape(title)}</h1>\n'
        + (f'<ul>{links}</ul>\n' if links else '<p>No presentations published yet.</p>\n'),
        encoding="utf-8",
    )


def reject_symlinks(path):
    for p in path.rglob("*"):
        if p.is_symlink():
            raise RuntimeError(f"Symlinks are not supported in Pages output: {p}")


def build():
    if SITE.is_symlink():
        raise RuntimeError(f"Refusing to write through symlink: {SITE}")
    if SITE.exists():
        shutil.rmtree(SITE)
    SITE.mkdir()
    years = []
    for year in sorted(ROOT.iterdir(), reverse=True):
        if not year.is_dir() or year.is_symlink() or not re.fullmatch(r"\d{4}", year.name):
            continue
        talks = []
        for topic in sorted(year.iterdir()):
            slides = topic / "slides"
            if not topic.is_dir() or topic.is_symlink() or not slides.is_dir():
                continue
            if slides.is_symlink() or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", topic.name):
                raise RuntimeError(f"Invalid presentation directory: {slides}")
            dest = SITE / year.name / topic.name
            dest.mkdir(parents=True)
            route = f"{BASE}{year.name}/{topic.name}/"
            if (slides / "build.sh").is_file():
                subprocess.run(
                    ["bash", "build.sh"],
                    cwd=slides,
                    env={**os.environ, "PAGES_OUTPUT_DIR": str(dest), "PAGES_BASE_PATH": route},
                    check=True,
                )
            else:
                if not (slides / "index.html").is_file():
                    raise RuntimeError(f"{slides}: add index.html or build.sh")
                # Only an explicitly designated static slides directory is published.
                reject_symlinks(slides)
                shutil.copytree(
                    slides, dest, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns(".*", "node_modules", "__pycache__"),
                )
            reject_symlinks(dest)
            if not (dest / "index.html").is_file():
                raise RuntimeError(f"{slides}: build did not produce index.html")
            talks.append((topic.name, f"./{topic.name}/"))
            print(f"Published artifact: {route}", flush=True)
        if talks:
            write_index(SITE / year.name / "index.html", f"Tech Radar {year.name}", talks)
            years.append((year.name, f"./{year.name}/"))
    write_index(SITE / "index.html", "Tech Radar", years)


if __name__ == "__main__":
    build()
