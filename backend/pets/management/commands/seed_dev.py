from __future__ import annotations

import random
import unicodedata
import zipfile
from datetime import date, time, timedelta
from decimal import Decimal
from pathlib import Path, PurePosixPath

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from mutiroes.models import Mutirao, ParticipacaoMutirao
from pets.models import (
    AlertaPet,
    AtualizacaoAlerta,
    ImagemPet,
    InteresseAdocao,
    Pet,
)
from usuarios.models import PerfilUsuario


Usuario = get_user_model()

SENHA_PADRAO = "PegadasPet123"
CAMINHO_ZIP = Path(settings.BASE_DIR) / "patas.zip"

EXTENSOES_IMAGEM = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
}

random.seed(42)


USUARIOS = [
    ("mario", "Mário", "Silva", "Centro", "Nova Iguaçu", False),
    ("thiago", "Thiago", "Souza", "Posse", "Nova Iguaçu", True),
    ("wilma", "Wilma", "Oliveira", "Tijuca", "Rio de Janeiro", False),
    ("roberta", "Roberta", "Lima", "Méier", "Rio de Janeiro", True),
    ("felicio", "Felício", "Costa", "Icaraí", "Niterói", False),
    ("laura", "Laura", "Pereira", "Bangu", "Rio de Janeiro", False),
    ("zila", "Zila", "Rocha", "Madureira", "Rio de Janeiro", True),
    ("paulo", "Paulo", "Almeida", "Centro", "Duque de Caxias", False),
    ("liria", "Líria", "Martins", "Santa Teresa", "Rio de Janeiro", False),
    ("raissa", "Raíssa", "Ferreira", "Campo Grande", "Rio de Janeiro", True),
    ("monica", "Mônica", "Barbosa", "Centro", "Belford Roxo", False),
    ("laila", "Laila", "Nascimento", "Praça Seca", "Rio de Janeiro", True),
    ("rebeca", "Rebeca", "Gomes", "Vilar dos Teles", "São João de Meriti", False),
    ("carlos", "Carlos", "Mendes", "Botafogo", "Rio de Janeiro", True),
    ("marina", "Marina", "Azevedo", "Leblon", "Rio de Janeiro", False),
    ("anderson", "Anderson", "Santos", "Del Castilho", "Rio de Janeiro", True),
    ("camila", "Camila", "Freitas", "Taquara", "Rio de Janeiro", False),
    ("diego", "Diego", "Ramos", "Jardim 25 de Agosto", "Duque de Caxias", True),
    ("juliana", "Juliana", "Teixeira", "Centro", "Petrópolis", False),
    ("renato", "Renato", "Cardoso", "Alcântara", "São Gonçalo", True),
    ("aline", "Aline", "Moreira", "Comendador Soares", "Nova Iguaçu", False),
    ("bruno", "Bruno", "Carvalho", "Pavuna", "Rio de Janeiro", True),
    ("daniela", "Daniela", "Moraes", "Copacabana", "Rio de Janeiro", False),
    ("eduardo", "Eduardo", "Pinto", "Centro", "Nilópolis", True),
    ("fernanda", "Fernanda", "Lopes", "Engenho de Dentro", "Rio de Janeiro", False),
    ("gabriel", "Gabriel", "Nunes", "Barra da Tijuca", "Rio de Janeiro", True),
    ("helena", "Helena", "Duarte", "Jardim Tropical", "Nova Iguaçu", False),
    ("igor", "Igor", "Machado", "Centro", "Mesquita", True),
    ("jessica", "Jéssica", "Ribeiro", "Realengo", "Rio de Janeiro", False),
    ("lucas", "Lucas", "Vieira", "Fonseca", "Niterói", True),
]


