import {
  Filter,
  PawPrint,
  Plus,
  Search,
  AlertCircle,
  Dog,
  Cat,
  Bird,
  PawPrint as PawIcon,
  MapPin,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import PetCard from "../components/PetCard";
import SectionTitle from "../components/SectionTitle";
import { listarPets } from "../services/api";

import type { Pet } from "../types";

import { formatarEndereco } from "../utils/formatarEndereco";

export default function Adocao() {
  const location = useLocation();
  const navigate = useNavigate();

  const mensagem = (
    location.state as {
      mensagem?: string;
    } | null
  )?.mensagem;
  const [busca, setBusca] = useState("");
  const [pets, setPets] = useState<Pet[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [filtroEspecie, setFiltroEspecie] = useState<string>("todos");
  const [mostrarFiltros, setMostrarFiltros] = useState(false);

  useEffect(() => {
    if (!mensagem) {
      return;
    }

    const temporizador = window.setTimeout(() => {
      navigate("/adocao", {
        replace: true,
        state: null,
      });
    }, 4000);

    return () => {
      window.clearTimeout(temporizador);
    };
  }, [mensagem, navigate]);

  useEffect(() => {
    async function carregarPets() {
      setCarregando(true);
      setErro("");

      try {
        const resposta = await listarPets();

        const petsParaAdocao = resposta.filter(
          (pet) => pet.situacao === "para_adocao",
        );

        setPets(petsParaAdocao);
      } catch (error) {
        setErro(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar os pets.",
        );
      } finally {
        setCarregando(false);
      }
    }

    carregarPets();
  }, []);

  const especiesDisponiveis = useMemo(() => {
    const especies = new Set(pets.map((pet) => pet.especie));
    return Array.from(especies);
  }, [pets]);

  const petsFiltrados = useMemo(() => {
    const termo = busca
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

    return pets.filter((pet) => {
      // Filtro por espécie
      if (filtroEspecie !== "todos" && pet.especie !== filtroEspecie) {
        return false;
      }

      // Filtro por busca
      if (!termo) {
        return true;
      }

      const dadosPet = [
        pet.nome,
        pet.especie,
        pet.raca,
        pet.cor,
        formatarEndereco(pet.localizacao),
      ]
        .filter(Boolean)
        .join(" ")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

      return dadosPet.includes(termo);
    });
  }, [busca, pets, filtroEspecie]);

  function limparFiltros() {
    setFiltroEspecie("todos");
    setBusca("");
  }

  function prepararCadastro() {
    const token = localStorage.getItem("pegadaspet_access");

    if (!token) {
      localStorage.setItem("pegadaspet_redirecionar_apos_login", "/adocao/novo");
    }
  }

  function getEspecieIcon(especie: string) {
    const iconMap: Record<string, any> = {
      cachorro: Dog,
      gato: Cat,
      ave: Bird,
    };
    return iconMap[especie] || PawIcon;
  }

  return (
    <section className="page container adoption-page">
      {mensagem && (
        <div className="adocao-message adocao-message-success" role="status">
          {mensagem}
        </div>
      )}

      <SectionTitle
        eyebrow="MatchPet"
        title="Encontre uma conexão para a vida toda"
        description="Qualquer pessoa pode conhecer os animais disponíveis para adoção. Para entrar em contato e iniciar o processo, é necessário estar logado."
      />

      <div className="adoption-toolbar">
        <div className="search-box grow">
          <Search size={18} className="search-icon" />
          <input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por nome, localização, espécie ou raça"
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
          {filtroEspecie !== "todos" && <span className="filter-badge">1</span>}
        </button>
      </div>

      {mostrarFiltros && (
        <div className="filter-panel">
          <div className="filter-panel-header">
            <span className="filter-panel-title">Filtrar por espécie</span>
            <button className="filter-clear" onClick={limparFiltros}>
              Limpar filtros
            </button>
          </div>

          <div className="filter-options">
            <button
              className={`filter-chip ${filtroEspecie === "todos" ? "active" : ""}`}
              onClick={() => setFiltroEspecie("todos")}
            >
              Todos
            </button>
            {especiesDisponiveis.map((especie) => {
              const Icon = getEspecieIcon(especie);
              return (
                <button
                  key={especie}
                  className={`filter-chip ${filtroEspecie === especie ? "active" : ""}`}
                  onClick={() => setFiltroEspecie(especie)}
                >
                  <Icon size={14} />
                  {especie}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Contador de resultados */}
      {!carregando && !erro && petsFiltrados.length > 0 && (
        <div className="adoption-results-count">
          <span>
            {petsFiltrados.length}{" "}
            {petsFiltrados.length === 1
              ? "animal encontrado"
              : "animais encontrados"}
          </span>
          {filtroEspecie !== "todos" && (
            <span className="active-filter-label">
              • Filtrando por {filtroEspecie}
            </span>
          )}
        </div>
      )}

      {carregando && (
        <div className="adoption-loading">
          <div className="loading-spinner"></div>
          <p>Carregando pets disponíveis para adoção...</p>
        </div>
      )}

      {!carregando && erro && (
        <div className="form-error">
          <AlertCircle size={18} />
          <span>{erro}</span>
        </div>
      )}

      {!carregando && !erro && petsFiltrados.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">
            <PawPrint size={48} strokeWidth={1.2} />
          </div>

          <h2>
            {busca || filtroEspecie !== "todos"
              ? "Nenhum animal encontrado com esses filtros"
              : "Ainda não há pets disponíveis para adoção"}
          </h2>

          <p>
            {busca || filtroEspecie !== "todos"
              ? "Tente ajustar sua busca ou limpar os filtros para ver mais resultados."
              : "Somente animais cadastrados especificamente para adoção aparecerão nesta página."}
          </p>

          {(busca || filtroEspecie !== "todos") && (
            <button className="button button-secondary" onClick={limparFiltros}>
              Limpar filtros
            </button>
          )}

          <Link
            to={
              localStorage.getItem("pegadaspet_access")
                ? "/adocao/novo"
                : "/login"
            }
            className="button button-primary"
            onClick={prepararCadastro}
          >
            <Plus size={18} />
            Cadastrar pet para adoção
          </Link>
        </div>
      )}

      {!carregando && !erro && petsFiltrados.length > 0 && (
        <div className="pet-grid">
          {petsFiltrados.map((pet) => (
            <PetCard key={pet.id} pet={pet} />
          ))}
        </div>
      )}
    </section>
  );
}
