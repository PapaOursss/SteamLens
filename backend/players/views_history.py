from collections import defaultdict

from django.db.models import Max
from django.db.models.functions import TruncMonth
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.decorators import api_view
from rest_framework.request import Request
from rest_framework.response import Response

from catalog.models import Game
from players.models import PlayerCountSnapshot

TOP_N_DEFAULT = 15
DEFAULT_GENRE = "Autre"


def _genre_by_appid(appids: set[int]) -> dict[int, str]:
    """Associe chaque appid à son premier genre Steam (ou 'Autre')."""
    if not appids:
        return {}
    games = Game.objects.filter(appid__in=appids).prefetch_related("genres")
    result: dict[int, str] = {}
    for game in games:
        genres = sorted(genre.name for genre in game.genres.all())
        result[game.appid] = genres[0] if genres else DEFAULT_GENRE
    return result


def _mock_timeline() -> dict:
    """Données de secours réalistes si la base n'a pas encore été peuplée."""
    months = ["2018-01", "2019-01", "2020-01", "2021-01", "2022-01", "2023-01", "2024-01"]
    games_sample = [
        {
            "appid": 730,
            "name": "Counter-Strike 2",
            "genre": "Action",
            "base": 600000,
            "grow": 80000,
        },
        {"appid": 570, "name": "Dota 2", "genre": "Stratégie", "base": 550000, "grow": 10000},
        {
            "appid": 578080,
            "name": "PUBG: BATTLEGROUNDS",
            "genre": "Action",
            "base": 1200000,
            "grow": -100000,
        },
        {
            "appid": 271590,
            "name": "Grand Theft Auto V",
            "genre": "Aventure",
            "base": 120000,
            "grow": 25000,
        },
        {"appid": 252490, "name": "Rust", "genre": "Survie", "base": 50000, "grow": 18000},
        {
            "appid": 413150,
            "name": "Stardew Valley",
            "genre": "Simulation",
            "base": 30000,
            "grow": 10000,
        },
        {"appid": 105600, "name": "Terraria", "genre": "Aventure", "base": 40000, "grow": 12000},
        {"appid": 1086940, "name": "Baldur's Gate 3", "genre": "RPG", "base": 0, "grow": 80000},
        {"appid": 1245620, "name": "ELDEN RING", "genre": "RPG", "base": 0, "grow": 95000},
        {"appid": 230410, "name": "Warframe", "genre": "Action", "base": 65000, "grow": 4000},
    ]

    timeline_data = {}
    for idx, month in enumerate(months):
        entries = []
        for g in games_sample:
            p = max(5000, g["base"] + g["grow"] * idx)
            entries.append(
                {"appid": g["appid"], "name": g["name"], "genre": g["genre"], "players": p}
            )
        entries.sort(key=lambda x: x["players"], reverse=True)
        timeline_data[month] = entries[:TOP_N_DEFAULT]

    return {
        "is_sample": True,
        "months": months,
        "timeline": timeline_data,
    }


@extend_schema(
    parameters=[
        OpenApiParameter(
            name="top",
            type=int,
            required=False,
            description="Nombre de jeux par mois (défaut : 15)",
        ),
    ],
    responses=OpenApiTypes.OBJECT,
)
@api_view(["GET"])
def monthly_player_race(request: Request) -> Response:
    """Historique mensuel des jeux les plus joués pour bar chart race et bump chart."""
    top = request.query_params.get("top", "")
    top_limit = int(top) if top.isdecimal() and int(top) > 0 else TOP_N_DEFAULT
    peaks = (
        PlayerCountSnapshot.objects.annotate(month=TruncMonth("taken_at"))
        .order_by()
        .values("month", "game_id", "game__name")
        .annotate(peak=Max("players"))
    )

    by_month: dict[str, dict[int, dict]] = defaultdict(dict)
    for row in peaks:
        by_month[row["month"].strftime("%Y-%m")][row["game_id"]] = {
            "appid": row["game_id"],
            "name": row["game__name"],
            "players": row["peak"],
        }

    sorted_months = sorted(by_month.keys())
    if len(sorted_months) < 2:
        return Response(_mock_timeline())

    timeline: dict[str, list[dict]] = {}
    appids: set[int] = set()
    for month in sorted_months:
        ranked = sorted(by_month[month].values(), key=lambda x: x["players"], reverse=True)[
            :top_limit
        ]
        timeline[month] = ranked
        appids.update(entry["appid"] for entry in ranked)

    genres = _genre_by_appid(appids)
    for entries in timeline.values():
        for entry in entries:
            entry["genre"] = genres.get(entry["appid"], DEFAULT_GENRE)

    return Response(
        {
            "is_sample": False,
            "months": sorted_months,
            "timeline": timeline,
        }
    )
