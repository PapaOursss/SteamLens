from http import HTTPStatus
from typing import NamedTuple

from ingestion.http import ApiError
from ingestion.sources.json_fetcher import JsonFetcher, cached_fetcher

SUMMARY_URL = "https://www.protondb.com/api/v1/reports/summaries/{appid}.json"


class ProtonSummary(NamedTuple):
    tier: str
    score: float
    total: int


class ProtonDbClient:
    """Niveau de compatibilité Proton d'un jeu (ProtonDB, sans clé, API non documentée)."""

    def __init__(self, fetch_json: JsonFetcher | None = None) -> None:
        self._fetch_json = fetch_json or cached_fetcher("protondb")

    def summary(self, appid: int) -> ProtonSummary | None:
        """`None` quand ProtonDB n'a aucun rapport sur ce jeu."""
        try:
            body = self._fetch_json(SUMMARY_URL.format(appid=appid), {})
        except ApiError as error:
            if error.status == HTTPStatus.NOT_FOUND:
                return None
            raise
        return ProtonSummary(body["tier"], float(body.get("score") or 0), int(body["total"]))