LOCALIZACOES = [
    (
        "Centro, Nova Iguaçu - RJ",
        Decimal("-22.75961000"),
        Decimal("-43.45109000"),
    ),
    (
        "Posse, Nova Iguaçu - RJ",
        Decimal("-22.73919000"),
        Decimal("-43.47192000"),
    ),
    (
        "Tijuca, Rio de Janeiro - RJ",
        Decimal("-22.93141000"),
        Decimal("-43.24167000"),
    ),
    (
        "Méier, Rio de Janeiro - RJ",
        Decimal("-22.90284000"),
        Decimal("-43.28078000"),
    ),
    (
        "Icaraí, Niterói - RJ",
        Decimal("-22.90762000"),
        Decimal("-43.11005000"),
    ),
    (
        "Bangu, Rio de Janeiro - RJ",
        Decimal("-22.88324000"),
        Decimal("-43.46733000"),
    ),
    (
        "Madureira, Rio de Janeiro - RJ",
        Decimal("-22.87241000"),
        Decimal("-43.33625000"),
    ),
    (
        "Centro, Duque de Caxias - RJ",
        Decimal("-22.78584000"),
        Decimal("-43.31174000"),
    ),
    (
        "Santa Teresa, Rio de Janeiro - RJ",
        Decimal("-22.92214000"),
        Decimal("-43.18879000"),
    ),
    (
        "Campo Grande, Rio de Janeiro - RJ",
        Decimal("-22.90387000"),
        Decimal("-43.56144000"),
    ),
    (
        "Belford Roxo - RJ",
        Decimal("-22.76417000"),
        Decimal("-43.39946000"),
    ),
    (
        "Praça Seca, Rio de Janeiro - RJ",
        Decimal("-22.89849000"),
        Decimal("-43.35209000"),
    ),
    (
        "São João de Meriti - RJ",
        Decimal("-22.80385000"),
        Decimal("-43.37290000"),
    ),
    (
        "Botafogo, Rio de Janeiro - RJ",
        Decimal("-22.95129000"),
        Decimal("-43.18076000"),
    ),
    (
        "Leblon, Rio de Janeiro - RJ",
        Decimal("-22.98453000"),
        Decimal("-43.22491000"),
    ),
    (
        "Del Castilho, Rio de Janeiro - RJ",
        Decimal("-22.88122000"),
        Decimal("-43.27218000"),
    ),
    (
        "Taquara, Rio de Janeiro - RJ",
        Decimal("-22.92312000"),
        Decimal("-43.37177000"),
    ),
    (
        "Petrópolis - RJ",
        Decimal("-22.50757000"),
        Decimal("-43.19261000"),
    ),
    (
        "São Gonçalo - RJ",
        Decimal("-22.82699000"),
        Decimal("-43.06344000"),
    ),
    (
        "Nilópolis - RJ",
        Decimal("-22.80751000"),
        Decimal("-43.41314000"),
    ),
]


NOMES_PETS = [
    "Bob",
    "Tulipa",
    "Dom",
    "Luke",
    "Pops",
    "Bily",
    "Lilis",
    "Zeca",
    "Zuzu",
    "Bela",
    "Patrick",
    "Iza",
    "Debieloide",
    "Mila",
    "Moana",
    "Nick",
    "Oreo",
    "Xororó",
    "Adrien",
    "Angry",
    "Chaves",
    "Coringa",
    "Estelar",
    "Gamora",
    "Hórus",
    "Miau",
    "Luna",
    "Mel",
    "Thor",
    "Nina",
    "Amora",
    "Simba",
    "Pandora",
    "Fred",
    "Pipoca",
    "Kiwi",
    "Louro",
    "Jade",
    "Floquinho",
    "Paçoca",
    "Tobias",
    "Cacau",
]


ESPECIES = (
    ["cachorro"] * 20
    + ["gato"] * 13
    + ["outro"] * 3
    + ["coelho"] * 2
    + ["outro"] * 2
    + ["tartaruga"] * 2
)


RACAS = {
    "cachorro": [
        "Sem raça definida",
        "Mestiço",
        "Tipo Labrador",
        "Tipo Terrier",
        "Tipo Pinscher",
    ],
    "gato": [
        "Sem raça definida",
        "Rajado",
        "Frajola",
        "Mestiço de Siamês",
    ],
    "coelho": [
        "Sem raça definida",
        "Mini Lop ou mestiço",
    ],
    "tartaruga": [
        "Jabuti",
        "Jabuti-piranga",
    ],
    "outro": [
        "Ave doméstica",
        "Pequeno mamífero",
        "Sem raça definida",
    ],
}


