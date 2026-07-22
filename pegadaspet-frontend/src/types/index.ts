export type ImagemPet = {
  id: number
  imagem: string
  criada_em: string
}

export type Pet = {
  id: number
  nome: string
  especie: string
  descricao: string

  raca?: string
  cor?: string
  idade_aproximada?: string
  situacao?: string
  localizacao?: string
  latitude?: string | number | null
  longitude?: string | number | null
  imagens?: ImagemPet[]
  criado_em?: string

  // Campos antigos usados pelos dados fictícios da Home
  idade?: string
  local?: string
  status?: 'Adoção' | 'Perdido' | 'Resgatado'
  imagem?: string
  emoji?: string
  sexo?: string
  porte?: string
  vacinado?: boolean
  castrado?: boolean
  doador?: string
}


export type AtualizacaoAlerta = {
  id: number
  mensagem: string
  descricao: string
  localizacao: string
  latitude: string | number | null
  longitude: string | number | null
  autor_nome: string
  criada_em: string
}

export type AlertaPet = {
  id: number
  usuario_id: number
  pet: Pet
  tipo: string
  descricao: string
  localizacao: string
  latitude: string | number | null
  longitude: string | number | null
  ocorrido_em: string
  criado_em: string
  atualizacoes: AtualizacaoAlerta[]
  encerrado: boolean
}

export type Mutirao = {
  id: number
  titulo: string
  descricao: string
  endereco: string
  latitude: number | null
  longitude: number | null
  data: string
  horario_inicio: string
  horario_fim: string
  vagas: number
  vagas_disponiveis: number
  nome_criador: string
  quantidade_participantes: number
  usuario_participando: boolean
  encerrado: boolean
  criada_em: string
}