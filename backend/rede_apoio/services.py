import requests
from django.conf import settings


def buscar_locais(latitude, longitude):
    url = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"

    params = {
        "location": f"{latitude},{longitude}",
        "radius": 10000,
        "type": "veterinary_care",
        "language": "pt-BR",
        "key": settings.GOOGLE_MAPS_API_KEY,
    }

    resposta = requests.get(url, params=params)
    resposta.raise_for_status()

    return resposta.json()