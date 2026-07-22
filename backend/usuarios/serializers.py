from django.contrib.auth import authenticate
from rest_framework import serializers

from .models import PerfilUsuario, Usuario


class UsuarioSerializer(serializers.ModelSerializer):
    nome_usuario = serializers.CharField(
        source="username",
    )

    foto = serializers.SerializerMethodField(
        read_only=True,
    )

    class Meta:
        model = Usuario
        fields = [
            "id",
            "nome_usuario",
            "email",
            "foto",
        ]
        read_only_fields = [
            "id",
            "foto",
        ]

    def get_foto(self, usuario):
        try:
            perfil = usuario.perfil
        except PerfilUsuario.DoesNotExist:
            return None

        if not perfil.foto:
            return None

        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(
                perfil.foto.url,
            )

        return perfil.foto.url


class FotoPerfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = PerfilUsuario
        fields = [
            "foto",
        ]

    def validate_foto(self, foto):
        tamanho_maximo = 5 * 1024 * 1024

        if foto.size > tamanho_maximo:
            raise serializers.ValidationError(
                "A imagem deve ter no máximo 5 MB."
            )

        tipos_permitidos = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ]

        if foto.content_type not in tipos_permitidos:
            raise serializers.ValidationError(
                "Envie uma imagem JPG, PNG ou WEBP."
            )

        return foto


class CadastroSerializer(serializers.ModelSerializer):
    nome_usuario = serializers.CharField(
        source="username",
    )

    senha = serializers.CharField(
        source="password",
        write_only=True,
        min_length=8,
    )

    class Meta:
        model = Usuario
        fields = [
            "id",
            "nome_usuario",
            "email",
            "senha",
        ]
        read_only_fields = [
            "id",
        ]

    def create(self, validated_data):
        senha = validated_data.pop("password")

        usuario = Usuario.objects.create_user(
            password=senha,
            **validated_data,
        )

        PerfilUsuario.objects.get_or_create(
            usuario=usuario,
        )

        return usuario


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    senha = serializers.CharField(
        write_only=True,
    )

    def validate(self, dados):
        email = dados.get("email")
        senha = dados.get("senha")

        usuario = authenticate(
            request=self.context.get("request"),
            email=email,
            password=senha,
        )

        if usuario is None:
            raise serializers.ValidationError(
                "E-mail ou senha inválidos."
            )

        if not usuario.is_active:
            raise serializers.ValidationError(
                "Este usuário está inativo."
            )

        dados["usuario"] = usuario

        return dados


class LoginGoogleSerializer(serializers.Serializer):
    token = serializers.CharField()