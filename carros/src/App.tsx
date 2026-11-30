import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import { ModeloList } from "./pages/modelos/ModeloList";
import { ModeloForm } from "./pages/modelos/ModeloForm";

import { Navbar } from "./components/Navbar";
import { Home } from "./pages/home";

import { MarcaList } from "./pages/marcas/MarcaList";
import { MarcaForm } from "./pages/marcas/MarcaForm";

import { CategoriaList } from "./pages/categorias/CategoriaList";
import { CategoriaForm } from "./pages/categorias/CategoriaForm";

function App() {
  return (
    <BrowserRouter>

      <Navbar
        title="Locadora de Veículos"
        items={[
          { label: "Início", path: "/" },
          { label: "Marcas", path: "/marcas" },
          { label: "Categorias", path: "/categorias" },
          { label: "Modelos", path: "/modelos" }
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

        <Route path="/modelos" element={<ModeloList />} />
        <Route path="/modelos/novo" element={<ModeloForm />} />
        <Route path="/modelos/editar/:id" element={<ModeloForm />} />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
