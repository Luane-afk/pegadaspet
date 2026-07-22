import {
  BellRing,
  Crosshair,
  MapPin,
  Plus,
  Search,
} from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useNavigate } from 'react-router-dom'

import SectionTitle from '../components/SectionTitle'
import { listarAlertas } from '../services/api'

import type { AlertaPet } from '../types'

const CENTRO_INICIAL: [number, number] = [
  -22.7592,
  -43.4509,
]

function converterCoordenada(
  valor: string | number | null,
) {
  if (valor === null || valor === '') {
    return null
  }

  const coordenada = Number(valor)

  return Number.isFinite(coordenada)
    ? coordenada
    : null
}

function obterImagemAlerta(alerta: AlertaPet) {
  const imagem = alerta.pet.imagens?.[0]?.imagem

  if (!imagem) {
    return ''
  }

  if (imagem.startsWith('http')) {
    return imagem
  }

  return `http://127.0.0.1:8000${imagem}`
}

function formatarData(data: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(data))
}

function criarIconePet(
  imagem: string,
  tipo: string,
  isSelected: boolean = false,
) {
  const classeTipo =
    tipo === 'perdido'
      ? 'pet-map-marker-lost'
      : 'pet-map-marker-found'

  const classeSelecionado = isSelected 
    ? 'pet-map-marker-selected' 
    : ''

  // Tamanho maior quando selecionado para dar destaque
  const tamanho = isSelected ? 64 : 52
  const altura = isSelected ? 64 : 52

  const conteudo = imagem
    ? `<img src="${imagem}" alt="" class="pet-marker-image" />`
    : '<span class="pet-marker-placeholder">🐾</span>'

  return L.divIcon({
    className: '',
    html: `
      <div class="pet-map-marker ${classeTipo} ${classeSelecionado}">
        <div class="pet-map-marker-content">
          ${conteudo}
        </div>
        ${isSelected ? '<div class="pulse-ring"></div>' : ''}
        <div class="pet-marker-status"></div>
      </div>
    `,
    iconSize: [tamanho, altura],
    iconAnchor: [tamanho / 2, altura],
    popupAnchor: [0, -altura],
  })
}

type ControladorMapaProps = {
  alertaSelecionado: AlertaPet | null
  solicitarLocalizacao: number
}

