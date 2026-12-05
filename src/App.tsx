import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { Navbar } from './components/navbar/Navbar';
import { Footer } from './components/footer/Footer';
import { Home } from './pages/home/Home';
import { LoginAssociado } from './pages/login-associado/LoginAssociado';
import { LayoutAssociado } from './layouts/LayoutAssociado';
import { MeuPainel } from './pages/associado/MeuPainel';
import { MeuCadastro } from './pages/associado/MeuCadastro';

function LayoutPublico() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<LayoutPublico />}>
          <Route path="/" element={<Home />} />
        </Route>

        <Route path="/login-associado" element={<LoginAssociado />} />

        <Route path="/associado" element={<LayoutAssociado />}>
          <Route path="painel" element={<MeuPainel />} />
          <Route path="cadastro" element={<MeuCadastro />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;