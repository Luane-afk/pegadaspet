import { ImageOff, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'

import type { Pet } from '../types'

type PetCardProps = {
  pet: Pet
}

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL ??
  'http://127.0.0.1:8000'

function normalizarStatus(status?: string) {
  return (status || 'indefinido')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase()
}

function formatarSituacao(situacao?: string) {
  if (!situacao) {
    return 'Situação não informada'
  }

  return situacao
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/(^|\s)\S/g, (letra) => letra.toUpperCase())
}

function obterUrlImagem(caminho?: string) {
  if (!caminho) {
    return ''
  }

  if (
    caminho.startsWith('http://') ||
    caminho.startsWith('https://')
  ) {
    return caminho
  }

  if (caminho.startsWith('/media/')) {
    return `${BACKEND_URL}${caminho}`
  }

  const caminhoSemBarra = caminho.replace(/^\/+/, '')

  return `${BACKEND_URL}/media/${caminhoSemBarra}`
}

export default function PetCard({ pet }: PetCardProps) {
  const situacao = pet.situacao
  const idade = pet.idade_aproximada
  const localizacao = pet.localizacao

  const imagemPrincipal = pet.imagens?.[0]?.imagem
  const urlImagem = obterUrlImagem(imagemPrincipal)

  const situacaoFormatada = formatarSituacao(situacao)
  const classeSituacao = normalizarStatus(situacao)

  return (
    <article className="pet-card">
      <div
        className="pet-image"
        aria-label={`Imagem de ${pet.nome}`}
      >
        {urlImagem ? (
          <img
            src={urlImagem}
            alt={`Foto de ${pet.nome}`}
          />
        ) : (
          <div className="pet-image-placeholder">
            <ImageOff size={36} />
            <span>Imagem indisponível</span>
          </div>
        )}

        <span
          className={`status-badge status-${classeSituacao}`}
        >
          {situacaoFormatada}
        </span>
      </div>

      <div className="pet-card-body">
        <div className="pet-card-heading">
          <div>
            <h3>{pet.nome}</h3>

            <p>
              {pet.especie}
              {pet.raca ? ` · ${pet.raca}` : ''}
              {idade ? ` · ${idade}` : ''}
            </p>
          </div>
        </div>

        <p>
          {pet.descricao ||
            'Nenhuma descrição informada.'}
        </p>

        <div className="location">
          <MapPin size={16} />

          {localizacao ||
            'Localização não informada'}
        </div>

        <Link
          className="button button-primary button-full"
          to={`/adocao/${pet.id}`}
        >
          Ver detalhes
        </Link>
      </div>
    </article>
  )
}