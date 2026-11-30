
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import { Navbar } from "./components/Navbar";
import { Home } from "./pages/home";

import { MarcaList } from "./pages/marcas/MarcaList";
import { MarcaForm } from "./pages/marcas/MarcaForm";

function App() {
  return (
    <BrowserRouter>

      <Navbar
        title="Locadora de Veículos"
        items={[
          { label: "Início", path: "/" },
          { label: "Marcas", path: "/marcas" }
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

      </Routes>

    </BrowserRouter>
  );
}

export default App;
