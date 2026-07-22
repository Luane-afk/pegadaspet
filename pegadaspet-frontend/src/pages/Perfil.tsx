import {
  BadgeCheck,
  BellRing,
  CalendarHeart,
  Camera,
  ChevronRight,
  CircleUserRound,
  Heart,
  LogOut,
  MapPinned,
  PawPrint,
  SearchCheck,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { type ChangeEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import ConfirmDeleteModal from "../pages/ConfirmDeleteModal";

import {
  atualizarFotoPerfil,
  consultarPerfil,
  excluirMinhaConta,
  listarMeusAlertas,
  listarMeusAlertasEncerrados,
  listarMeusMutiroes,
  realizarLogout,
  buscarQuantidadeInteresses,
  type ParticipacaoMutirao,
  type Usuario,
} from "../services/api";

import type { AlertaPet } from "../types";

function obterUsuarioLocal(): Usuario | null {
  const salvo = localStorage.getItem("pegadaspet_usuario");

  if (!salvo) {
    return null;
  }

  try {
    return JSON.parse(salvo) as Usuario;
  } catch {
    localStorage.removeItem("pegadaspet_usuario");

    return null;
  }
}

export default function Perfil() {
  const [usuario, setUsuario] = useState<Usuario | null>(obterUsuarioLocal);

  const [alertasAtivos, setAlertasAtivos] = useState<AlertaPet[]>([]);

  const [alertasEncerrados, setAlertasEncerrados] = useState<AlertaPet[]>([]);

  const [meusMutiroes, setMeusMutiroes] = useState<ParticipacaoMutirao[]>([]);

  const [quantidadeInteresses, setQuantidadeInteresses] = useState(0);
  const [carregando, setCarregando] = useState(true);

  const [saindo, setSaindo] = useState(false);

  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

  const [excluindoConta, setExcluindoConta] = useState(false);

  const [erroExclusao, setErroExclusao] = useState("");

  const [enviandoFoto, setEnviandoFoto] = useState(false);

  const [erroFoto, setErroFoto] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("pegadaspet_access");

    if (!token) {
      navigate("/login", {
        replace: true,
        state: {
          mensagem: "Entre na sua conta para acessar o perfil.",
        },
      });

      return;
    }

    const carregarQuantidadeInteresses = async () => {
      try {
        const resposta = await buscarQuantidadeInteresses(token);

        setQuantidadeInteresses(resposta.quantidade);
      } catch (erro) {
        console.error(erro);
      }
    };

    carregarQuantidadeInteresses();
    Promise.all([
      consultarPerfil(token),
      listarMeusAlertas(token),
      listarMeusAlertasEncerrados(token),
      listarMeusMutiroes(token),
    ])
      .then(([perfil, alertas, encerrados, mutiroes]) => {
        setUsuario(perfil);
        setAlertasAtivos(alertas);
        setAlertasEncerrados(encerrados);
        setMeusMutiroes(mutiroes);

        localStorage.setItem("pegadaspet_usuario", JSON.stringify(perfil));
      })
      .catch(() => {
        localStorage.removeItem("pegadaspet_access");

        localStorage.removeItem("pegadaspet_refresh");

        localStorage.removeItem("pegadaspet_usuario");

        navigate("/login", {
          replace: true,
          state: {
            mensagem: "Sua sessão expirou. Entre novamente para continuar.",
          },
        });
      })
      .finally(() => {
        setCarregando(false);
      });
  }, [navigate]);

  async function sair() {
    const token = localStorage.getItem("pegadaspet_access");

    setSaindo(true);

    try {
      if (token) {
        await realizarLogout(token);
      }
    } catch {
      // O logout local será feito mesmo
      // se o backend estiver indisponível.
    } finally {
      localStorage.removeItem("pegadaspet_access");

      localStorage.removeItem("pegadaspet_refresh");

      localStorage.removeItem("pegadaspet_usuario");

      setSaindo(false);

      navigate("/login", {
        replace: true,
        state: {
          mensagem: "Você saiu da sua conta.",
        },
      });
    }
  }

  async function excluirConta() {
    const token = localStorage.getItem("pegadaspet_access");

    if (!token) {
      navigate("/login", {
        replace: true,
        state: {
          mensagem: "Sua sessão expirou. Entre novamente para continuar.",
        },
      });

      return;
    }

    try {
      setExcluindoConta(true);
      setErroExclusao("");

      await excluirMinhaConta(token);

      localStorage.removeItem("pegadaspet_access");

      localStorage.removeItem("pegadaspet_refresh");

      localStorage.removeItem("pegadaspet_usuario");

      navigate("/", {
        replace: true,
        state: {
          mensagem: "Sua conta foi excluída com sucesso.",
        },
      });
    } catch (error) {
      setErroExclusao(
        error instanceof Error
          ? error.message
          : "Não foi possível excluir sua conta.",
      );
    } finally {
      setExcluindoConta(false);
    }
  }

  async function handleSelecionarFoto(event: ChangeEvent<HTMLInputElement>) {
    const arquivo = event.target.files?.[0];

    const token = localStorage.getItem("pegadaspet_access");

    if (!arquivo) {
      return;
    }

    if (!token) {
      navigate("/login", {
        replace: true,
        state: {
          mensagem: "Sua sessão expirou. Entre novamente para continuar.",
        },
      });

      return;
    }

    try {
      setEnviandoFoto(true);
      setErroFoto("");

      const usuarioAtualizado = await atualizarFotoPerfil(arquivo, token);

      setUsuario(usuarioAtualizado);

      localStorage.setItem(
        "pegadaspet_usuario",
        JSON.stringify(usuarioAtualizado),
      );
    } catch (error) {
      console.error("Erro ao atualizar foto:", error);

      setErroFoto(
        error instanceof Error
          ? error.message
          : "Não foi possível alterar a foto.",
      );
    } finally {
      setEnviandoFoto(false);

      event.target.value = "";
    }
  }

  if (carregando) {
    return (
      <section className="page container profile-page">
        <div className="profile-loading">
          <div className="loading-spinner"></div>
          <p>Carregando perfil...</p>
        </div>
      </section>
    );
  }

  if (!usuario) {
    return null;
  }

  return (
    <section className="page container profile-page">
      <div className="profile-header">
        <div className="profile-avatar-wrapper">
          <label
            className="profile-avatar"
            htmlFor="foto-perfil"
            aria-label="Alterar foto do perfil"
          >
            {usuario.foto ? (
              <img
                src={usuario.foto}
                alt="Foto do perfil"
                className="profile-avatar-image"
              />
            ) : (
              <CircleUserRound size={48} />
            )}

            <div className="profile-avatar-overlay">
              <Camera size={22} />

              <span>{enviandoFoto ? "Enviando..." : "Alterar foto"}</span>
            </div>
          </label>

          <input
            id="foto-perfil"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            disabled={enviandoFoto}
            onChange={handleSelecionarFoto}
          />

          {erroFoto && <p className="profile-photo-error">{erroFoto}</p>}
        </div>

        <div>
          <span className="eyebrow">Minha conta</span>

          <h1>Olá, {usuario.nome_usuario}</h1>

          <p className="profile-email">{usuario.email}</p>
        </div>

        <button
          className="button button-outline-dark profile-logout"
          onClick={sair}
          disabled={saindo}
          type="button"
        >
          <LogOut size={18} />

          {saindo ? "Saindo..." : "Sair"}
        </button>
      </div>

      <div className="profile-summary-grid">
        <article className="profile-summary-card">
          <div className="summary-icon">
            <PawPrint size={20} />
          </div>
          <div>
            <strong>
              {alertasAtivos.length}{" "}
              {alertasAtivos.length === 1 ? "alerta ativo" : "alertas ativos"}
            </strong>

            <span>Acompanhe as atualizações sobre seu pet.</span>
          </div>
        </article>

        <article className="profile-summary-card">
          <div
            className="summary-icon"
            style={{
              background: "#fde7f3",
              color: "#ec4899",
            }}
          >
            <Heart size={20} fill="currentColor" />
          </div>

          <div>
            <strong>
              {quantidadeInteresses}{" "}
              {quantidadeInteresses === 1
                ? "interesse recebido"
                : "interesses recebidos"}
            </strong>

            <span>Pessoas interessadas em adotar os seus pets.</span>
          </div>
        </article>

        <article className="profile-summary-card">
          <div className="summary-icon">
            <CalendarHeart size={20} />
          </div>
          <div>
            <strong>
              {meusMutiroes.length}{" "}
              {meusMutiroes.length === 1
                ? "mutirão inscrito"
                : "mutirões inscritos"}
            </strong>

            <span>
              {meusMutiroes.length > 0
                ? "Veja os mutirões em que você está participando."
                : "Você ainda não participa de nenhum mutirão."}
            </span>
          </div>
        </article>

        <article className="profile-summary-card">
          <div className="summary-icon">
            <BellRing size={20} />
          </div>
          <div>
            <strong>
              {alertasAtivos.length}{" "}
              {alertasAtivos.length === 1
                ? "alerta acompanhado"
                : "alertas acompanhados"}
            </strong>

            <span>Consulte as informações mais recentes dos seus alertas.</span>
          </div>
        </article>
      </div>

      <div className="profile-actions-grid">
        <Link to="/mutiroes" className="profile-action-card">
          <span className="profile-action-icon">
            <MapPinned />
          </span>

          <div>
            <small>Mobilização local</small>

            <h2>Participar de mutirão</h2>

            <p>
              Encontre castração, vacinação e ações de busca próximas de você.
            </p>
          </div>

          <ChevronRight className="action-arrow" />
        </Link>

        <Link
          to="/adocao/novo"
          className="profile-action-card profile-action-adoption"
        >
          <span className="profile-action-icon">
            <Heart />
          </span>

          <div>
            <small>Adoção responsável</small>

            <h2>Colocar pet para adoção</h2>

            <p>
              Cadastre as informações, características e fotos do pet que está
              procurando uma nova família.
            </p>
          </div>

          <ChevronRight className="action-arrow" />
        </Link>

        <Link
          to="/perdi-meu-pet"
          className="profile-action-card profile-action-alert"
        >
          <span className="profile-action-icon">
            <PawPrint />
          </span>

          <div>
            <small>Alerta pet</small>

            <h2>Perdi meu pet</h2>

            <p>Cadastre detalhes, última localização e até três imagens.</p>
          </div>

          <ChevronRight className="action-arrow" />
        </Link>

        <Link to="/meus-alertas" className="profile-action-card">
          <span className="profile-action-icon">
            <SearchCheck />
          </span>

          <div>
            <small>Acompanhamento</small>

            <h2>Ver atualizações</h2>

            <p>
              {alertasAtivos.length > 0
                ? `Você possui ${alertasAtivos.length} ${
                    alertasAtivos.length === 1
                      ? "alerta ativo"
                      : "alertas ativos"
                  }. Escolha qual deseja acompanhar.`
                : "Você ainda não possui alertas ativos."}
            </p>
          </div>

          <ChevronRight className="action-arrow" />
        </Link>
      </div>

      <section className="profile-status-section">
        <div className="section-header">
          <div className="section-header-icon">
            <CalendarHeart size={20} />
          </div>
          <div>
            <span className="eyebrow">Mobilização local</span>

            <h2>Meus mutirões</h2>

            <p>Acompanhe as ações em que você está participando.</p>
          </div>
        </div>

        {meusMutiroes.length === 0 ? (
          <div className="empty-state-mini">
            <p>Você ainda não participa de nenhum mutirão.</p>
          </div>
        ) : (
          <div className="status-action-grid">
            {meusMutiroes.map((participacao) => {
              const mutirao = participacao.mutirao_detalhes;

              return (
                <Link
                  key={participacao.id}
                  to="/mutiroes"
                  className="status-action-button"
                >
                  <CalendarHeart size={18} />

                  <span>
                    <strong>{mutirao.titulo}</strong>

                    <small>
                      {new Intl.DateTimeFormat("pt-BR", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                        timeZone: "UTC",
                      }).format(new Date(`${mutirao.data}T00:00:00`))}
                    </small>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="profile-status-section">
        <div className="section-header">
          <div className="section-header-icon">
            <BadgeCheck size={20} />
          </div>
          <div>
            <span className="eyebrow">Histórico das ações</span>

            <h2>Status concluídos</h2>

            <p>Veja as ações que já foram concluídas na sua conta.</p>
          </div>
        </div>

        {alertasEncerrados.length === 0 ? (
          <div className="empty-state-mini">
            <p>Você ainda não possui ações concluídas.</p>
          </div>
        ) : (
          <div className="status-action-grid">
            {alertasEncerrados.map((alerta) => (
              <article
                key={alerta.id}
                className="status-action-button status-action-success"
              >
                <BadgeCheck size={18} />

                <span>
                  <strong>Pet encontrado</strong>

                  <small>
                    {alerta.pet.nome || "Seu pet"} foi marcado como encontrado.
                  </small>
                </span>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="profile-status-section profile-danger-section">
        <div className="profile-danger-heading">
          <span className="profile-danger-icon">
            <TriangleAlert size={22} />
          </span>

          <div>
            <span className="eyebrow">Gerenciamento da conta</span>

            <h3>Excluir conta permanentemente</h3>

            <p>
              Exclua permanentemente sua conta e todas as informações vinculadas
              a ela.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="button profile-delete-account"
          onClick={() => {
            setErroExclusao("");
            setConfirmandoExclusao(true);
          }}
        >
          <Trash2 size={18} />
          Excluir minha conta
        </button>
      </section>

      <ConfirmDeleteModal
        aberto={confirmandoExclusao}
        titulo="Excluir conta"
        descricao="Tem certeza que deseja excluir sua conta? Ao confirmar, serão removidos permanentemente:"
        itens={[
          "Pets cadastrados e suas fotos",
          "Alertas e atualizações",
          "Interesses de adoção",
          "Mutirões criados",
          "Participações em mutirões",
          "Demais informações vinculadas à conta",
        ]}
        textoConfirmar="Excluir conta"
        carregando={excluindoConta}
        erro={erroExclusao}
        aoCancelar={() => {
          if (!excluindoConta) {
            setConfirmandoExclusao(false);

            setErroExclusao("");
          }
        }}
        aoConfirmar={excluirConta}
      />
    </section>
  );
}
