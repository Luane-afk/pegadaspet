# 🐾 Pegadas Pet

> **Conectando pessoas para proteger, encontrar e dar um novo lar aos animais.**

## 📖 Sobre o Projeto

O **Pegadas Pet** é uma plataforma web colaborativa desenvolvida para facilitar a localização de animais perdidos, divulgação de animais encontrados e incentivo à adoção responsável.

A plataforma reúne em um único ambiente ferramentas para cadastro de animais, emissão de alertas, acompanhamento de ocorrências, adoção responsável e rede de apoio, permitindo que a comunidade participe ativamente da proteção animal.

---

# 🎯 Objetivos

- Facilitar a localização de animais perdidos;
- Divulgar animais encontrados;
- Incentivar a adoção responsável;
- Conectar tutores, voluntários e ONGs;
- Utilizar geolocalização para aumentar as chances de reencontro.

---

# ✨ Funcionalidades

## 👤 Usuários

- Cadastro
- Login
- Perfil do usuário
- Atualização de dados
- Exclusão de conta

---

## 🐶 Pets

- Cadastro de pets
- Upload de imagens
- Edição
- Exclusão
- Situações:
  - Perdido
  - Encontrado
  - Avistado
  - Para adoção
  - Adotado

---

## 📍 Alertas

- Criar alerta
- Editar alerta
- Encerrar alerta
- Atualizações da comunidade
- Histórico do alerta

---

## 🗺️ Mapa

- Visualização dos animais no mapa
- Pesquisa por endereço
- Geolocalização
- Marcadores interativos

---

## ❤️ Adoção

- Listagem de animais disponíveis
- Demonstração de interesse
- Controle das solicitações

---

## 🤝 Rede de Apoio

- Clínicas veterinárias
- ONGs
- Protetores independentes
- Órgãos públicos

---

# 🎨 Experiência do Usuário (UX)

O Pegadas Pet foi desenvolvido priorizando simplicidade e facilidade de uso.

Principais características:

- Interface moderna;
- Navegação intuitiva;
- Layout responsivo;
- Poucos cliques para executar ações;
- Feedback visual das operações;
- Integração com mapa em tempo real.

---

# 🛠 Tecnologias Utilizadas

## Front-end

- React
- TypeScript
- Vite
- React Router DOM
- Lucide React
- CSS

---

## Back-end

- Python
- Django
- Django REST Framework
- Django Simple JWT
- SQLite
- Django ORM

---

## APIs

- OpenStreetMap
- Nominatim

---

# 📂 Estrutura do Projeto

```text
pegadas-pet/
│
├── backend/
│   ├── apps/
│   ├── manage.py
│   ├── requirements.txt
│   └── db.sqlite3
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

---

# ✅ Pré-requisitos

Antes de iniciar, instale em seu computador:

- Git
- Python 3.12 ou superior
- Node.js 20 ou superior
- npm

Verifique as versões:

```bash
git --version
python --version
node -v
npm -v
```

---

# 🚀 Como executar o projeto

## 1. Clone o repositório

```bash
git clone https://github.com/Luane-afk/pegadaspet.git
```

---

## 2. Entre na pasta do projeto

```bash
cd pegadas-pet
```

---

# 🐍 Configurando o Back-end

Abra um terminal.

Entre na pasta:

```bash
cd backend
```

### Criar ambiente virtual

### Windows

```bash
python -m venv .venv
```

### Linux/macOS

```bash
python3 -m venv .venv
```

---

### Ativar o ambiente virtual

### Windows

```bash
.venv\Scripts\activate
```

### Linux/macOS

```bash
source .venv/bin/activate
```

---

### Instalar dependências

```bash
pip install -r requirements.txt
```

---

### Executar migrações

```bash
python manage.py migrate
```

---

### Iniciar o servidor

```bash
python manage.py runserver
```

O backend estará disponível em:

```
http://127.0.0.1:8000
```

---

# 💻 Configurando o Front-end

Abra **um novo terminal**.

Entre na pasta:

```bash
cd pegadaspet-frontend
```

Instale as dependências:

```bash
npm install
```

Execute:

```bash
npm run dev
```

O frontend estará disponível em:

```
http://localhost:5173
```

---

# 🔑 Usuário de Teste

Caso o banco seja populado utilizando:

```bash
python manage.py seed_dev
```

Utilize:

### E-mail

```
mariana.silva@teste.com
```

### Senha

```
PegadasPet123
```

---

# 📌 Observações

- Sempre mantenha o ambiente virtual ativado durante o desenvolvimento do backend.
- Caso novas bibliotecas sejam instaladas, atualize o arquivo `requirements.txt`:

```bash
pip freeze > requirements.txt
```

- Após instalar novas dependências do frontend, o arquivo `package-lock.json` deve ser enviado ao repositório juntamente com o `package.json`.

---

# 🛠 Problemas comuns

### O ambiente virtual não ativa

No Windows, execute:

```bash
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Depois:

```bash
.venv\Scripts\activate
```

---

### Erro ao instalar dependências

Atualize o pip:

```bash
python -m pip install --upgrade pip
```

---

### Porta em uso

Backend:

```bash
python manage.py runserver 8001
```

Frontend:

```bash
npm run dev
```

---

# 👨‍💻 Equipe

Projeto desenvolvido como parte do curso **Técnico em Desenvolvimento de Sistemas**.

---

# 📌 Licença

Projeto desenvolvido exclusivamente para fins acadêmicos.
