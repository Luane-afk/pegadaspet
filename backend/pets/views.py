from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework.views import APIView
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    parser_classes,
    permission_classes,
)
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .models import AlertaPet, ImagemPet, Pet, InteresseAdocao
from .serializers import (
    AlertaPetSerializer,
    AtualizacaoAlertaSerializer,
    ImagemPetSerializer,
    PetSerializer,
)

Usuario = get_user_model()




@api_view(["GET"])
def listar_pets(request):
    pets = Pet.objects.filter(
        ativo=True
    )

    serializer = PetSerializer(
        pets,
        many=True,
    )

    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def cadastrar_pet(request):
    
    serializer = PetSerializer(
        data=request.data
    )

    if serializer.is_valid():

        serializer.save(
            usuario=request.user,
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )

@api_view(["GET"])
def detalhes_pet(request, pet_id):
    pet = get_object_or_404(
        Pet,
        id=pet_id,
        ativo=True,
    )

    serializer = PetSerializer(pet)

    return Response(serializer.data)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def editar_pet(request, pet_id):

    pet = get_object_or_404(
    Pet,
    id=pet_id,
    usuario=request.user,
    ativo=True,
    )

    serializer = PetSerializer(
        pet,
        data=request.data,
        partial=True,
    )

    if serializer.is_valid():
        serializer.save()

        return Response(serializer.data)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def excluir_pet(request, pet_id):

    pet = get_object_or_404(
    Pet,
    id=pet_id,
    usuario=request.user,
    ativo=True,
    )

    pet.delete()

    return Response(
        {
            "mensagem": (
                "Animal, imagens, alertas e dados relacionados "
                "foram excluídos com sucesso."
            )
        },
        status=status.HTTP_200_OK,
    )

