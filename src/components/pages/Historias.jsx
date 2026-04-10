import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { FaPlusSquare } from "react-icons/fa";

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

// Fondo global
const PageWrapper = styled.div`
  min-height: 100vh;
  width: 100vw;
  background: linear-gradient(120deg, #232526 0%, #414345 100%);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 48px 0 32px 0;
  box-sizing: border-box;
`;

const Historias = () => {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [createImage, setCreateImage] = useState(null);
  const [createPreview, setCreatePreview] = useState(null);
  const [createText, setCreateText] = useState("");
  const [createError, setCreateError] = useState("");
  const fileInputRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser) {
      navigate("/");
      return;
    }
    setUser(storedUser);
    setLoading(true);
    fetch(`/api/story/feed/${storedUser._id}`)
      .then(res => res.json())
      .then(data => {
        setStories(data || []);
        setLoading(false);
      })
      .catch(() => {
        setError("No se pudieron cargar las historias");
        setLoading(false);
      });
  }, [navigate]);

  const handleView = async (storyId) => {
    if (!user) return;
    await fetch(`/api/story/view/${storyId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user._id })
    });
  };

  // Crear historia
  const handleCreateStory = async (e) => {
    e.preventDefault();
    setCreateError("");
    if (!createImage) {
      setCreateError("Selecciona una imagen");
      return;
    }
    const formData = new FormData();
    formData.append("userId", user._id);
    formData.append("image", createImage);
    formData.append("text", createText);
    try {
      const res = await fetch("/api/story", {
        method: "POST",
        body: formData
      });
      if (!res.ok) throw new Error("No se pudo crear la historia");
      setShowCreate(false);
      setCreateImage(null);
      setCreatePreview(null);
      setCreateText("");
      // Refrescar historias
      setLoading(true);
      fetch(`/api/story/feed/${user._id}`)
        .then(res => res.json())
        .then(data => {
          setStories(data || []);
          setLoading(false);
        });
    } catch (err) {
      setCreateError(err.message || "Error al crear historia");
    }
  };

  return (
    <PageWrapper>
      <StoriesContainer>
        <h2>Historias de tus seguidos</h2>
        <CreateStoryBar>
          <Avatar src={user?.photoURL ? `/profile_images/${user.photoURL}` : "/images/avatar1.jpg"} alt="avatar" />
          <CreateButton onClick={()=>setShowCreate(v=>!v)}>
            <FaPlusSquare style={{marginRight:8}}/>{showCreate ? 'Cancelar' : 'Crear historia'}
          </CreateButton>
        </CreateStoryBar>
        {showCreate && (
          <CreateForm onSubmit={handleCreateStory}>
            <FileLabel>
              {createPreview ? (
                <PreviewImg src={createPreview} alt="preview" />
              ) : (
                <>
                  <FileIcon viewBox="0 0 24 24">
                    <path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2ZM5 5h14v7.17l-2.59-2.58a2 2 0 0 0-2.82 0L7 17H5V5Zm0 14v-2l5-5 4 4 5-5v8H5Z" fill="#888"/>
                  </FileIcon>
                  <span>Selecciona una imagen</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={e => {
                  setCreateImage(e.target.files[0]);
                  setCreatePreview(e.target.files[0] ? URL.createObjectURL(e.target.files[0]) : null);
                }}
                style={{display:'none'}}
              />
            </FileLabel>
            <TextInput
              type="text"
              placeholder="Texto, emojis o menciones (@usuario)"
              value={createText}
              onChange={e => setCreateText(e.target.value)}
              maxLength={120}
            />
            <ButtonRow>
              <CreateButton type="submit">Publicar</CreateButton>
            </ButtonRow>
            {createError && <div style={{color:'#e63946',marginTop:8}}>{createError}</div>}
          </CreateForm>
        )}
        {loading ? (
          <p style={{ color: '#fff' }}>Cargando historias...</p>
        ) : error ? (
          <p style={{ color: '#e63946' }}>{error}</p>
        ) : stories.length === 0 ? (
          <p style={{ color: '#fff' }}>No hay historias activas.</p>
        ) : (
          <StoriesList>
            {stories.map(story => (
              <StoryBox key={story._id} onClick={() => handleView(story._id)}>
                <img
                  src={
                    story.image.startsWith('http')
                      ? story.image
                      : story.image.startsWith('/story_images/')
                        ? `http://localhost:5000${story.image}`
                        : `http://localhost:5000/story_images/${story.image}`
                  }
                  alt="story"
                />
                <div className="storyInfo">
                  <span className="username">@{story.user?.username}</span>
                  <span className="text">{renderMentions(story.text)}</span>
                  <span className="date">{new Date(story.createdAt).toLocaleString()}</span>
                  <span className="viewed">{story.viewers && story.viewers.includes(user._id) ? "Visto" : "No visto"}</span>
                </div>
              </StoryBox>
            ))}
          </StoriesList>
        )}
      </StoriesContainer>
    </PageWrapper>
  );
}


const FileLabel = styled.label`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 180px;
  height: 180px;
  background: #232526;
  border: 2px dashed #444;
  border-radius: 18px;
  color: #aaa;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  margin-bottom: 18px;
  transition: border 0.2s, background 0.2s;
`;

const FileIcon = styled.svg`
  width: 48px;
  height: 48px;
  margin-bottom: 4px;
  opacity: 0.7;
`;
const CreateStoryBar = styled.div`
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 18px;
`;

const Avatar = styled.img`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #0095f6;
`;

const CreateButton = styled.button`
  background: linear-gradient(90deg, #0095f6 0%, #6a82fb 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 22px;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  transition: background 0.18s;
  :hover {
    background: linear-gradient(90deg, #6a82fb 0%, #0095f6 100%);
  }
`;

const CreateForm = styled.form`
  background: #181818;
  border-radius: 16px;
  padding: 28px 24px 18px 24px;
  margin-bottom: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 2px 16px 0 rgba(0,0,0,0.10);
`;

const PreviewImg = styled.img`
  width: 180px;
  height: 180px;
  object-fit: cover;
  border-radius: 18px;
  border: 3px solid #c13584;
  margin-bottom: 18px;
`;

const TextInput = styled.input`
  width: 90%;
  max-width: 340px;
  margin-bottom: 18px;
  padding: 10px 14px;
  border-radius: 8px;
  border: 1.5px solid #444;
  background: #222;
  color: #fff;
  font-size: 16px;
`;

const ButtonRow = styled.div`
  display: flex;
  gap: 18px;
  width: 100%;
  justify-content: center;
  margin-bottom: 0;
`;

const StoriesContainer = styled.div`
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  background: #181818ee;
  border-radius: 22px;
  padding: 36px 24px 32px 24px;
  color: #fff;
  box-shadow: 0 8px 32px 0 rgba(0,0,0,0.18);
  border: 1.5px solid #232526;
`;

const StoriesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const StoryBox = styled.div`
  display: flex;
  align-items: center;
  gap: 18px;
  background: #222;
  border-radius: 12px;
  padding: 14px 18px;
  cursor: pointer;
  img {
    width: 72px;
    height: 72px;
    border-radius: 12px;
    object-fit: cover;
    border: 2px solid #c13584;
  }
  .storyInfo {
    display: flex;
    flex-direction: column;
    gap: 4px;
    .username {
      font-weight: 600;
      color: #fff;
    }
    .text {
      color: #eee;
      font-size: 15px;
    }
    .date {
      color: #aaa;
      font-size: 13px;
    }
    .viewed {
      color: #c13584;
      font-size: 13px;
      font-weight: 600;
    }
  }
`;

export default Historias;
