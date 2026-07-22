from django.urls import path

from . import views


urlpatterns = [
    path(
        "",
        views.listar_campanhas,
        name="listar-campanhas",
    ),
    path(
        "nova/",
        views.cadastrar_campanha,
        name="cadastrar-campanha",
    ),
    path(
        "<int:campanha_id>/",
        views.detalhes_campanha,
        name="detalhes-campanha",
    ),
    path(
        "<int:campanha_id>/doar/",
        views.realizar_doacao,
        name="realizar-doacao",
    ),
    path(
        "<int:campanha_id>/finalizar/",
        views.finalizar_campanha,
        name="finalizar-campanha",
    ),
]