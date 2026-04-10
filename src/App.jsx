import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/pages/login";
import Registro from "./components/pages/registro";
import Home from "./components/pages/Home";
import Historias from "./components/pages/Historias";
import HistoriasUsuario from "./components/pages/HistoriasUsuario";
import Mensajes from "./components/pages/Mensajes";
import CrearPublicacion from "./components/pages/CrearPublicacion";
import Busqueda from "./components/pages/Busqueda";
import Perfil from "./components/pages/perfil"; 

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/home" element={<Home />} />
        <Route path="/mensajes" element={<Mensajes />} />
        <Route path="/crear" element={<CrearPublicacion />} />
        <Route path="/busqueda" element={<Busqueda />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/perfil/:id" element={<Perfil />} />
        <Route path="/historias" element={<Historias />} />
        <Route path="/historias/:userId" element={<HistoriasUsuario />} />
      </Routes>
    </Router>
  );
}

export default App;
