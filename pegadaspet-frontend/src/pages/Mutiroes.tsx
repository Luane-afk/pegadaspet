import {
  CalendarDays,
  Clock3,
  LocateFixed,
  MapPin,
  UsersRound,
} from "lucide-react";
import { useEffect, useState } from "react";

import SectionTitle from "../components/SectionTitle";
import {
  cancelarParticipacaoMutirao,
  listarMutiroes,
  participarMutirao,
} from "../services/api";
import type { Mutirao } from "../types";

function formatarData(data: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${data}T00:00:00`));
}

function formatarHorario(horario: string) {
  return horario.slice(0, 5);
}

export default function Mutiroes() {
  const [mutiroes, setMutiroes] = useState<Mutirao[]>([]);

  const [carregando, setCarregando] = useState(true);

  const [erro, setErro] = useState("");

  const [localizando, setLocalizando] = useState(false);

  const [processandoId, setProcessandoId] = useState<number | null>(null);

  useEffect(() => {
    carregarMutiroes();
  }, []);

  async function carregarMutiroes() {
    try {
      setCarregando(true);
      setErro("");

      const token = localStorage.getItem("pegadaspet_access");

      const resposta = await listarMutiroes(token ?? undefined);

      setMutiroes(resposta);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar os mutirões.",
      );
    } finally {
      setCarregando(false);
    }
  }

  function usarLocalizacao() {
    if (!navigator.geolocation) {
      setErro("Seu navegador não permite acessar a localização.");
      return;
    }

    setLocalizando(true);
    setErro("");

    navigator.geolocation.getCurrentPosition(
      () => {
        setLocalizando(false);
      },
      () => {
        setLocalizando(false);
        setErro("Não foi possível obter sua localização.");
      },
    );
  }

  async function alterarParticipacao(mutirao: Mutirao) {
    const token = localStorage.getItem("pegadaspet_access");

    if (!token) {
      setErro("Faça login para participar de um mutirão.");
      return;
    }

    if (
      mutirao.usuario_participando &&
      !window.confirm("Deseja cancelar sua participação neste mutirão?")
    ) {
      return;
    }

    try {
      setProcessandoId(mutirao.id);
      setErro("");

      const resposta = mutirao.usuario_participando
        ? await cancelarParticipacaoMutirao(mutirao.id, token)
        : await participarMutirao(mutirao.id, token);

      setMutiroes((atuais) =>
        atuais.map((item) =>
          item.id === mutirao.id ? resposta.mutirao : item,
        ),
      );
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível alterar sua participação.",
      );
    } finally {
      setProcessandoId(null);
    }
  }

  return (
    <section className="page container">
      <SectionTitle
        eyebrow="Mutirões próximos"
        title="Participe de uma ação perto de você"
        description="Encontre ações de vacinação, castração, resgate e busca comunitária."
      />

      <div className="location-permission-card">
        <div className="profile-action-icon">
          <LocateFixed />
        </div>

        <div>
          <strong>Encontrar pela minha localização</strong>

          <p>A localização será usada apenas para mostrar ações próximas.</p>
        </div>

        <button
          className="button button-primary"
          onClick={usarLocalizacao}
          disabled={localizando}
        >
          {localizando ? "Localizando..." : "Usar localização"}
        </button>
      </div>

      {erro && <p className="form-error">{erro}</p>}

      {carregando && <p>Carregando mutirões...</p>}

      {!carregando && mutiroes.length === 0 && (
        <div className="empty-state">
          <h2>Nenhum mutirão disponível</h2>

          <p>Ainda não existem mutirões cadastrados.</p>
        </div>
      )}

      {!carregando && mutiroes.length > 0 && (
        <div className="mutirao-grid">
          {mutiroes.map((mutirao) => {
            const processando = processandoId === mutirao.id;

            return (
              <article className="mutirao-card" key={mutirao.id}>
                <div className="mutirao-topline">
                  <span>{mutirao.quantidade_participantes} participantes</span>

                  <UsersRound size={19} />
                </div>

                <h2>{mutirao.titulo}</h2>

                <p className="mutirao-info">
                  <MapPin size={17} />

                  {mutirao.endereco}
                </p>

                <p className="mutirao-info">
                  <CalendarDays size={17} />

                  {formatarData(mutirao.data)}
                </p>

                <p className="mutirao-info">
                  <Clock3 size={17} />
                  {formatarHorario(mutirao.horario_inicio)} às{" "}
                  {formatarHorario(mutirao.horario_fim)}
                </p>

                <p>{mutirao.descricao}</p>

                <div className="mutirao-footer">
                  <span>{mutirao.vagas_disponiveis} vagas disponíveis</span>

                  <button
                    className={
                      mutirao.usuario_participando
                        ? "button button-outline"
                        : "button button-primary"
                    }
                    onClick={() => alterarParticipacao(mutirao)}
                    disabled={
                      processando ||
                      (!mutirao.usuario_participando &&
                        mutirao.vagas_disponiveis <= 0)
                    }
                  >
                    {processando
                      ? "Aguarde..."
                      : mutirao.usuario_participando
                        ? "✓ Participando"
                        : mutirao.vagas_disponiveis <= 0
                          ? "Sem vagas"
                          : "Quero participar"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
