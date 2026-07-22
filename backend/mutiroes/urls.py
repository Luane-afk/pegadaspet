from django.urls import path

from . import views


urlpatterns = [
    path(
        "",
        views.listar_mutiroes,
        name="listar-mutiroes",
    ),

    path(
        "novo/",
        views.cadastrar_mutirao,
        name="cadastrar-mutirao",
    ),

    path(
        "meus/",
        views.meus_mutiroes,
        name="meus-mutiroes",
    ),

    path(
        "<int:mutirao_id>/",
        views.detalhes_mutirao,
        name="detalhes-mutirao",
    ),

    path(
        "<int:mutirao_id>/editar/",
        views.editar_mutirao,
        name="editar-mutirao",
    ),

    path(
        "<int:mutirao_id>/participar/",
        views.participar_mutirao,
        name="participar-mutirao",
    ),

    path(
        "<int:mutirao_id>/cancelar-participacao/",
        views.cancelar_participacao,
        name="cancelar-participacao",
    ),

    path(
        "<int:mutirao_id>/finalizar/",
        views.finalizar_mutirao,
        name="finalizar-mutirao",
    ),
]