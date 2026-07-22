import { useEffect, useState } from 'react'
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
} from 'react-leaflet'

type Coordenadas = {
  latitude: number
  longitude: number
}

type EnderecoNominatim = {
  road?: string
  pedestrian?: string
  footway?: string
  neighbourhood?: string
  suburb?: string
  quarter?: string
  city_district?: string
  city?: string
  town?: string
  village?: string
  municipality?: string
  state?: string
}

type ResultadoLocal = {
  lat: string
  lon: string
  display_name: string
  address?: EnderecoNominatim
}

type ResultadoEndereco = {
  display_name?: string
  address?: EnderecoNominatim
}

type MapaLocalizacaoProps = {
  latitude: number | null
  longitude: number | null
  onSelecionar: (coordenadas: Coordenadas) => void
  onAtualizarEndereco?: (endereco: string) => void
}

const POSICAO_INICIAL: [number, number] = [
  -22.7592,
  -43.4511,
]

function resumirEndereco(
  address?: EnderecoNominatim,
  enderecoCompleto = '',
) {
  if (!address) {
    return enderecoCompleto
      .split(',')
      .slice(0, 3)
      .map((parte) => parte.trim())
      .filter(Boolean)
      .join(', ')
  }

  const rua =
    address.road ??
    address.pedestrian ??
    address.footway

  const bairro =
    address.neighbourhood ??
    address.suburb ??
    address.quarter ??
    address.city_district

  const cidade =
    address.city ??
    address.town ??
    address.village ??
    address.municipality

  const partes = [rua, bairro, cidade]
    .map((parte) => parte?.trim())
    .filter(
      (parte): parte is string =>
        Boolean(parte),
    )

  return [...new Set(partes)].join(', ')
}

function CentralizarMapa({
  latitude,
  longitude,
}: {
  latitude: number
  longitude: number
}) {
  const mapa = useMap()

  useEffect(() => {
    mapa.setView([latitude, longitude], 16)
  }, [latitude, longitude, mapa])

  return null
}

