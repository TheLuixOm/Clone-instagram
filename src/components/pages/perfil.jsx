import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { useParams } from "react-router-dom";

function Perfil() {
  const [historias, setHistorias] = useState([]);
  const [loadingHistorias, setLoadingHistorias] = useState(true);
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [edit, setEdit] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef();


  // Permitir buscar por username o por ID
  let localUser = null;
  try {
    localUser = JSON.parse(localStorage.getItem("user"));
  } catch {}
  let userId = id || (localUser?.id || localUser?._id);
  const isUsername = userId && isNaN(userId) && !/^[0-9a-fA-F]{24}$/.test(userId);

  useEffect(() => {
    if (!userId) return;
    setError("");
    // Si es username, buscar por username, si no por ID
    const url = isUsername ? `/api/auth/username/${userId}` : `/api/auth/user/${userId}`;
    fetch(url)
      .then(async res => {
        const text = await res.text();
        if (text.trim().startsWith('<')) {
          throw new Error('El backend no respondió con JSON. ¿Está corriendo el backend y la ruta /api/user/:id existe?');
        }
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error('Respuesta inválida del backend');
        }
        if (!res.ok) {
          throw new Error(data.error || "No se pudo cargar el perfil");
        }
        return data;
      })
      .then(data => {
        setUser(data);
        setDisplayName(data.username || "");
        setEmail(data.email || "");
        // Si hay foto de perfil, usar la ruta absoluta
        if (data.photoURL && data.photoURL !== "") {
          setPhotoPreview(data.photoURL.startsWith("http") ? data.photoURL : data.photoURL.startsWith("/profile_images/") ? data.photoURL : `/profile_images/${data.photoURL}`);
        } else {
          setPhotoPreview(null);
        }
        // Cargar historias del usuario
        setLoadingHistorias(true);
        fetch(`/api/story/user/${data._id}`)
          .then(res => res.json())
          .then(hist => {
            setHistorias(hist || []);
            setLoadingHistorias(false);
          })
          .catch(() => {
            setHistorias([]);
            setLoadingHistorias(false);
          });
      })
      .catch(err => setError(err.message || "No se pudo cargar el perfil"));
  }, [userId, isUsername]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onload = ev => setPhotoPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const formData = new FormData();
      formData.append("username", displayName);
      formData.append("email", email);
      if (photo) formData.append("photo", photo);
      const res = await fetch(`/api/auth/user/${userId}`, {
        method: "PUT",
        body: formData,
      });
      if (!res.ok) throw new Error();
      // Refrescar datos desde el backend tras guardar
      const updated = await res.json();
      setUser(updated);
      setEdit(false);
      setSuccess("Perfil actualizado");
      setPhoto(null);
      // Solo actualizar localStorage si es el usuario actual y los datos cambiaron
      const localUser = JSON.parse(localStorage.getItem("user"));
      if (localUser && (localUser._id === updated._id)) {
        const userBasic = {
          _id: updated._id,
          username: updated.username,
          email: updated.email,
          photoURL: updated.photoURL || ""
        };
        localStorage.setItem("user", JSON.stringify(userBasic));
      }
    } catch {
      setError("Error al guardar cambios");
    }
  };

  if (!userId) {
    return (
      <PerfilContainer>
        <PerfilBox>
          <h2>Inicia sesión para ver tu perfil</h2>
        </PerfilBox>
      </PerfilContainer>
    );
  }
  if (!user) {
    return (
      <PerfilContainer>
        <PerfilBox>
          <h2>Cargando perfil...</h2>
          {error && <div className="error-msg">{error}</div>}
        </PerfilBox>
      </PerfilContainer>
    );
  }

  return (
    <PerfilContainer>
      <PerfilBox>
        <div className="perfil-header">
          <div className="perfil-foto">
            <img
              src={photoPreview ? photoPreview : "/images/avatar1.jpg"}
              alt="avatar"
              onClick={() => edit && fileInputRef.current.click()}
              style={{ cursor: edit ? "pointer" : "default" }}
              onError={e => { e.target.onerror = null; e.target.src = "/images/avatar1.jpg"; }}
            />
            {edit && (
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                ref={fileInputRef}
                onChange={handlePhotoChange}
              />
            )}
          </div>
          <div className="perfil-info">
            <div className="perfil-username">@{user.username}</div>
            {userId === (user.id || user._id) && (
              <button className="edit-btn" onClick={() => setEdit(e => !e)}>{edit ? "Cancelar" : "Editar perfil"}</button>
            )}
          </div>
        </div>

        {/* Historias del usuario */}
        <HistoriasSection>
          <h3>Historias</h3>
          {loadingHistorias ? (
            <HistoriasMsg>Cargando historias...</HistoriasMsg>
          ) : historias.length === 0 ? (
            <HistoriasMsg>Este usuario no ha subido historias.</HistoriasMsg>
          ) : (
            <HistoriasGrid>
              {historias.map(hist => (
                <HistoriaThumb
                  key={hist._id}
                  onClick={() => window.location.href = `/historias/${user._id}`}
                  title={hist.text}
                >
                  <img
                    src={
                      hist.image.startsWith('http')
                        ? hist.image
                        : hist.image.startsWith('/story_images/')
                          ? `http://localhost:5000${hist.image}`
                          : `http://localhost:5000/story_images/${hist.image}`
                    }
                    alt="historia"
                  />
                </HistoriaThumb>
              ))}
            </HistoriasGrid>
          )}
        </HistoriasSection>

        <form className="perfil-form" onSubmit={handleSave}>
          <div className="perfil-row">
            <label>Nombre a mostrar</label>
            {edit ? (
              <input value={displayName} onChange={e => setDisplayName(e.target.value)} maxLength={24} required />
            ) : (
              <span className="perfil-value">{displayName}</span>
            )}
          </div>
          <div className="perfil-row">
            <label>Email</label>
            {edit ? (
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            ) : (
              <span className="perfil-value">{email}</span>
            )}
          </div>
          {edit && (
            <button className="save-btn" type="submit">Guardar cambios</button>
          )}
          {success && <div className="success-msg">{success}</div>}
          {error && <div className="error-msg">{error}</div>}
        </form>
      </PerfilBox>
    </PerfilContainer>



  );
}

