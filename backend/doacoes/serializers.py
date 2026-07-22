from rest_framework import serializers

from .models import CampanhaDoacao, Doacao


class CampanhaDoacaoSerializer(serializers.ModelSerializer):
    usuario = serializers.CharField(
    source="usuario.username",
    read_only=True,
    )

    class Meta:
        model = CampanhaDoacao
        fields = [
            "id",
            "titulo",
            "descricao",
            "meta",
            "arrecadado",
            "chave_pix",
            "ativa",
            "nome_criador",
            "criada_em",
        ]
        read_only_fields = [
            "id",
            "arrecadado",
            "ativa",
            "nome_criador",
            "criada_em",
        ]


class DoacaoSerializer(serializers.ModelSerializer):
    nome_doador = serializers.CharField(
        source="doador.username",
        read_only=True,
    )

    titulo_campanha = serializers.CharField(
        source="campanha.titulo",
        read_only=True,
    )

    class Meta:
        model = Doacao
        fields = [
            "id",
            "campanha",
            "titulo_campanha",
            "doador",
            "nome_doador",
            "valor",
            "mensagem",
            "criada_em",
        ]
        read_only_fields = [
            "id",
            "campanha",
            "titulo_campanha",
            "doador",
            "nome_doador",
            "criada_em",
        ]

    def validate_valor(self, valor):
        if valor <= 0:
            raise serializers.ValidationError(
                "O valor da doação deve ser maior que zero."
            )

        return valor