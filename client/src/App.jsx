// Routes de l'application : chaque URL affiche un composant de page.
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LangProvider } from './i18n/LangContext.jsx';
import Layout from './components/Layout.jsx';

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
            <Route path="/" element={<Placeholder name="Accueil" />} />
            <Route path="/evenements" element={<Placeholder name="Événements" />} />
            <Route path="/bureau" element={<Placeholder name="Le bureau" />} />
            <Route path="/galerie" element={<Placeholder name="Galerie" />} />
            <Route path="/adhesion" element={<Placeholder name="Adhérer" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LangProvider>
  );
}
