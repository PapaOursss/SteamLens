from unittest import mock
from urllib.parse import parse_qs, urlsplit

import pytest
from django.apps import apps
from django.contrib.sessions.models import Session
from django.test import Client

from accounts.steam_openid import STEAM_OPENID_URL, verify_callback

STEAM_ID = "76561197960287930"


def steam_answer(return_to: str) -> dict[str, str]:
    return {
        "openid.mode": "id_res",
        "openid.op_endpoint": STEAM_OPENID_URL,
        "openid.return_to": return_to,
        "openid.claimed_id": f"https://steamcommunity.com/openid/id/{STEAM_ID}",
        "openid.signed": "signed,op_endpoint,claimed_id,identity,return_to,response_nonce",
    }


def start_login(client: Client) -> dict[str, str]:
    location = client.get("/auth/steam/login/")["Location"]
    return_to = parse_qs(urlsplit(location).query)["openid.return_to"][0]
    state = parse_qs(urlsplit(return_to).query)["state"][0]
    return {"state": state, **steam_answer(return_to)}


@pytest.mark.django_db
def test_login_keeps_nothing_in_the_database(client: Client) -> None:
    answer = start_login(client)
    with mock.patch("accounts.steam_openid._steam_confirms", return_value=True):
        client.get("/auth/steam/callback/", answer)
    assert client.get("/auth/steam/me/").json() == {"authenticated": True, "steam_id": STEAM_ID}
    assert not Session.objects.exists()
    assert not list(apps.get_app_config("accounts").get_models())
    client.post("/auth/steam/logout/")
    assert not client.get("/auth/steam/me/").json()["authenticated"]


@pytest.mark.parametrize("confirmed", [True, False])
def test_a_refused_or_stateless_answer_does_not_log_in(client: Client, confirmed: bool) -> None:
    answer = start_login(client)
    if confirmed:
        answer["state"] = "autre"
    with mock.patch("accounts.steam_openid._steam_confirms", return_value=confirmed):
        response = client.get("/auth/steam/callback/", answer)
    assert response["Location"].endswith("/?login=failed")
    assert not client.get("/auth/steam/me/").json()["authenticated"]


@pytest.mark.parametrize(
    "change",
    [
        {"openid.return_to": "http://autre/"},
        {"openid.op_endpoint": "https://evil.example/"},
        {"openid.signed": "mode"},
        {"openid.claimed_id": f"https://evil.example/openid/id/{STEAM_ID}"},
    ],
)
def test_a_forged_answer_is_refused(change: dict[str, str]) -> None:
    with mock.patch("accounts.steam_openid._steam_confirms", return_value=True):
        assert verify_callback(steam_answer("http://x/") | change, "http://x/") is None
