from collections import defaultdict

from django.apps.registry import Apps
from django.db import migrations
from django.db.backends.base.schema import BaseDatabaseSchemaEditor
from django.db.models import Count


def merge_duplicate_genres(apps: Apps, schema_editor: BaseDatabaseSchemaEditor) -> None:
    """Un seul genre par nom, sans tenir compte des majuscules : le plus fourni est gardé."""
    genre_model = apps.get_model("catalog", "Genre")
    game_model = apps.get_model("catalog", "Game")
    by_name = defaultdict(list)
    for genre in genre_model.objects.annotate(total=Count("games")).order_by("-total", "id"):
        by_name[genre.name.lower()].append(genre)
    for kept, *duplicates in by_name.values():
        for duplicate in duplicates:
            for through in (game_model.genres.through, game_model.igdb_genres.through):
                appids = through.objects.filter(genre_id=duplicate.id).values_list(
                    "game_id", flat=True
                )
                through.objects.bulk_create(
                    [through(game_id=appid, genre_id=kept.id) for appid in appids],
                    ignore_conflicts=True,
                )
            duplicate.delete()


class Migration(migrations.Migration):
    dependencies = [("catalog", "0011_jeux_similaires")]

    operations = [migrations.RunPython(merge_duplicate_genres, migrations.RunPython.noop)]
