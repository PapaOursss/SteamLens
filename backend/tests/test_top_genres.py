from importlib import import_module

import pytest
from django.apps import apps

from catalog.models import Game, Genre
from catalog.top_genres import top_genres
from ingestion.writing import ensure_named


@pytest.mark.django_db
def test_most_filled_genres_first_and_empty_ones_left_out() -> None:
    accounting, rpg = (Genre.objects.create(name=name) for name in ("Accounting", "RPG"))
    Genre.objects.create(name="Vide")
    for appid in (1, 2):
        Game.objects.create(appid=appid, name=str(appid)).genres.add(rpg)
    Game.objects.get(appid=1).genres.add(accounting)

    assert top_genres(15) == [rpg, accounting]
    assert top_genres(1) == [rpg]


@pytest.mark.django_db
def test_genre_names_ignore_case() -> None:
    ids = ensure_named(Genre, {"Free To Play", "Free to Play"})

    assert Genre.objects.count() == 1
    assert len(set(ids.values())) == 1
    assert ensure_named(Genre, {"FREE TO PLAY"}).popitem()[1] in ids.values()


@pytest.mark.django_db
def test_migration_merges_duplicates_into_the_most_filled() -> None:
    kept, duplicate = (Genre.objects.create(name=name) for name in ("Free To Play", "Free to Play"))
    both, kept_only, duplicate_only = (Game.objects.create(appid=i, name=str(i)) for i in (1, 2, 3))
    both.genres.add(kept, duplicate)
    kept_only.genres.add(kept)
    duplicate_only.genres.add(duplicate)

    migration = import_module("catalog.migrations.0012_fusion_genres")
    migration.merge_duplicate_genres(apps, None)

    assert list(Genre.objects.all()) == [kept]
    assert kept.games.count() == 3
