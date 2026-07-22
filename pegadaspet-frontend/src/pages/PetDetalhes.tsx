import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Eye,
  Heart,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Modal from "../components/Modal";

import { buscarPet } from "../services/api";
import { registrarInteresseAdocao } from "../services/api";

import type { Pet } from "../types";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ?? "http://127.0.0.1:8000";

function obterUrlImagem(caminho?: string) {
  if (!caminho) {
    return "";
  }

  if (caminho.startsWith("http://") || caminho.startsWith("https://")) {
    return caminho;
  }

  return `${BACKEND_URL}${caminho}`;
}

function formatarEndereco(endereco?: string | null): string {
  if (!endereco?.trim()) {
    return "Localização não informada";
  }

  const partes = endereco
    .split(",")
    .map((parte) => parte.trim())
    .filter(Boolean);

  if (partes.length < 3) {
    return endereco.trim();
  }

  const rua = partes[0];
  const bairro = partes[1];
  const municipio = partes[2];

  return `${rua}, ${bairro}, ${municipio} - RJ`;
}

function formatarEspecie(especie: string) {
  const nomes: Record<string, string> = {
    cachorro: "Cachorro",
    gato: "Gato",
    coelho: "Coelho",
    tartaruga: "Tartaruga",
    outro: "Outro",
  };

  return nomes[especie] ?? especie;
}

function obterTituloSituacao(situacao: string) {
  const titulos: Record<string, string> = {
    para_adocao: "Disponível para adoção",
    adotado: "Pet adotado",
    perdido: "Pet perdido",
    encontrado: "Animal encontrado",
    avistado: "Animal avistado",
  };

  return titulos[situacao] ?? "Informações do animal";
}