CORES = [
    "Caramelo",
    "Preto e branco",
    "Branco",
    "Cinza",
    "Marrom",
    "Rajado",
    "Tricolor",
    "Caramelo e branco",
    "Preto",
    "Bege",
]


MUTIROES = [
    {
        "titulo": "Mutirão de vacinação e orientação",
        "descricao": (
            "Ação comunitária com orientação sobre vacinação, cuidados "
            "preventivos e guarda responsável."
        ),
        "endereco": "Praça Rui Barbosa, Centro, Nova Iguaçu - RJ",
        "latitude": Decimal("-22.759120"),
        "longitude": Decimal("-43.451420"),
        "dias": 7,
        "horario_inicio": time(9, 0),
        "horario_fim": time(14, 0),
        "vagas": 30,
    },
    {
        "titulo": "Feira de adoção responsável",
        "descricao": (
            "Apresentação de animais disponíveis para adoção e entrevista "
            "com famílias interessadas."
        ),
        "endereco": "Quinta da Boa Vista, Rio de Janeiro - RJ",
        "latitude": Decimal("-22.905090"),
        "longitude": Decimal("-43.224980"),
        "dias": 14,
        "horario_inicio": time(10, 0),
        "horario_fim": time(16, 0),
        "vagas": 25,
    },
    {
        "titulo": "Mutirão de busca no Méier",
        "descricao": (
            "Distribuição de cartazes e busca em áreas com alertas "
            "recentes de animais desaparecidos."
        ),
        "endereco": "Jardim do Méier, Rio de Janeiro - RJ",
        "latitude": Decimal("-22.901980"),
        "longitude": Decimal("-43.279520"),
        "dias": 4,
        "horario_inicio": time(8, 30),
        "horario_fim": time(12, 30),
        "vagas": 20,
    },
    {
        "titulo": "Campanha de arrecadação de ração",
        "descricao": (
            "Arrecadação de ração para protetores independentes e famílias "
            "em situação de vulnerabilidade."
        ),
        "endereco": "Campo de São Bento, Icaraí, Niterói - RJ",
        "latitude": Decimal("-22.905960"),
        "longitude": Decimal("-43.108570"),
        "dias": 21,
        "horario_inicio": time(9, 30),
        "horario_fim": time(15, 30),
        "vagas": 18,
    },
    {
        "titulo": "Ação de cuidados para animais comunitários",
        "descricao": (
            "Ação de alimentação, identificação e orientação sobre cuidados "
            "com animais comunitários."
        ),
        "endereco": "Praça da Liberdade, São João de Meriti - RJ",
        "latitude": Decimal("-22.804100"),
        "longitude": Decimal("-43.371800"),
        "dias": 10,
        "horario_inicio": time(8, 0),
        "horario_fim": time(13, 0),
        "vagas": 22,
    },
    {
        "titulo": "Dia de conscientização contra o abandono",
        "descricao": (
            "Campanha educativa com distribuição de material informativo "
            "sobre abandono e guarda responsável."
        ),
        "endereco": "Calçadão de Nova Iguaçu - RJ",
        "latitude": Decimal("-22.758800"),
        "longitude": Decimal("-43.451600"),
        "dias": 28,
        "horario_inicio": time(10, 0),
        "horario_fim": time(15, 0),
        "vagas": 35,
    },
]


MENSAGENS_INTERESSE = [
    "Tenho interesse em conhecer o pet e saber mais sobre a rotina dele.",
    "Minha família está preparada para realizar uma adoção responsável.",
    "Gostaria de conversar sobre o processo de adoção.",
    "Tenho um espaço seguro e gostaria de conhecer esse animal.",
    "Já tenho experiência com animais e quero oferecer um lar definitivo.",
]


