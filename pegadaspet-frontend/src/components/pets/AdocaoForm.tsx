import { Camera, Heart, PawPrint, X } from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";

import { adicionarImagensPet, cadastrarPet } from "../../services/api";
import { useNavigate } from "react-router-dom";

import "../../styles/adocao-form.css";

type Sexo = "" | "macho" | "femea";
type Porte = "" | "pequeno" | "medio" | "grande";

interface AdocaoFormData {
  nome: string;
  especie: string;
  raca: string;
  cor: string;
  idade_aproximada: string;
  descricao: string;
  sexo: Sexo;
  porte: Porte;
  castrado: boolean;
  vacinado: boolean;
  vermifugado: boolean;
  compativel_criancas: boolean;
  compativel_animais: boolean;
  localizacao: string;
}

const dadosIniciais: AdocaoFormData = {
  nome: "",
  especie: "",
  raca: "",
  cor: "",
  idade_aproximada: "",
  descricao: "",
  sexo: "",
  porte: "",
  castrado: false,
  vacinado: false,
  vermifugado: false,
  compativel_criancas: false,
  compativel_animais: false,
  localizacao: "",
};

export default function AdocaoForm() {
  const navigate = useNavigate();
  const [formulario, setFormulario] = useState<AdocaoFormData>(dadosIniciais);

  const [imagens, setImagens] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  

  useEffect(() => {
    const novosPreviews = imagens.map((imagem) => URL.createObjectURL(imagem));

    setPreviews(novosPreviews);

    return () => {
      novosPreviews.forEach((preview) => {
        URL.revokeObjectURL(preview);
      });
    };
  }, [imagens]);

  function atualizarCampo(
    campo: keyof AdocaoFormData,
    valor: string | boolean,
  ) {
    setFormulario((dadosAtuais) => ({
      ...dadosAtuais,
      [campo]: valor,
    }));
  }

  function selecionarImagens(event: ChangeEvent<HTMLInputElement>) {
    const arquivosSelecionados = Array.from(event.target.files ?? []);

    setErro("");

    if (arquivosSelecionados.length === 0) {
      return;
    }

    const arquivosDeImagem = arquivosSelecionados.filter((arquivo) =>
      arquivo.type.startsWith("image/"),
    );

    if (arquivosDeImagem.length !== arquivosSelecionados.length) {
      setErro("Selecione somente arquivos de imagem.");
      event.target.value = "";
      return;
    }

    const totalDeImagens = imagens.length + arquivosDeImagem.length;

    if (totalDeImagens > 3) {
      setErro("Você pode adicionar no máximo 3 fotos.");
      event.target.value = "";
      return;
    }

    setImagens((imagensAtuais) => [...imagensAtuais, ...arquivosDeImagem]);

    event.target.value = "";
  }

  function removerImagem(indice: number) {
    setImagens((imagensAtuais) =>
      imagensAtuais.filter((_, indiceAtual) => indiceAtual !== indice),
    );
  }

  async function enviarFormulario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro("");
    

    const token = localStorage.getItem("pegadaspet_access");

    if (!token) {
      setErro("Você precisa entrar na sua conta para publicar.");
      return;
    }

    if (!formulario.especie) {
      setErro("Selecione a espécie do pet.");
      return;
    }

    if (!formulario.sexo) {
      setErro("Selecione o sexo do pet.");
      return;
    }

    if (!formulario.porte) {
      setErro("Selecione o porte do pet.");
      return;
    }

    if (!formulario.descricao.trim()) {
      setErro("Conte um pouco sobre o pet.");
      return;
    }

    try {
      setEnviando(true);

      const petCriado = await cadastrarPet(
        {
          nome: formulario.nome.trim(),
          especie: formulario.especie,
          raca: formulario.raca.trim(),
          cor: formulario.cor.trim(),

          idade_aproximada:
            formulario.idade_aproximada === ""
              ? null
              : Number(formulario.idade_aproximada),

          descricao: formulario.descricao.trim(),
          situacao: "para_adocao",

          sexo: formulario.sexo,
          porte: formulario.porte,
          castrado: formulario.castrado,
          vacinado: formulario.vacinado,
          vermifugado: formulario.vermifugado,
          compativel_criancas: formulario.compativel_criancas,
          compativel_animais: formulario.compativel_animais,

          localizacao: formulario.localizacao.trim(),
          latitude: null,
          longitude: null,
        },
        token,
      );

      if (imagens.length > 0) {
        await adicionarImagensPet(petCriado.id, imagens, token);
      }

      setFormulario(dadosIniciais);
      setImagens([]);

      navigate("/adocao", {
        replace: true,
        state: {
          mensagem: "Pet publicado para adoção com sucesso!",
        },
      });

    } catch (error) {
      const mensagem =
        error instanceof Error
          ? error.message
          : "Não foi possível publicar o pet.";

      setErro(mensagem);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="adocao-page">
      <header className="adocao-header">
        <div className="adocao-header-icon">
          <Heart size={34} fill="currentColor" aria-hidden="true" />
        </div>

        <div>
          <span className="adocao-eyebrow">Encontre uma nova família</span>

          <h1>Colocar pet para adoção</h1>

          <p>
            Preencha as informações para publicar o pet e ajudar uma família
            responsável a conhecê-lo.
          </p>
        </div>
      </header>

      <form className="adocao-form" onSubmit={enviarFormulario}>
        {erro && (
          <div className="adocao-message adocao-message-error" role="alert">
            {erro}
          </div>
        )}

        

        <section className="adocao-form-section">
          <div className="adocao-section-title">
            <PawPrint size={22} aria-hidden="true" />

            <div>
              <h2>Informações do pet</h2>
              <p>Conte os dados principais do animal.</p>
            </div>
          </div>

          <div className="adocao-fields-grid">
            <label className="adocao-field">
              <span>Nome do pet</span>

              <input
                type="text"
                value={formulario.nome}
                onChange={(event) => atualizarCampo("nome", event.target.value)}
                placeholder="Ex.: Thor"
                maxLength={100}
              />
            </label>

            <label className="adocao-field">
              <span>Espécie *</span>

              <select
                required
                value={formulario.especie}
                onChange={(event) =>
                  atualizarCampo("especie", event.target.value)
                }
              >
                <option value="">Selecione</option>
                <option value="cachorro">Cachorro</option>
                <option value="gato">Gato</option>
                <option value="coelho">Coelho</option>
                <option value="tartaruga">Tartaruga</option>
                <option value="outro">Outro</option>
              </select>
            </label>

            <label className="adocao-field">
              <span>Raça</span>

              <input
                type="text"
                value={formulario.raca}
                onChange={(event) => atualizarCampo("raca", event.target.value)}
                placeholder="Ex.: Vira-lata"
                maxLength={100}
              />
            </label>

            <label className="adocao-field">
              <span>Cor</span>

              <input
                type="text"
                value={formulario.cor}
                onChange={(event) => atualizarCampo("cor", event.target.value)}
                placeholder="Ex.: Caramelo"
                maxLength={100}
              />
            </label>

            <label className="adocao-field">
              <span>Idade aproximada</span>

              <input
                type="number"
                min="0"
                value={formulario.idade_aproximada}
                onChange={(event) =>
                  atualizarCampo("idade_aproximada", event.target.value)
                }
                placeholder="Idade em anos"
              />
            </label>

            <label className="adocao-field">
              <span>Sexo *</span>

              <select
                required
                value={formulario.sexo}
                onChange={(event) =>
                  atualizarCampo("sexo", event.target.value as Sexo)
                }
              >
                <option value="">Selecione</option>
                <option value="macho">Macho</option>
                <option value="femea">Fêmea</option>
              </select>
            </label>

            <label className="adocao-field">
              <span>Porte *</span>

              <select
                required
                value={formulario.porte}
                onChange={(event) =>
                  atualizarCampo("porte", event.target.value as Porte)
                }
              >
                <option value="">Selecione</option>
                <option value="pequeno">Pequeno</option>
                <option value="medio">Médio</option>
                <option value="grande">Grande</option>
              </select>
            </label>

            <label className="adocao-field adocao-field-full">
              <span>Conte um pouco sobre o pet *</span>

              <textarea
                required
                value={formulario.descricao}
                onChange={(event) =>
                  atualizarCampo("descricao", event.target.value)
                }
                placeholder="Ex.: É dócil, brincalhão, gosta de crianças e convive bem com outros animais."
                rows={5}
              />
            </label>
          </div>
        </section>

        <section className="adocao-form-section">
          <div className="adocao-section-title">
            <Heart size={22} aria-hidden="true" />

            <div>
              <h2>Cuidados e convivência</h2>
              <p>Marque as características que se aplicam.</p>
            </div>
          </div>

          <div className="adocao-checkbox-grid">
            <label className="adocao-checkbox">
              <input
                type="checkbox"
                checked={formulario.castrado}
                onChange={(event) =>
                  atualizarCampo("castrado", event.target.checked)
                }
              />
              <span>Castrado</span>
            </label>

            <label className="adocao-checkbox">
              <input
                type="checkbox"
                checked={formulario.vacinado}
                onChange={(event) =>
                  atualizarCampo("vacinado", event.target.checked)
                }
              />
              <span>Vacinado</span>
            </label>

            <label className="adocao-checkbox">
              <input
                type="checkbox"
                checked={formulario.vermifugado}
                onChange={(event) =>
                  atualizarCampo("vermifugado", event.target.checked)
                }
              />
              <span>Vermifugado</span>
            </label>

            <label className="adocao-checkbox">
              <input
                type="checkbox"
                checked={formulario.compativel_criancas}
                onChange={(event) =>
                  atualizarCampo("compativel_criancas", event.target.checked)
                }
              />
              <span>Convive bem com crianças</span>
            </label>

            <label className="adocao-checkbox">
              <input
                type="checkbox"
                checked={formulario.compativel_animais}
                onChange={(event) =>
                  atualizarCampo("compativel_animais", event.target.checked)
                }
              />
              <span>Convive bem com outros animais</span>
            </label>
          </div>
        </section>

        <section className="adocao-form-section">
          <div className="adocao-section-title">
            <PawPrint size={22} aria-hidden="true" />

            <div>
              <h2>Localização</h2>
              <p>Informe onde o pet está atualmente.</p>
            </div>
          </div>

          <label className="adocao-field">
            <span>Cidade, bairro ou região</span>

            <input
              type="text"
              value={formulario.localizacao}
              onChange={(event) =>
                atualizarCampo("localizacao", event.target.value)
              }
              placeholder="Ex.: Nova Iguaçu - RJ"
              maxLength={255}
            />
          </label>
        </section>

        <section className="adocao-form-section">
          <div className="adocao-section-title">
            <Camera size={22} aria-hidden="true" />

            <div>
              <h2>Fotos do pet</h2>
              <p>Você pode adicionar até três fotos.</p>
            </div>
          </div>

          <label className="adocao-upload">
            <Camera size={25} aria-hidden="true" />

            <span>
              {imagens.length === 0
                ? "Selecionar fotos"
                : "Adicionar outra foto"}
            </span>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={selecionarImagens}
              disabled={imagens.length >= 3 || enviando}
            />
          </label>

          {previews.length > 0 && (
            <div className="adocao-preview-grid">
              {previews.map((preview, indice) => (
                <div className="adocao-preview" key={preview}>
                  <img src={preview} alt={`Foto selecionada ${indice + 1}`} />

                  <button
                    type="button"
                    onClick={() => removerImagem(indice)}
                    aria-label={`Remover foto ${indice + 1}`}
                    disabled={enviando}
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="adocao-actions">
          <button
            type="submit"
            className="adocao-submit-button"
            disabled={enviando}
          >
            <Heart size={20} aria-hidden="true" />

            {enviando ? "Publicando..." : "Publicar para adoção"}
          </button>
        </div>
      </form>
    </main>
  );
}
