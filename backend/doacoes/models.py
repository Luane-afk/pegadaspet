from django.conf import settings
from django.db import models


class CampanhaDoacao(models.Model):
    titulo = models.CharField(max_length=150)

    descricao = models.TextField()

    meta = models.DecimalField(
        max_digits=10,
        decimal_places=2,
    )

    arrecadado = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
    )

    chave_pix = models.CharField(max_length=150)

    ativa = models.BooleanField(default=True)

    usuario = models.ForeignKey(
    settings.AUTH_USER_MODEL,
    on_delete=models.CASCADE,
    related_name="campanhas",
    )

    criada_em = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.titulo


class Doacao(models.Model):
    campanha = models.ForeignKey(
        CampanhaDoacao,
        on_delete=models.CASCADE,
        related_name="doacoes",
    )

    doador = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="doacoes",
    )

    valor = models.DecimalField(
        max_digits=10,
        decimal_places=2,
    )

    mensagem = models.TextField(blank=True)

    criada_em = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"R$ {self.valor}"