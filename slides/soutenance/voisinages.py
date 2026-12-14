"""Redessine la carte des jeux (/api/stats/game-map/, API lancée) avec trois voisinages repérés.

Usage : python3 -I voisinages.py ; écrit img/voisinages.svg et liste les voisins cités.
"""

import json
import urllib.request
from pathlib import Path

URL = "http://localhost:8000/api/stats/game-map/"
WIDTH, HEIGHT, MARGIN = 1100, 760, 60
NEIGHBOURS = 8
# appid du jeu repère : couleur de son voisinage (thème du diaporama)
ANCHORS = {244210: "#ffc53d", 413150: "#ff8a7a", 440: "#ffffff"}


def scale(points):
    xs, ys = [p["x"] for p in points], [p["y"] for p in points]

    def place(point):
        x = MARGIN + (point["x"] - min(xs)) / (max(xs) - min(xs)) * (WIDTH - 2 * MARGIN)
        y = HEIGHT - MARGIN - (point["y"] - min(ys)) / (max(ys) - min(ys)) * (HEIGHT - 2 * MARGIN)
        return x, y

    return place


def neighbourhood(points, anchor):
    """Le jeu repère puis ses plus proches voisins sur la carte."""

    def distance(point):
        return (point["x"] - anchor["x"]) ** 2 + (point["y"] - anchor["y"]) ** 2

    return sorted(points, key=distance)[: NEIGHBOURS + 1]


def circle(x, y, radius, fill, extra=""):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{radius:.1f}" fill="{fill}" {extra}/>'


def draw(points):
    place = scale(points)
    shapes = [circle(*place(p), 3.6, "#6a70d6", 'opacity="0.55"') for p in points]
    by_appid = {p["appid"]: p for p in points}
    for appid, colour in ANCHORS.items():
        near = neighbourhood(points, by_appid[appid])
        centre = place(near[0])
        radius = max(
            ((x - centre[0]) ** 2 + (y - centre[1]) ** 2) ** 0.5 for x, y in map(place, near)
        )
        shapes.append(circle(*centre, radius + 16, "none", f'stroke="{colour}" stroke-width="5"'))
        shapes.extend(circle(*place(p), 7, colour) for p in near)
        print(near[0]["name"], "->", ", ".join(p["name"] for p in near[1:]))
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" '
        f'width="{WIDTH}" height="{HEIGHT}">{"".join(shapes)}</svg>'
    )


with urllib.request.urlopen(URL, timeout=120) as response:
    data = json.load(response)
(Path(__file__).resolve().parent / "img" / "voisinages.svg").write_text(draw(data["points"]))
