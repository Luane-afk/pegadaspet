import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  MapPin,
  PawPrint,
  Upload,
  X,
  AlertCircle,
  Clock,
  MapPinned,
} from "lucide-react";
import {
  ChangeEvent,
  FormEvent,
  useState,
  useRef,
} from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL ??
  "http://127.0.0.1:8000";

export default function NovoAlerta() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [especie, setEspecie] =
    useState("cachorro");

  const [cor, setCor] = useState("");
  const [raca, setRaca] = useState("");
  const [localizacao, setLocalizacao] =
    useState("");

  const [descricao, setDescricao] =
    useState("");

  const [ocorridoEm, setOcorridoEm] =
    useState("");

  const [latitude, setLatitude] =
    useState<number | null>(null);

  const [longitude, setLongitude] =
    useState<number | null>(null);

  const [imagem, setImagem] =
    useState<File | null>(null);

  const [imagemPreview, setImagemPreview] =
    useState("");

  const [enviando, setEnviando] =
    useState(false);

  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] =
    useState(false);
  const [obtendoLocalizacao, setObtendoLocalizacao] = useState(false);

  function selecionarImagem(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const arquivo =
      event.target.files?.[0] ?? null;

    setImagem(arquivo);

    if (!arquivo) {
      setImagemPreview("");
      return;
    }

    setImagemPreview(
      URL.createObjectURL(arquivo),
    );
  }

  function removerImagem() {
    setImagem(null);
    setImagemPreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function usarMinhaLocalizacao() {
    if (!navigator.geolocation) {
      setErro(
        "Seu navegador não permite acessar a localização.",
      );

      return;
    }

    setErro("");
    setObtendoLocalizacao(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(
          position.coords.latitude,
        );

        setLongitude(
          position.coords.longitude,
        );
        setObtendoLocalizacao(false);
      },
      () => {
        setErro(
          "Não foi possível obter sua localização.",
        );
        setObtendoLocalizacao(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
    );
  }

  async function enviarFormulario(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      !especie ||
      !cor.trim() ||
      !localizacao.trim() ||
      !descricao.trim()
    ) {
      setErro(
        "Preencha os campos obrigatórios.",
      );

      return;
    }

    const dados = new FormData();

    dados.append("especie", especie);
    dados.append("cor", cor.trim());
    dados.append("raca", raca.trim());

    dados.append(
      "localizacao",
      localizacao.trim(),
    );

    dados.append(
      "descricao",
      descricao.trim(),
    );

    if (ocorridoEm) {
      dados.append(
        "ocorrido_em",
        new Date(ocorridoEm).toISOString(),
      );
    }

    if (latitude !== null) {
      dados.append(
        "latitude",
        String(latitude),
      );
    }

    if (longitude !== null) {
      dados.append(
        "longitude",
        String(longitude),
      );
    }

    if (imagem) {
      dados.append("imagem", imagem);
    }

    try {
      setEnviando(true);
      setErro("");

      const resposta = await fetch(
        `${BACKEND_URL}/api/pets/alertas-publicos/`,
        {
          method: "POST",
          body: dados,
        },
      );

      const resultado =
        await resposta.json().catch(
          () => null,
        );

      if (!resposta.ok) {
        throw new Error(
          resultado?.erro ||
            resultado?.detail ||
            "Não foi possível publicar o alerta.",
        );
      }

      setSucesso(true);

      window.setTimeout(() => {
        navigate("/mapa");
      }, 2000);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível publicar o alerta.",
      );
    } finally {
      setEnviando(false);
    }
  }

  if (sucesso) {
    return (
      <section className="page container public-alert-page">
        <div className="public-alert-success">
          <div className="success-icon-wrapper">
            <CheckCircle2 size={56} strokeWidth={1.5} />
          </div>
          
          <h1>Alerta publicado com sucesso</h1>
          
          <p>
            Obrigado por colaborar. O animal será exibido no mapa 
            e ajudará o tutor a encontrá-lo.
          </p>
          
          <div className="success-redirect">
            <span>Redirecionando para o mapa...</span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page container public-alert-page">
      <Link
        to="/mapa"
        className="back-link"
      >
        <ArrowLeft size={18} />
        Voltar ao mapa
      </Link>

      <header className="public-alert-header">
        <span className="eyebrow">
          <PawPrint size={14} />
          Mapa colaborativo
        </span>

        <h1>
          Ajude a encontrar um pet perdido
        </h1>

        <p>
          Publique um alerta com informações do animal avistado. 
          Sua contribuição pode reunir um tutor ao seu pet.
        </p>
      </header>

      <form
        className="public-alert-form"
        onSubmit={enviarFormulario}
      >
        <div className="public-alert-image-section">
          <div className="public-alert-image">
            {imagemPreview ? (
              <div className="image-preview-wrapper">
                <img
                  src={imagemPreview}
                  alt="Prévia do animal encontrado"
                />
                <button
                  type="button"
                  className="remove-image-btn"
                  onClick={removerImagem}
                  aria-label="Remover imagem"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <div className="public-alert-image-placeholder">
                <Camera size={48} strokeWidth={1.2} />
                <span>Adicione uma foto</span>
                <small>Opcional, mas ajuda muito</small>
              </div>
            )}
          </div>

          <div className="image-upload-actions">
            <label className="button button-secondary button-upload">
              <Upload size={18} />
              {imagemPreview ? "Trocar foto" : "Selecionar foto"}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={selecionarImagem}
                hidden
              />
            </label>
            {imagemPreview && (
              <span className="file-name">
                {imagem?.name}
              </span>
            )}
          </div>
        </div>

        <div className="public-alert-fields">
          <div className="form-grid">
            <label className="form-field">
              <span>Espécie</span>

              <select
                value={especie}
                onChange={(event) =>
                  setEspecie(
                    event.target.value,
                  )
                }
                className="form-select"
              >
                <option value="cachorro">
                  Cachorro
                </option>

                <option value="gato">
                  Gato
                </option>

                <option value="ave">
                  Ave
                </option>

                <option value="outro">
                  Outro animal
                </option>
              </select>
            </label>

            <label className="form-field">
              <span>Cor principal</span>

              <input
                type="text"
                value={cor}
                onChange={(event) =>
                  setCor(event.target.value)
                }
                placeholder="Ex.: caramelo, preto, branco"
                className="form-input"
              />
            </label>

            <label className="form-field">
              <span>Raça</span>

              <input
                type="text"
                value={raca}
                onChange={(event) =>
                  setRaca(
                    event.target.value,
                  )
                }
                placeholder="Ex.: sem raça definida"
                className="form-input"
              />
            </label>

            <label className="form-field">
              <span>Data e hora aproximadas</span>

              <div className="input-with-icon">
                <Clock size={18} className="input-icon" />
                <input
                  type="datetime-local"
                  value={ocorridoEm}
                  onChange={(event) =>
                    setOcorridoEm(
                      event.target.value,
                    )
                  }
                  className="form-input"
                />
              </div>
            </label>
          </div>

          <label className="form-field">
            <span>Onde o animal foi visto?</span>

            <div className="public-alert-location-row">
              <div className="input-with-icon location-input-wrapper">
                <MapPin size={18} className="input-icon" />
                <input
                  type="text"
                  value={localizacao}
                  onChange={(event) =>
                    setLocalizacao(
                      event.target.value,
                    )
                  }
                  placeholder="Rua, bairro, cidade ou ponto de referência"
                  className="form-input location-input"
                />
              </div>

              <button
                type="button"
                className="button button-secondary location-btn"
                onClick={usarMinhaLocalizacao}
                disabled={obtendoLocalizacao}
              >
                <MapPinned size={18} />
                {obtendoLocalizacao ? "Buscando..." : "Usar localização"}
              </button>
            </div>

            {latitude !== null &&
              longitude !== null && (
                <div className="location-success">
                  <CheckCircle2 size={16} />
                  <span>Localização do dispositivo adicionada</span>
                </div>
              )}
          </label>

          <label className="form-field">
            <span>Descreva o animal</span>

            <textarea
              value={descricao}
              onChange={(event) =>
                setDescricao(
                  event.target.value,
                )
              }
              rows={5}
              placeholder="Informe o porte, comportamento, coleira e outros detalhes importantes."
              className="form-textarea"
            />
          </label>

          {erro && (
            <div className="form-error">
              <AlertCircle size={18} />
              <span>{erro}</span>
            </div>
          )}

          <div className="form-actions">
            <button
              type="submit"
              className="button button-primary button-full"
              disabled={enviando}
            >
              <PawPrint size={19} />

              {enviando
                ? "Publicando alerta..."
                : "Publicar alerta"}
            </button>
            
            <p className="form-hint">
              Ao publicar, você ajuda a comunidade a encontrar este animal.
            </p>
          </div>
        </div>
      </form>
    </section>
  );
}