@api_view(["POST"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def adicionar_imagens_pet(request, pet_id):
    pet = get_object_or_404(
    Pet,
    id=pet_id,
    usuario=request.user,
    ativo=True,
    )

    imagens_enviadas = request.FILES.getlist("imagens")

    if not imagens_enviadas:
        return Response(
            {
                "erro": "Envie pelo menos uma imagem.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    quantidade_existente = pet.imagens.count()
    quantidade_enviada = len(imagens_enviadas)

    if quantidade_existente + quantidade_enviada > 3:
        return Response(
            {
                "erro": (
                    "Cada pet pode ter no máximo 3 imagens. "
                    f"Este pet já possui {quantidade_existente}."
                ),
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    imagens_criadas = []

    for imagem in imagens_enviadas:
        imagem_pet = ImagemPet.objects.create(
            pet=pet,
            imagem=imagem,
        )

        imagens_criadas.append(imagem_pet)

    serializer = ImagemPetSerializer(
        imagens_criadas,
        many=True,
        context={"request": request},
    )

    return Response(
        {
            "mensagem": "Imagens adicionadas com sucesso.",
            "imagens": serializer.data,
        },
        status=status.HTTP_201_CREATED,
    )

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def excluir_imagem_pet(request, pet_id, imagem_id):
    imagem = get_object_or_404(
    ImagemPet,
    id=imagem_id,
    pet__id=pet_id,
    pet__usuario=request.user,
    pet__ativo=True,
    )

    imagem.delete()

    return Response(
        {
            "mensagem": "Imagem removida com sucesso.",
        },
        status=status.HTTP_200_OK,
    )

@api_view(["GET"])
def listar_alertas(request):
    alertas = AlertaPet.objects.filter(
        encerrado=False,
        pet__ativo=True,
    ).select_related(
        "pet",
        "usuario",
    )

    serializer = AlertaPetSerializer(
        alertas,
        many=True,
        context={
            "request": request,
        },
    )

    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def listar_meus_alertas(request):
    alertas = (
        AlertaPet.objects.filter(
            usuario=request.user,
            encerrado=False,
            pet__ativo=True,
        )
        .select_related(
            "pet",
            "usuario",
        )
        .prefetch_related(
            "pet__imagens",
        )
        .order_by("-criado_em")
    )

    serializer = AlertaPetSerializer(
        alertas,
        many=True,
        context={
            "request": request,
        },
    )

    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def cadastrar_alerta(request):
    serializer = AlertaPetSerializer(
        data=request.data,
        context={
            "request": request,
        },
    )

    if serializer.is_valid():
        pet = serializer.validated_data["pet"]

        if pet.usuario != request.user:
            return Response(
                {
                    "erro": (
                        "Você só pode publicar alertas "
                        "para pets cadastrados por você."
                    ),
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        alerta = serializer.save(
            usuario=request.user,
        )

        resposta = AlertaPetSerializer(
            alerta,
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


@extend_schema(
    request=AtualizacaoAlertaSerializer,
    responses={
        201: AtualizacaoAlertaSerializer,
    },
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def cadastrar_atualizacao_alerta(request, alerta_id):
    alerta = get_object_or_404(
        AlertaPet.objects.select_related(
            "pet",
            "usuario",
        ),
        id=alerta_id,
        encerrado=False,
        pet__ativo=True,
    )

    if alerta.usuario == request.user:
        return Response(
            {
                "erro": (
                "Você não pode registrar um avistamento "
                "no seu próprio alerta."
             ),
        },
        status=status.HTTP_403_FORBIDDEN,
    )

    serializer = AtualizacaoAlertaSerializer(
        data=request.data,
        context={
            "request": request,
        },
    )

    if serializer.is_valid():
        latitude = serializer.validated_data.get(
            "latitude",
        )

        longitude = serializer.validated_data.get(
            "longitude",
        )

        if (
            latitude is None
            and longitude is not None
        ) or (
            latitude is not None
            and longitude is None
        ):
            return Response(
                {
                    "erro": (
                        "Latitude e longitude devem ser "
                        "enviadas juntas."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        atualizacao = serializer.save(
            alerta=alerta,
            usuario=request.user,
        )

        resposta = AtualizacaoAlertaSerializer(
            atualizacao,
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

@api_view(["GET"])
def detalhes_alerta(request, alerta_id):
    alerta = get_object_or_404(
        AlertaPet.objects.select_related(
            "pet",
            "usuario",
        ).prefetch_related(
            "pet__imagens",
            "atualizacoes__usuario",
        ),
        id=alerta_id,
        encerrado=False,
        pet__ativo=True,
    )

    serializer = AlertaPetSerializer(
        alerta,
        context={
            "request": request,
        },
    )

    return Response(serializer.data)

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def editar_alerta(request, alerta_id):
    alerta = get_object_or_404(
        AlertaPet,
        id=alerta_id,
        usuario=request.user,
        pet__ativo=True,
    )

    dados = request.data.copy()

    # Não permite trocar o pet vinculado ao alerta.
    dados.pop("pet_id", None)

    serializer = AlertaPetSerializer(
        alerta,
        data=dados,
        partial=True,
        context={
            "request": request,
        },
    )

    if serializer.is_valid():
        latitude = serializer.validated_data.get(
            "latitude",
            alerta.latitude,
        )

        longitude = serializer.validated_data.get(
            "longitude",
            alerta.longitude,
        )

        if (
            latitude is None
            and longitude is not None
        ) or (
            latitude is not None
            and longitude is None
        ):
            return Response(
                {
                    "erro": (
                        "Latitude e longitude devem ser "
                        "enviadas juntas."
                    ),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        alerta_editado = serializer.save()

        resposta = AlertaPetSerializer(
            alerta_editado,
            context={
                "request": request,
            },
        )

        return Response(
            resposta.data,
            status=status.HTTP_200_OK,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def listar_meus_alertas_encerrados(request):
    alertas = (
        AlertaPet.objects.filter(
            usuario=request.user,
            encerrado=True,
            pet__ativo=True,
        )
        .select_related(
            "pet",
            "usuario",
        )
        .prefetch_related(
            "pet__imagens",
        )
        .order_by("-criado_em")
    )

    serializer = AlertaPetSerializer(
        alertas,
        many=True,
        context={
            "request": request,
        },
    )

    return Response(serializer.data)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def encerrar_alerta(request, alerta_id):
    alerta = get_object_or_404(
        AlertaPet,
        id=alerta_id,
        usuario=request.user,
        encerrado=False,
        pet__ativo=True,
    )

    alerta.encerrado = True
    alerta.save(
        update_fields=["encerrado"],
    )

    serializer = AlertaPetSerializer(
        alerta,
        context={
            "request": request,
        },
    )

    return Response(
        {
            "mensagem": "Pet marcado como encontrado.",
            "alerta": serializer.data,
        },
        status=status.HTTP_200_OK,
    )

@api_view(["GET"])
def estatisticas_home(request):
    animais_ajudados = Pet.objects.count()

    adocoes_conectadas = Pet.objects.filter(
        situacao=Pet.Situacao.ADOTADO,
    ).count()

    parceiros_solidarios = Usuario.objects.filter(
        tipo_usuario__in=[
            "ong",
            "voluntario",
            "clinica",
        ],
        is_active=True,
    ).count()

    return Response(
        {
            "animais_ajudados": animais_ajudados,
            "adocoes_conectadas": adocoes_conectadas,
            "parceiros_solidarios": parceiros_solidarios,
        },
        status=status.HTTP_200_OK,
    )

class InteresseAdocaoView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pet_id):
        pet = get_object_or_404(Pet, id=pet_id)

        if InteresseAdocao.objects.filter(
            pet=pet,
            interessado=request.user,
        ).exists():
            return Response(
                {
                    "erro": "Você já demonstrou interesse neste pet."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        InteresseAdocao.objects.create(
            pet=pet,
            interessado=request.user,
            mensagem=request.data.get(
                "mensagem",
                "Tenho interesse em adotar este pet.",
            ),
        )

        return Response(
            {
                "mensagem": "Interesse enviado com sucesso."
            },
            status=status.HTTP_201_CREATED,
        )

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def quantidade_interesses(request):
    quantidade = InteresseAdocao.objects.filter(
        pet__usuario=request.user
    ).count()

    return Response({
        "quantidade": quantidade
    })