import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import FloatingPaws from './components/FloatingPaws';
import Layout from "./components/Layout";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Perfil from "./pages/Perfil";

import Mapa from "./pages/Mapa";
import Adocao from "./pages/Adocao";
import PetDetalhes from "./pages/PetDetalhes";
import Apoio from "./pages/Apoio";
import Doar from "./pages/Doar";
import Mutiroes from "./pages/Mutiroes";
import PerdiMeuPet from "./pages/PerdiMeuPet";
import MeusAlertas from "./pages/MeusAlertas";
import AlertaPet from "./pages/AlertaPet";
import ViPetPerdido from "./pages/ViPetPerdido";
import NovoAlerta from "./pages/NovoAlerta";
import Acompanhamento from "./pages/Acompanhamento";
import EmBreve from "./pages/EmBreve";
import CadastroPet from "./pages/pets/CadastroPet";
import AdocaoForm from "./components/pets/AdocaoForm";

export default function App() {
  return (
    <BrowserRouter>
      {/* Patinhas flutuantes em TODAS as páginas */}
      <FloatingPaws />
      
      <Routes>
        {/* TODAS as rotas com Layout */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/mapa" element={<Mapa />} />
          <Route path="/adocao" element={<Adocao />} />
          <Route path="/pets/:id" element={<PetDetalhes />} />
          <Route path="/adocao/:id" element={<PetDetalhes />} />
          <Route path="/adocao/novo" element={<AdocaoForm />} />
          <Route path="/pets/novo" element={<CadastroPet />} />
          <Route path="/apoio" element={<Apoio />} />
          <Route path="/doar" element={<Doar />} />
          <Route path="/doacoes" element={<Navigate to="/doar" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/mutiroes" element={<Mutiroes />} />
          <Route path="/perdi-meu-pet" element={<PerdiMeuPet />} />
          <Route path="/novo-alerta" element={<NovoAlerta />} />
          <Route path="/meus-alertas" element={<MeusAlertas />} />
          <Route path="/alertapet/:id" element={<AlertaPet />} />
          <Route path="/vi-pet-perdido/:id" element={<ViPetPerdido />} />
          <Route path="/acompanhamento/:id" element={<Acompanhamento />} />
          <Route path="/embreve" element={<EmBreve />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}