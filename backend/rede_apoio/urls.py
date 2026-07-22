from django.urls import path

from .views import (
    estatisticas_home,
    listar_rede_apoio,
)


urlpatterns = [
    path(
        "",
        listar_rede_apoio,
        name="listar_rede_apoio",
    ),
    path(
        "estatisticas-home/",
        estatisticas_home,
        name="estatisticas_home",
    ),
]