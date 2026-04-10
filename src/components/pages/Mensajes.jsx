import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { FaCamera, FaEdit, FaSearch, FaSmile, FaImage, FaHeart, FaShare } from "react-icons/fa";

// Funcion para obtener el usuario logueado desde localStorage
function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

function Mensajes() {
  const [showForward, setShowForward] = useState(false);
  const [forwardMsg, setForwardMsg] = useState(null);
  const [forwardTo, setForwardTo] = useState(null);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const user = getUser();

  // Si no hay usuario logueado, no mostrar nada
  if (!user) return <Container style={{color:'#fff',justifyContent:'center',alignItems:'center'}}>Inicia sesión para ver tus mensajes</Container>;

  // Cargar seguidores y seguidos al iniciar
  useEffect(() => {
    async function fetchData() {
      if (!user) return;
      try {
        // Obtener info del usuario logueado 
        const res = await fetch(`http://localhost:5000/api/auth/user/${user._id}`);
        const data = await res.json();
        setFollowers(data.followers || []);
        setFollowing(data.following || []);
      } catch {
        setFollowers([]);
        setFollowing([]);
      }
    }
    fetchData();
  }, [user]);

  // Normalizar followers y following a arrays de IDs y objetos
  function getId(val) {
    if (!val) 
      return null;
    if (typeof val === 'string') 
      return val;
    if (val._id) 
      return val._id;
    return null;
  }
  // Arrays de IDs para comparacion
  const followerIds = followers.map(getId);
  const followingIds = following.map(getId);

  // Solo puedes enviar mensajes a quienes te siguen y tu sigues 
  const allowedUsers = followers.filter(f => {
    const id = getId(f);
    return followingIds.includes(id) && id !== user._id;
  });

 
  const filteredUsers = allowedUsers.filter(u => u.username && u.username.toLowerCase().includes(search.toLowerCase()));

  
  useEffect(() => {
    if (selected && !allowedUsers.some(u => getId(u) === getId(selected))) {
      setSelected(null);
    }

    
  }, [allowedUsers.length]);

  
  useEffect(() => {
    let ignore = false;
    if (!selected || !selected.username) return;
    setLoading(true);
    fetch(`http://localhost:5000/api/mensaje?from=${user.username}&to=${selected.username}`)
      .then(res => res.json())
      .then(data => { if (!ignore) setMessages(data); })
      .catch(err => { if (!ignore) setMessages([]); console.error('Error cargando mensajes:', err); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [selected && selected.username, user && user.username]);

  // Enviar mensaje
  async function handleSend(e) {
    e.preventDefault();
    if ((!input.trim() && !imageFile) || !selected) return;
    try {
      const formData = new FormData();
      formData.append('from', user.username);
      formData.append('to', selected.username);
      if (input.trim()) formData.append('mensaje', input);
      if (imageFile) formData.append('imagen', imageFile);
      const res = await fetch("http://localhost:5000/api/mensaje", {
        method: "POST",
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, {
          from: user.username,
          text: input,
          imagen: data.imagen || null,
          time: "ahora"
        }]);
        setInput("");
        setImageFile(null);
        setImagePreview(null);
      }
    } catch {}
  }

  return (
    <Container>
      <Sidebar>
        <Header>
          <span style={{fontFamily:'Dancing Script',fontSize:28,color:'#0095f6'}}>Luistagram</span>
          <FaEdit className="icon" />
        </Header>
        <SearchBox>
          <FaSearch />
          <input placeholder="Buscar" value={search} onChange={e => setSearch(e.target.value)} />
        </SearchBox>
        <ChatList>
          {filteredUsers.length === 0 && <NoUsers>No hay usuarios disponibles</NoUsers>}
          {filteredUsers.map((u) => (
            <ChatItem
              key={u._id}
              className={selected && selected.username === u.username ? "active" : ""}
              onClick={() => setSelected(u)}
            >
              <div className="avatar-circle">{u.username?.charAt(0).toUpperCase()}</div>
              <div className="info">
                <div className="user">{u.username}</div>
              </div>
            </ChatItem>
          ))}
        </ChatList>
      </Sidebar>
      <ChatArea>
        {selected ? (
          <>
            <ChatHeader>
              <div className="user">
                <div className="avatar-circle-big">{selected.username?.charAt(0).toUpperCase()}</div>
                <div>
                  <div className="username">{selected.username}</div>
                  <div className="status">Activo(a) ahora</div>
                </div>
              </div>
              <div className="actions">
                <FaCamera className="icon" />
                <FaEdit className="icon" />
              </div>
            </ChatHeader>
            <Messages>
              {loading ? <LoadingMsg>Cargando...</LoadingMsg> :
                messages.length === 0 ? <NoMsg>Aún no hay mensajes</NoMsg> :
                messages.map((msg, i) => (
                  <MsgBubble key={i} className={msg.from === user.username ? "me" : "other"}>
                    {msg.imagen && (
                      <div style={{marginBottom: msg.text ? 8 : 0}}>
                        <img
                          src={msg.imagen.startsWith('http') ? msg.imagen : `http://localhost:5000${msg.imagen}`}
                          alt="imagen"
                          style={{maxWidth: 180, maxHeight: 180, borderRadius: 10}}
                        />
                      </div>
                    )}
                    {msg.text || msg.mensaje}
                    <span className="time">{msg.time ? new Date(msg.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ""}</span>
                    <FaShare
                      className="icon"
                      title="Reenviar"
                      style={{marginLeft:8, cursor:'pointer', fontSize:18, color:'#aaa'}}
                      onClick={() => { setShowForward(true); setForwardMsg(msg); }}
                    />
                  </MsgBubble>
                ))}
      {/* Modal de reenviar mensaje */}
      {showForward && (
        <div style={{
          position:'fixed', top:0, left:0, width:'100vw', height:'100vh', background:'rgba(0,0,0,0.45)', zIndex:1000,
          display:'flex', alignItems:'center', justifyContent:'center'
        }}>
          <div style={{background:'#23272b', borderRadius:12, padding:32, minWidth:320, color:'#fff', boxShadow:'0 2px 16px #0008'}}>
            <h3 style={{marginTop:0}}>Reenviar mensaje a:</h3>
            <div style={{maxHeight:220, overflowY:'auto', marginBottom:18}}>
              {filteredUsers.filter(u => selected && u.username !== selected.username).length === 0 ? (
                <div style={{color:'#aaa'}}>No hay usuarios disponibles</div>
              ) : (
                filteredUsers.filter(u => selected && u.username !== selected.username).map(u => (
                  <div key={u._id} style={{padding:'8px 0', borderBottom:'1px solid #333', cursor:'pointer'}}
                    onClick={()=>setForwardTo(u)}>
                    @{u.username}
                  </div>
                ))
              )}
            </div>
            <div style={{display:'flex', gap:12, justifyContent:'flex-end'}}>
              <button onClick={()=>{setShowForward(false);setForwardMsg(null);setForwardTo(null);}} style={{background:'#444',color:'#fff',border:'none',borderRadius:6,padding:'7px 18px',cursor:'pointer'}}>Cancelar</button>
              <button
                disabled={!forwardTo}
                style={{background:'#0095f6',color:'#fff',border:'none',borderRadius:6,padding:'7px 18px',cursor:forwardTo?'pointer':'not-allowed',opacity:forwardTo?1:0.6}}
                onClick={async()=>{
                  if (!forwardTo || !forwardMsg) return;
                  const formData = new FormData();
                  formData.append('from', user.username);
                  formData.append('to', forwardTo.username);
                  if (forwardMsg.text) formData.append('mensaje', forwardMsg.text);
                  if (forwardMsg.imagen) {
                    // Descargar la imagen y volver a subirla
                    const response = await fetch(forwardMsg.imagen.startsWith('http') ? forwardMsg.imagen : `http://localhost:5000${forwardMsg.imagen}`);
                    const blob = await response.blob();
                    formData.append('imagen', new File([blob], 'reenviada.jpg', {type: blob.type}));
                  }
                  await fetch("http://localhost:5000/api/mensaje", {
                    method: "POST",
                    body: formData
                  });
                  setShowForward(false); setForwardMsg(null); setForwardTo(null);
                }}
              >Reenviar</button>
            </div>
          </div>
        </div>
      )}
            </Messages>
            <form onSubmit={handleSend} style={{ width: "100%" }}>
              <InputBar>
                <FaSmile className="icon" />
                <input
                  placeholder="Mensaje..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  disabled={!selected}
                />
                <label style={{margin:0, cursor:'pointer'}}>
                  <FaImage className="icon" />
                  <input
                    type="file"
                    accept="image/*"
                    style={{display:'none'}}
                    onChange={e => {
                      if (e.target.files && e.target.files[0]) {
                        setImageFile(e.target.files[0]);
                        setImagePreview(URL.createObjectURL(e.target.files[0]));
                      }
                    }}
                    disabled={!selected}
                  />
                </label>
                <FaHeart className="icon" />
              </InputBar>
              {imagePreview && (
                <div style={{paddingLeft:32, paddingBottom:8}}>
                  <img src={imagePreview} alt="preview" style={{maxWidth:120, maxHeight:120, borderRadius:8}} />
                  <button type="button" style={{marginLeft:8, color:'#e63946', background:'none', border:'none', cursor:'pointer'}} onClick={()=>{setImageFile(null);setImagePreview(null);}}>Quitar</button>
                </div>
              )}
            </form>
          </>
        ) : (
          <NoMsg>Selecciona un usuario para chatear</NoMsg>
        )}
      </ChatArea>
    </Container>
  );
}

const NoUsers = styled.div`
  color: #aaa;
  text-align: center;
  padding: 30px 0;
`;
const NoMsg = styled.div`
  color: #aaa;
  text-align: center;
  margin-top: 40px;
`;
const LoadingMsg = styled.div`
  color: #aaa;
  text-align: center;
  margin-top: 40px;
`;

// --- DARK THEME STYLES ---
const Container = styled.div`
  width: 100vw;
  height: 100vh;
  display: flex;
  background: #18191a;
`;
const Sidebar = styled.div`
  width: 350px;
  background: #242526;
  border-right: 1px solid #23272b;
  display: flex;
  flex-direction: column;
`;
const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28px 24px 18px 24px;
  font-size: 22px;
  font-weight: 700;
  color: #f5f6fa;
  .icon {
    font-size: 20px;
    cursor: pointer;
    color: #0095f6;
  }
`;
const SearchBox = styled.div`
  display: flex;
  align-items: center;
  background: #202225;
  border-radius: 8px;
  margin: 0 18px 18px 18px;
  padding: 7px 12px;
  color: #aaa;
  input {
    background: transparent;
    border: none;
    outline: none;
    color: #f5f6fa;
    margin-left: 10px;
    width: 100%;
    font-size: 15px;
  }
`;
const ChatList = styled.div`
  flex: 1;
  overflow-y: auto;
`;
const ChatItem = styled.div`
  display: flex;
  align-items: center;
  padding: 12px 20px;
  cursor: pointer;
  border-bottom: 1px solid #23272b;
  background: transparent;
  transition: background 0.15s;
  &.active, &:hover {
    background: #23272b;
  }
  .avatar-circle {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: linear-gradient(135deg, #0095f6 60%, #6a82fb 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    font-weight: bold;
    color: #fff;
    margin-right: 14px;
    border: 2px solid #23272b;
  }
  .info {
    flex: 1;
    .user {
      color: #f5f6fa;
      font-weight: 600;
      font-size: 16px;
    }
  }
`;
const ChatArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #18191a;
`;
const ChatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 32px 18px 32px;
  border-bottom: 1px solid #23272b;
  .user {
    display: flex;
    align-items: center;
    gap: 14px;
    .avatar-circle-big {
      width: 54px;
      height: 54px;
      border-radius: 50%;
      background: linear-gradient(135deg, #0095f6 60%, #6a82fb 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26px;
      font-weight: bold;
      color: #fff;
      margin-right: 10px;
      border: 2px solid #23272b;
    }
    .username {
      color: #f5f6fa;
      font-weight: 700;
      font-size: 17px;
    }
    .status {
      color: #aaa;
      font-size: 13px;
    }
  }
  .actions {
    display: flex;
    gap: 18px;
    .icon {
      font-size: 20px;
      color: #0095f6;
      cursor: pointer;
    }
  }
`;
const Messages = styled.div`
  flex: 1;
  padding: 32px 32px 0 32px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  overflow-y: auto;
  background: #18191a;
`;
const MsgBubble = styled.div`
  max-width: 60%;
  align-self: flex-start;
  background: #23272b;
  color: #f5f6fa;
  padding: 12px 18px;
  border-radius: 18px;
  font-size: 15px;
  position: relative;
  box-shadow: 0 2px 8px 0 rgba(0,0,0,0.10);
  &.me {
    align-self: flex-end;
    background: linear-gradient(135deg, #0095f6 60%, #6a82fb 100%);
    color: #fff;
  }
  .time {
    display: block;
    color: #aaa;
    font-size: 11px;
    margin-top: 6px;
    text-align: right;
  }
`;
const InputBar = styled.div`
  display: flex;
  align-items: center;
  padding: 18px 32px;
  border-top: 1px solid #23272b;
  background: #242526;
  .icon {
    color: #aaa;
    font-size: 20px;
    margin-right: 14px;
    cursor: pointer;
  }
  input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: #f5f6fa;
    font-size: 15px;
    padding: 10px 0;
  }
`;

export default Mensajes;
