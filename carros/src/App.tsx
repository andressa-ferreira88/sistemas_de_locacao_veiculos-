
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";
import { LocacaoDetalhe } from "./pages/locacoes/LocacaoDetalhe";
import { DevolucaoForm } from "./pages/locacoes/DevolucaoForm";

import { LocacaoList } from "./pages/locacoes/LocacaoList";
import { LocacaoForm } from "./pages/locacoes/LocacaoForm";

import { ManutencaoHistorico } from "./pages/manutencoes/ManutencaoHistorico";
import { ManutencaoList } from "./pages/manutencoes/ManutencaoList";
import { ManutencaoForm } from "./pages/manutencoes/ManutencaoForm";

import { ClienteList } from "./pages/clientes/ClienteList";
import { ClienteForm } from "./pages/clientes/ClienteForm";

import { Navbar } from "./components/Navbar";
import { Home } from "./pages/home";

import { MarcaList } from "./pages/marcas/MarcaList";
import { MarcaForm } from "./pages/marcas/MarcaForm";

import { CategoriaList } from "./pages/categorias/CategoriaList";
import { CategoriaForm } from "./pages/categorias/CategoriaForm";

import { ModeloList } from "./pages/modelos/ModeloList";
import { ModeloForm } from "./pages/modelos/ModeloForm";

import { VeiculoList } from "./pages/veiculos/VeiculoList";
import { VeiculoForm } from "./pages/veiculos/VeiculoForm";

function App() {
  return (
    <BrowserRouter>

      <Navbar
        title="Locadora de Veículos"
        items={[
          { label: "Início", path: "/" },
          { label: "Marcas", path: "/marcas" },
          { label: "Categorias", path: "/categorias" },
          { label: "Modelos", path: "/modelos" },
          { label: "Veículos", path: "/veiculos" },
          { label: "Clientes", path: "/clientes" },
          { label: "Manutenções", path: "/manutencoes" },
          { label: "Locações", path: "/locacoes" }

        ]}
      />

      <Routes>

        <Route path="/" element={<Home />} />

        <Route
          path="/marcas"
          element={<MarcaList />}
        />

        <Route
          path="/marcas/novo"
          element={<MarcaForm />}
        />

        <Route
          path="/marcas/editar/:id"
          element={<MarcaForm />}
        />

        <Route
          path="/categorias"
          element={<CategoriaList />}
        />

        <Route
          path="/categorias/novo"
          element={<CategoriaForm />}
        />

        <Route
          path="/categorias/editar/:id"
          element={<CategoriaForm />}
        />

        <Route
          path="/modelos"
          element={<ModeloList />}
        />

        <Route
          path="/modelos/novo"
          element={<ModeloForm key="novo-modelo" />}
        />

        <Route
          path="/modelos/editar/:id"
          element={<ModeloForm key="editar-modelo" />}
        />

        <Route
          path="/veiculos"
          element={<VeiculoList />}
        />

        <Route
          path="/veiculos/novo"
          element={<VeiculoForm key="novo-veiculo" />}
        />

        <Route
          path="/veiculos/editar/:id"
          element={<VeiculoForm key="editar-veiculo" />}
        />

        <Route
          path="/clientes"
          element={<ClienteList />}
        />

        <Route
          path="/clientes/novo"
          element={<ClienteForm key="novo-cliente" />}
        />

        <Route
          path="/clientes/editar/:id"
          element={<ClienteForm key="editar-cliente" />}
        />

        <Route
          path="/manutencoes"
          element={<ManutencaoList />}
        />

        <Route
          path="/manutencoes/novo"
          element={<ManutencaoForm key="nova-manutencao" />}
        />

        <Route
          path="/manutencoes/editar/:id"
          element={<ManutencaoForm key="editar-manutencao" />}
        />
        <Route
          path="/veiculos/:veiculoId/manutencoes"
          element={<ManutencaoHistorico />}
        />
        <Route
          path="/locacoes"
          element={<LocacaoList />}
        />

        <Route
          path="/locacoes/novo"
          element={<LocacaoForm />}
        />
        <Route
          path="/locacoes/detalhes/:id"
          element={<LocacaoDetalhe />}
        />
        <Route
          path="/locacoes/devolucao/:id"
          element={<DevolucaoForm />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
