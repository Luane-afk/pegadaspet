import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Camera,
  Eye,
  Info,
  MapPin,
  MessageCircle,
  PawPrint,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { buscarAlerta } from "../services/api";

import type { AlertaPet as TipoAlertaPet } from "../types";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ?? "http://127.0.0.1:8000";

function obterUrlImagem(caminho?: string | null) {
  if (!caminho) {
    return "";
  }

  if (caminho.startsWith("http://") || caminho.startsWith("https://")) {
    return caminho;
  }

  return `${BACKEND_URL}${caminho}`;
}

function formatarData(data?: string | null) {
  if (!data) {
    return "Data não informada";
  }

  const dataConvertida = new Date(data);

  if (Number.isNaN(dataConvertida.getTime())) {
    return data;
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
  }).format(dataConvertida);
}

function formatarEspecie(especie?: string | null) {
  if (!especie) {
    return "Espécie não informada";
  }

  const especies: Record<string, string> = {
    cachorro: "Cachorro",
    gato: "Gato",
    ave: "Ave",
    outro: "Outro animal",
  };

  return (
    especies[especie.toLowerCase()] ??
    especie.charAt(0).toUpperCase() + especie.slice(1)
  );
}

function obterTituloTipo(tipo?: string) {
  if (tipo === "avistado") {
    return "Animal avistado";
  }

  return "Pet perdido";
}
function obterIdUsuarioLogado(): number | null {
  const usuario = localStorage.getItem(
    "pegadaspet_usuario",
  );

  if (!usuario) {
    return null;
  }

  try {
    const dados = JSON.parse(usuario) as {
      id?: number;
    };

    return typeof dados.id === "number"
      ? dados.id
      : null;
  } catch {
    return null;
  }
}

export default function AlertaPet() {
  const { id } = useParams();
  const navigate = useNavigate();
  const usuarioLogadoId = obterIdUsuarioLogado();

  const [alerta, setAlerta] = useState<TipoAlertaPet | null>(null);

  const [carregando, setCarregando] = useState(true);

  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarAlerta() {
      if (!id || Number.isNaN(Number(id))) {
        setErro("Alerta não encontrado.");
        setCarregando(false);
        return;
      }

      try {
        setCarregando(true);
        setErro("");

        const resposta = await buscarAlerta(Number(id));

        setAlerta(resposta);
      } catch (error) {
        setErro(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar o alerta.",
        );
      } finally {
        setCarregando(false);
      }
    }

    carregarAlerta();
  }, [id]);

  function informarAvistamento() {
    if (!alerta) {
      return;
    }

    const token = localStorage.getItem("pegadaspet_access");

    const rotaDestino = `/vi-pet-perdido/${alerta.id}`;

    if (!token) {
      localStorage.setItem("pegadaspet_redirecionar_apos_login", rotaDestino);

      navigate("/login", {
        state: {
          mensagem: "Entre na sua conta para informar onde este pet foi visto.",
        },
      });

      return;
    }

    navigate(rotaDestino);
  }

  if (carregando) {
    return (
      <section className="page container">
        <div className="alert-pet-loading">
          <PawPrint size={38} />

          <h1>Carregando alerta...</h1>

          <p>Estamos buscando as informações do animal.</p>
        </div>
      </section>
    );
  }

  if (erro || !alerta) {
    return (
      <section className="page container">
        <div className="alert-pet-error">
          <AlertTriangle size={42} />

          <h1>Alerta não encontrado</h1>

          <p>{erro || "Não foi possível encontrar este alerta."}</p>

          <Link to="/mapa" className="button button-primary">
            <ArrowLeft size={18} />
            Voltar ao mapa
          </Link>
        </div>
      </section>
    );
  }

  const pet = alerta.pet;
  const usuarioEhDono =
    usuarioLogadoId !== null && usuarioLogadoId === alerta.usuario_id;

  const imagemPrincipal = obterUrlImagem(pet.imagens?.[0]?.imagem);

  return (
    <section className="page container alert-pet-page">
      <Link to="/mapa" className="back-link">
        <ArrowLeft size={18} />
        Voltar ao mapa
      </Link>

      <div className="alert-pet-hero">
        <div className="alert-pet-image-area">
          {imagemPrincipal ? (
            <img
              src={imagemPrincipal}
              alt={`Foto de ${pet.nome || "pet perdido"}`}
              className="alert-pet-main-image"
            />
          ) : (
            <div className="alert-pet-no-image">
              <Camera size={48} />

              <span>Foto não disponível</span>
            </div>
          )}

          <span
            className={
              alerta.tipo === "avistado"
                ? "alert-pet-badge alert-pet-badge-sighted"
                : "alert-pet-badge alert-pet-badge-lost"
            }
          >
            <AlertTriangle size={16} />

            {obterTituloTipo(alerta.tipo)}
          </span>
        </div>

        <article className="alert-pet-content">
          <span className="eyebrow">Ajude este animal a voltar para casa</span>

          <h1>{pet.nome || "Pet sem nome"}</h1>

          <p className="alert-pet-subtitle">
            {formatarEspecie(pet.especie)}

            {pet.raca ? ` · ${pet.raca}` : ""}

            {pet.cor ? ` · ${pet.cor}` : ""}
          </p>

          <div className="alert-pet-location-card">
            <MapPin size={22} />

            <div>
              <small>Última localização informada</small>

              <strong>
                {alerta.localizacao ||
                  pet.localizacao ||
                  "Localização não informada"}
              </strong>
            </div>
          </div>

          <div className="alert-pet-info-grid">
            <div className="alert-pet-info-item">
              <CalendarDays size={20} />

              <div>
                <small>Data do registro</small>

                <strong>{formatarData(alerta.ocorrido_em)}</strong>
              </div>
            </div>

            <div className="alert-pet-info-item">
              <PawPrint size={20} />

              <div>
                <small>Situação</small>

                <strong>{obterTituloTipo(alerta.tipo)}</strong>
              </div>
            </div>
          </div>

          <div className="alert-pet-description">
            <h2>Sobre este alerta</h2>

            <p>
              {alerta.descricao ||
                pet.descricao ||
                "Nenhuma descrição foi informada."}
            </p>
          </div>

          <div className="alert-pet-safety">
            <ShieldCheck size={22} />

            <div>
              <strong>Ajude com segurança</strong>

              <p>
                Não persiga o animal e não tente segurá-lo caso ele esteja
                assustado ou agressivo. Informe a localização e os detalhes ao
                tutor.
              </p>
            </div>
          </div>

          {alerta.encerrado ? (
            <div className="alert-pet-closed">
              <Info size={20} />

              <div>
                <strong>Alerta encerrado</strong>

                <p>Este alerta não está mais recebendo novos avistamentos.</p>
              </div>
            </div>
          ) : usuarioEhDono ? (
            <div className="alert-pet-owner-notice">
              <ShieldCheck size={22} />

              <div>
                <strong>Este alerta foi publicado por você</strong>

                <p>
                  Apenas outros usuários podem enviar possíveis avistamentos
                  deste pet.
                </p>

                <Link
                  to={`/acompanhamento/${alerta.id}`}
                  className="button button-secondary"
                >
                  Acompanhar meu alerta
                </Link>
              </div>
            </div>
          ) : (
            <div className="alert-pet-actions">
              <button
                type="button"
                className="button button-primary button-full alert-pet-main-action"
                onClick={informarAvistamento}
              >
                <Eye size={20} />
                Você viu este pet?
              </button>

              <p>
                <MessageCircle size={16} />
                Envie a localização, uma foto e outras informações diretamente
                ao responsável.
              </p>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
