import secrets
import urllib.error

from django.conf import settings
from django.http import HttpRequest, HttpResponse, HttpResponseRedirect, JsonResponse
from django.urls import reverse
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST

from accounts.steam_openid import build_login_url, verify_callback

STEAM_ID_KEY = "steam_id"
STATE_KEY = "steam_state"


def _callback_url(request: HttpRequest, state: str) -> str:
    return request.build_absolute_uri(f"{reverse('accounts:callback')}?state={state}")


@require_GET
@never_cache
def steam_login(request: HttpRequest) -> HttpResponse:
    state = secrets.token_urlsafe()
    request.session[STATE_KEY] = state
    realm = request.build_absolute_uri("/")
    return HttpResponseRedirect(build_login_url(_callback_url(request, state), realm))


@require_GET
@never_cache
def steam_callback(request: HttpRequest) -> HttpResponse:
    state = request.session.pop(STATE_KEY, None)
    steam_id = None
    if state and request.GET.get("state") == state:
        try:
            steam_id = verify_callback(request.GET.dict(), _callback_url(request, state))
        except (urllib.error.URLError, TimeoutError):
            steam_id = None
    if steam_id is None:
        return HttpResponseRedirect(f"{settings.FRONTEND_URL}/?login=failed")
    request.session[STEAM_ID_KEY] = steam_id
    return HttpResponseRedirect(f"{settings.FRONTEND_URL}/")


@require_GET
@never_cache
@ensure_csrf_cookie
def current_user(request: HttpRequest) -> JsonResponse:
    steam_id = request.session.get(STEAM_ID_KEY)
    return JsonResponse({"authenticated": steam_id is not None, "steam_id": steam_id})


@require_POST
def logout(request: HttpRequest) -> JsonResponse:
    request.session.flush()
    return JsonResponse({"authenticated": False})
