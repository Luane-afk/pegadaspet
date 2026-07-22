import {
  CheckCircle2,
  HandCoins,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Search,
  Filter,
  X,
  TrendingUp,
  Calendar,
  Users,
  Heart,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useMemo } from "react";

import SectionTitle from "../components/SectionTitle";

// BACKEND: substituir a lista fixa por GET /api/doacoes/?status=ativa.
// Renderizar somente campanhas vinculadas a animais e aceitar localização nula.
const campanhas = [
  {
    nome: "Mimi",
    imagem: "/pets/gato-tigrado.jpeg",
    objetivo: "Tratamento veterinário",
    valor: "R$ 2.350 de R$ 4.000",
    percentual: "59",
    local: "Nova Iguaçu — RJ",
    doadores: 34,
    diasRestantes: 12,
  },
  {
    nome: "Nino",
    imagem: "/pets/gato-preto.jpeg",
    objetivo: "Cirurgia e recuperação",
    valor: "R$ 1.780 de R$ 2.500",
    percentual: "71",
    local: null,
    doadores: 28,
    diasRestantes: 8,
  },
  {
    nome: "Lua",
    imagem: "/pets/gato-branco.jpeg",
    objetivo: "Exames e medicamentos",
    valor: "R$ 920 de R$ 1.800",
    percentual: "51",
    local: "Mesquita — RJ",
    doadores: 19,
    diasRestantes: 15,
  },
  {
    nome: "Bento",
    imagem: "/pets/bulldog.jpeg",
    objetivo: "Fisioterapia e cuidados",
    valor: "R$ 3.100 de R$ 5.000",
    percentual: "62",
    local: "Rio de Janeiro — RJ",
    doadores: 42,
    diasRestantes: 6,
  },
  {
    nome: "Thor",
    imagem: "/pets/cachorro-preto.jpeg",
    objetivo: "Tratamento de emergência",
    valor: "R$ 4.450 de R$ 7.000",
    percentual: "64",
    local: null,
    doadores: 51,
    diasRestantes: 4,
  },
  {
    nome: "Pingo",
    imagem: "/pets/chihuahua.jpeg",
    objetivo: "Vacinas e alimentação",
    valor: "R$ 780 de R$ 1.200",
    percentual: "65",
    local: "Duque de Caxias — RJ",
    doadores: 15,
    diasRestantes: 20,
  },
];

