from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema

from rest_framework import status
from rest_framework.decorators import (
    api_view,
    permission_classes,
)
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
)
from rest_framework.response import Response

from .models import (
    Mutirao,
    ParticipacaoMutirao,
)
from .serializers import (
    MutiraoSerializer,
    ParticipacaoMutiraoSerializer,
)


@api_view(["GET"])
@permission_classes([AllowAny])
def listar_mutiroes(request):
    mutiroes = (
        Mutirao.objects.filter(
            encerrado=False,
        )
        .select_related("usuario")
        .prefetch_related("participantes")
        .order_by(
            "data",
            "horario_inicio",
        )
    )

    serializer = MutiraoSerializer(
        mutiroes,
        many=True,
        context={
            "request": request,
        },
    )

    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def detalhes_mutirao(request, mutirao_id):
    mutirao = get_object_or_404(
        Mutirao.objects.select_related(
            "usuario",
        ).prefetch_related(
            "participantes",
        ),
        id=mutirao_id,
    )

    serializer = MutiraoSerializer(
        mutirao,
        context={
            "request": request,
        },
    )

    return Response(serializer.data)


@extend_schema(
    request=MutiraoSerializer,
    responses={
        201: MutiraoSerializer,
    },
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def cadastrar_mutirao(request):
    serializer = MutiraoSerializer(
        data=request.data,
        context={
            "request": request,
        },
    )

    if serializer.is_valid():
        mutirao = serializer.save(
            usuario=request.user,
        )

        resposta = MutiraoSerializer(
            mutirao,
            context={
                "request": request,
            },
        )

        return Response(
            resposta.data,
            status=status.HTTP_201_CREATED,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def editar_mutirao(request, mutirao_id):
    mutirao = get_object_or_404(
        Mutirao,
        id=mutirao_id,
        usuario=request.user,
    )

    serializer = MutiraoSerializer(
        mutirao,
        data=request.data,
        partial=True,
        context={
            "request": request,
        },
    )

    if serializer.is_valid():
        serializer.save()

        return Response(serializer.data)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def participar_mutirao(request, mutirao_id):
    mutirao = get_object_or_404(
        Mutirao,
        id=mutirao_id,
        encerrado=False,
    )

    if mutirao.usuario == request.user:
        return Response(
            {
                "erro": (
                    "O criador já é responsável pelo mutirão "
                    "e não precisa se inscrever."
                ),
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    quantidade_participantes = (
        mutirao.participantes.filter(
            confirmado=True,
        ).count()
    )

    if (
        mutirao.vagas > 0
        and quantidade_participantes >= mutirao.vagas
    ):
        return Response(
            {
                "erro": "Não há mais vagas disponíveis.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    participacao, criada = (
        ParticipacaoMutirao.objects.get_or_create(
            usuario=request.user,
            mutirao=mutirao,
            defaults={
                "confirmado": True,
            },
        )
    )

    if not criada and participacao.confirmado:
        return Response(
            {
                "erro": (
                    "Você já está participando "
                    "deste mutirão."
                ),
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not criada:
        participacao.confirmado = True
        participacao.save(
            update_fields=["confirmado"],
        )

    serializer_participacao = (
        ParticipacaoMutiraoSerializer(
            participacao,
            context={
                "request": request,
            },
        )
    )

    serializer_mutirao = MutiraoSerializer(
        mutirao,
        context={
            "request": request,
        },
    )

    return Response(
        {
            "mensagem": (
                "Participação confirmada com sucesso."
            ),
            "participacao": (
                serializer_participacao.data
            ),
            "mutirao": serializer_mutirao.data,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def cancelar_participacao(request, mutirao_id):
    participacao = get_object_or_404(
        ParticipacaoMutirao,
        usuario=request.user,
        mutirao_id=mutirao_id,
        confirmado=True,
    )

    participacao.confirmado = False
    participacao.save(
        update_fields=["confirmado"],
    )

    mutirao = participacao.mutirao

    serializer_mutirao = MutiraoSerializer(
        mutirao,
        context={
            "request": request,
        },
    )

    return Response(
        {
            "mensagem": (
                "Participação cancelada com sucesso."
            ),
            "mutirao": serializer_mutirao.data,
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def meus_mutiroes(request):
    participacoes = (
        ParticipacaoMutirao.objects.filter(
            usuario=request.user,
            confirmado=True,
            mutirao__encerrado=False,
        )
        .select_related(
            "mutirao",
            "mutirao__usuario",
        )
        .prefetch_related(
            "mutirao__participantes",
        )
        .order_by(
            "mutirao__data",
            "mutirao__horario_inicio",
        )
    )

    serializer = ParticipacaoMutiraoSerializer(
        participacoes,
        many=True,
        context={
            "request": request,
        },
    )

    return Response(serializer.data)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def finalizar_mutirao(request, mutirao_id):
    mutirao = get_object_or_404(
        Mutirao,
        id=mutirao_id,
        usuario=request.user,
        encerrado=False,
    )

    mutirao.encerrado = True
    mutirao.save(
        update_fields=["encerrado"],
    )

    return Response(
        {
            "mensagem": (
                "Mutirão finalizado com sucesso."
            ),
        },
        status=status.HTTP_200_OK,
    )