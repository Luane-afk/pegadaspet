from rest_framework import serializers

from .models import (
    AlertaPet,
    AtualizacaoAlerta,
    ImagemPet,
    InteresseAdocao,
    Pet,
)


class ImagemPetSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImagemPet
        fields = [
            "id",
            "imagem",
            "criada_em",
        ]
        read_only_fields = [
            "id",
            "criada_em",
        ]


class PetSerializer(serializers.ModelSerializer):
    imagens = ImagemPetSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Pet

        fields = [
            "id",
            "nome",
            "especie",
            "raca",
            "cor",
            "idade_aproximada",
            "descricao",
            "situacao",
            "sexo",
            "porte",
            "castrado",
            "vacinado",
            "vermifugado",
            "compativel_criancas",
            "compativel_animais",
            "localizacao",
            "latitude",
            "longitude",
            "imagens",
            "criado_em",
        ]

        read_only_fields = [
            "id",
            "imagens",
            "criado_em",
        ]


class AtualizacaoAlertaSerializer(serializers.ModelSerializer):
    autor_nome = serializers.SerializerMethodField()

    class Meta:
        model = AtualizacaoAlerta
        fields = [
            "id",
            "mensagem",
            "descricao",
            "localizacao",
            "latitude",
            "longitude",
            "criada_em",
            "autor_nome",
        ]

        read_only_fields = [
            "id",
            "criada_em",
            "autor_nome",
        ]

    def get_autor_nome(self, atualizacao):
        usuario = atualizacao.usuario

        if not usuario:
            return "Usuário não identificado"

        return (
            usuario.get_full_name()
            or usuario.username
            or usuario.email
        )


class AlertaPetSerializer(serializers.ModelSerializer):
    usuario_id = serializers.IntegerField(
        source="usuario.id",
        read_only=True,
    )

    pet = PetSerializer(
        read_only=True,
    )

    atualizacoes = AtualizacaoAlertaSerializer(
        many=True,
        read_only=True,
    )

    pet_id = serializers.PrimaryKeyRelatedField(
        queryset=Pet.objects.filter(ativo=True),
        source="pet",
        write_only=True,
    )

    class Meta:
        model = AlertaPet

        fields = [
            "id",
            "usuario_id",
            "pet",
            "pet_id",
            "tipo",
            "descricao",
            "localizacao",
            "latitude",
            "longitude",
            "ocorrido_em",
            "criado_em",
            "atualizacoes",
            "encerrado",
        ]

        read_only_fields = [
            "id",
            "usuario_id",
            "pet",
            "criado_em",
            "encerrado",
        ]


class InteresseAdocaoSerializer(serializers.ModelSerializer):
    class Meta:
        model = InteresseAdocao
        fields = "__all__"