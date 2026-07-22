import {
  Camera,
  ImagePlus,
  MapPin,
  PawPrint,
  Send,
  X,
} from "lucide-react";
import {
  type ChangeEvent,
  type FormEvent,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

import MapaLocalizacao from "../MapaLocalizacao";
import {
  adicionarImagensPet,
  cadastrarAlerta,
  cadastrarPet,
} from "../../services/api";

type PetFormModo = "adocao" | "perdido";

type PetFormProps = {
  modo: PetFormModo;
};

type ImagemPreview = {
  arquivo: File;
  url: string;
};

type FormularioPet = {
  nome: string;
  especie: string;
  raca: string;
  cor: string;
  idade_aproximada: string;
  descricao: string;
  localizacao: string;
  data_desaparecimento: string;
  latitude: number | null;
  longitude: number | null;
};

type ErrosFormulario = Partial<
  Record<
    | keyof FormularioPet
    | "localizacao_mapa",
    string
  >
>;

const formularioInicial: FormularioPet = {
  nome: "",
  especie: "",
  raca: "",
  cor: "",
  idade_aproximada: "",
  descricao: "",
  localizacao: "",
  data_desaparecimento: "",
  latitude: null,
  longitude: null,
};

export default function PetForm({
  modo,
}: PetFormProps) {
  const [formulario, setFormulario] =
    useState<FormularioPet>(formularioInicial);

  const [imagens, setImagens] =
    useState<ImagemPreview[]>([]);

  const [enviando, setEnviando] =
    useState(false);

  const [erro, setErro] = useState("");

  const [errosCampos, setErrosCampos] =
    useState<ErrosFormulario>({});

  const navigate = useNavigate();

  const ehPetPerdido = modo === "perdido";
  const limiteAtingido = imagens.length >= 3;

  const contador = useMemo(
    () => `${imagens.length}/3 imagens`,
    [imagens.length],
  );

  const configuracao = ehPetPerdido
    ? {
        tituloBotao: "Publicar alerta",
        tituloEnviando: "Publicando alerta...",
      }
    : {
        tituloBotao: "Cadastrar pet",
        tituloEnviando: "Cadastrando pet...",
      };

  function removerErroCampo(
    campo: keyof ErrosFormulario,
  ) {
    setErrosCampos((errosAtuais) => {
      if (!errosAtuais[campo]) {
        return errosAtuais;
      }

      const novosErros = {
        ...errosAtuais,
      };

      delete novosErros[campo];

      return novosErros;
    });
  }

  function atualizarCampo(
    event: ChangeEvent<
      | HTMLInputElement
      | HTMLSelectElement
      | HTMLTextAreaElement
    >,
  ) {
    const { name, value } = event.target;

    setFormulario((dadosAtuais) => ({
      ...dadosAtuais,
      [name]: value,
    }));

    removerErroCampo(
      name as keyof ErrosFormulario,
    );

    setErro("");
  }

  function escolherImagens(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const quantidadeDisponivel = Math.max(
      0,
      3 - imagens.length,
    );

    const arquivos = Array.from(
      event.target.files ?? [],
    ).slice(0, quantidadeDisponivel);

    const arquivosValidos = arquivos.filter(
      (arquivo) =>
        arquivo.type === "image/png" ||
        arquivo.type === "image/jpeg",
    );

    if (arquivosValidos.length !== arquivos.length) {
      setErro(
        "Selecione somente imagens nos formatos JPG ou PNG.",
      );
    } else {
      setErro("");
    }

    const novasImagens = arquivosValidos.map(
      (arquivo) => ({
        arquivo,
        url: URL.createObjectURL(arquivo),
      }),
    );

    setImagens((imagensAtuais) => [
      ...imagensAtuais,
      ...novasImagens,
    ]);

    event.target.value = "";
  }

  function removerImagem(indice: number) {
    setImagens((imagensAtuais) => {
      const imagemRemovida =
        imagensAtuais[indice];

      if (imagemRemovida) {
        URL.revokeObjectURL(
          imagemRemovida.url,
        );
      }

      return imagensAtuais.filter(
        (_, posicao) => posicao !== indice,
      );
    });
  }

  function selecionarLocalizacao(
    coordenadas: {
      latitude: number;
      longitude: number;
    },
  ) {
    setFormulario((dadosAtuais) => ({
      ...dadosAtuais,
      latitude: coordenadas.latitude,
      longitude: coordenadas.longitude,
    }));

    removerErroCampo("localizacao_mapa");
    removerErroCampo("latitude");
    removerErroCampo("longitude");

    setErro("");
  }

  function validarFormulario() {
    const novosErros: ErrosFormulario = {};

    if (!formulario.nome.trim()) {
      novosErros.nome =
        "Informe o nome do pet.";
    }

    if (!formulario.especie) {
      novosErros.especie =
        "Selecione a espécie do pet.";
    }

    if (!formulario.raca.trim()) {
      novosErros.raca =
        "Informe a raça ou escreva “Sem raça definida”.";
    }

    if (!formulario.cor.trim()) {
      novosErros.cor =
        "Informe a cor predominante do pet.";
    }

    if (!formulario.idade_aproximada) {
      novosErros.idade_aproximada =
        "Informe a idade aproximada.";
    } else {
      const idade = Number(
        formulario.idade_aproximada,
      );

      if (
        !Number.isInteger(idade) ||
        idade < 0 ||
        idade > 100
      ) {
        novosErros.idade_aproximada =
          "Informe uma idade válida entre 0 e 100 anos.";
      }
    }

    if (!formulario.descricao.trim()) {
      novosErros.descricao =
        "Informe os detalhes e as características do pet.";
    }

    if (
      ehPetPerdido &&
      !formulario.data_desaparecimento
    ) {
      novosErros.data_desaparecimento =
        "Informe a data do desaparecimento.";
    }

    if (
      ehPetPerdido &&
      formulario.data_desaparecimento
    ) {
      const hoje = new Date();
      const dataSelecionada = new Date(
        `${formulario.data_desaparecimento}T00:00:00`,
      );

      hoje.setHours(23, 59, 59, 999);

      if (dataSelecionada > hoje) {
        novosErros.data_desaparecimento =
          "A data do desaparecimento não pode ser futura.";
      }
    }

    if (
      formulario.latitude === null ||
      formulario.longitude === null
    ) {
      novosErros.localizacao_mapa =
        "Clique no mapa para marcar a localização do pet.";
    }

    if (!formulario.localizacao.trim()) {
      novosErros.localizacao_mapa =
        "Selecione um ponto no mapa para identificar o endereço.";
    }

    setErrosCampos(novosErros);

    const formularioValido =
      Object.keys(novosErros).length === 0;

    if (!formularioValido) {
      setErro(
        "Revise os campos destacados antes de continuar.",
      );
    }

    return formularioValido;
  }

  async function enviarFormulario(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setErro("");

    if (!validarFormulario()) {
      return;
    }

    const token = localStorage.getItem(
      "pegadaspet_access",
    );

    if (!token) {
      localStorage.setItem(
        "pegadaspet_redirecionar_apos_login",
        ehPetPerdido
          ? "/perdi-meu-pet"
          : "/pets/novo",
      );

      navigate("/login", {
        state: {
          mensagem:
            "Entre na sua conta para concluir o cadastro.",
        },
      });

      return;
    }

    setEnviando(true);

    try {
      const latitude =
        formulario.latitude !== null
          ? Number(
              formulario.latitude.toFixed(7),
            )
          : null;

      const longitude =
        formulario.longitude !== null
          ? Number(
              formulario.longitude.toFixed(7),
            )
          : null;

      const pet = await cadastrarPet(
        {
          nome: formulario.nome.trim(),
          especie: formulario.especie,
          raca: formulario.raca.trim(),
          cor: formulario.cor.trim(),
          idade_aproximada:
            formulario.idade_aproximada,
          descricao:
            formulario.descricao.trim(),
          localizacao:
            formulario.localizacao.trim(),
          situacao: ehPetPerdido
            ? "perdido"
            : "para_adocao",
          latitude,
          longitude,
        },
        token,
      );

      if (imagens.length > 0) {
        await adicionarImagensPet(
          pet.id,
          imagens.map(
            (imagem) => imagem.arquivo,
          ),
          token,
        );
      }

      let alertaCriadoId: number | null = null;

      if (ehPetPerdido) {
        const alertaCriado =
          await cadastrarAlerta(
            {
              pet_id: pet.id,
              tipo: "perdido",
              descricao:
                formulario.descricao.trim(),
              localizacao:
                formulario.localizacao.trim(),
              latitude,
              longitude,
              ocorrido_em:
                formulario.data_desaparecimento,
            },
            token,
          );

        alertaCriadoId = alertaCriado.id;
      }

      imagens.forEach((imagem) => {
        URL.revokeObjectURL(imagem.url);
      });

      setFormulario(formularioInicial);
      setImagens([]);
      setErrosCampos({});

      if (ehPetPerdido) {
        if (alertaCriadoId === null) {
          throw new Error(
            "O alerta foi cadastrado, mas não foi possível identificar o alerta criado.",
          );
        }

        console.log(
          "ID do pet criado:",
          pet.id,
        );

        console.log(
          "ID do alerta criado:",
          alertaCriadoId,
        );

        navigate(
          `/acompanhamento/${alertaCriadoId}`,
        );
      } else {
        navigate("/adocao");
      }
    } catch (error) {
      console.error(
        "Erro ao cadastrar pet ou alerta:",
        error,
      );

      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível concluir o cadastro.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      className="lost-pet-form"
      onSubmit={enviarFormulario}
      noValidate
    >
      <div className="form-panel">
        <h2>
          <PawPrint />
          Informações do pet
        </h2>

        <p className="form-required-info">
          Os campos marcados com * são
          obrigatórios.
        </p>

        <div className="form-grid">
          <label>
            Nome do pet *

            <input
              name="nome"
              value={formulario.nome}
              onChange={atualizarCampo}
              placeholder="Ex.: Luna"
              aria-invalid={
                Boolean(errosCampos.nome)
              }
            />

            {errosCampos.nome && (
              <small className="field-error">
                {errosCampos.nome}
              </small>
            )}
          </label>

          <label>
            Espécie *

            <select
              name="especie"
              value={formulario.especie}
              onChange={atualizarCampo}
              aria-invalid={Boolean(
                errosCampos.especie,
              )}
            >
              <option value="" disabled>
                Selecione
              </option>

              <option value="cachorro">
                Cachorro
              </option>

              <option value="gato">
                Gato
              </option>

              <option value="coelho">
                Coelho
              </option>

              <option value="tartaruga">
                Tartaruga
              </option>

              <option value="outro">
                Outro
              </option>
            </select>

            {errosCampos.especie && (
              <small className="field-error">
                {errosCampos.especie}
              </small>
            )}
          </label>

          <label>
            Raça *

            <input
              name="raca"
              value={formulario.raca}
              onChange={atualizarCampo}
              placeholder="Ex.: Sem raça definida"
              aria-invalid={Boolean(
                errosCampos.raca,
              )}
            />

            {errosCampos.raca && (
              <small className="field-error">
                {errosCampos.raca}
              </small>
            )}
          </label>

          <label>
            Cor predominante *

            <input
              name="cor"
              value={formulario.cor}
              onChange={atualizarCampo}
              placeholder="Ex.: Caramelo"
              aria-invalid={Boolean(
                errosCampos.cor,
              )}
            />

            {errosCampos.cor && (
              <small className="field-error">
                {errosCampos.cor}
              </small>
            )}
          </label>

          <label>
            Idade aproximada *

            <input
              name="idade_aproximada"
              type="number"
              min="0"
              max="100"
              value={
                formulario.idade_aproximada
              }
              onChange={atualizarCampo}
              placeholder="Idade em anos"
              aria-invalid={Boolean(
                errosCampos.idade_aproximada,
              )}
            />

            {errosCampos.idade_aproximada && (
              <small className="field-error">
                {
                  errosCampos.idade_aproximada
                }
              </small>
            )}
          </label>

          {ehPetPerdido && (
            <label>
              Data do desaparecimento *

              <input
                name="data_desaparecimento"
                type="date"
                value={
                  formulario.data_desaparecimento
                }
                onChange={atualizarCampo}
                max={new Date()
                  .toISOString()
                  .split("T")[0]}
                aria-invalid={Boolean(
                  errosCampos.data_desaparecimento,
                )}
              />

              {errosCampos.data_desaparecimento && (
                <small className="field-error">
                  {
                    errosCampos
                      .data_desaparecimento
                  }
                </small>
              )}
            </label>
          )}
        </div>

        <label>
          {ehPetPerdido
            ? "Detalhes e características *"
            : "Descrição do pet *"}

          <textarea
            name="descricao"
            value={formulario.descricao}
            onChange={atualizarCampo}
            rows={5}
            placeholder={
              ehPetPerdido
                ? "Coleira, manchas, comportamento, condição de saúde..."
                : "Conte um pouco sobre o comportamento, cuidados e características do pet."
            }
            aria-invalid={Boolean(
              errosCampos.descricao,
            )}
          />

          {errosCampos.descricao && (
            <small className="field-error">
              {errosCampos.descricao}
            </small>
          )}
        </label>
      </div>

      <div className="form-panel">
        <h2>
          <MapPin />

          {ehPetPerdido
            ? "Última localização *"
            : "Localização do pet *"}
        </h2>

        <p>
          Clique no mapa para marcar o local.
        </p>

        <div
          className={
            errosCampos.localizacao_mapa
              ? "pet-map-wrapper field-map-error"
              : "pet-map-wrapper"
          }
        >
          <MapaLocalizacao
            latitude={formulario.latitude}
            longitude={formulario.longitude}
            onSelecionar={
              selecionarLocalizacao
            }
            onAtualizarEndereco={(
              endereco,
            ) => {
              setFormulario(
                (dadosAtuais) => ({
                  ...dadosAtuais,
                  localizacao: endereco,
                }),
              );

              removerErroCampo(
                "localizacao_mapa",
              );
            }}
          />
        </div>

        {formulario.localizacao && (
          <div className="selected-location">
            <MapPin size={17} />

            <span>
              {formulario.localizacao}
            </span>
          </div>
        )}

        {errosCampos.localizacao_mapa && (
          <small className="field-error">
            {errosCampos.localizacao_mapa}
          </small>
        )}
      </div>

      <div className="form-panel">
        <div className="upload-heading">
          <h2>
            <Camera />
            Fotos do pet
          </h2>

          <span>{contador}</span>
        </div>

        <p>
          Adicione até três imagens nítidas do
          animal. As fotos são opcionais.
        </p>

        <div className="image-preview-grid">
          {imagens.map(
            (imagem, indice) => (
              <div
                className="image-preview"
                key={imagem.url}
              >
                <img
                  src={imagem.url}
                  alt={`Prévia da imagem ${
                    indice + 1
                  }`}
                />

                <button
                  type="button"
                  onClick={() =>
                    removerImagem(indice)
                  }
                  aria-label={`Remover imagem ${
                    indice + 1
                  }`}
                >
                  <X size={17} />
                </button>
              </div>
            ),
          )}

          {!limiteAtingido && (
            <label className="image-upload-box">
              <ImagePlus />

              <strong>Adicionar foto</strong>

              <small>JPG ou PNG</small>

              <input
                type="file"
                accept="image/png,image/jpeg"
                multiple
                onChange={escolherImagens}
                hidden
              />
            </label>
          )}
        </div>
      </div>

      {erro && (
        <div
          className="form-error"
          role="alert"
        >
          {erro}
        </div>
      )}

      <button
        className="button button-primary lost-pet-submit"
        type="submit"
        disabled={enviando}
      >
        <Send size={18} />

        {enviando
          ? configuracao.tituloEnviando
          : configuracao.tituloBotao}
      </button>
    </form>
  );
}