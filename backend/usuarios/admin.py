from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import PerfilUsuario, Usuario


class PerfilUsuarioInline(admin.StackedInline):
    model = PerfilUsuario
    extra = 0


@admin.register(Usuario)
class UsuarioAdmin(UserAdmin):
    model = Usuario

    inlines = [
        PerfilUsuarioInline,
    ]

    list_display = [
        "id",
        "username",
        "email",
        "tipo_usuario",
        "is_active",
        "is_staff",
        "date_joined",
    ]

    list_filter = [
        "tipo_usuario",
        "is_active",
        "is_staff",
        "email_verificado",
    ]

    search_fields = [
        "username",
        "email",
        "first_name",
        "last_name",
    ]

    ordering = [
        "-date_joined",
    ]

    fieldsets = UserAdmin.fieldsets + (
        (
            "Informações do PegadasPet",
            {
                "fields": (
                    "tipo_usuario",
                    "email_verificado",
                    "atualizado_em",
                ),
            },
        ),
    )

    readonly_fields = [
        "date_joined",
        "last_login",
        "atualizado_em",
    ]


@admin.register(PerfilUsuario)
class PerfilUsuarioAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "usuario",
        "cidade",
        "estado",
        "voluntario",
        "aceita_contato",
    ]

    search_fields = [
        "usuario__username",
        "usuario__email",
        "cidade",
        "bairro",
    ]