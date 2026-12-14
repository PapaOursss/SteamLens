from argparse import ArgumentParser

from django.core.management.base import BaseCommand

from catalog.models import ProtonReport
from ingestion.http import ApiError
from ingestion.import_tracking import tracked_import
from ingestion.sources.protondb import ProtonDbClient
from ingestion.sources.top_games import most_owned_appids

SOURCE = "protondb"
# Une requête par jeu et par seconde : environ 17 minutes.
DEFAULT_LIMIT = 1000


def build_client() -> ProtonDbClient:
    return ProtonDbClient()


class Command(BaseCommand):
    help = "Compatibilité Linux et Steam Deck (ProtonDB) des jeux les plus possédés (T-38)."

    def add_arguments(self, parser: ArgumentParser) -> None:
        parser.add_argument("--limit", type=int, default=DEFAULT_LIMIT, help="nombre de jeux")

    def handle(self, *args: object, **options: object) -> None:
        client = build_client()
        with tracked_import(SOURCE) as report:
            for appid in most_owned_appids(options["limit"]):
                try:
                    report.rows += save_report(client, appid)
                except ApiError as error:
                    report.add_error(str(error))
        self.stdout.write(f"ProtonDB : {report.rows} jeux enregistrés.")


def save_report(client: ProtonDbClient, appid: int) -> int:
    summary = client.summary(appid)
    if summary is None:
        return 0
    # En une écriture : lire puis écrire échoue si le site écrit dans SQLite entre les deux.
    ProtonReport.objects.bulk_create(
        [
            ProtonReport(
                game_id=appid, tier=summary.tier, score=summary.score,
                total_reports=summary.total,
            )
        ],
        update_conflicts=True,
        unique_fields=["game"],
        update_fields=["tier", "score", "total_reports", "updated_at"],
    )  # fmt: skip
    return 1
