from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import CampanhaDoacao
from .serializers import (
    CampanhaDoacaoSerializer,
    DoacaoSerializer,
)


@api_view(["GET"])
def listar_campanhas(request):
    campanhas = CampanhaDoacao.objects.filter(
        ativa=True,
    ).order_by("-criada_em")

    serializer = CampanhaDoacaoSerializer(
        campanhas,
        many=True,
    )

    return Response(serializer.data)


@api_view(["GET"])
def detalhes_campanha(request, campanha_id):
    campanha = get_object_or_404(
        CampanhaDoacao,
        id=campanha_id,
    )

    serializer = CampanhaDoacaoSerializer(campanha)

    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def cadastrar_campanha(request):
    serializer = CampanhaDoacaoSerializer(
        data=request.data,
    )

    if serializer.is_valid():
        campanha = serializer.save(
            usuario=request.user,
        )

        resposta = CampanhaDoacaoSerializer(campanha)

        return Response(
            resposta.data,
            status=status.HTTP_201_CREATED,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def realizar_doacao(request, campanha_id):
    campanha = get_object_or_404(
        CampanhaDoacao,
        id=campanha_id,
        ativa=True,
    )

    dados = request.data.copy()
    dados["campanha"] = campanha.id

    serializer = DoacaoSerializer(
        data=dados,
    )

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    with transaction.atomic():
        doacao = serializer.save(
            campanha=campanha,
            doador=request.user,
        )

        campanha.arrecadado += doacao.valor

        campanha.save(
            update_fields=[
                "arrecadado",
            ],
        )

    resposta = DoacaoSerializer(doacao)

    return Response(
        {
            "mensagem": "Doação registrada com sucesso.",
            "doacao": resposta.data,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def finalizar_campanha(request, campanha_id):
    campanha = get_object_or_404(
        CampanhaDoacao,
        id=campanha_id,
        usuario=request.user,
        ativa=True,
    )

    campanha.ativa = False

    campanha.save(
        update_fields=[
            "ativa",
        ],
    )

    return Response(
        {
            "mensagem": "Campanha de doação finalizada.",
        },
        status=status.HTTP_200_OK,
    )