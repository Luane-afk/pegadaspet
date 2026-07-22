import { AlertTriangle, Trash2, X } from "lucide-react";
import { useEffect } from "react";

import "../pages/ConfirmDeleteModal.css";

type ConfirmDeleteModalProps = {
  aberto: boolean;
  titulo: string;
  descricao: string;
  itens: string[];
  textoConfirmar: string;
  carregando?: boolean;
  erro?: string;
  aoCancelar: () => void;
  aoConfirmar: () => void;
};

export default function ConfirmDeleteModal({
  aberto,
  titulo,
  descricao,
  itens,
  textoConfirmar,
  carregando = false,
  erro = "",
  aoCancelar,
  aoConfirmar,
}: ConfirmDeleteModalProps) {
  useEffect(() => {
    if (!aberto) {
      return;
    }

    function fecharComEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape" && !carregando) {
        aoCancelar();
      }
    }

    document.addEventListener("keydown", fecharComEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", fecharComEscape);
      document.body.style.overflow = "";
    };
  }, [aberto, carregando, aoCancelar]);

  if (!aberto) {
    return null;
  }

  return (
    <div
      className="confirm-delete-overlay"
      role="presentation"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget && !carregando) {
          aoCancelar();
        }
      }}
    >
      <section
        className="confirm-delete-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
      >
        <header className="confirm-delete-header">
          <span className="confirm-delete-icon">
            <AlertTriangle size={25} />
          </span>

          <div>
            <span>Confirmação necessária</span>
            <h2 id="confirm-delete-title">{titulo}</h2>
          </div>

          <button
            type="button"
            className="confirm-delete-close"
            onClick={aoCancelar}
            disabled={carregando}
            aria-label="Fechar confirmação"
          >
            <X size={21} />
          </button>
        </header>

        <div className="confirm-delete-content">
          <p>{descricao}</p>

          <ul>
            {itens.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <strong>Esta ação não poderá ser desfeita.</strong>

          {erro && <p className="confirm-delete-error">{erro}</p>}
        </div>

        <footer className="confirm-delete-actions">
          <button
            type="button"
            className="button button-outline"
            onClick={aoCancelar}
            disabled={carregando}
          >
            Cancelar
          </button>

          <button
            type="button"
            className="button confirm-delete-button"
            onClick={aoConfirmar}
            disabled={carregando}
          >
            <Trash2 size={18} />
            {carregando ? "Excluindo..." : textoConfirmar}
          </button>
        </footer>
      </section>
    </div>
  );
}