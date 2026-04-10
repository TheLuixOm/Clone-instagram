
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";

function Comments({ postId, user }) {
  const [comments, setComments] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!postId) return;
    setLoading(true);
    fetch(`/api/post/${postId}/comments`)
      .then(res => res.json())
      .then(data => setComments(data))
      .catch(() => setComments([]))
      .finally(() => setLoading(false));
  }, [postId]);

  async function handleComment(e) {
    e.preventDefault();
    if (!input.trim()) return;
    setError("");
    try {
      const res = await fetch(`/api/post/${postId}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user._id, text: input })
      });
      if (res.ok) {
        setInput("");
        // recargar comentarios
        fetch(`/api/post/${postId}/comments`)
          .then(res => res.json())
          .then(data => setComments(data));
      } else {
        const data = await res.json();
        setError(data.error || "Error al comentar");
      }
    } catch {
      setError("Error de red");
    }
  }

  return (
    <CommentsBox>
      <CommentForm onSubmit={handleComment}>
        <CommentInput
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Escribe un comentario..."
          disabled={!user}
        />
        <CommentButton type="submit" disabled={!user || !input.trim()}>Comentar</CommentButton>
      </CommentForm>
      {error && <ErrorMsg>{error}</ErrorMsg>}
      <CommentsList>
        {loading ? <LoadingMsg>Cargando comentarios...</LoadingMsg> :
          comments.length === 0 ? <NoCommentsMsg>No hay comentarios aún.</NoCommentsMsg> :
          comments.map(c => {
            let avatarUrl = '/images/avatar1.jpg';
            if (c.user && c.user.photoURL) {
              if (c.user.photoURL.startsWith('http')) {
                avatarUrl = c.user.photoURL;
              } else if (c.user.photoURL.startsWith('/profile_images/')) {
                avatarUrl = `http://localhost:5000${c.user.photoURL}`;
              }
            }
            return (
              <CommentItem key={c._id}>
                <CommentHeader>
                  <CommentAvatar src={avatarUrl} alt="avatar" />
                  <CommentUsername to={`/perfil/${c.user?.username || ''}`}>@{c.user?.username || 'usuario'}</CommentUsername>
                  <CommentDate>{c.date ? new Date(c.date).toLocaleString() : ''}</CommentDate>
                </CommentHeader>
                <CommentText>{renderMentions(c.text)}</CommentText>
              </CommentItem>
            );
          })
        }
      </CommentsList>
    </CommentsBox>
  );
}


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

const CommentsBox = styled.div`
  margin-top: 18px;
  background: #181818;
  border-radius: 14px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.10);
  padding: 18px 18px 10px 18px;
`;

const CommentForm = styled.form`
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 10px;
`;

const CommentInput = styled.input`
  flex: 1;
  padding: 8px 12px;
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

const CommentButton = styled.button`
  background: linear-gradient(90deg, #0095f6 0%, #6a82fb 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 18px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: background 0.18s;
  &:disabled {
    background: #444;
    cursor: not-allowed;
  }
`;

const ErrorMsg = styled.div`
  color: #e63946;
  margin-bottom: 8px;
  font-size: 14px;
`;

const CommentsList = styled.div`
  margin-top: 8px;
`;

const LoadingMsg = styled.div`
  color: #aaa;
  font-size: 15px;
`;

const NoCommentsMsg = styled.div`
  color: #aaa;
  font-size: 15px;
`;

const CommentItem = styled.div`
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #232323;
`;

const CommentHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 2px;
`;

const CommentAvatar = styled.img`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #0095f6;
  background: #232323;
`;

const CommentUsername = styled(Link)`
  color: #0095f6;
  font-weight: 600;
  font-size: 15px;
  text-decoration: none;
  margin-right: 6px;
  &:hover {
    text-decoration: underline;
  }
`;

const CommentDate = styled.span`
  color: #aaa;
  font-size: 12px;
  margin-left: auto;
`;

const CommentText = styled.div`
  color: #eee;
  font-size: 15px;
  margin-left: 42px;
  margin-top: 2px;
  word-break: break-word;
`;

export default Comments;