function ControladorMapa({
  alertaSelecionado,
  solicitarLocalizacao,
}: ControladorMapaProps) {
  const map = useMap()

  useEffect(() => {
    if (!alertaSelecionado) {
      return
    }

    const latitude = converterCoordenada(
      alertaSelecionado.latitude,
    )
    const longitude = converterCoordenada(
      alertaSelecionado.longitude,
    )

    if (
      latitude === null ||
      longitude === null
    ) {
      return
    }

    map.flyTo(
      [latitude, longitude],
      16,
      {
        duration: 1.2,
      },
    )
  }, [alertaSelecionado, map])

  useEffect(() => {
    if (solicitarLocalizacao === 0) {
      return
    }

    navigator.geolocation?.getCurrentPosition(
      (posicao) => {
        map.flyTo(
          [
            posicao.coords.latitude,
            posicao.coords.longitude,
          ],
          16,
          {
            duration: 1.2,
          },
        )
      },
      () => {
        window.alert(
          'Não foi possível acessar sua localização.',
        )
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
    )
  }, [map, solicitarLocalizacao])

  return null
}

export default function Mapa() {
  const navigate = useNavigate()

  const [filtro, setFiltro] = useState<
    'todos' | 'perdido' | 'avistado'
  >('todos')

  const [busca, setBusca] = useState('')
  const [alertas, setAlertas] = useState<
    AlertaPet[]
  >([])

  const [carregando, setCarregando] =
    useState(true)

  const [erro, setErro] = useState('')
  const [
    alertaSelecionado,
    setAlertaSelecionado,
  ] = useState<AlertaPet | null>(null)

  const [
    solicitarLocalizacao,
    setSolicitarLocalizacao,
  ] = useState(0)

  const referenciasMarcadores = useRef<
    Record<number, L.Marker>
  >({})

  useEffect(() => {
    async function carregarAlertas() {
      try {
        setCarregando(true)
        setErro('')

        const dados = await listarAlertas()

        const alertasComCoordenadas =
          dados.filter((alerta) => {
            const latitude =
              converterCoordenada(
                alerta.latitude,
              )

            const longitude =
              converterCoordenada(
                alerta.longitude,
              )

            return (
              !alerta.encerrado &&
              latitude !== null &&
              longitude !== null
            )
          })

        setAlertas(alertasComCoordenadas)

        if (alertasComCoordenadas.length > 0) {
          setAlertaSelecionado(
            alertasComCoordenadas[0],
          )
        }
      } catch (error) {
        console.error(
          'Erro ao carregar alertas:',
          error,
        )

        setErro(
          error instanceof Error
            ? error.message
            : 'Não foi possível carregar os alertas.',
        )
      } finally {
        setCarregando(false)
      }
    }

    carregarAlertas()
  }, [])

  const filtrados = useMemo(() => {
    const termo = busca
      .trim()
      .toLowerCase()

    return alertas.filter((alerta) => {
      const correspondeFiltro =
        filtro === 'todos' ||
        alerta.tipo === filtro

      const textoPesquisa = `
        ${alerta.pet.nome}
        ${alerta.pet.especie}
        ${alerta.pet.raca ?? ''}
        ${alerta.descricao}
        ${alerta.localizacao}
      `.toLowerCase()

      return (
        correspondeFiltro &&
        textoPesquisa.includes(termo)
      )
    })
  }, [alertas, busca, filtro])

 function abrirNovoAlerta() {
  navigate('/novo-alerta')
}

function selecionarAlerta(
  alerta: AlertaPet,
) {
  setAlertaSelecionado(alerta)

  window.setTimeout(() => {
    referenciasMarcadores.current[
      alerta.id
    ]?.openPopup()
  }, 350)
}

  return (
    <section className="page container">
      <SectionTitle
        eyebrow="Mapa colaborativo"
        title="Acompanhe alertas perto de você"
        description="Consulte onde animais perdidos ou avistados foram vistos pela última vez. Não é necessário entrar na conta para visualizar."
      />

      <div className="map-page-layout">
        <aside className="map-sidebar">
          <div className="search-box">
            <Search size={18} />

            <input
              value={busca}
              onChange={(event) =>
                setBusca(event.target.value)
              }
              placeholder="Buscar bairro, cidade ou pet"
            />
          </div>

          <div className="filter-row">
            <button
              className={
                filtro === 'todos'
                  ? 'chip active'
                  : 'chip'
              }
              onClick={() =>
                setFiltro('todos')
              }
            >
              Todos
            </button>

            <button
              className={
                filtro === 'perdido'
                  ? 'chip active'
                  : 'chip'
              }
              onClick={() =>
                setFiltro('perdido')
              }
            >
              Perdidos
            </button>

            <button
              className={
                filtro === 'avistado'
                  ? 'chip active'
                  : 'chip'
              }
              onClick={() =>
                setFiltro('avistado')
              }
            >
              Avistados
            </button>
          </div>

          <div className="alert-list">
            {carregando && (
              <p className="map-feedback">
                Carregando alertas...
              </p>
            )}

            {!carregando && erro && (
              <p className="map-feedback map-feedback-error">
                {erro}
              </p>
            )}

            {!carregando &&
              !erro &&
              filtrados.length === 0 && (
                <p className="map-feedback">
                  Nenhum alerta com localização
                  disponível.
                </p>
              )}

            {!carregando &&
              !erro &&
              filtrados.map((alerta) => {
                const imagem =
                  obterImagemAlerta(alerta)

                const ativo =
                  alertaSelecionado?.id ===
                  alerta.id

                return (
                  <button
                    type="button"
                    className={
                      ativo
                        ? 'alert-item alert-item-active'
                        : 'alert-item'
                    }
                    key={alerta.id}
                    onClick={() =>
                      selecionarAlerta(alerta)
                    }
                  >
                    {imagem ? (
                      <img
                        className="alert-thumb"
                        src={imagem}
                        alt={`Foto de ${alerta.pet.nome}`}
                      />
                    ) : (
                      <span className="alert-icon">
                        <BellRing size={18} />
                      </span>
                    )}

                    <div>
                      <strong>
                        {alerta.tipo ===
                        'perdido'
                          ? 'Animal perdido'
                          : 'Animal avistado'}
                      </strong>

                      <p>
                        {alerta.pet.nome}
                        {alerta.pet.raca
                          ? ` — ${alerta.pet.raca}`
                          : ''}
                      </p>

                      <small>
                        {alerta.localizacao}
                        {' · '}
                        {formatarData(
                          alerta.ocorrido_em,
                        )}
                      </small>
                    </div>
                  </button>
                )
              })}
          </div>
        </aside>

        <div className="large-map">
          <MapContainer
            center={CENTRO_INICIAL}
            zoom={12}
            scrollWheelZoom
            className="leaflet-map"
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <ControladorMapa
              alertaSelecionado={
                alertaSelecionado
              }
              solicitarLocalizacao={
                solicitarLocalizacao
              }
            />

            {filtrados.map((alerta) => {
              const latitude =
                converterCoordenada(
                  alerta.latitude,
                )

              const longitude =
                converterCoordenada(
                  alerta.longitude,
                )

              if (
                latitude === null ||
                longitude === null
              ) {
                return null
              }

              const imagem =
                obterImagemAlerta(alerta)

              return (
                <Marker
                  key={alerta.id}
                  position={[
                    latitude,
                    longitude,
                  ]}
                  icon={criarIconePet(
                    imagem,
                    alerta.tipo,
                    alertaSelecionado?.id === alerta.id
                  )}
                  ref={(marcador) => {
                    if (marcador) {
                      referenciasMarcadores.current[
                        alerta.id
                      ] = marcador
                    }
                  }}
                  eventHandlers={{
                    click: () => {
                      setAlertaSelecionado(
                        alerta,
                      )
                    },
                  }}
                >
                  <Popup>
                    <div className="pet-map-popup">
                      {imagem && (
                        <img
                          src={imagem}
                          alt={`Foto de ${alerta.pet.nome}`}
                        />
                      )}

                      <strong>
                        {alerta.pet.nome}
                      </strong>

                      <span>
                        {alerta.tipo ===
                        'perdido'
                          ? 'Pet perdido'
                          : 'Animal avistado'}
                      </span>

                      <p>
                        {alerta.descricao}
                      </p>

                      <small>
                        <MapPin size={14} />
                        {alerta.localizacao}
                      </small>

                      <small>
                        Último registro:{' '}
                        {formatarData(
                          alerta.ocorrido_em,
                        )}
                      </small>

                      <button
                        type="button"
                        className="button button-primary button-full"
                        onClick={() =>
                          navigate(`/alertapet/${alerta.id}`)
                        }
                      >
                        Ver detalhes
                      </button>
                    </div>
                  </Popup>
                </Marker>
              )
            })}
          </MapContainer>

          <button
            type="button"
            className="locate-button"
            onClick={() =>
              setSolicitarLocalizacao(
                (valor) => valor + 1,
              )
            }
            aria-label="Mostrar minha localização"
          >
            <Crosshair size={20} />
          </button>

          <button
            type="button"
            className="report-button"
            onClick={abrirNovoAlerta}
          >
            <Plus size={20} />
            Novo alerta
          </button>
        </div>
      </div>
    </section>
  )
}