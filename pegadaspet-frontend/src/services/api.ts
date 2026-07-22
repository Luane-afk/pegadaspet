import type { AlertaPet, Pet, Mutirao } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api";

type ApiOptions = RequestInit & {
  token?: string;
};

async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { token, headers, ...requestOptions } = options;

  const response = await fetch(`${API_URL}${path}`, {
    ...requestOptions,
    headers: {
      "Content-Type": "application/json",
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
      ...headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 || data?.code === "token_not_valid") {
      localStorage.removeItem("pegadaspet_access");

      localStorage.removeItem("pegadaspet_refresh");

      localStorage.removeItem("pegadaspet_usuario");

      throw new Error("Sua sessão expirou. Faça login novamente.");
    }

    const primeiroErro = Object.values(data)
      .flat()
      .find((erro) => typeof erro === "string");

    const mensagem =
      data?.mensagem ??
      data?.erro ??
      data?.detail ??
      primeiroErro ??
      "Não foi possível concluir a solicitação.";

    throw new Error(String(mensagem));
  }

  return data as T;
}

export type Usuario = {
  id: number;
  nome_usuario: string;
  email: string;
  foto: string | null;
};

export type LoginResponse = {
  mensagem: string;
  access: string;
  refresh: string;
  usuario: Usuario;
};

// BACKEND: POST /api/usuarios/login/
export function entrar(email: string, senha: string) {
  return api<LoginResponse>("/usuarios/login/", {
    method: "POST",
    body: JSON.stringify({
      email,
      senha,
    }),
  });
}

// BACKEND: POST /api/usuarios/cadastro/
export function cadastrar(nome_usuario: string, email: string, senha: string) {
  return api("/usuarios/cadastro/", {
    method: "POST",
    body: JSON.stringify({
      nome_usuario,
      email,
      senha,
    }),
  });
}

// BACKEND: GET /api/usuarios/perfil/
export function consultarPerfil(token: string) {
  return api<Usuario>("/usuarios/perfil/", {
    token,
  });
}

// BACKEND: POST /api/usuarios/logout/
export function realizarLogout(token: string) {
  return api<{
    mensagem: string;
  }>("/usuarios/logout/", {
    method: "POST",
    token,
  });
}

// BACKEND: DELETE /api/usuarios/perfil/excluir/
export function excluirMinhaConta(token: string) {
  return api<{
    mensagem: string;
  }>("/usuarios/perfil/excluir/", {
    method: "DELETE",
    token,
  });
}

type ListaPaginada<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

// BACKEND: GET /api/pets/
export async function listarPets() {
  const resposta = await api<Pet[] | ListaPaginada<Pet>>("/pets/");

  if (Array.isArray(resposta)) {
    return resposta;
  }

  return resposta.results;
}

export interface DadosCadastroPet {
  nome: string
  especie: string
  raca: string
  cor: string
  idade_aproximada: number | null
  descricao: string
  situacao:
    | 'adotado'
    | 'para_adocao'
    | 'perdido'
    | 'encontrado'
    | 'avistado'

  sexo: '' | 'macho' | 'femea'
  porte: '' | 'pequeno' | 'medio' | 'grande'
  castrado: boolean
  vacinado: boolean
  vermifugado: boolean
  compativel_criancas: boolean
  compativel_animais: boolean

  localizacao: string
  latitude: number | null
  longitude: number | null
}

// BACKEND: POST /api/pets/novo/
export function cadastrarPet(dados: DadosCadastroPet, token: string) {
  return api<Pet>("/pets/novo/", {
    method: "POST",
    token,
    body: JSON.stringify(dados),
  });
}

export type RespostaUploadImagens = {
  mensagem: string;
  imagens: Array<{
    id: number;
    imagem: string;
    criada_em: string;
  }>;
};

