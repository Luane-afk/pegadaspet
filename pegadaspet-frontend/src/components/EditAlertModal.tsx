import {
  CheckCircle2,
  LoaderCircle,
  MapPin,
  PenLine,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

import { editarAlerta, excluirPet } from "../services/api";

import ConfirmDeleteModal from "../pages/ConfirmDeleteModal";

import type { AlertaPet } from "../types";

import "./EditAlertModal.css";

type EditAlertModalProps = {
  aberto: boolean;
  alerta: AlertaPet;
  token: string;
  aoFechar: () => void;
  aoSalvar: (alertaAtualizado: AlertaPet) => void;
  aoExcluir?: (petId: number) => void;
};

type ModoLocalizacao = "atual" | "manual" | null;

type ResultadoGeocodificacao = {
  display_name: string;
  lat: string;
  lon: string;
};

function paraDataHoraLocal(data: string) {
  const dataConvertida = new Date(data);

  if (Number.isNaN(dataConvertida.getTime())) {
    return "";
  }

  const compensacaoFuso = dataConvertida.getTimezoneOffset() * 60_000;

  return new Date(dataConvertida.getTime() - compensacaoFuso)
    .toISOString()
    .slice(0, 16);
}

function resumirEndereco(endereco: string) {
  const partes = endereco
    .split(",")
    .map((parte) => parte.trim())
    .filter(Boolean);

  const partesFiltradas = partes.filter((parte) => {
    const ehCep = /^\d{5}-?\d{3}$/.test(parte);

    const ehBrasil = parte.toLowerCase() === "brasil";

    const ehRegiao = parte.toLowerCase().includes("região");

    return !ehCep && !ehBrasil && !ehRegiao;
  });

  const partesUnicas = partesFiltradas.filter(
    (parte, indice, lista) =>
      lista.findIndex((item) => item.toLowerCase() === parte.toLowerCase()) ===
      indice,
  );

  return partesUnicas.slice(0, 5).join(", ");
}

async function buscarEnderecoPorCoordenadas(
  latitude: number,
  longitude: number,
) {
  const parametros = new URLSearchParams({
    format: "json",
    lat: String(latitude),
    lon: String(longitude),
    addressdetails: "1",
    zoom: "18",
  });

  const resposta = await fetch(
    `https://nominatim.openstreetmap.org/reverse?${parametros}`,
    {
      headers: {
        "Accept-Language": "pt-BR",
      },
    },
  );

  if (!resposta.ok) {
    throw new Error("Não foi possível identificar o endereço.");
  }

  const dados = (await resposta.json()) as ResultadoGeocodificacao;

  return resumirEndereco(dados.display_name);
}

async function buscarCoordenadasPorEndereco(endereco: string) {
  const parametros = new URLSearchParams({
    format: "json",
    q: endereco,
    countrycodes: "br",
    limit: "1",
    addressdetails: "1",
  });

  const resposta = await fetch(
    `https://nominatim.openstreetmap.org/search?${parametros}`,
    {
      headers: {
        "Accept-Language": "pt-BR",
      },
    },
  );

  if (!resposta.ok) {
    throw new Error("Não foi possível localizar o endereço informado.");
  }

  const dados = (await resposta.json()) as ResultadoGeocodificacao[];

  if (dados.length === 0) {
    throw new Error(
      "Endereço não encontrado. Informe bairro, rua, cidade e estado.",
    );
  }

  return {
    latitude: Number(dados[0].lat),
    longitude: Number(dados[0].lon),
    endereco: resumirEndereco(dados[0].display_name),
  };
}

export default function EditAlertModal({
  aberto,
  alerta,
  token,
  aoFechar,
  aoSalvar,
  aoExcluir,
}: EditAlertModalProps) {
  const [tipo, setTipo] = useState(alerta.tipo ?? "PERDIDO");

  const [descricao, setDescricao] = useState(alerta.descricao ?? "");

  const [localizacao, setLocalizacao] = useState(alerta.localizacao ?? "");

  const [latitude, setLatitude] = useState<number | null>(
    alerta.latitude === null || alerta.latitude === undefined
      ? null
      : Number(alerta.latitude),
  );

  const [longitude, setLongitude] = useState<number | null>(
    alerta.longitude === null || alerta.longitude === undefined
      ? null
      : Number(alerta.longitude),
  );

  const [ocorridoEm, setOcorridoEm] = useState(
    paraDataHoraLocal(alerta.ocorrido_em),
  );

  const [modoLocalizacao, setModoLocalizacao] = useState<ModoLocalizacao>(null);

  const [buscandoLocalizacao, setBuscandoLocalizacao] = useState(false);

  const [salvando, setSalvando] = useState(false);

  const [erro, setErro] = useState("");

  const [sucesso, setSucesso] = useState("");
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [excluindoPet, setExcluindoPet] = useState(false);
  const [erroExclusao, setErroExclusao] = useState("");

  useEffect(() => {
    if (!aberto) {
      return;
    }

    setTipo(alerta.tipo ?? "PERDIDO");
    setDescricao(alerta.descricao ?? "");
    setLocalizacao(alerta.localizacao ?? "");

    setLatitude(
      alerta.latitude === null || alerta.latitude === undefined
        ? null
        : Number(alerta.latitude),
    );

    setLongitude(
      alerta.longitude === null || alerta.longitude === undefined
        ? null
        : Number(alerta.longitude),
    );

    setOcorridoEm(paraDataHoraLocal(alerta.ocorrido_em));

    setModoLocalizacao(null);
    setBuscandoLocalizacao(false);
    setErro("");
    setSucesso("");
  }, [aberto, alerta]);

  useEffect(() => {
    if (!aberto) {
      return;
    }

    function fecharComEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape" && !salvando && !buscandoLocalizacao) {
        aoFechar();
      }
    }

    document.addEventListener("keydown", fecharComEscape);

    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", fecharComEscape);

      document.body.style.overflow = "";
    };
  }, [aberto, salvando, buscandoLocalizacao, aoFechar]);

  if (!aberto) {
    return null;
  }

  function escolherLocalizacaoManual() {
    setModoLocalizacao("manual");
    setErro("");
    setSucesso("");
  }

  function usarLocalizacaoAtual() {
    setModoLocalizacao("atual");
    setErro("");
    setSucesso("");

    if (!navigator.geolocation) {
      setErro("Seu navegador não permite acessar a localização.");

      return;
    }

    setBuscandoLocalizacao(true);

    navigator.geolocation.getCurrentPosition(
      async (posicao) => {
        const novaLatitude = posicao.coords.latitude;

        const novaLongitude = posicao.coords.longitude;

        try {
          const endereco = await buscarEnderecoPorCoordenadas(
            novaLatitude,
            novaLongitude,
          );

          setLatitude(novaLatitude);
          setLongitude(novaLongitude);
          setLocalizacao(endereco);
        } catch (error) {
          setErro(
            error instanceof Error
              ? error.message
              : "Não foi possível obter o endereço.",
          );
        } finally {
          setBuscandoLocalizacao(false);
        }
      },

      (erroGeolocalizacao) => {
        setBuscandoLocalizacao(false);

        if (erroGeolocalizacao.code === erroGeolocalizacao.PERMISSION_DENIED) {
          setErro(
            "A permissão de localização foi negada. Libere o acesso no navegador ou informe o endereço manualmente.",
          );

          return;
        }

        setErro("Não foi possível obter sua localização atual.");
      },

      {
        enableHighAccuracy: true,
        timeout: 15_000,
        maximumAge: 30_000,
      },
    );
  }

  async function enviarFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();


    if (!descricao.trim()) {
      setErro("Informe a descrição do alerta.");

      return;
    }

    if (!ocorridoEm) {
      setErro("Informe a data e o horário do ocorrido.");

      return;
    }

    let localizacaoFinal = localizacao.trim();

    let latitudeFinal = latitude;

    let longitudeFinal = longitude;

    function limitarCoordenada(valor: number | null) {
      if (valor === null) {
        return null;
      }

      return Number(valor.toFixed(7));
    }

    if (modoLocalizacao === "manual") {
      if (!localizacaoFinal) {
        setErro("Informe o endereço do ocorrido.");

        return;
      }

      try {
        setSalvando(true);
        setErro("");

        const resultado = await buscarCoordenadasPorEndereco(localizacaoFinal);

        localizacaoFinal = resultado.endereco;

        latitudeFinal = resultado.latitude;

        longitudeFinal = resultado.longitude;
      } catch (error) {
        setSalvando(false);

        setErro(
          error instanceof Error
            ? error.message
            : "Não foi possível encontrar o endereço.",
        );

        return;
      }
    }

    if (modoLocalizacao === "atual" && buscandoLocalizacao) {
      setErro("Aguarde enquanto buscamos sua localização.");

      return;
    }

    if (!localizacaoFinal) {
      setErro("Escolha como deseja informar a localização.");

      return;
    }

    try {
      setSalvando(true);
      setErro("");
      setSucesso("");

      latitudeFinal = limitarCoordenada(latitudeFinal);
      longitudeFinal = limitarCoordenada(longitudeFinal);

      const alertaAtualizado = await editarAlerta(
        alerta.id,
        {
          tipo,
          descricao: descricao.trim(),

          localizacao: localizacaoFinal,

          latitude: latitudeFinal,

          longitude: longitudeFinal,

          
          ocorrido_em: new Date(ocorridoEm).toISOString(),
          //ocorrido_em: ocorridoEm.split("T")[0],
        },
        token,
      );

      aoSalvar(alertaAtualizado);

      setSucesso("Alerta atualizado com sucesso.");

      window.setTimeout(() => {
        aoFechar();
      }, 700);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar o alerta.",
      );
    } finally {
      setSalvando(false);
    }
  }

  async function confirmarExclusaoPet() {
    try {
      setExcluindoPet(true);
      setErroExclusao("");

      await excluirPet(alerta.pet.id, token);

      setConfirmandoExclusao(false);
      aoExcluir?.(alerta.pet.id);
      aoFechar();
    } catch (error) {
      setErroExclusao(
        error instanceof Error
          ? error.message
          : "Não foi possível excluir o animal.",
      );
    } finally {
      setExcluindoPet(false);
    }
  }

  return (
    <div
      className="edit-alert-overlay"
      role="presentation"
      onMouseDown={(evento) => {
        if (
          evento.target === evento.currentTarget &&
          !salvando &&
          !buscandoLocalizacao
        ) {
          aoFechar();
        }
      }}
    >
      <section
        className="edit-alert-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-alert-title"
      >
        <header className="edit-alert-header">
          <div>
            <span>Alerta de pet</span>

            <h2 id="edit-alert-title">Editar alerta</h2>
          </div>

          <button
            className="edit-alert-close"
            type="button"
            onClick={aoFechar}
            disabled={salvando || buscandoLocalizacao}
            aria-label="Fechar janela de edição"
          >
            <X size={22} />
          </button>
        </header>

        <form className="edit-alert-form" onSubmit={enviarFormulario}>

          <label>
            Descrição
            <textarea
              value={descricao}
              onChange={(evento) => setDescricao(evento.target.value)}
              rows={4}
              placeholder="Descreva o pet e as circunstâncias."
              disabled={salvando}
            />
          </label>

          <div className="edit-alert-location-section">
            <div>
              <strong>Como deseja informar a localização?</strong>

              <p>Escolha uma das opções abaixo.</p>
            </div>

            <div className="edit-alert-location-options">
              <button
                className={
                  modoLocalizacao === "atual"
                    ? "edit-alert-location-button active"
                    : "edit-alert-location-button"
                }
                type="button"
                onClick={usarLocalizacaoAtual}
                disabled={salvando || buscandoLocalizacao}
              >
                {buscandoLocalizacao ? (
                  <LoaderCircle className="edit-alert-spinner" size={20} />
                ) : (
                  <MapPin size={20} />
                )}

                {buscandoLocalizacao
                  ? "Obtendo localização..."
                  : "Usar localização atual"}
              </button>

              <button
                className={
                  modoLocalizacao === "manual"
                    ? "edit-alert-location-button active"
                    : "edit-alert-location-button"
                }
                type="button"
                onClick={escolherLocalizacaoManual}
                disabled={salvando || buscandoLocalizacao}
              >
                <PenLine size={20} />
                Informar localização
              </button>
            </div>

            {modoLocalizacao === "manual" && (
              <label className="edit-alert-manual-location">
                Endereço
                <input
                  type="text"
                  value={localizacao}
                  onChange={(evento) => setLocalizacao(evento.target.value)}
                  placeholder="Ex.: Palhada, Rua Anderson, Nova Iguaçu - RJ"
                  disabled={salvando}
                  autoFocus
                />
                <small>Informe bairro, rua, cidade e estado.</small>
              </label>
            )}

            {modoLocalizacao === "atual" &&
              !buscandoLocalizacao &&
              localizacao && (
                <div className="edit-alert-location-result">
                  <CheckCircle2 size={21} />

                  <div>
                    <strong>Localização encontrada</strong>

                    <span>{localizacao}</span>
                  </div>
                </div>
              )}

            {modoLocalizacao === null && localizacao && (
              <div className="edit-alert-saved-location">
                <strong>Localização salva atualmente</strong>

                <span>{localizacao}</span>
              </div>
            )}
          </div>

          <label>
            Data e horário do ocorrido
            <input
              type="datetime-local"
              value={ocorridoEm}
              onChange={(evento) => setOcorridoEm(evento.target.value)}
              disabled={salvando}
            />
          </label>

          {erro && <p className="edit-alert-error">{erro}</p>}

          {sucesso && <p className="edit-alert-success">{sucesso}</p>}

          <footer className="edit-alert-actions">
            <button
              className="button button-outline"
              type="button"
              onClick={aoFechar}
              disabled={salvando || buscandoLocalizacao}
            >
              Cancelar
            </button>

            <button
              className="button"
              type="submit"
              disabled={salvando || buscandoLocalizacao}
            >
              {salvando ? "Salvando..." : "Salvar alterações"}
            </button>
          </footer>

          <section className="edit-alert-danger-zone">
            <div>
              <span className="edit-alert-danger-icon">
                <TriangleAlert size={20} />
              </span>

              <div>
                <strong>Zona de perigo</strong>
                <p>
                  Use esta opção para remover definitivamente o animal e todos
                  os dados relacionados.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="button edit-alert-delete-button"
              onClick={() => {
                setErroExclusao("");
                setConfirmandoExclusao(true);
              }}
              disabled={salvando || buscandoLocalizacao || excluindoPet}
            >
              <Trash2 size={18} />
              Excluir animal
            </button>
          </section>
        </form>
      </section>

      <ConfirmDeleteModal
        aberto={confirmandoExclusao}
        titulo="Excluir animal"
        descricao={`Tem certeza que deseja excluir ${
          alerta.pet.nome || "este animal"
        }? Ao confirmar, serão removidos permanentemente:`}
        itens={[
          "Cadastro do animal",
          "Fotos cadastradas",
          "Alertas e atualizações",
          "Interesses de adoção",
        ]}
        textoConfirmar="Excluir animal"
        carregando={excluindoPet}
        erro={erroExclusao}
        aoCancelar={() => {
          if (!excluindoPet) {
            setConfirmandoExclusao(false);
            setErroExclusao("");
          }
        }}
        aoConfirmar={confirmarExclusaoPet}
      />
    </div>
  );
}