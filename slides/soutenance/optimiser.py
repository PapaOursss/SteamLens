"""Recadre et réduit img/brut/ (capture.mjs) vers img/, à la taille projetée."""

from pathlib import Path

from PIL import Image

FOLDER = Path(__file__).resolve().parent / "img"

# nom : (capture, cadre gauche/haut/droite/bas, largeur finale)
CROPS = {
    "accueil-titre": ("accueil", (0, 137, 1434, 1534), 1100),
    "accueil": ("accueil", (0, 137, 2880, 1534), 2200),
    "q-joueurs": ("accueil", (0, 190, 1438, 775), 1100),
    "q-ou": ("genres", (0, 230, 2560, 1340), 1100),
    "q-depuis": ("joueurs", (170, 262, 2485, 820), 1600),
    "prix-pays": ("prix-pays", (30, 240, 2530, 1560), 2000),
    "boutiques": ("boutiques", (20, 320, 2180, 1290), 2000),
    "prix-moyen": ("prix-moyen", (30, 240, 2530, 1560), 1800),
    "genres": ("genres", (0, 230, 2560, 1565), 1600),
    "carte-jeux": ("carte-jeux", (60, 420, 2200, 1590), 2000),
    "course": ("course", (20, 360, 2530, 1400), 2000),
    "pepites": ("pepites", (20, 290, 2540, 1290), 2000),
    "tags": ("tags", (450, 250, 1730, 1470), 1200),
    "similaires": ("similaires", (20, 270, 2540, 775), 2100),
    "mots": ("mots", (30, 400, 2530, 2420), 1300),
    "studios": ("studios", (0, 640, 2560, 2260), 2000),
}

for name, (source, box, width) in CROPS.items():
    image = Image.open(FOLDER / "brut" / f"{source}.png").convert("RGB").crop(box)
    if image.width > width:
        image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    # La mosaïque est faite de photos : JPEG. Le reste est de l'interface en aplats : PNG.
    if source == "accueil":
        image.save(FOLDER / f"{name}.jpg", quality=90)
    else:
        image.save(FOLDER / f"{name}.png", optimize=True)
    print(name, image.size)
