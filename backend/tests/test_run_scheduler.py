import io
from unittest.mock import patch

from django.core.management import call_command

from ingestion.scheduling import SCHEDULE

SCHEDULER = "ingestion.management.commands.run_scheduler.BlockingScheduler"


def test_list_prints_the_schedule_without_starting() -> None:
    out = io.StringIO()
    with patch(SCHEDULER) as scheduler:
        call_command("run_scheduler", "--list", stdout=out)
    scheduler.assert_not_called()
    lines = out.getvalue().splitlines()
    assert lines[:2] == [
        "0 2 * * *    import_steamspy (T-08)",
        "5 * * * *    snapshot_players (T-09)",
    ]
    assert len(lines) == len(SCHEDULE)


def test_start_registers_every_import_and_stops_on_interrupt() -> None:
    out = io.StringIO()
    with patch(SCHEDULER) as scheduler:
        scheduler.return_value.start.side_effect = KeyboardInterrupt
        call_command("run_scheduler", stdout=out)
    scheduler.assert_called_once_with(timezone="Europe/Paris")
    assert scheduler.return_value.add_job.call_count == len(SCHEDULE)
    scheduler.return_value.shutdown.assert_called_once()
    assert out.getvalue() == f"Planificateur lancé : {len(SCHEDULE)} imports planifiés.\n"
