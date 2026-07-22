import {
  AlertCircle,
  ChevronRight,
  MapPin,
  PawPrint,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { listarMeusAlertas } from "../services/api";
import type { AlertaPet } from "../types";

export default function MeusAlertas() {
  const [alertas, setAlertas] = useState<AlertaPet[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("pegadaspet_access");

    if (!token) {
      navigate("/login", {
        replace: true,
        state: {
          mensagem: "Entre na sua conta para visualizar seus alertas.",
        },
      });

      return;
    }

    listarMeusAlertas(token)
      .then((dados) => {
        setAlertas(dados);
      })
      .catch((error) => {
        console.error(error);
        setErro("Não foi possível carregar seus alertas.");
      })
      .finally(() => {
        setCarregando(false);
      });
  }, [navigate]);

  if (carregando) {
    return (
      <section className="page container">
        <p>Carregando alertas...</p>
      </section>
    );
  }

  return (
    <section className="page container">
      <div>
        <span className="eyebrow">Acompanhamento</span>
        <h1>Meus alertas</h1>
        <p>
          Escolha o animal que deseja acompanhar.
        </p>
      </div>

      {erro && (
        <div className="profile-status-section">
          <AlertCircle size={32} />

          <div>
            <h2>Não foi possível carregar</h2>
            <p>{erro}</p>
          </div>
        </div>
      )}

      {!erro && alertas.length === 0 && (
        <section className="profile-status-section">
          <PawPrint size={36} />

          <div>
            <span className="eyebrow">Alertas ativos</span>
            <h2>Você ainda não possui alertas</h2>
            <p>
              Cadastre um animal perdido para começar o acompanhamento.
            </p>
          </div>

          <Link to="/perdi-meu-pet" className="button">
            Cadastrar animal perdido
          </Link>
        </section>
      )}

      {!erro && alertas.length > 0 && (
        <section className="profile-status-section">
          <div>
            <span className="eyebrow">Alertas ativos</span>

            <h2>
              {alertas.length}{" "}
              {alertas.length === 1 ? "animal cadastrado" : "animais cadastrados"}
            </h2>

            <p>
              Clique em um animal para visualizar suas atualizações.
            </p>
          </div>

          <div className="status-action-grid">
            {alertas.map((alerta) => (
              <Link
                key={alerta.id}
                to={`/acompanhamento/${alerta.id}`}
                className="status-action-button"
              >
                <PawPrint />

                <span>
                  <strong>
                    {alerta.pet.nome || "Pet sem nome"}
                  </strong>

                  <small>
                    <MapPin size={14} />

                    {alerta.pet.localizacao ||
                      "Localização não informada"}
                  </small>
                </span>

                <ChevronRight />
              </Link>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}