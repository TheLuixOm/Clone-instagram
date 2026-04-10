import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";

function Busqueda() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    const value = e.target.value;
    setQuery(value);
    setError("");
    if (value.length < 1) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/auth/search/${value}`);
      const data = await res.json();
      setResults(data);
    } catch (err) {
      setError("Error al buscar usuarios");
      setResults([]);
    }
    setLoading(false);
  };

  return (
    <BusquedaContainer>
      <Box>
        <h2>Buscar usuarios</h2>
        <input
          type="text"
          placeholder="Buscar por nombre de usuario..."
          value={query}
          onChange={handleSearch}
          autoFocus
        />
        {loading && <p style={{ color: '#aaa' }}>Buscando...</p>}
        {error && <p style={{ color: '#e63946' }}>{error}</p>}
        <ul>
          {results.map(user => (
            <li key={user._id} onClick={() => navigate(`/perfil/${user._id}`)}>
              <div className="user-info">
                <div className="avatar-circle">
                  <span>{user.username?.charAt(0).toUpperCase() || '?'}</span>
                </div>
                <div className="user-text">
                  <span className="username">@{user.username}</span>
                  <span className="email">{user.email}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {query && results.length === 0 && !loading && !error && (
          <p style={{ color: '#aaa' }}>No se encontraron usuarios.</p>
        )}
      </Box>
    </BusquedaContainer>
  );
}

const BusquedaContainer = styled.div`
  width: 100vw;
  min-height: 100vh;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Box = styled.div`
  background: #181818;
  border-radius: 16px;
  padding: 32px 28px 24px 28px;
  min-width: 340px;
  max-width: 95vw;
  box-shadow: 0 2px 24px 0 rgba(0,0,0,0.18);
  color: #fff;
  input {
    width: 100%;
    padding: 10px;
    border-radius: 8px;
    border: none;
    margin-bottom: 18px;
    font-size: 16px;
    background: #222;
    color: #fff;
  }
  ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  li {
    padding: 14px 0 14px 0;
    border-bottom: 1px solid #232323;
    cursor: pointer;
    color: #fff;
    font-size: 16px;
    display: flex;
    align-items: center;
    transition: background 0.18s, box-shadow 0.18s;
    border-radius: 10px;
    margin-bottom: 2px;
    &:hover {
      background: #232323;
      box-shadow: 0 2px 12px 0 rgba(0,149,246,0.10);
      transform: scale(1.01);
    }
    .user-info {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .avatar-circle {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: linear-gradient(135deg, #0095f6 60%, #6a82fb 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      font-weight: bold;
      color: #fff;
      box-shadow: 0 1px 6px 0 rgba(0,149,246,0.10);
      border: 2px solid #fff2;
    }
    .user-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .username {
      font-size: 16px;
      font-weight: 600;
      color: #fff;
    }
    .email {
      font-size: 13px;
      color: #aaa;
    }
  }
`;

export default Busqueda;
