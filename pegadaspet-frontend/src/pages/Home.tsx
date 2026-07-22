import {
  ArrowRight,
  BellRing,
  HandCoins,
  HeartHandshake,
  MapPinned,
  PawPrint,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PetCard from "../components/PetCard";
import SectionTitle from "../components/SectionTitle";
import { buscarEstatisticasHome, listarPets, type EstatisticasHome } from "../services/api";
import type { Pet } from "../types";

const pilares = [
  {
    icon: MapPinned,
    title: "Mapa colaborativo",
    text: "Registre animais encontrados, pets perdidos e ações públicas em tempo real.",
    to: "/mapa",
  },
  {
    icon: PawPrint,
    title: "MatchPet e adoção",
    text: "Encontre animais compatíveis com sua rotina e ofereça um novo lar.",
    to: "/adocao",
  },
  {
    icon: HeartHandshake,
    title: "Rede de apoio",
    text: "Localize clínicas solidárias, protetores, lares temporários e órgãos públicos.",
    to: "/apoio",
  },
  {
    icon: HandCoins,
    title: "Doar com segurança",
    text: "Apoie protetores autenticados e acompanhe o destino da contribuição.",
    to: "/doar",
  },
];

export default function Home() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [estatisticas, setEstatisticas] = useState<EstatisticasHome>({
    animais_ajudados: 0,
    adocoes_conectadas: 0,
    parceiros_solidarios: 0,
  });
  const [carregandoPets, setCarregandoPets] = useState(true);
  const [erroPets, setErroPets] = useState("");

  useEffect(() => {
    async function carregarHome() {
      try {
        setCarregandoPets(true);
        setErroPets("");

        const [dadosPets, dadosEstatisticas] = await Promise.all([
          listarPets(),
          buscarEstatisticasHome(),
        ]);

        const petsParaAdocao = dadosPets.filter(
          (pet) => pet.situacao === "para_adocao"
        );

        setPets(petsParaAdocao.slice(0, 3));
        setEstatisticas(dadosEstatisticas);
      } catch (erro) {
        console.error("Erro ao carregar a página inicial:", erro);
        setErroPets("Não foi possível carregar os animais no momento.");
      } finally {
        setCarregandoPets(false);
      }
    }

    carregarHome();
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            <ShieldCheck size={16} />
            Tecnologia pela causa animal
          </span>

          <h1>Uma rede inteira de proteção animal na palma da sua mão.</h1>

          <p>
            Reporte, encontre, adote, ajude e mobilize sua cidade com o Pegadas
            Pet.
          </p>

          <div className="hero-actions">
            <Link to="/mapa" className="button button-primary">
              Explorar o mapa
              <ArrowRight size={18} />
            </Link>

            <Link to="/cadastro" className="button button-light">
              Criar minha conta
            </Link>
          </div>

          <div className="hero-stats">
            <div>
              <strong>
                {estatisticas.animais_ajudados.toLocaleString("pt-BR")}
              </strong>
              <span>
                {estatisticas.animais_ajudados === 1
                  ? "animal ajudado"
                  : "animais ajudados"}
              </span>
            </div>
            <div>
              <strong>
                {estatisticas.adocoes_conectadas.toLocaleString("pt-BR")}
              </strong>
              <span>
                {estatisticas.adocoes_conectadas === 1
                  ? "adoção conectada"
                  : "adoções conectadas"}
              </span>
            </div>
            <div>
              <strong>
                {estatisticas.parceiros_solidarios.toLocaleString("pt-BR")}
              </strong>
              <span>
                {estatisticas.parceiros_solidarios === 1
                  ? "parceiro solidário"
                  : "parceiros solidários"}
              </span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-animal-collage">
            <img
              className="hero-animal-main float-slow"
              src="/adocao/cachorro-terrier.jpeg"
              alt="Cachorro disponível para adoção"
            />
            <img
              className="hero-animal-small hero-animal-top float-medium"
              src="/adocao/gato-siamese-dormindo.jpeg"
              alt="Gato disponível para adoção"
            />
            <img
              className="hero-animal-small hero-animal-bottom float-fast"
              src="/adocao/coelho-filhote.jpeg"
              alt="Coelho disponível para adoção"
            />
            <div className="map-floating-card">
              <BellRing size={20} />
              <div>
                <strong>Alerta próximo</strong>
                <span>Cão avistado a 800 m</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section container fade-in">
        <SectionTitle
          eyebrow="Tudo em um só lugar"
          title="Quatro pilares para transformar a causa animal"
          description="Uma plataforma integrada para cidadãos, protetores, clínicas e poder público."
        />

        <div className="pillar-grid">
          {pilares.map(({ icon: Icon, title, text, to }, index) => (
            <Link
              to={to}
              className="pillar-card"
              style={{
                animation: `card-enter 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 0.12}s forwards`,
                opacity: 0,
              }}
              key={title}
            >
              <span className="icon-box">
                <Icon />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="text-link">
                Conhecer recurso
                <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section section-soft fade-in">
        <div className="container">
          <SectionTitle
            eyebrow="Conexões que salvam"
            title="Animais que precisam da comunidade"
            description="Veja alguns dos registros recentes e participe dessa rede de cuidado."
          />

          {carregandoPets && (
            <div className="card-loading" style={{ height: '280px' }} />
          )}

          {!carregandoPets && erroPets && (
            <p className="empty-message">{erroPets}</p>
          )}

          {!carregandoPets && !erroPets && pets.length === 0 && (
            <p className="empty-message">
              Nenhum animal cadastrado no momento.
            </p>
          )}

          {!carregandoPets && !erroPets && pets.length > 0 && (
            <div className="pet-grid">
              {pets.map((pet, index) => (
                <div
                  key={pet.id}
                  style={{
                    animation: `card-enter 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 0.1 + 0.3}s forwards`,
                    opacity: 0,
                  }}
                >
                  <PetCard pet={pet} />
                </div>
              ))}
            </div>
          )}

          <div className="center-action">
            <Link className="button button-outline-dark" to="/adocao">
              Ver todos os animais
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section className="cta container fade-in">
        <div>
          <span className="eyebrow eyebrow-light">
            <Stethoscope size={16} />
            SOS Vet
          </span>
          <h2>Encontrou um animal ferido?</h2>
          <p>
            Acione a rede de clínicas e protetores próximos e receba orientação
            rapidamente.
          </p>
        </div>
        <Link to="/apoio" className="button button-light">
          Pedir ajuda agora
        </Link>
      </section>
    </>
  );
}