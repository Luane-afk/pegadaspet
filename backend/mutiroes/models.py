from django.conf import settings
from django.db import models


class Mutirao(models.Model):
    titulo = models.CharField(max_length=150)

    descricao = models.TextField()

    endereco = models.CharField(max_length=255)

    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
    )

    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
    )

    data = models.DateField()

    horario_inicio = models.TimeField()

    horario_fim = models.TimeField()

    vagas = models.PositiveIntegerField(default=0)

    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mutiroes",
    )

    encerrado = models.BooleanField(default=False)

    criado_em = models.DateTimeField(auto_now_add=True)

    @property
    def total_participantes(self):
        return self.participantes.filter(
            confirmado=True,
        ).count()

    @property
    def vagas_disponiveis(self):
        return max(
            self.vagas - self.total_participantes,
            0,
        )

    def __str__(self):
        return self.titulo


class ParticipacaoMutirao(models.Model):
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="participacoes_mutirao",
    )

    mutirao = models.ForeignKey(
        Mutirao,
        on_delete=models.CASCADE,
        related_name="participantes",
    )

    confirmado = models.BooleanField(default=True)

    criado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=[
                    "usuario",
                    "mutirao",
                ],
                name="participacao_unica_por_mutirao",
            ),
        ]

    def __str__(self):
        return f"{self.usuario} - {self.mutirao}"