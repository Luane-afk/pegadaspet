import {
  Building2,
  HeartHandshake,
  MapPin,
  PhoneCall,
  ShieldAlert,
  Stethoscope,
  Clock,
  ArrowRight,
  Search,
  Filter,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useState, useMemo } from 'react'

import SectionTitle from '../components/SectionTitle'

const parceiros = [
  {
    icon: Stethoscope,
    title: 'Hospital Veterinário UFRRJ',
    category: 'Hospital Veterinário',
    local: 'Seropédica, RJ',
    status: 'Atendimento 24 horas',
    tipo: 'clinica',
  },
  {
    icon: Stethoscope,
    title: 'Vet Popular Nova Iguaçu',
    category: 'Clínica Veterinária',
    local: 'Nova Iguaçu, RJ',
    status: 'Aberto até 20h',
    tipo: 'clinica',
  },
  {
    icon: HeartHandshake,
    title: 'Patinhas da Baixada',
    category: 'ONG de Proteção Animal',
    local: 'Nova Iguaçu, RJ',
    status: 'Resgate e adoção',
    tipo: 'ong',
  },
  {
    icon: HeartHandshake,
    title: 'SOS Animais',
    category: 'Abrigo',
    local: 'Mesquita, RJ',
    status: 'Recebe animais resgatados',
    tipo: 'ong',
  },
  {
    icon: Building2,
    title: 'Secretaria Municipal de Proteção Animal',
    category: 'Órgão Público',
    local: 'Nova Iguaçu, RJ',
    status: 'Atendimento em horário comercial',
    tipo: 'publico',
  },
  {
    icon: Building2,
    title: 'Centro de Controle de Zoonoses',
    category: 'Órgão Público',
    local: 'Belford Roxo, RJ',
    status: 'Segunda a sexta-feira',
    tipo: 'publico',
  },
]

type FiltroTipo = 'todos' | 'clinica' | 'ong' | 'publico'

export default function Apoio() {
  const navigate = useNavigate()
  const [busca, setBusca] = useState('')
  const [filtroTipo, setFiltroTipo] = useState<FiltroTipo>('todos')
  const [mostrarFiltros, setMostrarFiltros] = useState(false)

  const parceirosFiltrados = useMemo(() => {
    const termo = busca
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()

    return parceiros.filter((parceiro) => {
      // Filtro por tipo
      if (filtroTipo !== 'todos' && parceiro.tipo !== filtroTipo) {
        return false
      }

      // Filtro por busca
      if (!termo) return true

      const dadosParceiro = [
        parceiro.title,
        parceiro.category,
        parceiro.local,
        parceiro.status,
      ]
        .join(' ')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()

      return dadosParceiro.includes(termo)
    })
  }, [busca, filtroTipo])

  const tiposDisponiveis = [
    { value: 'todos', label: 'Todos' },
    { value: 'clinica', label: 'Clínicas' },
    { value: 'ong', label: 'ONGs' },
    { value: 'publico', label: 'Órgãos Públicos' },
  ]

  function limparFiltros() {
    setFiltroTipo('todos')
    setBusca('')
    setMostrarFiltros(false)
  }

  function getTipoLabel(tipo: string) {
    const map: Record<string, string> = {
      clinica: 'Clínica Veterinária',
      ong: 'ONG',
      publico: 'Órgão Público',
    }
    return map[tipo] || tipo
  }

  return (
    <section className="page container support-page">
      <SectionTitle
        eyebrow="Rede de apoio"
        title="Ajuda próxima, confiável e conectada"
        description="Encontre clínicas veterinárias, ONGs, abrigos e órgãos públicos de apoio à causa animal."
      />

      <div className="sos-banner">
        <div className="sos-icon">
          <ShieldAlert size={28} />
        </div>

        <div className="sos-content">
          <h3>Contatos de emergência</h3>

          <p>
            Em casos urgentes envolvendo animais feridos, abandonados ou em
            situação de risco, procure os órgãos responsáveis do seu município.
          </p>
        </div>

        <button 
          className="button button-danger sos-button" 
          onClick={() => navigate('/embreve')}
        >
          <PhoneCall size={18} />
          Ver contatos
        </button>
      </div>

      <div className="support-toolbar">
        <div className="search-box grow">
          <Search size={18} className="search-icon" />
          <input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por nome, local, categoria ou serviço"
            className="search-input"
          />
          {busca && (
            <button
              className="clear-search"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          className={`button filter-toggle ${mostrarFiltros ? 'active' : ''}`}
          type="button"
          onClick={() => setMostrarFiltros(!mostrarFiltros)}
        >
          <Filter size={18} />
          Filtros
          {filtroTipo !== 'todos' && (
            <span className="filter-badge">1</span>
          )}
        </button>
      </div>

      {mostrarFiltros && (
        <div className="filter-panel">
          <div className="filter-panel-header">
            <span className="filter-panel-title">Filtrar por tipo</span>
            <button
              className="filter-clear"
              onClick={limparFiltros}
            >
              Limpar filtros
            </button>
          </div>
          
          <div className="filter-options">
            {tiposDisponiveis.map((tipo) => (
              <button
                key={tipo.value}
                className={`filter-chip ${filtroTipo === tipo.value ? 'active' : ''}`}
                onClick={() => setFiltroTipo(tipo.value as FiltroTipo)}
              >
                {tipo.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {parceirosFiltrados.length > 0 && (
        <div className="support-results-count">
          <span>
            {parceirosFiltrados.length} {parceirosFiltrados.length === 1 ? 'estabelecimento encontrado' : 'estabelecimentos encontrados'}
          </span>
          {filtroTipo !== 'todos' && (
            <span className="active-filter-label">
              • {getTipoLabel(filtroTipo)}
            </span>
          )}
        </div>
      )}

      {parceirosFiltrados.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Building2 size={42} />
          </div>

          <h2>
            Nenhum estabelecimento encontrado
          </h2>

          <p>
            Tente ajustar sua busca ou limpar os filtros para ver mais resultados.
          </p>

          <button
            className="button button-secondary"
            onClick={limparFiltros}
          >
            Limpar filtros
          </button>
        </div>
      )}

      <div className="support-grid">
        {parceirosFiltrados.map(({ icon: Icon, title, category, local, status, tipo }) => (
          <article className="support-card" key={title}>
            <div className="support-card-header">
              <span className="icon-box">
                <Icon size={24} />
              </span>
              <span className={`support-badge support-badge-${tipo}`}>
                {getTipoLabel(tipo)}
              </span>
            </div>

            <div className="support-card-body">
              <h3>{title}</h3>
              <p className="support-category">{category}</p>

              <div className="support-location">
                <MapPin size={16} />
                <span>{local}</span>
              </div>

              <div className="support-status">
                <Clock size={16} />
                <span>{status}</span>
              </div>
            </div>

            <button
              className="button button-outline-dark button-full support-button"
              onClick={() => navigate('/embreve')}
            >
              Ver contato
              <ArrowRight size={16} />
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}