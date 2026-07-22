from django.contrib import admin

from .models import (
    AlertaPet,
    AtualizacaoAlerta,
    ImagemPet,
    InteresseAdocao,
    Pet,
)


admin.site.register(Pet)
admin.site.register(ImagemPet)
admin.site.register(AlertaPet)
admin.site.register(AtualizacaoAlerta)
admin.site.register(InteresseAdocao)