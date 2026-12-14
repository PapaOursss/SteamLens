from typing import Any

import pytest
from django.core.management import call_command

from catalog.models import Game, ProtonReport
from ingestion.http import ApiError
from ingestion.management.commands import import_protondb
from ingestion.models import ImportRun
from ingestion.sources.protondb import ProtonDbClient

RESPONSES: dict[str, Any] = {
    "730": {"tier": "gold", "score": 0.72, "total": 2078},
    "10": ApiError("protondb", "10", "HTTP 404", 404),
    "20": ApiError("protondb", "20", "HTTP 503", 503),
}


def fake_fetch(url: str, params: dict[str, str]) -> Any:
    response = RESPONSES[url.rsplit("/", 1)[-1].removesuffix(".json")]
    if isinstance(response, ApiError):
        raise response
    return response


@pytest.mark.django_db
def test_import_keeps_known_games_and_survives_errors(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(import_protondb, "build_client", lambda: ProtonDbClient(fake_fetch))
    for appid in (730, 10, 20):
        Game.objects.create(appid=appid, name=str(appid), owners_mid=1000)

    call_command("import_protondb")
    call_command("import_protondb")

    report = ProtonReport.objects.get()
    assert (report.game_id, report.tier, report.total_reports) == (730, "gold", 2078)
    run = ImportRun.objects.filter(source="protondb").first()
    assert run.rows == 1
    assert "503" in run.errors
    assert "404" not in run.errors
