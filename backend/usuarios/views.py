from django.conf import settings

from drf_spectacular.utils import extend_schema
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    parser_classes,
    permission_classes,
)
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import PerfilUsuario, Usuario
from .serializers import (
    CadastroSerializer,
    FotoPerfilSerializer,
    LoginGoogleSerializer,
    LoginSerializer,
    UsuarioSerializer,
)

def gerar_nome_usuario(email):
    nome_base = email.split("@")[0]
    nome_usuario = nome_base
    contador = 1

    while Usuario.objects.filter(username=nome_usuario).exists():
        nome_usuario = f"{nome_base}{contador}"
        contador += 1

    return nome_usuario

def pode_acessar_usuario(usuario_autenticado, usuario_alvo):
    return (
        usuario_autenticado.is_staff
        or usuario_autenticado.id == usuario_alvo.id
    )




@extend_schema(
    summary="Cadastrar usuário",
    description="Realiza o cadastro de um novo usuário na plataforma.",
    request=CadastroSerializer,
    responses={
        201: UsuarioSerializer,
        400: None,
    },
)
@api_view(["POST"])
def cadastro(request):
    serializer = CadastroSerializer(data=request.data)

    if serializer.is_valid():
        usuario = serializer.save()

        return Response(
            {
                "mensagem": "Usuário cadastrado com sucesso.",
                "usuario": UsuarioSerializer(usuario).data,
            },
            status=status.HTTP_201_CREATED,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )






@extend_schema(
    summary="Realizar login",
    description=(
        "Autentica o usuário utilizando e-mail e senha "
        "e retorna os tokens JWT de acesso e renovação."
    ),
    request=LoginSerializer,
    responses={
        200: UsuarioSerializer,
        400: None,
    },
)
@api_view(["POST"])
def login(request):
    serializer = LoginSerializer(
        data=request.data,
        context={"request": request},
    )

    if serializer.is_valid():
        usuario = serializer.validated_data["usuario"]
        refresh = RefreshToken.for_user(usuario)

        usuario_serializer = UsuarioSerializer(
            usuario,
            context={
                "request": request,
            },
        )

        return Response(
            {
                "mensagem": "Login realizado com sucesso.",
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "usuario": usuario_serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )




@extend_schema(
    summary="Realizar logout",
    description=(
        "Confirma o logout do usuário autenticado. "
        "O frontend deve remover os tokens access e refresh."
    ),
    request=None,
    responses={
        200: None,
        401: None,
    },
)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request):
    return Response(
        {"mensagem": "Logout realizado com sucesso."},
        status=status.HTTP_200_OK,
    )




@extend_schema(
    summary="Listar usuários",
    description="Retorna todos os usuários cadastrados.",
    responses={
        200: UsuarioSerializer(many=True),
        401: None,
    },
)
@api_view(["GET"])
@permission_classes([IsAdminUser])
def listar(request):
    usuarios = Usuario.objects.all().order_by("id")
    serializer = UsuarioSerializer(usuarios, many=True)

    return Response(
        serializer.data,
        status=status.HTTP_200_OK,
    )