export default function MapaLocalizacao({
  latitude,
  longitude,
  onSelecionar,
  onAtualizarEndereco,
}: MapaLocalizacaoProps) {
  const [modo, setModo] = useState<
    'atual' | 'endereco' | null
  >(null)

  const [endereco, setEndereco] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [obtendoLocalizacao, setObtendoLocalizacao] =
    useState(false)
  const [erro, setErro] = useState('')

  const possuiLocalizacao =
    latitude !== null && longitude !== null

  const posicao: [number, number] = possuiLocalizacao
    ? [latitude, longitude]
    : POSICAO_INICIAL

  async function buscarEnderecoPelasCoordenadas(
    coordenadas: Coordenadas,
  ) {
    try {
      const parametros = new URLSearchParams({
        lat: coordenadas.latitude.toString(),
        lon: coordenadas.longitude.toString(),
        format: 'json',
        addressdetails: '1',
      })

      const resposta = await fetch(
        `https://nominatim.openstreetmap.org/reverse?${parametros.toString()}`,
        {
          headers: {
            Accept: 'application/json',
          },
        },
      )

      if (!resposta.ok) {
        throw new Error()
      }

      const resultado =
        (await resposta.json()) as ResultadoEndereco

      const enderecoEncontrado = resumirEndereco(
        resultado.address,
        resultado.display_name?.trim() ?? '',
      )

      if (enderecoEncontrado) {
        setEndereco(enderecoEncontrado)
        onAtualizarEndereco?.(enderecoEncontrado)
      } else {
        setErro(
          'A localização foi encontrada, mas o endereço não pôde ser identificado.',
        )
      }
    } catch {
      setErro(
        'A localização foi encontrada, mas não foi possível carregar o endereço.',
      )
    }
  }

  function usarLocalizacaoAtual() {
    setModo('atual')
    setErro('')

    if (!navigator.geolocation) {
      setErro(
        'Seu navegador não oferece suporte à localização.',
      )
      return
    }

    setObtendoLocalizacao(true)

    navigator.geolocation.getCurrentPosition(
      async (posicaoAtual) => {
        const novasCoordenadas = {
          latitude: Number(
            posicaoAtual.coords.latitude.toFixed(7),
          ),
          longitude: Number(
            posicaoAtual.coords.longitude.toFixed(7),
          ),
        }

        onSelecionar(novasCoordenadas)

        await buscarEnderecoPelasCoordenadas(
          novasCoordenadas,
        )

        setObtendoLocalizacao(false)
      },
      (erroLocalizacao) => {
        setObtendoLocalizacao(false)

        if (erroLocalizacao.code === 1) {
          setErro(
            'Você não permitiu o acesso à sua localização.',
          )
          return
        }

        if (erroLocalizacao.code === 2) {
          setErro(
            'Não foi possível identificar sua localização.',
          )
          return
        }

        setErro(
          'A localização demorou muito para responder.',
        )
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    )
  }

  async function buscarEndereco() {
    const enderecoLimpo = endereco.trim()

    if (!enderecoLimpo) {
      setErro(
        'Digite um endereço ou ponto de referência.',
      )
      return
    }

    setModo('endereco')
    setBuscando(true)
    setErro('')

    try {
      const parametros = new URLSearchParams({
        q: enderecoLimpo,
        format: 'json',
        limit: '1',
        countrycodes: 'br',
        addressdetails: '1',
      })

      const resposta = await fetch(
        `https://nominatim.openstreetmap.org/search?${parametros.toString()}`,
        {
          headers: {
            Accept: 'application/json',
          },
        },
      )

      if (!resposta.ok) {
        throw new Error()
      }

      const resultados =
        (await resposta.json()) as ResultadoLocal[]

      const resultado = resultados[0]

      if (!resultado) {
        setErro(
          'Não encontramos esse local. Tente informar rua, bairro e cidade.',
        )
        return
      }

      const novasCoordenadas = {
        latitude: Number(
          Number(resultado.lat).toFixed(7),
        ),
        longitude: Number(
          Number(resultado.lon).toFixed(7),
        ),
      }

      const enderecoResumido = resumirEndereco(
        resultado.address,
        resultado.display_name,
      )

      onSelecionar(novasCoordenadas)

      setEndereco(enderecoResumido)

      onAtualizarEndereco?.(enderecoResumido)
    } catch {
      setErro(
        'Não foi possível pesquisar o endereço agora.',
      )
    } finally {
      setBuscando(false)
    }
  }

  return (
    <div className="location-selector">
      <p className="location-question">
        Como deseja informar a localização?
      </p>

      <div className="location-options">
        <button
          type="button"
          className={
            modo === 'atual'
              ? 'location-option active'
              : 'location-option'
          }
          onClick={usarLocalizacaoAtual}
          disabled={obtendoLocalizacao}
        >
          {obtendoLocalizacao
            ? 'Obtendo localização...'
            : 'Usar minha localização atual'}
        </button>

        <button
          type="button"
          className={
            modo === 'endereco'
              ? 'location-option active'
              : 'location-option'
          }
          onClick={() => {
            setModo('endereco')
            setErro('')
          }}
        >
          Informar outro local
        </button>
      </div>

      {modo === 'endereco' && (
        <div className="location-search">
          <input
            type="text"
            value={endereco}
            onChange={(event) =>
              setEndereco(event.target.value)
            }
            placeholder="Ex.: Rua Getúlio Vargas, Nova Iguaçu"
          />

          <button
            type="button"
            onClick={buscarEndereco}
            disabled={buscando}
          >
            {buscando
              ? 'Buscando...'
              : 'Buscar local'}
          </button>
        </div>
      )}

      {endereco && possuiLocalizacao && (
        <div className="location-selected">
          <strong>Local selecionado:</strong>
          <p>{endereco}</p>
        </div>
      )}

      {erro && (
        <p className="form-error location-error">
          {erro}
        </p>
      )}

      {possuiLocalizacao && (
        <div className="pet-map-wrapper">
          <MapContainer
            center={posicao}
            zoom={16}
            className="pet-location-map"
            scrollWheelZoom
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Marker
              position={[latitude, longitude]}
            />

            <CentralizarMapa
              latitude={latitude}
              longitude={longitude}
            />
          </MapContainer>
        </div>
      )}
    </div>
  )
}