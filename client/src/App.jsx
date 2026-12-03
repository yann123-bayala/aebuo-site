// Routes de l'application : chaque URL affiche un composant de page.
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LangProvider } from './i18n/LangContext.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Events from './pages/Events.jsx';
import Team from './pages/Team.jsx';
import Gallery from './pages/Gallery.jsx';
import NotFound from './pages/NotFound.jsx';

function Placeholder({ name }) {
  return (
    <div className="container page-head">
      <h1>{name}</h1>
    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/evenements" element={<Events />} />
            <Route path="/bureau" element={<Team />} />
            <Route path="/galerie" element={<Gallery />} />
            <Route path="/adhesion" element={<Placeholder name="Adhérer" />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LangProvider>
  );
}
