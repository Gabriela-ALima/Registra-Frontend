import { BrowserRouter, Routes, Route, Outlet, useNavigate } from 'react-router-dom';
import { Navbar } from './components/navbar/Navbar';
import { Footer } from './components/footer/Footer';
import { RotaProtegida } from './components/rota-protegida/RotaProtegida';
import { Home } from './pages/home/Home';
import { SolicitacaoCadastro } from './pages/SolicitacaoCadastro';
import { LoginAssociado } from './pages/login-associado/LoginAssociado';
import { LayoutAssociado } from './layouts/LayoutAssociado';
import { MeuPainel } from './pages/associado/MeuPainel';
import { MeuCadastro } from './pages/associado/MeuCadastro';
import { MeusDocumentos } from './pages/associado/MeusDocumentos';
import { EventosAssociado } from './pages/associado/EventosAssociado';
import { MeusPagamentos } from './pages/associado/MeusPagamentos';
import { ServicosAssociado } from './pages/associado/ServicosAssociado';
import { MinhasReservas } from './pages/associado/MinhasReservas';
import { LoginColaborador } from './pages/login-colaborador/LoginColaborador';
import { LayoutColaborador } from './layouts/LayoutColaborador';
import { VisaoGeralColaborador } from './pages/colaborador/VisaoGeralColaborador';
import { AssociadosColaborador } from './pages/colaborador/AssociadosColaborador';
import { AprovacoesColaborador } from './pages/colaborador/AprovacoesColaborador';
import { EventosColaborador } from './pages/colaborador/EventosColaborador';
import { ReservasColaborador } from './pages/colaborador/ReservasColaborador';
import { PagamentosColaborador } from './pages/colaborador/PagamentosColaborador';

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

function RotaSolicitacaoCadastro() {
  const navigate = useNavigate();

  return (
    <SolicitacaoCadastro
      onVoltar={() => navigate('/')}
      onTrocarArea={() => navigate('/login-colaborador')}
      onSucesso={() => navigate('/login-associado')}
    />
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<LayoutPublico />}>
          <Route path="/" element={<Home />} />
        </Route>

        <Route path="/associe-se" element={<RotaSolicitacaoCadastro />} />
        <Route path="/login-associado" element={<LoginAssociado />} />
        <Route path="/login-colaborador" element={<LoginColaborador />} />

        <Route
          element={
            <RotaProtegida
              perfil="ASSOCIADO"
              redirecionarPara="/login-associado"
            />
          }
        >
          <Route path="/associado" element={<LayoutAssociado />}>
            <Route path="painel" element={<MeuPainel />} />
            <Route path="cadastro" element={<MeuCadastro />} />
            <Route path="documentos" element={<MeusDocumentos />} />
            <Route path="eventos" element={<EventosAssociado />} />
            <Route path="pagamentos" element={<MeusPagamentos />} />
            <Route path="servicos" element={<ServicosAssociado />} />
            <Route path="reservas" element={<MinhasReservas />} />
          </Route>
        </Route>

        <Route
          element={
            <RotaProtegida
              perfil="COLABORADOR"
              redirecionarPara="/login-colaborador"
            />
          }
        >
          <Route path="/colaborador" element={<LayoutColaborador />}>
            <Route path="visao-geral" element={<VisaoGeralColaborador />} />
            <Route path="associados" element={<AssociadosColaborador />} />
            <Route path="aprovacoes" element={<AprovacoesColaborador />} />
            <Route path="eventos" element={<EventosColaborador />} />
            <Route path="reservas" element={<ReservasColaborador />} />
            <Route path="pagamentos" element={<PagamentosColaborador />} />
          </Route>
        </Route>

        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;