// BACKEND: POST /api/pets/{id}/imagens/
export async function adicionarImagensPet(
  petId: number,
  imagens: File[],
  token: string,
) {
  const formData = new FormData();

  imagens.forEach((imagem) => {
    formData.append("imagens", imagem);
  });

  const response = await fetch(`${API_URL}/pets/${petId}/imagens/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 || data?.code === "token_not_valid") {
      localStorage.removeItem("pegadaspet_access");

      localStorage.removeItem("pegadaspet_refresh");

      localStorage.removeItem("pegadaspet_usuario");

      throw new Error("Sua sessão expirou. Faça login novamente.");
    }

    const mensagem =
      data?.erro ??
      data?.mensagem ??
      data?.detail ??
      "Não foi possível enviar as imagens.";

    throw new Error(String(mensagem));
  }

  return data as RespostaUploadImagens;
}

export type DadosCadastroAlerta = {
  pet_id: number;
  tipo: string;
  descricao: string;
  localizacao: string;
  latitude: number | null;
  longitude: number | null;
  ocorrido_em: string;
};

// BACKEND: POST /api/pets/alertas/novo/
export function cadastrarAlerta(dados: DadosCadastroAlerta, token: string) {
  return api<AlertaPet>("/pets/alertas/novo/", {
    method: "POST",
    token,
    body: JSON.stringify(dados),
  });
}

// BACKEND: GET /api/pets/{id}/
export function buscarPet(petId: number) {
  return api<Pet>(`/pets/${petId}/`);
}

// BACKEND: DELETE /api/pets/{id}/excluir/
export function excluirPet(petId: number, token: string) {
  return api<{
    mensagem: string;
  }>(`/pets/${petId}/excluir/`, {
    method: "DELETE",
    token,
  });
}

// BACKEND: GET /api/pets/alertas/meus/
export async function listarMeusAlertas(token: string): Promise<AlertaPet[]> {
  return api<AlertaPet[]>("/pets/alertas/meus/", {
    method: "GET",
    token,
  });
}

// BACKEND: GET /api/pets/alertas/{id}/
export function buscarAlerta(alertaId: number) {
  return api<AlertaPet>(`/pets/alertas/${alertaId}/`);
}

export type DadosEdicaoAlerta = {
  tipo?: string;
  descricao?: string;
  localizacao?: string;
  latitude?: number | null;
  longitude?: number | null;
  ocorrido_em?: string;
};

// BACKEND: PATCH /api/pets/alertas/{id}/editar/
export function editarAlerta(
  alertaId: number,
  dados: DadosEdicaoAlerta,
  token: string,
) {
  return api<AlertaPet>(`/pets/alertas/${alertaId}/editar/`, {
    method: "PATCH",
    token,
    body: JSON.stringify(dados),
  });
}

export type RespostaParticipacaoMutirao = {
  mensagem: string;
  mutirao: Mutirao;
  participacao?: {
    id: number;
    usuario: number;
    nome_usuario: string;
    mutirao: number;
    titulo_mutirao: string;
    confirmado: boolean;
    criado_em: string;
  };
};

// BACKEND: GET /api/mutiroes/
export function listarMutiroes(token?: string) {
  return api<Mutirao[]>("/mutiroes/", {
    token,
  });
}

// BACKEND: POST /api/mutiroes/{id}/participar/
export function participarMutirao(mutiraoId: number, token: string) {
  return api<RespostaParticipacaoMutirao>(
    `/mutiroes/${mutiraoId}/participar/`,
    {
      method: "POST",
      token,
    },
  );
}

// BACKEND: DELETE /api/mutiroes/{id}/cancelar-participacao/
export function cancelarParticipacaoMutirao(mutiraoId: number, token: string) {
  return api<RespostaParticipacaoMutirao>(
    `/mutiroes/${mutiraoId}/cancelar-participacao/`,
    {
      method: "DELETE",
      token,
    },
  );
}

export type ParticipacaoMutirao = {
  id: number;
  usuario: number;
  nome_usuario: string;
  mutirao: number;
  titulo_mutirao: string;
  confirmado: boolean;
  criado_em: string;
  mutirao_detalhes: Mutirao;
};

// BACKEND: GET /api/mutiroes/meus/
export function listarMeusMutiroes(token: string) {
  return api<ParticipacaoMutirao[]>("/mutiroes/meus/", {
    method: "GET",
    token,
  });
}

// BACKEND: GET /api/pets/alertas/
export async function listarAlertas() {
  const resposta = await api<AlertaPet[] | ListaPaginada<AlertaPet>>(
    "/pets/alertas/",
  );

  if (Array.isArray(resposta)) {
    return resposta;
  }

  return resposta.results;
}

// BACKEND: GET /api/pets/alertas/meus/encerrados/
export async function listarMeusAlertasEncerrados(
  token: string,
): Promise<AlertaPet[]> {
  return api<AlertaPet[]>("/pets/alertas/meus/encerrados/", {
    method: "GET",
    token,
  });
}

export type RespostaEncerrarAlerta = {
  mensagem: string;
  alerta: AlertaPet;
};

// BACKEND: PATCH /api/pets/alertas/{id}/encerrar/
export function encerrarAlerta(alertaId: number, token: string) {
  return api<RespostaEncerrarAlerta>(`/pets/alertas/${alertaId}/encerrar/`, {
    method: "PATCH",
    token,
  });
}

export type EstatisticasHome = {
  animais_ajudados: number;
  adocoes_conectadas: number;
  parceiros_solidarios: number;
};

// BACKEND: GET /api/rede-apoio/estatisticas-home/
export function buscarEstatisticasHome() {
  return api<EstatisticasHome>(
    "/rede-apoio/estatisticas-home/",
  );
}

export async function atualizarFotoPerfil(
  arquivo: File,
  token: string,
): Promise<Usuario> {
  const formData = new FormData();

  formData.append("foto", arquivo);

  const resposta = await fetch(`${API_URL}/usuarios/perfil/foto/`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(
      dados.foto?.[0] ||
        dados.detail ||
        dados.erro ||
        "Não foi possível alterar a foto.",
    );
  }

  return dados;
}

export type DadosAtualizacaoAlerta = {
  mensagem: string;
  descricao: string;
  localizacao: string;
  latitude: number | null;
  longitude: number | null;
  foto?: File | null;
};

export async function cadastrarAtualizacaoAlerta(
  alertaId: number,
  dados: DadosAtualizacaoAlerta,
  token: string,
) {
  const formData = new FormData();

  formData.append("mensagem", dados.mensagem);

  formData.append("descricao", dados.descricao);

  formData.append("localizacao", dados.localizacao);

  if (dados.latitude !== null && dados.longitude !== null) {
    formData.append("latitude", Number(dados.latitude).toFixed(6));

    formData.append("longitude", Number(dados.longitude).toFixed(6));
  }

  const resposta = await fetch(
    `${API_URL}/pets/alertas/${alertaId}/atualizacoes/`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    },
  );

  const conteudo = await resposta.json();

  if (!resposta.ok) {
    const primeiroErro = Object.values(conteudo)
      .flat()
      .find((item) => typeof item === "string");

    throw new Error(
      conteudo.erro ||
        conteudo.mensagem ||
        conteudo.detail ||
        primeiroErro ||
        "Não foi possível enviar a informação.",
    );
  }

  return conteudo;
}

export function registrarInteresseAdocao(
  petId: number,
  token: string,
) {
  return api(`/pets/${petId}/interesse/`, {
    method: "POST",
    token,
    body: JSON.stringify({
      mensagem: "Tenho interesse em adotar este pet.",
    }),
  });
}
export function buscarQuantidadeInteresses(token: string) {
  return api<{
    quantidade: number;
  }>("/pets/interesses/quantidade/", {
    method: "GET",
    token,
  });
}