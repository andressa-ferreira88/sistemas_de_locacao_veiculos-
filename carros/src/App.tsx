
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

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
          { label: "Categorias", path: "/categorias" }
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

      </Routes>

    </BrowserRouter>
  );
}

export default App;