export default function Doar() {
  const navigate = useNavigate();
  const [busca, setBusca] = useState("");
  const [filtroLocalizacao, setFiltroLocalizacao] = useState<string>("todos");
  const [mostrarFiltros, setMostrarFiltros] = useState(false);

  const campanhasFiltradas = useMemo(() => {
    const termo = busca
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

    return campanhas.filter((campanha) => {
      // Filtro por localização
      if (filtroLocalizacao === "com-local") {
        if (!campanha.local) return false;
      } else if (filtroLocalizacao === "sem-local") {
        if (campanha.local) return false;
      }

      // Filtro por busca
      if (!termo) return true;

      const dadosCampanha = [
        campanha.nome,
        campanha.objetivo,
        campanha.local || "",
      ]
        .join(" ")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

      return dadosCampanha.includes(termo);
    });
  }, [busca, filtroLocalizacao]);

  function limparFiltros() {
    setFiltroLocalizacao("todos");
    setBusca("");
    setMostrarFiltros(false);
  }

  function getStatusClass(percentual: number) {
    if (percentual >= 75) return "status-high";
    if (percentual >= 50) return "status-medium";
    return "status-low";
  }

  return (
    <section className="page container donation-page">
      <SectionTitle
        eyebrow="Doar com segurança"
        title="Ajude animais que precisam de cuidado agora"
        description="Aqui aparecem apenas pets com campanhas de doação ativas, com localização quando ela estiver disponível."
      />

      <div className="trust-row">
        <div className="trust-item">
          <ShieldCheck size={24} />
          <span>
            <strong>Perfis verificados</strong>
            <small>Validação dos responsáveis</small>
          </span>
        </div>

        <div className="trust-item">
          <LockKeyhole size={24} />
          <span>
            <strong>Pagamento protegido</strong>
            <small>Integração futura com Pix</small>
          </span>
        </div>

        <div className="trust-item">
          <CheckCircle2 size={24} />
          <span>
            <strong>Prestação de contas</strong>
            <small>Atualizações das campanhas</small>
          </span>
        </div>
      </div>

      <div className="donation-toolbar">
        <div className="search-box grow">
          <Search size={18} className="search-icon" />
          <input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por nome, objetivo ou localização"
            className="search-input"
          />
          {busca && (
            <button
              className="clear-search"
              onClick={() => setBusca("")}
              aria-label="Limpar busca"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          className={`button filter-toggle ${mostrarFiltros ? "active" : ""}`}
          type="button"
          onClick={() => setMostrarFiltros(!mostrarFiltros)}
        >
          <Filter size={18} />
          Filtros
          {filtroLocalizacao !== "todos" && (
            <span className="filter-badge">1</span>
          )}
        </button>
      </div>

      {mostrarFiltros && (
        <div className="filter-panel">
          <div className="filter-panel-header">
            <span className="filter-panel-title">Filtrar por localização</span>
            <button className="filter-clear" onClick={limparFiltros}>
              Limpar filtros
            </button>
          </div>

          <div className="filter-options">
            <button
              className={`filter-chip ${filtroLocalizacao === "todos" ? "active" : ""}`}
              onClick={() => setFiltroLocalizacao("todos")}
            >
              Todos
            </button>
            <button
              className={`filter-chip ${filtroLocalizacao === "com-local" ? "active" : ""}`}
              onClick={() => setFiltroLocalizacao("com-local")}
            >
              <MapPin size={14} />
              Com localização
            </button>
            <button
              className={`filter-chip ${filtroLocalizacao === "sem-local" ? "active" : ""}`}
              onClick={() => setFiltroLocalizacao("sem-local")}
            >
              <LockKeyhole size={14} />
              Sem localização
            </button>
          </div>
        </div>
      )}

      <div className="donation-stats">
        <div className="stat-item">
          <Heart size={18} />
          <span>
            <strong>{2000 + campanhas.length}</strong> campanhas ativas
          </span>
        </div>
        <div className="stat-item">
          <Users size={18} />
          <span>
            <strong>
              {3000 + campanhas.reduce((acc, c) => acc + c.doadores, 0)}
            </strong>{" "}
            doadores
          </span>
        </div>
        <div className="stat-item">
          <TrendingUp size={18} />
          <span>
            Média de{" "}
            <strong>
              {Math.max(
                85,
                Math.round(
                  campanhas.reduce(
                    (acc, c) => acc + parseInt(c.percentual),
                    0,
                  ) / campanhas.length,
                ),
              )}
              %
            </strong>{" "}
            arrecadado
          </span>
        </div>
      </div>

      {campanhasFiltradas.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">
            <HandCoins size={42} />
          </div>

          <h2>Nenhuma campanha encontrada</h2>

          <p>
            Tente ajustar sua busca ou limpar os filtros para ver mais
            resultados.
          </p>

          <button className="button button-secondary" onClick={limparFiltros}>
            Limpar filtros
          </button>
        </div>
      )}

      <div className="donation-pet-grid">
        {campanhasFiltradas.map((campanha) => {
          const percentual = parseInt(campanha.percentual);
          const statusClass = getStatusClass(percentual);

          return (
            <article className="donation-pet-card" key={campanha.nome}>
              <div className="donation-pet-image">
                <img src={campanha.imagem} alt={`Foto de ${campanha.nome}`} />
                <div className="donation-badge">
                  <span className="badge-dot"></span>
                  Doação ativa
                </div>
                {percentual >= 75 && (
                  <div className="donation-highlight">
                    <TrendingUp size={14} />
                    Quase lá!
                  </div>
                )}
              </div>

              <div className="donation-pet-body">
                <div className="donation-pet-heading">
                  <div>
                    <small className="donation-subtitle">
                      Ajude {campanha.nome}
                    </small>
                    <h3>{campanha.objetivo}</h3>
                  </div>

                  <span className="campaign-icon">
                    <HandCoins size={22} />
                  </span>
                </div>

                {campanha.local ? (
                  <p className="location">
                    <MapPin size={16} /> {campanha.local}
                  </p>
                ) : (
                  <p className="location location-muted">
                    <LockKeyhole size={14} /> Localização não divulgada
                  </p>
                )}

                <div className="donation-meta">
                  <span className="donation-donors">
                    <Users size={14} />
                    {campanha.doadores} doadores
                  </span>
                  <span className="donation-days">
                    <Calendar size={14} />
                    {campanha.diasRestantes} dias restantes
                  </span>
                </div>

                <p className="donation-value">{campanha.valor}</p>

                <div className="progress-wrapper">
                  <div className="progress">
                    <span style={{ width: `${percentual}%` }} />
                  </div>
                  <div className="progress-label">
                    <span className={`progress-percent ${statusClass}`}>
                      {campanha.percentual}%
                    </span>
                    <span className="progress-status">
                      {percentual >= 75
                        ? "Quase concluída"
                        : percentual >= 50
                          ? "Em andamento"
                          : "Iniciando"}
                    </span>
                  </div>
                </div>

                <div className="campaign-footer">
                  <button
                    className="button button-primary donation-button"
                    onClick={() => navigate("/embreve")}
                  >
                    <HandCoins size={18} />
                    Doar para {campanha.nome}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