ATUALIZACOES = [
    {
        "mensagem": "Possível avistamento próximo a uma praça",
        "descricao": (
            "Uma pessoa informou ter visto um animal com características "
            "semelhantes perto da praça."
        ),
        "deslocamento_latitude": Decimal("0.001100"),
        "deslocamento_longitude": Decimal("-0.000900"),
    },
    {
        "mensagem": "Animal visto próximo a um comércio",
        "descricao": (
            "Um comerciante relatou que o animal passou pelo local durante "
            "a manhã."
        ),
        "deslocamento_latitude": Decimal("-0.000700"),
        "deslocamento_longitude": Decimal("0.001300"),
    },
    {
        "mensagem": "Nova pista compartilhada pela comunidade",
        "descricao": (
            "A descrição recebida apresenta semelhanças com o animal "
            "mostrado no alerta."
        ),
        "deslocamento_latitude": Decimal("0.000500"),
        "deslocamento_longitude": Decimal("0.000600"),
    },
]


def remover_acentos(texto: str) -> str:
    normalizado = unicodedata.normalize("NFKD", texto)

    return "".join(
        caractere
        for caractere in normalizado
        if not unicodedata.combining(caractere)
    )


def nome_seguro(nome: str) -> str:
    nome = PurePosixPath(nome).name
    nome = remover_acentos(nome)
    nome = nome.replace(" ", "_")

    caracteres = []

    for caractere in nome:
        if caractere.isalnum() or caractere in {".", "_", "-"}:
            caracteres.append(caractere)

    return "".join(caracteres).lower()


def listar_imagens_do_zip() -> list[str]:
    if not CAMINHO_ZIP.exists():
        raise CommandError(
            f"Arquivo patas.zip não encontrado em: {CAMINHO_ZIP}"
        )

    try:
        with zipfile.ZipFile(CAMINHO_ZIP, "r") as arquivo_zip:
            imagens = [
                item
                for item in arquivo_zip.namelist()
                if not item.endswith("/")
                and not item.startswith("__MACOSX/")
                and Path(item).suffix.lower() in EXTENSOES_IMAGEM
            ]
    except zipfile.BadZipFile as erro:
        raise CommandError(
            "O arquivo patas.zip está inválido ou corrompido."
        ) from erro

    imagens.sort(
        key=lambda item: remover_acentos(
            PurePosixPath(item).name
        ).casefold()
    )

    if len(imagens) < 42:
        raise CommandError(
            "O patas.zip precisa conter pelo menos 42 imagens. "
            f"Foram encontradas apenas {len(imagens)}."
        )

    return imagens


