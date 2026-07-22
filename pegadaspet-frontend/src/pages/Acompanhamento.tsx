import {
  BadgeCheck,
  BellRing,
  CalendarHeart,
  CheckCircle2,
  MapPin,
  MessageCircle,
  PawPrint,
} from "lucide-react";
import L from "leaflet";
import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  Polyline,
  TileLayer,
  useMap,
} from "react-leaflet";
import { useNavigate, useParams } from "react-router-dom";

import EditAlertModal from "../components/EditAlertModal";
import SectionTitle from "../components/SectionTitle";
import { buscarAlerta, encerrarAlerta } from "../services/api";

import type { AlertaPet, AtualizacaoAlerta, Pet } from "../types";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ?? "http://127.0.0.1:8000";

function obterUrlImagem(imagem?: string) {
  if (!imagem) {
    return null;
  }

  if (imagem.startsWith("http://") || imagem.startsWith("https://")) {
    return imagem;
  }

  return `${BACKEND_URL}${imagem}`;
}

function converterCoordenada(coordenada: number | string | null | undefined) {
  if (coordenada === null || coordenada === undefined || coordenada === "") {
    return null;
  }

  const valor = Number(coordenada);

  return Number.isFinite(valor) ? valor : null;
}

function protegerHtml(valor: string) {
  return valor
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatarDataHora(data: string) {
  const dataConvertida = new Date(data);

  if (Number.isNaN(dataConvertida.getTime())) {
    return data;
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(dataConvertida);
}

function resumirEndereco(endereco?: string | null) {
  if (!endereco) {
    return "Não informado";
  }

  const partes = endereco
    .split(",")
    .map((parte) => parte.trim())
    .filter(Boolean);

  const partesSemRegiaoCep = partes.filter((parte) => {
    const ehCep = /^\d{5}-?\d{3}$/.test(parte);
    const ehRegiao = parte.toLowerCase().includes("região");

    return !ehCep && !ehRegiao;
  });

  const partesUnicas = partesSemRegiaoCep.filter(
    (parte, indice, lista) =>
      lista.findIndex((item) => item.toLowerCase() === parte.toLowerCase()) ===
      indice,
  );

  return partesUnicas.slice(0, 5).join(", ");
}

function criarIconePet(
  imagem: string | null,
  nomePet: string,
  maisRecente: boolean,
) {
  const conteudo = imagem
    ? `
      <img
        src="${protegerHtml(imagem)}"
        alt="Foto de ${protegerHtml(nomePet)}"
      />
    `
    : `
      <div class="tracking-pet-marker-placeholder">
        🐾
      </div>
    `;

  const classeRecente = maisRecente
    ? "tracking-pet-marker-latest"
    : "tracking-pet-marker-old";

  const tamanho = maisRecente ? 74 : 58;
  const altura = maisRecente ? 86 : 70;

  return L.divIcon({
    className: "tracking-pet-marker-wrapper",
    html: `
      <div class="tracking-pet-marker ${classeRecente}">
        <div class="tracking-pet-marker-photo">
          ${conteudo}
        </div>

        <span class="tracking-pet-marker-arrow"></span>
      </div>
    `,
    iconSize: [tamanho, altura],
    iconAnchor: [tamanho / 2, altura - 4],
    popupAnchor: [0, -(altura - 8)],
  });
}

type PontoMapa = {
  id: string;
  latitude: number;
  longitude: number;
};

type AjustarMapaProps = {
  pontos: PontoMapa[];
};

function AjustarMapa({ pontos }: AjustarMapaProps) {
  const mapa = useMap();

  useEffect(() => {
    if (pontos.length === 0) {
      return;
    }

    if (pontos.length === 1) {
      mapa.setView([pontos[0].latitude, pontos[0].longitude], 16);

      return;
    }

    const limites = L.latLngBounds(
      pontos.map((ponto) => [ponto.latitude, ponto.longitude]),
    );

    mapa.fitBounds(limites, {
      padding: [60, 60],
      maxZoom: 16,
    });
  }, [mapa, pontos]);

  return null;
}

type MapaAcompanhamentoProps = {
  alerta: AlertaPet;
  pet: Pet;
  imagemPet: string | null;
};

function MapaAcompanhamento({
  alerta,
  pet,
  imagemPet,
}: MapaAcompanhamentoProps) {
  const latitudeInicial = converterCoordenada(alerta.latitude);
  const longitudeInicial = converterCoordenada(alerta.longitude);

  const atualizacoesComLocalizacao = useMemo(
    () =>
      alerta.atualizacoes
        .map((atualizacao) => ({
          atualizacao,
          latitude: converterCoordenada(atualizacao.latitude),
          longitude: converterCoordenada(atualizacao.longitude),
        }))
        .filter(
          (
            item,
          ): item is {
            atualizacao: AtualizacaoAlerta;
            latitude: number;
            longitude: number;
          } => item.latitude !== null && item.longitude !== null,
        ),
    [alerta.atualizacoes],
  );

  const ultimaAtualizacaoComLocalizacao =
    atualizacoesComLocalizacao.length > 0
      ? atualizacoesComLocalizacao[atualizacoesComLocalizacao.length - 1]
      : null;

  const pontosMapa = useMemo(() => {
    const pontos: PontoMapa[] = [];

    if (latitudeInicial !== null && longitudeInicial !== null) {
      pontos.push({
        id: "local-inicial",
        latitude: latitudeInicial,
        longitude: longitudeInicial,
      });
    }

    atualizacoesComLocalizacao.forEach(
      ({ atualizacao, latitude, longitude }) => {
        pontos.push({
          id: `atualizacao-${atualizacao.id}`,
          latitude,
          longitude,
        });
      },
    );

    return pontos;
  }, [latitudeInicial, longitudeInicial, atualizacoesComLocalizacao]);

  const rota = pontosMapa.map((ponto): [number, number] => [
    ponto.latitude,
    ponto.longitude,
  ]);

  const iconeInicial = useMemo(
    () =>
      criarIconePet(
        imagemPet,
        pet.nome || "Pet desaparecido",
        atualizacoesComLocalizacao.length === 0,
      ),
    [imagemPet, pet.nome, atualizacoesComLocalizacao.length],
  );

  if (pontosMapa.length === 0) {
    return (
      <div className="tracking-map tracking-map-empty">
        <MapPin size={34} />

        <strong>Localização não disponível</strong>

        <p>Este alerta ainda não possui coordenadas cadastradas.</p>
      </div>
    );
  }

  const pontoCentral = ultimaAtualizacaoComLocalizacao ?? pontosMapa[0];

  return (
    <div className="tracking-map">
      <MapContainer
        className="tracking-leaflet-map"
        center={[pontoCentral.latitude, pontoCentral.longitude]}
        zoom={16}
        scrollWheelZoom
      >
        <AjustarMapa pontos={pontosMapa} />

        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {rota.length > 1 && (
          <Polyline
            positions={rota}
            pathOptions={{
              color: "#2563eb",
              weight: 2,
              opacity: 0.8,
            }}
          />
        )}

        {latitudeInicial !== null && longitudeInicial !== null && (
          <Marker
            position={[latitudeInicial, longitudeInicial]}
            icon={iconeInicial}
          >
            <Popup>
              <div className="tracking-map-popup">
                <strong>Local onde {pet.nome || "o pet"} desapareceu</strong>

                <span>{resumirEndereco(alerta.localizacao)}</span>

                <small>Ponto inicial informado pelo tutor.</small>
              </div>
            </Popup>
          </Marker>
        )}

        {atualizacoesComLocalizacao.map(
          ({ atualizacao, latitude, longitude }) => {
            const maisRecente =
              atualizacao.id ===
              ultimaAtualizacaoComLocalizacao?.atualizacao.id;

            const iconeAtualizacao = criarIconePet(
              imagemPet,
              pet.nome || "Pet desaparecido",
              maisRecente,
            );

            return (
              <Marker
                key={atualizacao.id}
                position={[latitude, longitude]}
                icon={iconeAtualizacao}
              >
                <Popup>
                  <div className="tracking-map-popup">
                    <strong>
                      {maisRecente
                        ? "Avistamento mais recente"
                        : "Possível avistamento"}
                    </strong>

                    <span>{resumirEndereco(atualizacao.localizacao)}</span>

                    <p>{atualizacao.mensagem}</p>

                    <small>Informado por {atualizacao.autor_nome}</small>

                    <small>{formatarDataHora(atualizacao.criada_em)}</small>
                  </div>
                </Popup>
              </Marker>
            );
          },
        )}
      </MapContainer>

      <div className="tracking-map-legend">
        <span className="tracking-map-legend-photo">
          {imagemPet ? (
            <img
              src={imagemPet}
              alt={`Foto de ${pet.nome || "pet desaparecido"}`}
            />
          ) : (
            <PawPrint size={16} />
          )}
        </span>

        <div>
          <strong>
            {ultimaAtualizacaoComLocalizacao
              ? "Último possível avistamento"
              : "Local inicial do alerta"}
          </strong>

          <small>
            {ultimaAtualizacaoComLocalizacao
              ? formatarDataHora(
                  ultimaAtualizacaoComLocalizacao.atualizacao.criada_em,
                )
              : "Informado pelo tutor"}
          </small>
        </div>
      </div>
    </div>
  );
}

export default function Acompanhamento() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [alerta, setAlerta] = useState<AlertaPet | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [modalEdicaoAberto, setModalEdicaoAberto] = useState(false);
  const [confirmandoEncontrado, setConfirmandoEncontrado] = useState(false);
  const [encerrandoAlerta, setEncerrandoAlerta] = useState(false);

  useEffect(() => {
    async function carregarAlerta() {
      if (!id) {
        setErro("Não foi possível identificar o alerta.");
        setCarregando(false);
        return;
      }

      const alertaId = Number(id);

      if (!Number.isInteger(alertaId)) {
        setErro("O identificador do alerta é inválido.");
        setCarregando(false);
        return;
      }

      try {
        setErro("");

        const alertaEncontrado = await buscarAlerta(alertaId);

        setAlerta(alertaEncontrado);
      } catch (error) {
        setErro(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar o acompanhamento.",
        );
      } finally {
        setCarregando(false);
      }
    }

    carregarAlerta();
  }, [id]);

  if (carregando) {
    return (
      <section className="page container">
        <p>Carregando acompanhamento...</p>
      </section>
    );
  }

  if (erro || !alerta) {
    return (
      <section className="page container">
        <p className="form-error">{erro || "Alerta não encontrado."}</p>
      </section>
    );
  }

  const pet = alerta.pet;

  const imagemPrincipal = obterUrlImagem(pet.imagens?.[0]?.imagem);

  const token =
    localStorage.getItem("pegadaspet_access") ??
    localStorage.getItem("access") ??
    localStorage.getItem("accessToken") ??
    localStorage.getItem("access_token") ??
    "";

  const atualizacoesOrdenadas = [...alerta.atualizacoes].sort(
    (a, b) => new Date(b.criada_em).getTime() - new Date(a.criada_em).getTime(),
  );

  async function marcarComoEncontrado() {
    const alertaAtual = alerta;

    if (!alertaAtual || !token) {
      setErro("Sua sessão expirou. Faça login novamente.");
      return;
    }

    try {
      setEncerrandoAlerta(true);
      setErro("");

      await encerrarAlerta(alertaAtual.id, token);

      setConfirmandoEncontrado(false);

      navigate("/perfil", {
        replace: true,
        state: {
          mensagem: `${alertaAtual.pet.nome || "O pet"} foi marcado como encontrado.`,
        },
      });
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível encerrar o alerta.",
      );
    } finally {
      setEncerrandoAlerta(false);
    }
  }

  return (
    <section className="page container">
      <SectionTitle
        eyebrow="Acompanhamento"
        title={`Atualizações sobre ${pet.nome || "seu pet"}`}
        description="Veja pistas enviadas pela comunidade e possíveis avistamentos registrados no mapa."
      />

      <div className="tracking-layout">
        <div className="tracking-main">
          <article className="active-alert-card">
            <div className="active-alert-photo">
              {imagemPrincipal ? (
                <img
                  src={imagemPrincipal}
                  alt={`Foto de ${pet.nome || "pet desaparecido"}`}
                />
              ) : (
                <PawPrint size={46} />
              )}
            </div>

            <div>
              <span className="status-live">
                <span />
                {alerta.encerrado ? "Alerta encerrado" : "Alerta ativo"}
              </span>

              <h2>{pet.nome || "Pet desaparecido"}</h2>

              <p className="tracking-alert-description">
                {alerta.descricao || "Nenhuma descrição informada."}
              </p>

              <p>
                <MapPin size={16} />

                <span>
                  Local inicial: {resumirEndereco(alerta.localizacao)}
                </span>
              </p>
            </div>

            <div className="tracking-alert-actions">
              <button
                className="button button-outline"
                type="button"
                onClick={() => {
                  if (!token) {
                    setErro(
                      "Sua sessão expirou. Faça login novamente para editar o alerta.",
                    );
                    return;
                  }

                  setModalEdicaoAberto(true);
                }}
              >
                Editar alerta
              </button>

              <button
                className="button button-found"
                type="button"
                onClick={() => setConfirmandoEncontrado(true)}
              >
                <BadgeCheck size={18} />
                Marcar como encontrado
              </button>
            </div>
          </article>

          {confirmandoEncontrado && (
            <section className="found-confirmation">
              <div>
                <BadgeCheck size={28} />

                <div>
                  <h3>Confirmar pet encontrado</h3>

                  <p>
                    Tem certeza de que deseja marcar{" "}
                    <strong>{pet.nome || "este pet"}</strong> como encontrado?
                  </p>

                  <small>
                    O alerta será encerrado e deixará de aparecer para a
                    comunidade.
                  </small>
                </div>
              </div>

              <div className="found-confirmation-actions">
                <button
                  className="button button-outline"
                  type="button"
                  disabled={encerrandoAlerta}
                  onClick={() => setConfirmandoEncontrado(false)}
                >
                  Cancelar
                </button>

                <button
                  className="button button-found"
                  type="button"
                  disabled={encerrandoAlerta}
                  onClick={marcarComoEncontrado}
                >
                  {encerrandoAlerta ? "Confirmando..." : "Sim, pet encontrado"}
                </button>
              </div>
            </section>
          )}

          <div className="tracking-feed-heading">
            <h2>Feed de atualizações</h2>

            <span>
              <BellRing size={17} />
              {alerta.atualizacoes.length}{" "}
              {alerta.atualizacoes.length === 1
                ? "atualização"
                : "atualizações"}
            </span>
          </div>

          <div className="tracking-feed">
            {atualizacoesOrdenadas.length > 0 ? (
              atualizacoesOrdenadas.map((atualizacao) => (
                <article className="tracking-update" key={atualizacao.id}>
                  <span className="tracking-dot">
                    <MessageCircle size={18} />
                  </span>

                  <div>
                    <small>{formatarDataHora(atualizacao.criada_em)}</small>

                    <h3>
                      {atualizacao.localizacao
                        ? "Possível avistamento registrado"
                        : "Nova atualização do alerta"}
                    </h3>

                    <p>{atualizacao.mensagem}</p>

                    {atualizacao.localizacao && (
                      <p>
                        <MapPin size={15} />

                        <span>{resumirEndereco(atualizacao.localizacao)}</span>
                      </p>
                    )}

                    <strong>Enviado por {atualizacao.autor_nome}</strong>
                  </div>
                </article>
              ))
            ) : (
              <article className="tracking-update">
                <span className="tracking-dot">
                  <MessageCircle size={18} />
                </span>

                <div>
                  <h3>Nenhuma atualização registrada</h3>

                  <p>
                    Quando alguém enviar uma pista ou possível avistamento, ela
                    aparecerá aqui.
                  </p>
                </div>
              </article>
            )}
          </div>
        </div>

        <aside className="tracking-sidebar">
          <MapaAcompanhamento
            alerta={alerta}
            pet={pet}
            imagemPet={imagemPrincipal}
          />

          <article className="mutirao-progress-card">
            <div className="profile-action-icon">
              <CalendarHeart />
            </div>

            <div>
              <small>Busca comunitária</small>
              <h3>Acompanhamento de {pet.nome || "pet desaparecido"}</h3>

              <p>
                {alerta.atualizacoes.length}{" "}
                {alerta.atualizacoes.length === 1
                  ? "informação recebida"
                  : "informações recebidas"}
              </p>

              <span className="progress-label">
                <CheckCircle2 size={15} />
                Alerta acompanhado pela comunidade
              </span>
            </div>
          </article>
        </aside>
      </div>

      <EditAlertModal
        aberto={modalEdicaoAberto}
        alerta={alerta}
        token={token}
        aoFechar={() => setModalEdicaoAberto(false)}
        aoSalvar={(alertaAtualizado) => {
          setAlerta(alertaAtualizado);
        }}
      />
    </section>
  );
}