export default function PetDetalhes() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pet, setPet] = useState<Pet | null>(null);

  const [carregando, setCarregando] = useState(true);

  const [erro, setErro] = useState("");
  const [modalAdocaoAberto, setModalAdocaoAberto] = useState(false);
  const [interesseEnviado, setInteresseEnviado] = useState(false);

  useEffect(() => {
    async function carregarPet() {
      if (!id || Number.isNaN(Number(id))) {
        setErro("Pet não encontrado.");

        setCarregando(false);

        return;
      }

      try {
        const resposta = await buscarPet(Number(id));

        setPet(resposta);
      } catch (error) {
        setErro(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar o pet.",
        );
      } finally {
        setCarregando(false);
      }
    }

    carregarPet();
  }, [id]);

  function solicitarAdocao() {
    if (!pet) {
      return;
    }

    const token = localStorage.getItem("pegadaspet_access");

    if (!token) {
      localStorage.setItem(
        "pegadaspet_redirecionar_apos_login",
        `/pets/${pet.id}`,
      );

      navigate("/login", {
        state: {
          mensagem:
            "Entre na sua conta para demonstrar interesse em adotar. Caso ainda não tenha conta, cadastre-se.",
        },
      });

      return;
    }

    setModalAdocaoAberto(true);
  }

  async function confirmarInteresseAdocao() {
    if (!pet) return;

    const token = localStorage.getItem("pegadaspet_access");

    if (!token) {
      return;
    }

    try {
      await registrarInteresseAdocao(pet.id, token);

      setModalAdocaoAberto(false);
      setInteresseEnviado(true);
    } catch (erro) {
      if (
        erro instanceof Error &&
        erro.message === "Você já demonstrou interesse neste pet."
      ) {
        setModalAdocaoAberto(false);
        setInteresseEnviado(true);
        return;
      }

      alert(
        erro instanceof Error
          ? erro.message
          : "Não foi possível registrar seu interesse.",
      );
    }
  }

  function informarAvistamento() {
    if (!pet) {
      return;
    }

    const token = localStorage.getItem("pegadaspet_access");

    if (!token) {
      localStorage.setItem(
        "pegadaspet_redirecionar_apos_login",
        `/pets/${pet.id}`,
      );

      navigate("/login", {
        state: {
          mensagem: "Entre na sua conta para informar onde você viu este pet.",
        },
      });

      return;
    }

    window.alert(
      "Na próxima etapa será aberta uma tela para você informar onde viu o pet, marcar o local no mapa e enviar uma foto.",
    );
  }

  if (carregando) {
    return (
      <section className="page container">
        <p>Carregando informações do pet...</p>
      </section>
    );
  }

  if (erro || !pet) {
    return (
      <section className="page container">
        <h1>Pet não encontrado</h1>

        <p>{erro || "Não foi possível encontrar este animal."}</p>

        <Link to="/mapa" className="text-link">
          <ArrowLeft size={17} />
          Voltar para o mapa
        </Link>
      </section>
    );
  }

  const imagemPrincipal = pet.imagens?.[0]?.imagem;

  const urlImagem = obterUrlImagem(imagemPrincipal);

  const disponivelParaAdocao = pet.situacao === "para_adocao";

  const petPerdido = pet.situacao === "perdido";

  const voltarPara = disponivelParaAdocao ? "/adocao" : "/mapa";

  const textoVoltar = disponivelParaAdocao
    ? "Voltar para adoção"
    : "Voltar para o mapa";

  return (
    <section className="page container pet-details-page">
      <Link to={voltarPara} className="text-link">
        <ArrowLeft size={17} />
        {textoVoltar}
      </Link>

      <div className="pet-details-layout">
        <div className="pet-details-photo">
          {urlImagem ? (
            <img src={urlImagem} alt={`Foto de ${pet.nome || "animal"}`} />
          ) : (
            <div className="empty-state">
              <p>Imagem indisponível</p>
            </div>
          )}
        </div>

        <article className="pet-details-content">
          <span className="eyebrow">
            {obterTituloSituacao(pet.situacao ?? "")}
          </span>

          <h1>{pet.nome || "Pet sem nome"}</h1>

          <p className="pet-details-subtitle">
            {formatarEspecie(pet.especie)}

            {pet.raca ? ` · ${pet.raca}` : ""}

            {pet.idade_aproximada !== null && pet.idade_aproximada !== undefined
              ? ` · ${pet.idade_aproximada} anos`
              : ""}
          </p>

          <p className="location">
            <MapPin size={18} />

            {petPerdido
              ? `Última localização: ${formatarEndereco(pet.localizacao)}`
              : formatarEndereco(pet.localizacao)}
          </p>

          <p className="pet-details-description">
            {pet.descricao || "Nenhuma descrição informada."}
          </p>

          <div className="pet-facts">
            <span>
              <CheckCircle2 />
              Espécie: {formatarEspecie(pet.especie)}
            </span>

            <span>
              <CheckCircle2 />
              Raça: {pet.raca || "Não informada"}
            </span>

            <span>
              <CheckCircle2 />
              Cor: {pet.cor || "Não informada"}
            </span>
          </div>

          <div className="donor-box">
            <ShieldCheck />

            <div>
              <small>Responsável pelo cadastro</small>

              <strong>Usuário verificado</strong>

              <p>
                {disponivelParaAdocao
                  ? "O contato será liberado depois que você enviar seu interesse pela plataforma."
                  : "As informações enviadas pela comunidade poderão ajudar o responsável a encontrar este animal."}
              </p>
            </div>
          </div>

          {disponivelParaAdocao && (
            <div className="adoption-actions">
              <button
                type="button"
                className={`button button-full ${
                  interesseEnviado ? "button-pink" : "button-primary"
                }`}
                onClick={solicitarAdocao}
                disabled={interesseEnviado}
              >
                <Heart size={19} />
                {interesseEnviado
                  ? "Interesse enviado"
                  : `Quero adotar ${pet.nome}`}
              </button>

              <p>
                <MessageCircle size={16} />
                Ao clicar, uma mensagem de interesse será enviada ao
                responsável.
              </p>
            </div>
          )}

          {petPerdido && (
            <div className="adoption-actions">
              <button
                type="button"
                className="button button-primary button-full"
                onClick={informarAvistamento}
              >
                <Eye size={19} />
                Vi este pet
              </button>

              <p>
                <MapPin size={16} />
                Informe onde viu o animal e ajude o responsável na busca.
              </p>
            </div>
          )}

          {pet.situacao === "avistado" && (
            <div className="adoption-actions">
              <button
                type="button"
                className="button button-primary button-full"
                onClick={informarAvistamento}
              >
                <BellRing size={19} />
                Tenho informações
              </button>

              <p>
                <MessageCircle size={16} />
                Compartilhe uma nova localização ou foto deste animal.
              </p>
            </div>
          )}

          {pet.situacao === "encontrado" && (
            <div className="form-info">
              Este animal foi registrado como encontrado.
            </div>
          )}

          {pet.situacao === "adotado" && (
            <div className="form-info">Este pet já foi adotado.</div>
          )}
        </article>
      </div>
      <Modal
        aberto={modalAdocaoAberto}
        titulo="Demonstrar interesse"
        textoConfirmar="Enviar interesse"
        textoCancelar="Cancelar"
        onCancelar={() => setModalAdocaoAberto(false)}
        onConfirmar={confirmarInteresseAdocao}
      >
        <p>
          Você está demonstrando interesse em adotar <strong>{pet.nome}</strong>
          .
        </p>

        <p style={{ marginTop: "12px" }}>
          Sua solicitação será enviada ao responsável pelo cadastro e ficará
          registrada no seu perfil.
        </p>

        <p style={{ marginTop: "12px" }}>
          Depois você poderá acompanhar o andamento em
          <strong> Gestão de adoções</strong>.
        </p>
      </Modal>
    </section>
  );
}
