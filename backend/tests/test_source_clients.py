import datetime
from pathlib import Path

import pytest
import respx
from httpx import Response

from ingestion.http import ApiError
from ingestion.sources.google_trends.trends_client import API_EXPLORE, API_GEO, GoogleTrendsClient
from pricing.cheapshark_client import CHEAPSHARK_BASE_URL, CheapsharkClient, store_directory

DAY = datetime.date(2026, 1, 5)


def guarded(body: str) -> Response:
    """Google préfixe son JSON de cinq caractères à retirer."""
    return Response(200, text=f")]}}',\n{body}")


@respx.mock
def test_trends_reads_interest_by_country() -> None:
    respx.get(API_EXPLORE).mock(
        return_value=guarded('{"widgets": [{"id": "GEO_MAP", "token": "t", "request": {}}]}')
    )
    rows = (
        '[{"geoCode": "FR", "value": [80]}, {"geoCode": "US-CA", "value": [5]},'
        ' {"geoCode": "DE", "value": []}]'
    )
    geo = respx.get(API_GEO).mock(return_value=guarded(f'{{"default": {{"geoMapData": {rows}}}}}'))

    records = GoogleTrendsClient().interest_by_region("Portal", 400, DAY)

    assert [(r.appid, r.iso2, r.date, r.interest) for r in records] == [
        (400, "FR", DAY, 80),
        (400, "DE", DAY, 0),
    ]
    assert geo.calls[0].request.url.params["token"] == "t"


@respx.mock
def test_trends_without_map_widget_gives_nothing() -> None:
    respx.get(API_EXPLORE).mock(return_value=Response(200, text='{"widgets": []}'))
    assert GoogleTrendsClient().interest_by_region("Portal", 400, DAY) == []


@respx.mock
def test_trends_refusal_is_an_error() -> None:
    respx.get(API_EXPLORE).mock(return_value=Response(429))
    with pytest.raises(ApiError):
        GoogleTrendsClient().interest_by_region("Portal", 400, DAY)


@respx.mock
def test_cheapshark_queries(settings, tmp_path: Path) -> None:
    settings.HTTP_CACHE_DIR = tmp_path
    stores = respx.get(f"{CHEAPSHARK_BASE_URL}/stores").mock(
        return_value=Response(200, json=[{"storeID": "1", "images": {"icon": "/a.png"}}, "x"])
    )
    deals = respx.get(f"{CHEAPSHARK_BASE_URL}/deals").mock(
        return_value=Response(200, json={"erreur": True})
    )
    client = CheapsharkClient()

    assert store_directory(client) == {
        "1": {"name": "Inconnu", "icon": "https://www.cheapshark.com/a.png"}
    }
    assert client.fetch_deals_for_game(400) == []
    assert client.fetch_top_deals(5) == []
    assert stores.call_count == 1
    assert dict(deals.calls[0].request.url.params) == {"steamAppID": "400"}
    assert dict(deals.calls[1].request.url.params) == {
        "sortBy": "Deal Rating",
        "pageSize": "5",
        "steamRating": "70",
    }
