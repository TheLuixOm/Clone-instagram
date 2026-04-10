import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Link } from "react-router-dom";

function renderMentions(text) {
  if (!text) return null;
  const parts = text.split(/(@[a-zA-Z0-9_]+)/g);
  return parts.map((part, i) => {
    if (/^@[a-zA-Z0-9_]+$/.test(part)) {
      const username = part.slice(1);
      return <Link key={i} to={`/perfil/${username}`} style={{color:'#0095f6',textDecoration:'none'}}>@{username}</Link>;
    }
    return <span key={i}>{part}</span>;
  });
}


const HistoriasUsuario = () => {
  const { userId } = useParams();
  const [stories, setStories] = useState([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [dmInput, setDmInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sentMsg, setSentMsg] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser) {
      navigate("/");
      return;
    }
    setUser(storedUser);
    setLoading(true);
    fetch(`/api/story/user/${userId}`)
      .then(res => res.json())
      .then(data => {
        setStories(data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId, navigate]);

  useEffect(() => {
    if (stories.length > 0 && user) {
      // Marcar como vista la historia actual
      fetch(`/api/story/view/${stories[current]._id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user._id })
      });
      // Avanzar automaticamente despues de 7s
      const timer = setTimeout(() => {
        if (current < stories.length - 1) setCurrent(c => c + 1);
        else navigate(-1); 
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [current, stories, user, navigate]);

  if (loading) return <StoryViewContainer>Cargando...</StoryViewContainer>;
  if (!stories.length) return <StoryViewContainer>No hay historias activas.</StoryViewContainer>;

  const story = stories[current];
  const quickEmojis = ["❤️", "😂", "😮", "😢", "🔥"];

  async function handleQuickReact(emoji) {
    if (!user || !story.user?.username || user.username === story.user.username) return;
    setSending(true);
    setSentMsg("");
    try {
      await fetch(`http://localhost:5000/api/mensaje`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from: user.username,
          to: story.user.username,
          mensaje: emoji + " (reacción a historia)",
          storyId: story._id
        })
      });
      setSentMsg("¡Reacción enviada!");
    } catch {
      setSentMsg("Error al enviar reacción");
    }
    setSending(false);
  }

  async function handleSendDM(e) {
    e.preventDefault();
    if (!dmInput.trim() || !user || !story.user?.username || user.username === story.user.username) return;
    setSending(true);
    setSentMsg("");
    try {
      await fetch(`http://localhost:5000/api/mensaje`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from: user.username,
          to: story.user.username,
          mensaje: dmInput + " (respuesta a historia)",
          storyId: story._id
        })
      });
      setSentMsg("¡Mensaje enviado!");
      setDmInput("");
    } catch {
      setSentMsg("Error al enviar mensaje");
    }
    setSending(false);
  }

  return (
    <StoryViewContainer>
      <StoryHeader>
        <StoryAvatar
          src={
            story.user?.photoURL
              ? (story.user.photoURL.startsWith('http')
                  ? story.user.photoURL
                  : `http://localhost:5000${story.user.photoURL}`)
              : '/images/avatar1.jpg'
          }
          alt="avatar"
        />
        <div className="storyUserInfo" style={{display:'flex', flexDirection:'column', gap:'2px'}}>
          <span className="username" style={{fontWeight:600}}>@{story.user?.username}</span>
          <span className="date" style={{color:'#aaa', fontSize:13, marginTop:'2px'}}>{new Date(story.createdAt).toLocaleString()}</span>
        </div>
        <StoryViewed $visto={story.viewers && story.viewers.includes(user._id)}>
          {story.viewers && story.viewers.includes(user._id) ? "Visto" : "No visto"}
        </StoryViewed>
      </StoryHeader>
      <StoryImage
        src={
          story.image.startsWith('http')
            ? story.image
            : story.image.startsWith('/story_images/')
              ? `http://localhost:5000${story.image}`
              : `http://localhost:5000/story_images/${story.image}`
        }
        alt="story"
      />
      <StoryText>{renderMentions(story.text)}</StoryText>

      {/* Reacciones y DM solo si no es tu propia historia */}
      {user && story.user?._id && user._id !== story.user._id && (
        <ReactBar>
          <QuickEmojis>
            {quickEmojis.map(e => (
              <EmojiBtn key={e} onClick={() => handleQuickReact(e)} disabled={sending}>{e}</EmojiBtn>
            ))}
          </QuickEmojis>
          <DMForm onSubmit={handleSendDM}>
            <DMInput
              type="text"
              value={dmInput}
              onChange={e => setDmInput(e.target.value)}
              placeholder="Responder con mensaje..."
              disabled={sending}
              maxLength={180}
            />
            <DMButton type="submit" disabled={sending || !dmInput.trim()}>Enviar</DMButton>
          </DMForm>
          {sentMsg && <SentMsg>{sentMsg}</SentMsg>}
        </ReactBar>
      )}

      <StoryNav>
        <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0}>Anterior</button>
        <button onClick={() => setCurrent(c => Math.min(stories.length - 1, c + 1))} disabled={current === stories.length - 1}>Siguiente</button>
        <button onClick={() => navigate(-1)}>Cerrar</button>
      </StoryNav>
    </StoryViewContainer>
  );
}



