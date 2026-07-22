import "./../styles/modal.css";

import { X } from "lucide-react";
import { ReactNode } from "react";

type ModalProps = {
  aberto: boolean;
  titulo: string;
  children: ReactNode;
  textoConfirmar?: string;
  textoCancelar?: string;
  carregando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
};

export default function Modal({
  aberto,
  titulo,
  children,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  carregando = false,
  onConfirmar,
  onCancelar,
}: ModalProps) {
  if (!aberto) {
    return null;
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <button
          className="modal-close"
          onClick={onCancelar}
          type="button"
        >
          <X size={20} />
        </button>

        <h2>{titulo}</h2>

        <div className="modal-content">
          {children}
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={onCancelar}
          >
            {textoCancelar}
          </button>

          <button
            type="button"
            className="button button-primary"
            onClick={onConfirmar}
            disabled={carregando}
          >
            {carregando ? "Enviando..." : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}