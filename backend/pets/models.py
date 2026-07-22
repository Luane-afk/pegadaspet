from django.conf import settings
from django.db import models


class Pet(models.Model):
    class Especie(models.TextChoices):
        CACHORRO = "cachorro", "Cachorro"
        GATO = "gato", "Gato"
        COELHO = "coelho", "Coelho"
        TARTARUGA = "tartaruga", "Tartaruga"
        OUTRO = "outro", "Outro"

    class Situacao(models.TextChoices):
        ADOTADO = "adotado", "Adotado"
        PARA_ADOCAO = "para_adocao", "Para adoção"
        PERDIDO = "perdido", "Perdido"
        ENCONTRADO = "encontrado", "Encontrado"
        AVISTADO = "avistado", "Avistado"

    class Sexo(models.TextChoices):
        MACHO = "macho", "Macho"
        FEMEA = "femea", "Fêmea"

    class Porte(models.TextChoices):
        PEQUENO = "pequeno", "Pequeno"
        MEDIO = "medio", "Médio"
        GRANDE = "grande", "Grande"

    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="pets",
    )

    # Informações básicas

    nome = models.CharField(
        max_length=100,
        blank=True,
    )

    especie = models.CharField(
        max_length=20,
        choices=Especie.choices,
    )

    raca = models.CharField(
        max_length=100,
        blank=True,
    )

    cor = models.CharField(
        max_length=100,
        blank=True,
    )

    idade_aproximada = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text="Idade aproximada em anos.",
    )

    descricao = models.TextField()

    situacao = models.CharField(
        max_length=20,
        choices=Situacao.choices,
    )

    # Características para adoção

    sexo = models.CharField(
        max_length=10,
        choices=Sexo.choices,
        blank=True,
    )

    porte = models.CharField(
        max_length=10,
        choices=Porte.choices,
        blank=True,
    )

    castrado = models.BooleanField(
        default=False,
    )

    vacinado = models.BooleanField(
        default=False,
    )

    vermifugado = models.BooleanField(
        default=False,
    )

    compativel_criancas = models.BooleanField(
        default=False,
    )

    compativel_animais = models.BooleanField(
        default=False,
    )

    # Localização

    localizacao = models.CharField(
        max_length=255,
        blank=True,
    )

    latitude = models.DecimalField(
        max_digits=12,
        decimal_places=8,
        null=True,
        blank=True,
    )

    longitude = models.DecimalField(
        max_digits=12,
        decimal_places=8,
        null=True,
        blank=True,
    )

    criado_em = models.DateTimeField(
        auto_now_add=True,
    )

    atualizado_em = models.DateTimeField(
        auto_now=True,
    )

    ativo = models.BooleanField(
        default=True,
    )

    def __str__(self):
        nome = self.nome or "Pet sem nome"
        return f"{nome} - {self.get_situacao_display()}"


class ImagemPet(models.Model):
    pet = models.ForeignKey(
        Pet,
        on_delete=models.CASCADE,
        related_name="imagens",
    )

    imagem = models.ImageField(
        upload_to="pets/",
    )

    criada_em = models.DateTimeField(
        auto_now_add=True,
    )

    def __str__(self):
        return f"Imagem do pet {self.pet_id}"


class AlertaPet(models.Model):
    class Tipo(models.TextChoices):
        PERDIDO = "perdido", "Pet perdido"
        AVISTADO = "avistado", "Pet avistado"

    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="alertas_pets",
    )

    pet = models.ForeignKey(
        Pet,
        on_delete=models.CASCADE,
        related_name="alertas",
    )

    tipo = models.CharField(
        max_length=20,
        choices=Tipo.choices,
    )

    descricao = models.TextField()

    localizacao = models.CharField(
        max_length=255,
    )

    latitude = models.DecimalField(
        max_digits=12,
        decimal_places=8,
        null=True,
        blank=True,
    )

    longitude = models.DecimalField(
        max_digits=12,
        decimal_places=8,
        null=True,
        blank=True,
    )

    ocorrido_em = models.DateField()

    criado_em = models.DateTimeField(
        auto_now_add=True,
    )

    encerrado = models.BooleanField(
        default=False,
    )

    def __str__(self):
        return f"{self.get_tipo_display()} - {self.pet}"


class AtualizacaoAlerta(models.Model):
    alerta = models.ForeignKey(
        AlertaPet,
        on_delete=models.CASCADE,
        related_name="atualizacoes",
    )

    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )

    mensagem = models.TextField()

    descricao = models.TextField(
        blank=True,
    )

    localizacao = models.CharField(
        max_length=255,
        blank=True,
    )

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

    criada_em = models.DateTimeField(
        auto_now_add=True,
    )


class InteresseAdocao(models.Model):
    class Status(models.TextChoices):
        PENDENTE = "pendente", "Pendente"
        APROVADO = "aprovado", "Aprovado"
        RECUSADO = "recusado", "Recusado"
        CONCLUIDO = "concluido", "Concluído"

    pet = models.ForeignKey(
        Pet,
        on_delete=models.CASCADE,
        related_name="interesses_adocao",
    )

    interessado = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="interesses_adocao",
    )

    mensagem = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDENTE,
    )

    criado_em = models.DateTimeField(
        auto_now_add=True,
    )

    atualizado_em = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):
        return f"Interesse de {self.interessado} em {self.pet}"