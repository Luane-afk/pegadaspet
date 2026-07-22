from rest_framework import serializers

from .models import (
    Mutirao,
    ParticipacaoMutirao,
)


class MutiraoSerializer(serializers.ModelSerializer):
    nome_criador = serializers.CharField(
        source="usuario.username",
        read_only=True,
    )

    quantidade_participantes = serializers.SerializerMethodField()

    vagas_disponiveis = serializers.SerializerMethodField()

    usuario_participando = serializers.SerializerMethodField()

    class Meta:
        model = Mutirao

        fields = [
            "id",
            "titulo",
            "descricao",
            "endereco",
            "latitude",
            "longitude",
            "data",
            "horario_inicio",
            "horario_fim",
            "vagas",
            "vagas_disponiveis",
            "nome_criador",
            "quantidade_participantes",
            "usuario_participando",
            "encerrado",
            "criado_em",
        ]

        read_only_fields = [
            "id",
            "nome_criador",
            "quantidade_participantes",
            "vagas_disponiveis",
            "usuario_participando",
            "encerrado",
            "criado_em",
        ]

    def get_quantidade_participantes(self, obj):
        return obj.participantes.filter(
            confirmado=True,
        ).count()

    def get_vagas_disponiveis(self, obj):
        participantes = obj.participantes.filter(
            confirmado=True,
        ).count()

        return max(
            obj.vagas - participantes,
            0,
        )

    def get_usuario_participando(self, obj):
        request = self.context.get("request")

        if not request:
            return False

        if not request.user.is_authenticated:
            return False

        return obj.participantes.filter(
            usuario=request.user,
            confirmado=True,
        ).exists()


class ParticipacaoMutiraoSerializer(serializers.ModelSerializer):
    nome_usuario = serializers.CharField(
        source="usuario.username",
        read_only=True,
    )

    titulo_mutirao = serializers.CharField(
        source="mutirao.titulo",
        read_only=True,
    )

    mutirao_detalhes = MutiraoSerializer(
        source="mutirao",
        read_only=True,
    )

    class Meta:
        model = ParticipacaoMutirao

        fields = [
            "id",
            "usuario",
            "nome_usuario",
            "mutirao",
            "titulo_mutirao",
            "mutirao_detalhes",
            "confirmado",
            "criado_em",
        ]

        read_only_fields = [
            "id",
            "usuario",
            "nome_usuario",
            "mutirao",
            "titulo_mutirao",
            "mutirao_detalhes",
            "confirmado",
            "criado_em",
        ]