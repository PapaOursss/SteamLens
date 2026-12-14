from django.db.models import Count

from catalog.models import Genre


def top_genres(limit: int) -> list[Genre]:
    """Les genres qui comptent le plus de jeux, du plus fourni au moins fourni."""
    return list(
        Genre.objects.annotate(games_count=Count("games"))
        .filter(games_count__gt=0)
        .order_by("-games_count", "name")[:limit]
    )
