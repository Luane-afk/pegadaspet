import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Crosshair,
  ImagePlus,
  MapPin,
  PawPrint,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { buscarAlerta, cadastrarAtualizacaoAlerta } from "../services/api";

import type { AlertaPet } from "../types";

const OPCOES_SITUACAO = [
  "Assustado",
  "Ferido",
  "Agressivo",
  "Com fome",
  "Com sede",
  "Desorientado",
  "Correndo",
  "Escondido",
  "Em local perigoso",
  "Aparentemente saudável",
  "Acompanhado por alguém",
  "Outro",
];

export default function ViPetPerdido() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [alerta, setAlerta] = useState<AlertaPet | null>(null);

  const [endereco, setEndereco] = useState("");

  const [latitude, setLatitude] = useState<number | null>(null);

  const [longitude, setLongitude] = useState<number | null>(null);

  const [descricao, setDescricao] = useState("");

  const [situacoes, setSituacoes] = useState<string[]>([]);

  const [foto, setFoto] = useState<File | null>(null);

  const [previewFoto, setPreviewFoto] = useState("");

  const [carregando, setCarregando] = useState(true);

  const [enviando, setEnviando] = useState(false);

  const [buscandoLocalizacao, setBuscandoLocalizacao] = useState(false);

  const [erro, setErro] = useState("");

  const [sucesso, setSucesso] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("pegadaspet_access");

    if (!token) {
      const destino = `/vi-pet-perdido/${id}`;

      localStorage.setItem("pegadaspet_redirecionar_apos_login", destino);

      navigate("/login", {
        replace: true,
        state: {
          mensagem: "Entre na sua conta para informar onde este pet foi visto.",
        },
      });

      return;
    }

    async function carregarAlerta() {
      if (!id || Number.isNaN(Number(id))) {
        setErro("Alerta não encontrado.");
        setCarregando(false);
        return;
      }

      try {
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
  }, [id, navigate]);

  useEffect(() => {
    return () => {
      if (previewFoto) {
        URL.revokeObjectURL(previewFoto);
      }
    };
  }, [previewFoto]);

  const mensagemFinal = useMemo(() => {
    const partes: string[] = [];

    if (situacoes.length > 0) {
      partes.push(`Situação observada: ${situacoes.join(", ")}.`);
    }

    if (descricao.trim()) {
      partes.push(descricao.trim());
    }

    return partes.join(" ");
  }, [descricao, situacoes]);

  function alternarSituacao(situacao: string) {
    setSituacoes((atuais) =>
      atuais.includes(situacao)
        ? atuais.filter((item) => item !== situacao)
        : [...atuais, situacao],
    );
  }

  function selecionarFoto(event: ChangeEvent<HTMLInputElement>) {
    const arquivo = event.target.files?.[0];

    if (!arquivo) {
      return;
    }

    if (!arquivo.type.startsWith("image/")) {
      setErro("Selecione um arquivo de imagem.");
      return;
    }

    if (arquivo.size > 5 * 1024 * 1024) {
      setErro("A imagem deve ter no máximo 5 MB.");
      return;
    }

    if (previewFoto) {
      URL.revokeObjectURL(previewFoto);
    }

    setFoto(arquivo);
    setPreviewFoto(URL.createObjectURL(arquivo));
    setErro("");
  }

  function removerFoto() {
    if (previewFoto) {
      URL.revokeObjectURL(previewFoto);
    }

    setFoto(null);
    setPreviewFoto("");
  }

  async function usarLocalizacaoAtual() {
    if (!navigator.geolocation) {
      setErro("Seu navegador não permite acessar a localização.");
      return;
    }

    setBuscandoLocalizacao(true);
    setErro("");

    navigator.geolocation.getCurrentPosition(
      async (posicao) => {
        const latitudeAtual = posicao.coords.latitude;
        const longitudeAtual = posicao.coords.longitude;

        setLatitude(latitudeAtual);
        setLongitude(longitudeAtual);

        try {
          const resposta = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitudeAtual}&lon=${longitudeAtual}`,
          );

          if (!resposta.ok) {
            throw new Error("Não foi possível localizar o endereço.");
          }

          const dados = await resposta.json();

          const enderecoRecebido = dados.address;

          const localizacaoResumida = [
            enderecoRecebido.suburb || enderecoRecebido.neighbourhood,
            enderecoRecebido.city ||
              enderecoRecebido.town ||
              enderecoRecebido.village ||
              enderecoRecebido.municipality,
            enderecoRecebido.state,
          ]
            .filter(Boolean)
            .join(", ");

          setEndereco(
            localizacaoResumida || "Localização obtida automaticamente",
          );
        } catch {
          setEndereco("Localização obtida automaticamente");
        } finally {
          setBuscandoLocalizacao(false);
        }
      },
      () => {
        setErro(
          "Não foi possível acessar sua localização. Você pode escrever o endereço manualmente.",
        );

        setBuscandoLocalizacao(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
    );
  }

  async function enviarAvistamento(event: FormEvent) {
    event.preventDefault();

    if (!alerta) {
      return;
    }

    const token = localStorage.getItem("pegadaspet_access");

    if (!token) {
      navigate("/login");
      return;
    }

    const possuiEndereco = endereco.trim().length > 0;

    const possuiCoordenadas = latitude !== null && longitude !== null;

    if (!possuiEndereco && !possuiCoordenadas) {
      setErro("Informe o endereço ou utilize sua localização atual.");
      return;
    }

    if (!descricao.trim()) {
      setErro("Conte brevemente como e onde você viu o pet.");
      return;
    }

    try {
      setEnviando(true);
      setErro("");

      const latitudeFormatada =
        latitude !== null ? Number(latitude.toFixed(6)) : null;

      const longitudeFormatada =
        longitude !== null ? Number(longitude.toFixed(6)) : null;

      await cadastrarAtualizacaoAlerta(
        alerta.id,
        {
          mensagem:
            situacoes.length > 0
              ? `Situação observada: ${situacoes.join(", ")}.`
              : "Possível avistamento informado.",

          descricao: descricao.trim(),
          localizacao: endereco.trim(),
          latitude: latitudeFormatada,
          longitude: longitudeFormatada,
          foto,
        },
        token,
      );

      setSucesso(true);

      window.setTimeout(() => {
        navigate(`/alertapet/${alerta.id}`);
      }, 2200);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível enviar a informação.",
      );
    } finally {
      setEnviando(false);
    }
  }

  if (carregando) {
    return (
      <section className="page container">
        <div className="sighting-loading">
          <PawPrint size={38} />
          <h1>Carregando formulário...</h1>
        </div>
      </section>
    );
  }

  if (erro && !alerta) {
    return (
      <section className="page container">
        <div className="sighting-loading">
          <h1>Não foi possível abrir o formulário</h1>

          <p>{erro}</p>

          <Link to="/mapa" className="button button-primary">
            Voltar ao mapa
          </Link>
        </div>
      </section>
    );
  }

  if (!alerta) {
    return null;
  }

  return (
    <section className="page container sighting-page">
      <Link to={`/alertapet/${alerta.id}`} className="back-link">
        <ArrowLeft size={18} />
        Voltar ao alerta
      </Link>

      <div className="sighting-header">
        <span className="eyebrow">Ajude o tutor</span>

        <h1>Você viu {alerta.pet.nome || "este pet"}?</h1>

        <p>
          Envie as informações que você conseguiu observar. Quanto mais preciso
          for o relato, maior a chance de ajudar na busca.
        </p>
      </div>

      <form className="sighting-form" onSubmit={enviarAvistamento}>
        <div className="sighting-form-main">
          <section className="sighting-card">
            <div className="sighting-card-title">
              <MapPin size={22} />

              <div>
                <span>Etapa 1</span>

                <h2>Onde você viu o pet?</h2>
              </div>
            </div>

            <label className="form-field">
              <span>Endereço ou ponto de referência</span>

              <input
                type="text"
                value={endereco}
                onChange={(event) => setEndereco(event.target.value)}
                placeholder="Ex.: Rua das Flores, próximo à praça"
              />
            </label>

            <button
              type="button"
              className="button button-secondary sighting-location-button"
              onClick={usarLocalizacaoAtual}
              disabled={buscandoLocalizacao}
            >
              <Crosshair size={18} />

              {buscandoLocalizacao
                ? "Buscando localização..."
                : "Usar minha localização atual"}
            </button>

            {latitude !== null && longitude !== null && (
              <div className="sighting-location-success">
                <Check size={18} />

                <span>Coordenadas registradas com sucesso.</span>
              </div>
            )}
          </section>

          <section className="sighting-card">
            <div className="sighting-card-title">
              <PawPrint size={22} />

              <div>
                <span>Etapa 2</span>

                <h2>Como o pet parecia estar?</h2>
              </div>
            </div>

            <p className="sighting-helper">
              Marque todas as opções que se aplicam. Você também pode deixar
              todas desmarcadas.
            </p>

            <div className="sighting-options">
              {OPCOES_SITUACAO.map((situacao) => {
                const selecionada = situacoes.includes(situacao);

                return (
                  <button
                    key={situacao}
                    type="button"
                    className={
                      selecionada
                        ? "sighting-option sighting-option-active"
                        : "sighting-option"
                    }
                    onClick={() => alternarSituacao(situacao)}
                  >
                    {selecionada && <Check size={16} />}

                    {situacao}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="sighting-card">
            <div className="sighting-card-title">
              <PawPrint size={22} />

              <div>
                <span>Etapa 3</span>

                <h2>Conte o que aconteceu</h2>
              </div>
            </div>

            <label className="form-field">
              <span>Descrição do avistamento</span>

              <textarea
                value={descricao}
                onChange={(event) => setDescricao(event.target.value)}
                rows={6}
                placeholder="Ex.: Vi o pet próximo à praça. Ele correu em direção à rua ao lado da farmácia e parecia assustado."
              />
            </label>
          </section>

          <section className="sighting-card">
            <div className="sighting-card-title">
              <Camera size={22} />

              <div>
                <span>Etapa 4</span>

                <h2>Foto opcional</h2>
              </div>
            </div>

            {!previewFoto ? (
              <label className="sighting-upload">
                <ImagePlus size={36} />

                <strong>Adicionar uma foto</strong>

                <span>JPG, PNG ou WEBP com até 5 MB</span>

                <input type="file" accept="image/*" onChange={selecionarFoto} />
              </label>
            ) : (
              <div className="sighting-preview">
                <img src={previewFoto} alt="Pré-visualização da foto enviada" />

                <button
                  type="button"
                  className="sighting-remove-photo"
                  onClick={removerFoto}
                  aria-label="Remover foto"
                >
                  <X size={18} />
                </button>
              </div>
            )}
          </section>
        </div>

        <aside className="sighting-summary">
          <div className="sighting-summary-card">
            <ShieldCheck size={26} />

            <h2>Antes de enviar</h2>

            <p>
              Não se aproxime se o animal estiver agressivo, assustado ou em
              local perigoso.
            </p>

            <ul>
              <li>Confirme o endereço.</li>

              <li>Descreva a direção em que ele seguiu.</li>

              <li>Envie uma foto apenas se for seguro.</li>
            </ul>
          </div>

          {erro && <div className="form-error">{erro}</div>}

          <button
            type="submit"
            className="button button-primary button-full sighting-submit"
            disabled={enviando}
          >
            <Send size={19} />

            {enviando ? "Enviando informação..." : "Enviar informação ao tutor"}
          </button>
        </aside>
      </form>

      {sucesso && (
        <div
          className="sighting-success-overlay"
          role="status"
          aria-live="polite"
        >
          <div className="sighting-success-modal">
            <div className="sighting-success-icon">
              <CheckCircle2 size={34} />
            </div>

            <div>
              <span className="sighting-success-eyebrow">
                Avistamento registrado
              </span>

              <h2>Informação enviada com sucesso!</h2>

              <p>
                O tutor já poderá visualizar este possível avistamento. Você
                será redirecionado para o alerta.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
