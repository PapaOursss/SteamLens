"""Connexion « Se connecter avec Steam » (OpenID 2.0).

Steam ne renvoie que le SteamID64 : on vérifie la réponse auprès de Steam
(`check_authentication`) avant de lui faire confiance.
"""

import re
import urllib.parse
import urllib.request

REQUIRED_SIGNED = {"op_endpoint", "claimed_id", "identity", "return_to", "response_nonce"}
STEAM_OPENID_URL = "https://steamcommunity.com/openid/login"
OPENID_NAMESPACE = "http://specs.openid.net/auth/2.0"
OPENID_IDENTIFIER_SELECT = "http://specs.openid.net/auth/2.0/identifier_select"
CLAIMED_ID_PATTERN = re.compile(r"https://steamcommunity\.com/openid/id/([0-9]{17})")
VERIFY_TIMEOUT_SECONDS = 10


def build_login_url(return_to: str, realm: str) -> str:
    """URL de la page de connexion Steam, qui renverra l'utilisateur sur `return_to`."""
    parameters = {
        "openid.ns": OPENID_NAMESPACE,
        "openid.mode": "checkid_setup",
        "openid.return_to": return_to,
        "openid.realm": realm,
        "openid.identity": OPENID_IDENTIFIER_SELECT,
        "openid.claimed_id": OPENID_IDENTIFIER_SELECT,
    }
    return f"{STEAM_OPENID_URL}?{urllib.parse.urlencode(parameters)}"


def extract_steam_id(claimed_id: str) -> str | None:
    """SteamID64 contenu dans `openid.claimed_id`, ou None s'il n'est pas valide."""
    match = CLAIMED_ID_PATTERN.fullmatch(claimed_id)
    return match.group(1) if match else None


def verify_callback(parameters: dict[str, str], return_to: str) -> str | None:
    """SteamID64 de l'utilisateur si Steam confirme la réponse, sinon None."""
    if parameters.get("openid.mode") != "id_res":
        return None
    if parameters.get("openid.return_to") != return_to:
        return None
    if parameters.get("openid.op_endpoint") != STEAM_OPENID_URL:
        return None
    if not REQUIRED_SIGNED <= set(parameters.get("openid.signed", "").split(",")):
        return None
    steam_id = extract_steam_id(parameters.get("openid.claimed_id", ""))
    if steam_id is None:
        return None
    return steam_id if _steam_confirms(parameters) else None


def _steam_confirms(parameters: dict[str, str]) -> bool:
    """Renvoie la réponse à Steam en mode `check_authentication`."""
    check = {**parameters, "openid.mode": "check_authentication"}
    body = urllib.parse.urlencode(check).encode()
    request = urllib.request.Request(STEAM_OPENID_URL, data=body, method="POST")
    with urllib.request.urlopen(request, timeout=VERIFY_TIMEOUT_SECONDS) as response:
        answer = response.read().decode()
    return "is_valid:true" in answer.splitlines()