// --- Styled Components para reacciones y DM ---
const ReactBar = styled.div`
  margin: 10px 0 0 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
`;

const QuickEmojis = styled.div`
  display: flex;
  gap: 10px;
`;

const EmojiBtn = styled.button`
  font-size: 26px;
  background: none;
  border: none;
  cursor: pointer;
  transition: transform 0.13s;
  filter: grayscale(0.2);
  &:hover {
    transform: scale(1.18);
    filter: grayscale(0);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const DMForm = styled.form`
  display: flex;
  gap: 8px;
  width: 100%;
  max-width: 320px;
`;

const DMInput = styled.input`
  flex: 1;
  padding: 7px 12px;
  border-radius: 8px;
  border: 1.5px solid #232323;
  background: #222;
  color: #fff;
  font-size: 15px;
  outline: none;
  transition: border 0.2s;
  &:focus {
    border: 1.5px solid #0095f6;
  }
`;

const DMButton = styled.button`
  background: linear-gradient(90deg, #0095f6 0%, #c13584 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 7px 18px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: background 0.18s;
  &:disabled {
    background: #444;
    cursor: not-allowed;
  }
`;

const SentMsg = styled.div`
  color: #4bb543;
  font-size: 14px;
  margin-top: 2px;
`;

const StoryViewContainer = styled.div`
  width: 100vw;
  height: 100vh;
  background: #111;
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: fixed;
  top: 0; left: 0;
  z-index: 1000;
`;

const StoryHeader = styled.div`
  width: 340px;
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
  background: #19191a;
  border-radius: 14px;
  padding: 10px 16px;
  box-shadow: 0 2px 8px 0 rgba(0,0,0,0.10);
`;

const StoryAvatar = styled.img`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #0095f6;
  background: #232323;
`;

const StoryViewed = styled.span`
  margin-left: auto;
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.$visto ? '#4bb543' : '#c13584'};
  background: ${props => props.$visto ? '#1e2e1e' : '#2a1a22'};
  padding: 4px 12px;
  border-radius: 8px;
`;

const StoryImage = styled.img`
  width: 340px;
  height: 480px;
  object-fit: cover;
  border-radius: 18px;
  border: 3px solid #c13584;
  margin-bottom: 14px;
`;

const StoryText = styled.div`
  width: 340px;
  color: #eee;
  font-size: 16px;
  background: #19191a;
  border-radius: 10px;
  padding: 10px 16px;
  margin-bottom: 10px;
  min-height: 32px;
  box-shadow: 0 1px 4px 0 rgba(0,0,0,0.08);
`;

const StoryNav = styled.div`
  margin-top: 18px;
  display: flex;
  gap: 18px;
  button {
    background: #0095f6;
    color: #fff;
    border: none;
    border-radius: 8px;
    padding: 8px 18px;
    font-weight: 600;
    cursor: pointer;
    font-size: 15px;
  }
  button:disabled {
    background: #444;
    cursor: not-allowed;
  }
`;

export default HistoriasUsuario;