import io
from unittest.mock import patch

import pytest
from django.core.management import call_command

from catalog.models import Game
from ingestion.shared_database import SharedDatabaseError

PREPARE = "ingestion.management.commands.prepare_database"
RUNSERVER = "ingestion.management.commands.runserver"
RUNSERVER_PARENT = "django.contrib.staticfiles.management.commands.runserver.Command.handle"


def prepare(install_error: Exception | None = None) -> tuple[list[str], str, str]:
    out, err = io.StringIO(), io.StringIO()
    with (
        patch(f"{PREPARE}.connection.close"),
        patch(f"{PREPARE}.install_shared_database", side_effect=install_error) as install,
        patch(f"{PREPARE}.call_command") as inner,
    ):
        call_command("prepare_database", stdout=out, stderr=err)
    steps = ["install"] * install.call_count
    return steps + [call.args[0] for call in inner.call_args_list], out.getvalue(), err.getvalue()


@pytest.mark.django_db
def test_empty_database_is_downloaded_migrated_and_precomputed() -> None:
    steps, out, _ = prepare()
    assert steps == ["install", "migrate", "precompute_stats"]
    assert "Base partagée installée." in out


@pytest.mark.django_db
def test_failed_download_starts_without_data() -> None:
    steps, _, err = prepare(SharedDatabaseError("hors ligne"))
    assert steps == ["install", "migrate"]
    assert "Base partagée non installée (hors ligne) : démarrage sans données." in err


@pytest.mark.django_db
def test_filled_database_is_only_migrated() -> None:
    Game.objects.create(appid=1, name="Jeu")
    steps, out, _ = prepare()
    assert steps == ["migrate"]
    assert out == ""


@pytest.mark.parametrize(("run_main", "prepared"), [(None, 1), ("true", 0)])
def test_runserver_prepares_database_once(
    monkeypatch: pytest.MonkeyPatch, run_main: str | None, prepared: int
) -> None:
    monkeypatch.delenv("RUN_MAIN", raising=False)
    if run_main:
        monkeypatch.setenv("RUN_MAIN", run_main)
    with patch(f"{RUNSERVER}.call_command") as inner, patch(RUNSERVER_PARENT) as serve:
        call_command("runserver")
    assert inner.call_count == prepared
    serve.assert_called_once()


@pytest.mark.django_db
def test_precompute_stats_loads_the_three_slow_statistics() -> None:
    out = io.StringIO()
    call_command("precompute_stats", stdout=out)
    assert out.getvalue() == "Statistiques lentes prêtes.\n"