const PerfilContainer = styled.div`
  width: 100vw;
  min-height: 100vh;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
`;
const PerfilBox = styled.div`
  background: #181818;
  border-radius: 18px;
  padding: 38px 38px 32px 38px;
  min-width: 340px;
  max-width: 95vw;
  box-shadow: 0 2px 24px 0 rgba(0,0,0,0.18);
  color: #fff;
  .perfil-header {
    display: flex;
    align-items: center;
    gap: 32px;
    margin-bottom: 32px;
  }
  .perfil-foto img {
    width: 110px;
    height: 110px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #0095f6;
    box-shadow: 0 2px 12px 0 rgba(0,149,246,0.10);
    background: #232323;
    transition: box-shadow 0.18s;
  }
  .perfil-info {
    display: flex;
    flex-direction: column;
    gap: 12px;
    .perfil-username {
      font-size: 22px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 6px;
    }
    .edit-btn {
      background: #232323;
      color: #0095f6;
      border: none;
      border-radius: 8px;
      padding: 8px 18px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.18s, color 0.18s;
    }
    .edit-btn:hover {
      background: #0095f6;
      color: #fff;
    }
  }
  .perfil-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
    margin-top: 18px;
  }
  .perfil-row {
    display: flex;
    align-items: center;
    gap: 18px;
    label {
      min-width: 120px;
      color: #aaa;
      font-size: 15px;
    }
    input {
      background: #232323;
      color: #fff;
      border: 1.5px solid #232323;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 15px;
      outline: none;
      transition: border 0.2s;
    }
    input:focus {
      border: 1.5px solid #0095f6;
    }
    .perfil-value {
      color: #fff;
      font-size: 16px;
      font-weight: 500;
    }
  }
  .save-btn {
    margin-top: 10px;
    background: linear-gradient(90deg, #0095f6 0%, #6a82fb 100%);
    color: #fff;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 600;
    padding: 10px 0;
    cursor: pointer;
    box-shadow: 0 2px 8px 0 rgba(0,149,246,0.10);
    letter-spacing: 0.5px;
    transition: background 0.2s, transform 0.1s;
  }
  .save-btn:hover {
    background: linear-gradient(90deg, #6a82fb 0%, #0095f6 100%);
    transform: translateY(-2px) scale(1.03);
  }
  .success-msg {
    color: #4bb543;
    background: #1e2d1e;
    border-radius: 6px;
    font-size: 14px;
    margin-top: 8px;
    text-align: center;
    padding: 7px 0;
    border: 1px solid #4bb543;
  }
  .error-msg {
    color: #e63946;
    background: #2d0007;
    border-radius: 6px;
    font-size: 14px;
    margin-top: 8px;
    text-align: center;
    padding: 7px 0;
    border: 1px solid #e63946;
  }
}
`;

export default Perfil;

// Historias UI
const HistoriasSection = styled.section`
  margin-bottom: 32px;
  margin-top: 12px;
  background: #181818;
  border-radius: 12px;
  padding: 18px 0 8px 0;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.08);
  h3 {
    margin: 0 0 12px 24px;
    color: #c13584;
    font-size: 20px;
    font-weight: 700;
  }
`;

const HistoriasMsg = styled.div`
  color: #aaa;
  font-size: 15px;
  margin: 0 0 12px 24px;
`;

const HistoriasGrid = styled.div`
  display: flex;
  gap: 16px;
  padding: 0 24px 12px 24px;
  flex-wrap: wrap;
`;

const HistoriaThumb = styled.div`
  width: 72px;
  height: 110px;
  border-radius: 14px;
  overflow: hidden;
  border: 2.5px solid #c13584;
  box-shadow: 0 2px 8px 0 rgba(193,53,132,0.10);
  cursor: pointer;
  background: #232323;
  transition: transform 0.13s, box-shadow 0.13s;
  display: flex;
  align-items: center;
  justify-content: center;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 12px;
  }
  &:hover {
    transform: scale(1.06);
    box-shadow: 0 4px 16px 0 rgba(193,53,132,0.18);
  }
`;
