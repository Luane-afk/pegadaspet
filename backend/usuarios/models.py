from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractUser
from django.db import models


class GerenciadorUsuario(BaseUserManager):
    use_in_migrations = True

    def _criar_usuario(
        self,
        email,
        username,
        senha,
        **campos_extras,
    ):
        if not email:
            raise ValueError(
                "O endereço de e-mail é obrigatório."
            )

        if not username:
            raise ValueError(
                "O nome de usuário é obrigatório."
            )

        email = self.normalize_email(email)

        usuario = self.model(
            email=email,
            username=username,
            **campos_extras,
        )

        usuario.set_password(senha)
        usuario.save(using=self._db)

        return usuario

    def create_user(
        self,
        email,
        username,
        password=None,
        **campos_extras,
    ):
        campos_extras.setdefault(
            "is_staff",
            False,
        )
        campos_extras.setdefault(
            "is_superuser",
            False,
        )

        return self._criar_usuario(
            email=email,
            username=username,
            senha=password,
            **campos_extras,
        )

    def create_superuser(
        self,
        email,
        username,
        password=None,
        **campos_extras,
    ):
        campos_extras.setdefault(
            "is_staff",
            True,
        )
        campos_extras.setdefault(
            "is_superuser",
            True,
        )
        campos_extras.setdefault(
            "is_active",
            True,
        )

        if campos_extras.get("is_staff") is not True:
            raise ValueError(
                "O superusuário precisa ter is_staff=True."
            )

        if campos_extras.get("is_superuser") is not True:
            raise ValueError(
                "O superusuário precisa ter is_superuser=True."
            )

        return self._criar_usuario(
            email=email,
            username=username,
            senha=password,
            **campos_extras,
        )


class Usuario(AbstractUser):
    class TipoUsuario(models.TextChoices):
        COMUM = "comum", "Usuário comum"
        ONG = "ong", "ONG ou instituição"
        VOLUNTARIO = "voluntario", "Voluntário"
        CLINICA = "clinica", "Clínica veterinária"

    email = models.EmailField(
        unique=True,
    )

    tipo_usuario = models.CharField(
        max_length=20,
        choices=TipoUsuario.choices,
        default=TipoUsuario.COMUM,
    )

    email_verificado = models.BooleanField(
        default=False,
    )

    atualizado_em = models.DateTimeField(
        auto_now=True,
    )

    objects = GerenciadorUsuario()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    class Meta:
        verbose_name = "Usuário"
        verbose_name_plural = "Usuários"
        ordering = ["-date_joined"]

    def __str__(self):
        return f"{self.username} - {self.email}"


class PerfilUsuario(models.Model):
    usuario = models.OneToOneField(
        Usuario,
        on_delete=models.CASCADE,
        related_name="perfil",
    )

    telefone = models.CharField(
        max_length=20,
        blank=True,
    )

    whatsapp = models.CharField(
        max_length=20,
        blank=True,
    )

    foto = models.ImageField(
        upload_to="usuarios/perfis/",
        null=True,
        blank=True,
    )

    biografia = models.TextField(
        max_length=500,
        blank=True,
    )

    cidade = models.CharField(
        max_length=100,
        blank=True,
    )

    estado = models.CharField(
        max_length=2,
        blank=True,
        help_text="Sigla do estado. Exemplo: RJ.",
    )

    bairro = models.CharField(
        max_length=100,
        blank=True,
    )

    voluntario = models.BooleanField(
        default=False,
    )

    aceita_contato = models.BooleanField(
        default=True,
    )

    criado_em = models.DateTimeField(
        auto_now_add=True,
    )

    atualizado_em = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        verbose_name = "Perfil de usuário"
        verbose_name_plural = "Perfis de usuários"

    def __str__(self):
        return f"Perfil de {self.usuario.username}"