@extend_schema(
    summary="Buscar usuário",
    description="Retorna os dados de um usuário pelo seu ID.",
    responses={
        200: UsuarioSerializer,
        401: None,
        404: None,
    },
)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def buscar(request, usuario_id):
    try:
        usuario = Usuario.objects.get(id=usuario_id)
    except Usuario.DoesNotExist:
        return Response(
            {"mensagem": "Usuário não encontrado."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if not pode_acessar_usuario(request.user, usuario):
        return Response(
            {"mensagem": "Você não tem permissão para acessar este usuário."},
            status=status.HTTP_403_FORBIDDEN,
        )

    serializer = UsuarioSerializer(usuario)

    return Response(
        serializer.data,
        status=status.HTTP_200_OK,
    )






@extend_schema(
    summary="Editar usuário",
    description="Atualiza parcialmente os dados de um usuário.",
    request=UsuarioSerializer,
    responses={
        200: UsuarioSerializer,
        400: None,
        401: None,
        403: None,
        404: None,
    },
)
@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def editar(request, usuario_id):
    try:
        usuario = Usuario.objects.get(id=usuario_id)
    except Usuario.DoesNotExist:
        return Response(
            {"mensagem": "Usuário não encontrado."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if not pode_acessar_usuario(request.user, usuario):
        return Response(
            {"mensagem": "Você não tem permissão para editar este usuário."},
            status=status.HTTP_403_FORBIDDEN,
        )

    serializer = UsuarioSerializer(
        usuario,
        data=request.data,
        partial=True,
    )

    if serializer.is_valid():
        serializer.save()

        return Response(
            {
                "mensagem": "Usuário atualizado com sucesso.",
                "usuario": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )



@extend_schema(
    summary="Excluir usuário",
    description="Exclui permanentemente um usuário pelo seu ID.",
    request=None,
    responses={
        200: None,
        401: None,
        403: None,
        404: None,
    },
)
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def apagar(request, usuario_id):
    try:
        usuario = Usuario.objects.get(id=usuario_id)
    except Usuario.DoesNotExist:
        return Response(
            {"mensagem": "Usuário não encontrado."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if not pode_acessar_usuario(request.user, usuario):
        return Response(
            {"mensagem": "Você não tem permissão para excluir este usuário."},
            status=status.HTTP_403_FORBIDDEN,
        )

    usuario.delete()

    return Response(
        {"mensagem": "Usuário excluído com sucesso."},
        status=status.HTTP_200_OK,
    )


@extend_schema(
    summary="Excluir a própria conta",
    description=(
        "Exclui permanentemente o usuário autenticado e os dados "
        "relacionados configurados com exclusão em cascata."
    ),
    request=None,
    responses={
        200: None,
        401: None,
        403: None,
    },
)
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def excluir_propria_conta(request):
    usuario = request.user

    if usuario.is_superuser:
        return Response(
            {
                "mensagem": (
                    "A conta administrativa não pode ser excluída "
                    "por esta rota."
                )
            },
            status=status.HTTP_403_FORBIDDEN,
        )

    usuario.delete()

    return Response(
        {
            "mensagem": (
                "Sua conta e os dados vinculados foram excluídos "
                "com sucesso."
            )
        },
        status=status.HTTP_200_OK,
    )


@extend_schema(
    summary="Entrar com Google",
    description=(
        "Autentica o usuário utilizando um token do Google. "
        "Caso seja o primeiro acesso, a conta é criada automaticamente."
    ),
    request=LoginGoogleSerializer,
    responses={
        200: UsuarioSerializer,
        400: None,
    },
)
@api_view(["POST"])
def login_google(request):
    serializer = LoginGoogleSerializer(
        data=request.data,
    )

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    token = serializer.validated_data["token"]

    try:
        idinfo = id_token.verify_oauth2_token(
        token,
        google_requests.Request(),
        settings.GOOGLE_CLIENT_ID,
    )
    except ValueError:
        return Response(
            {
                "erro": "Token do Google inválido.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    email = idinfo["email"]

    usuario, criado = Usuario.objects.get_or_create(
        email=email,
        defaults={
            "username": email.split("@")[0],
        },
    )

    if criado:
        PerfilUsuario.objects.get_or_create(
            usuario=usuario,
        )

    refresh = RefreshToken.for_user(usuario)

    usuario_serializer = UsuarioSerializer(
        usuario,
        context={
            "request": request,
        },
    )

    return Response(
        {
            "mensagem": (
                "Conta criada com sucesso."
                if criado
                else "Login realizado com sucesso."
            ),
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "usuario": usuario_serializer.data,
        },
        status=status.HTTP_200_OK,
    )



@extend_schema(
    summary="Consultar perfil",
    description="Retorna os dados do usuário autenticado.",
    responses={
        200: UsuarioSerializer,
        401: None,
    },
)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def perfil(request):
    serializer = UsuarioSerializer(
        request.user,
        context={
            "request": request,
        },
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK,
    )

@extend_schema(
    summary="Atualizar foto do perfil",
    request=FotoPerfilSerializer,
    responses={
        200: UsuarioSerializer,
        400: None,
        401: None,
    },
)
@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def atualizar_foto_perfil(request):
    perfil, _ = PerfilUsuario.objects.get_or_create(
        usuario=request.user,
    )

    serializer = FotoPerfilSerializer(
        perfil,
        data=request.data,
        partial=True,
    )

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer.save()

    usuario_serializer = UsuarioSerializer(
        request.user,
        context={
            "request": request,
        },
    )

    return Response(
        {
            "mensagem": "Foto atualizada com sucesso.",
            "usuario": usuario_serializer.data,
        },
        status=status.HTTP_200_OK,
    )