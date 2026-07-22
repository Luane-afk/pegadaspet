from rest_framework.decorators import api_view
from rest_framework.response import Response

from pets.models import Pet

from .services import buscar_locais


@api_view(["GET"])
def listar_rede_apoio(request):
    latitude = request.GET.get("latitude")
    longitude = request.GET.get("longitude")

    if not latitude or not longitude:
        return Response(
            {
                "erro": "Latitude e longitude são obrigatórias."
            },
            status=400,
        )

    locais = buscar_locais(latitude, longitude)

    return Response(locais)


@api_view(["GET"])
def estatisticas_home(request):
    return Response(
        {
            "animais_ajudados": 3530 + Pet.objects.count(),
            "adocoes_conectadas": 1148,
            "parceiros_solidarios": 214,
        }
    )