class Command(BaseCommand):
    help = "Cria os dados de desenvolvimento do projeto Pegadas Pet."

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write(
            self.style.WARNING(
                "Iniciando criação dos dados de desenvolvimento..."
            )
        )

        imagens_zip = listar_imagens_do_zip()
        usuarios = self.criar_usuarios()

        pets = self.criar_pets(
            usuarios=usuarios,
            imagens_zip=imagens_zip,
        )

        pets_perdidos = [
            pet
            for pet in pets
            if pet.situacao == Pet.Situacao.PERDIDO
        ]

        pets_avistados = [
            pet
            for pet in pets
            if pet.situacao == Pet.Situacao.AVISTADO
        ]

        pets_adocao = [
            pet
            for pet in pets
            if pet.situacao == Pet.Situacao.PARA_ADOCAO
        ]

        alertas = self.criar_alertas(
            pets_perdidos=pets_perdidos,
            pets_avistados=pets_avistados,
        )

        atualizacoes = self.criar_atualizacoes(
            alertas=alertas,
            usuarios=usuarios,
        )

        interesses = self.criar_interesses(
            pets_adocao=pets_adocao,
            usuarios=usuarios,
        )

        mutiroes = self.criar_mutiroes(usuarios)
        participacoes = self.criar_participacoes(
            mutiroes=mutiroes,
            usuarios=usuarios,
        )

        self.stdout.write("")
        self.stdout.write(
            self.style.SUCCESS(
                "Seed de desenvolvimento concluído com sucesso!"
            )
        )
        self.stdout.write(f"Usuários: {len(usuarios)}")
        self.stdout.write(f"Pets: {len(pets)}")
        self.stdout.write(f"Pets perdidos: {len(pets_perdidos)}")
        self.stdout.write(f"Pets avistados: {len(pets_avistados)}")
        self.stdout.write(f"Pets para adoção: {len(pets_adocao)}")
        self.stdout.write(f"Alertas: {len(alertas)}")
        self.stdout.write(f"Atualizações: {atualizacoes}")
        self.stdout.write(f"Interesses em adoção: {interesses}")
        self.stdout.write(f"Mutirões: {len(mutiroes)}")
        self.stdout.write(f"Participações: {participacoes}")
        self.stdout.write("")
        self.stdout.write(
            self.style.WARNING(
                f"Senha dos usuários: {SENHA_PADRAO}"
            )
        )
        self.stdout.write(
            self.style.WARNING(
                "Login de exemplo: mario@pegadaspet.com"
            )
        )

    def criar_usuarios(self) -> list:
        usuarios = []

        for indice, dados in enumerate(USUARIOS):
            (
                username,
                primeiro_nome,
                sobrenome,
                bairro,
                cidade,
                voluntario,
            ) = dados

            email = f"{username}@pegadaspet.com"

            usuario, _ = Usuario.objects.update_or_create(
                email=email,
                defaults={
                    "username": username,
                    "first_name": primeiro_nome,
                    "last_name": sobrenome,
                    "tipo_usuario": (
                        Usuario.TipoUsuario.VOLUNTARIO
                        if voluntario
                        else Usuario.TipoUsuario.COMUM
                    ),
                    "email_verificado": True,
                    "is_active": True,
                },
            )

            usuario.set_password(SENHA_PADRAO)
            usuario.save(update_fields=["password"])

            PerfilUsuario.objects.update_or_create(
                usuario=usuario,
                defaults={
                    "telefone": f"(21) 9{indice + 10:04d}-{indice + 1000:04d}",
                    "whatsapp": f"(21) 9{indice + 10:04d}-{indice + 1000:04d}",
                    "biografia": (
                        "Participante da comunidade Pegadas Pet e apoiador "
                        "da proteção animal."
                    ),
                    "cidade": cidade,
                    "estado": "RJ",
                    "bairro": bairro,
                    "voluntario": voluntario,
                    "aceita_contato": True,
                },
            )

            usuarios.append(usuario)

        return usuarios

    def criar_pets(
        self,
        usuarios: list,
        imagens_zip: list[str],
    ) -> list[Pet]:
        pets = []

        # 14 perdidos + 8 avistados + 20 para adoção = 42.
        situacoes = (
            [Pet.Situacao.PERDIDO] * 14
            + [Pet.Situacao.AVISTADO] * 8
            + [Pet.Situacao.PARA_ADOCAO] * 20
        )

        with zipfile.ZipFile(CAMINHO_ZIP, "r") as arquivo_zip:
            for indice in range(42):
                especie = ESPECIES[indice]
                situacao = situacoes[indice]
                usuario = usuarios[indice % len(usuarios)]
                localizacao, latitude, longitude = LOCALIZACOES[
                    indice % len(LOCALIZACOES)
                ]

                pet, _ = Pet.objects.update_or_create(
                    usuario=usuario,
                    nome=NOMES_PETS[indice],
                    defaults={
                        "especie": especie,
                        "raca": RACAS[especie][
                            indice % len(RACAS[especie])
                        ],
                        "cor": CORES[indice % len(CORES)],
                        "idade_aproximada": (indice % 8) + 1,
                        "descricao": self.criar_descricao(
                            nome=NOMES_PETS[indice],
                            especie=especie,
                            situacao=situacao,
                        ),
                        "situacao": situacao,
                        "sexo": (
                            Pet.Sexo.MACHO
                            if indice % 2 == 0
                            else Pet.Sexo.FEMEA
                        ),
                        "porte": [
                            Pet.Porte.PEQUENO,
                            Pet.Porte.MEDIO,
                            Pet.Porte.GRANDE,
                        ][indice % 3],
                        "castrado": indice % 3 != 0,
                        "vacinado": indice % 4 != 0,
                        "vermifugado": indice % 5 != 0,
                        "compativel_criancas": indice % 3 != 1,
                        "compativel_animais": indice % 4 != 2,
                        "localizacao": localizacao,
                        "latitude": latitude,
                        "longitude": longitude,
                        "ativo": True,
                    },
                )

                self.salvar_imagem_pet(
                    pet=pet,
                    arquivo_zip=arquivo_zip,
                    caminho_zip=imagens_zip[indice],
                    indice=indice,
                )

                pets.append(pet)

        return pets

    def criar_descricao(
        self,
        nome: str,
        especie: str,
        situacao: str,
    ) -> str:
        especie_texto = {
            "cachorro": "cachorro",
            "gato": "gato",
            "coelho": "coelho",
            "tartaruga": "réptil",
            "outro": "animal",
        }[especie]

        if situacao == Pet.Situacao.PERDIDO:
            return (
                f"{nome} é um {especie_texto} desaparecido. "
                "A família pede ajuda para compartilhar o alerta e informar "
                "qualquer possível avistamento."
            )

        if situacao == Pet.Situacao.AVISTADO:
            return (
                f"{nome} é um {especie_texto} avistado pela comunidade. "
                "O animal ainda não foi recolhido e pode estar circulando "
                "pelas proximidades."
            )

        return (
            f"{nome} é um {especie_texto} disponível para adoção responsável. "
            "Procura uma família preparada para oferecer segurança, carinho "
            "e acompanhamento veterinário."
        )

    def salvar_imagem_pet(
        self,
        pet: Pet,
        arquivo_zip: zipfile.ZipFile,
        caminho_zip: str,
        indice: int,
    ) -> None:
        conteudo = arquivo_zip.read(caminho_zip)
        nome_original = PurePosixPath(caminho_zip).name
        extensao = Path(nome_original).suffix.lower()

        if extensao not in EXTENSOES_IMAGEM:
            extensao = ".jpg"

        nome_destino = (
            f"{indice + 1:02d}_{nome_seguro(pet.nome)}{extensao}"
        )

        # Depois de um flush não haverá imagens, mas isso também torna o
        # comando seguro caso seja executado novamente sem flush.
        imagem = pet.imagens.first()

        if imagem is None:
            imagem = ImagemPet.objects.create(pet=pet)

        if imagem.imagem:
            imagem.imagem.delete(save=False)

        imagem.imagem.save(
            nome_destino,
            ContentFile(conteudo),
            save=True,
        )

    def criar_alertas(
        self,
        pets_perdidos: list[Pet],
        pets_avistados: list[Pet],
    ) -> list[AlertaPet]:
        alertas = []
        hoje = date.today()

        for indice, pet in enumerate(pets_perdidos):
            alerta, _ = AlertaPet.objects.update_or_create(
                pet=pet,
                tipo=AlertaPet.Tipo.PERDIDO,
                defaults={
                    "usuario": pet.usuario,
                    "descricao": (
                        f"{pet.descricao} Último local informado: "
                        f"{pet.localizacao}."
                    ),
                    "localizacao": pet.localizacao,
                    "latitude": pet.latitude,
                    "longitude": pet.longitude,
                    "ocorrido_em": hoje - timedelta(days=(indice % 12) + 1),
                    "encerrado": False,
                },
            )

            alertas.append(alerta)

        for indice, pet in enumerate(pets_avistados):
            alerta, _ = AlertaPet.objects.update_or_create(
                pet=pet,
                tipo=AlertaPet.Tipo.AVISTADO,
                defaults={
                    "usuario": pet.usuario,
                    "descricao": (
                        f"{pet.descricao} Avistamento registrado em "
                        f"{pet.localizacao}."
                    ),
                    "localizacao": pet.localizacao,
                    "latitude": pet.latitude,
                    "longitude": pet.longitude,
                    "ocorrido_em": hoje - timedelta(days=(indice % 6) + 1),
                    "encerrado": False,
                },
            )

            alertas.append(alerta)

        return alertas

    def criar_atualizacoes(
        self,
        alertas: list[AlertaPet],
        usuarios: list,
    ) -> int:
        total = 0

        for indice_alerta, alerta in enumerate(alertas):
            quantidade = 2 if indice_alerta < 10 else 1

            for passo in range(quantidade):
                dados = ATUALIZACOES[
                    (indice_alerta + passo) % len(ATUALIZACOES)
                ]

                usuario = usuarios[
                    (indice_alerta + passo + 3) % len(usuarios)
                ]

                if usuario == alerta.usuario:
                    usuario = usuarios[
                        (indice_alerta + passo + 4) % len(usuarios)
                    ]

                latitude = None
                longitude = None

                if alerta.latitude is not None:
                    latitude = (
                        Decimal(alerta.latitude)
                        + dados["deslocamento_latitude"]
                    )

                if alerta.longitude is not None:
                    longitude = (
                        Decimal(alerta.longitude)
                        + dados["deslocamento_longitude"]
                    )

                AtualizacaoAlerta.objects.update_or_create(
                    alerta=alerta,
                    usuario=usuario,
                    mensagem=dados["mensagem"],
                    defaults={
                        "descricao": dados["descricao"],
                        "localizacao": alerta.localizacao,
                        "latitude": latitude,
                        "longitude": longitude,
                    },
                )

                total += 1

        return total

    def criar_interesses(
        self,
        pets_adocao: list[Pet],
        usuarios: list,
    ) -> int:
        total_desejado = 35
        total = 0
        tentativas = 0

        status_disponiveis = [
            InteresseAdocao.Status.PENDENTE,
            InteresseAdocao.Status.PENDENTE,
            InteresseAdocao.Status.APROVADO,
            InteresseAdocao.Status.RECUSADO,
            InteresseAdocao.Status.CONCLUIDO,
        ]

        while total < total_desejado and tentativas < 500:
            pet = pets_adocao[total % len(pets_adocao)]
            interessado = usuarios[
                (total * 2 + tentativas + 3) % len(usuarios)
            ]

            tentativas += 1

            if interessado == pet.usuario:
                continue

            _, criado = InteresseAdocao.objects.get_or_create(
                pet=pet,
                interessado=interessado,
                defaults={
                    "mensagem": MENSAGENS_INTERESSE[
                        total % len(MENSAGENS_INTERESSE)
                    ],
                    "status": status_disponiveis[
                        total % len(status_disponiveis)
                    ],
                },
            )

            if criado:
                total += 1

        return InteresseAdocao.objects.filter(
            pet__in=pets_adocao,
        ).count()

    def criar_mutiroes(self, usuarios: list) -> list[Mutirao]:
        hoje = date.today()
        voluntarios = [
            usuario
            for usuario in usuarios
            if usuario.perfil.voluntario
        ]

        mutiroes = []

        for indice, dados_originais in enumerate(MUTIROES):
            dados = dados_originais.copy()
            dias = dados.pop("dias")
            organizador = voluntarios[indice % len(voluntarios)]

            mutirao, _ = Mutirao.objects.update_or_create(
                titulo=dados["titulo"],
                defaults={
                    **dados,
                    "data": hoje + timedelta(days=dias),
                    "usuario": organizador,
                    "encerrado": False,
                },
            )

            mutiroes.append(mutirao)

        return mutiroes

    def criar_participacoes(
        self,
        mutiroes: list[Mutirao],
        usuarios: list,
    ) -> int:
        total = 0

        for indice_mutirao, mutirao in enumerate(mutiroes):
            quantidade = 4 + (indice_mutirao % 4)

            for deslocamento in range(quantidade):
                usuario = usuarios[
                    (
                        indice_mutirao * 5
                        + deslocamento
                        + 1
                    )
                    % len(usuarios)
                ]

                if usuario == mutirao.usuario:
                    usuario = usuarios[
                        (
                            indice_mutirao * 5
                            + deslocamento
                            + 2
                        )
                        % len(usuarios)
                    ]

                _, criado = ParticipacaoMutirao.objects.get_or_create(
                    usuario=usuario,
                    mutirao=mutirao,
                    defaults={
                        "confirmado": True,
                    },
                )

                if criado:
                    total += 1

        return ParticipacaoMutirao.objects.filter(
            mutirao__in=mutiroes,
            confirmado=True,
        ).count()