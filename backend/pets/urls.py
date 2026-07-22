from django.urls import path

from . import views


urlpatterns = [
    path(
        "",
        views.listar_pets,
        name="listar-pets",
    ),
    path(
        "novo/",
        views.cadastrar_pet,
        name="novo-pet",
    ),
    path(
        "alertas/",
        views.listar_alertas,
        name="listar-alertas",
    ),
    path(
        "alertas/novo/",
        views.cadastrar_alerta,
        name="cadastrar-alerta",
    ),

    path(
        "alertas/meus/",
        views.listar_meus_alertas,
        name="listar-meus-alertas",
    ),

    path(
        "alertas/meus/encerrados/",
        views.listar_meus_alertas_encerrados,
        name="listar-meus-alertas-encerrados",
    ),
    path(
        "alertas/<int:alerta_id>/encerrar/",
        views.encerrar_alerta,
        name="encerrar-alerta",
    ),
    path(
        "alertas/<int:alerta_id>/",
        views.detalhes_alerta,
        name="detalhes-alerta",
    ),
    path(
        "alertas/<int:alerta_id>/editar/",
        views.editar_alerta,
        name="editar-alerta",
    ),
    path(
        "alertas/<int:alerta_id>/atualizacoes/",
        views.cadastrar_atualizacao_alerta,
        name="cadastrar-atualizacao-alerta",
    ),

    path(
        "estatisticas/",
        views.estatisticas_home,
        name="estatisticas-home",
    ),

    path(
        "interesses/quantidade/",
        views.quantidade_interesses,
        name="quantidade-interesses",
    ),
    path(
        "<int:pet_id>/",
        views.detalhes_pet,
        name="detalhes-pet",
    ),
    path(
        "<int:pet_id>/editar/",
        views.editar_pet,
        name="editar-pet",
    ),
    path(
        "<int:pet_id>/excluir/",
        views.excluir_pet,
        name="excluir-pet",
    ),
    path(
        "<int:pet_id>/imagens/",
        views.adicionar_imagens_pet,
        name="adicionar-imagens-pet",
    ),
    path(
        "<int:pet_id>/imagens/<int:imagem_id>/excluir/",
        views.excluir_imagem_pet,
        name="excluir-imagem-pet",
    ),
    path(
        "<int:pet_id>/interesse/",
        views.InteresseAdocaoView.as_view(),
        name="interesse-adocao",
    ),
]