
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import { Navbar } from "./components/Navbar";
import { Home } from "./pages/home";

function App() {
  return (
    <BrowserRouter>
      <Navbar
        title="Locadora de Veículos"
        items={[
          { label: "Início", path: "/" }
        ]}
      />

      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
