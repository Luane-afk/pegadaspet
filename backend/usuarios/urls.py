from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views


urlpatterns = [
    path("cadastro/", views.cadastro, name="cadastro"),
    path("login/", views.login, name="login"),
    path("login/google/", views.login_google, name="login-google"),
    path("logout/", views.logout, name="logout"),
    path(
        "token/renovar/",
        TokenRefreshView.as_view(),
        name="renovar-token",
    ),
    path("", views.listar, name="listar-usuarios"),
    path("<int:usuario_id>/", views.buscar, name="buscar-usuario"),
    path("<int:usuario_id>/editar/", views.editar, name="editar-usuario"),
    path("<int:usuario_id>/apagar/", views.apagar, name="apagar-usuario"),
    path("perfil/", views.perfil, name="perfil"),
    path(
        "perfil/foto/",
        views.atualizar_foto_perfil,
        name="atualizar-foto-perfil",
    ),
    path(
        "perfil/excluir/",
        views.excluir_propria_conta,
        name="excluir-propria-conta",
    ),
]