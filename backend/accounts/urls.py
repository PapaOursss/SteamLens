from django.urls import path

from accounts import views

app_name = "accounts"

urlpatterns = [
    path("login/", views.steam_login, name="login"),
    path("callback/", views.steam_callback, name="callback"),
    path("me/", views.current_user, name="me"),
    path("logout/", views.logout, name="logout"),
]
