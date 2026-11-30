
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from 'react-router-dom'

import { Home } from './pages/home'

function App() {
  return (
    <BrowserRouter>
      <nav className="navbar navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand" to="/">
            Locadora de Veículos
          </Link>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
