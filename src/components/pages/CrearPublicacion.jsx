import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";

function CrearPublicacion() {
  const navigate = useNavigate();
  const [createImage, setCreateImage] = useState(null);
  const [createPreview, setCreatePreview] = useState(null);
  const [createCaption, setCreateCaption] = useState("");
  const [createError, setCreateError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef();

  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) {
    navigate("/");
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreateError("");
    if (!createCaption.trim() && !createImage) {
      setCreateError("Agrega un comentario o una imagen");
      return;
    }
    if (createCaption.length > 200) {
      setCreateError("Máximo 200 caracteres");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append("userId", user._id);
    formData.append("caption", createCaption);
    if (createImage) formData.append("image", createImage);
    await fetch("/api/post/create", {
      method: "POST",
      body: formData
    });
    setLoading(false);
    navigate("/home");
  };

  return (
    <CrearContainer>
      <FormBox>
        <h2 style={{textAlign:'center', marginBottom:24, fontWeight:700, letterSpacing:1}}>Nueva publicación</h2>
        <StyledForm onSubmit={handleSubmit}>
          <input
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            ref={fileInputRef}
            onChange={e => {
              const file = e.target.files[0];
              if (file) {
                setCreateImage(file);
                const reader = new FileReader();
                reader.onload = ev => setCreatePreview(ev.target.result);
                reader.readAsDataURL(file);
              }
            }}
          />
          <ImagePreviewBox>
            <ImageButton type="button" onClick={() => fileInputRef.current.click()}>
              {createPreview ? 'Cambiar imagen' : 'Seleccionar imagen'}
            </ImageButton>
            {createPreview && <PreviewImg src={createPreview} alt="preview" />}
          </ImagePreviewBox>
          <StyledTextarea
            placeholder="Escribe un comentario... (máx. 200 caracteres, puedes mencionar con @usuario)"
            value={createCaption}
            onChange={e => setCreateCaption(e.target.value)}
            maxLength={200}
          />
          <FormFooter>
            <CharCount $error={createCaption.length > 200}>{createCaption.length}/200</CharCount>
            <ActionButton type="submit" disabled={loading}>{loading ? 'Publicando...' : 'Publicar'}</ActionButton>
            <CancelButton type="button" onClick={() => navigate("/home") }>Cancelar</CancelButton>
          </FormFooter>
          {createError && <ErrorMsg>{createError}</ErrorMsg>}
        </StyledForm>
      </FormBox>
    </CrearContainer>
  );
}

const CrearContainer = styled.div`
  width: 100vw;
  min-height: 100vh;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const FormBox = styled.div`
  background: #181818;
  border-radius: 18px;
  padding: 36px 32px 28px 32px;
  min-width: 340px;
  max-width: 95vw;
  box-shadow: 0 4px 32px 0 rgba(0,0,0,0.18);
  color: #fff;
`;

const StyledForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

const ImagePreviewBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 8px;
`;

const ImageButton = styled.button`
  background: linear-gradient(90deg, #0095f6 0%, #6a82fb 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 22px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  margin-bottom: 12px;
  transition: background 0.18s;
  &:hover {
    background: linear-gradient(90deg, #6a82fb 0%, #0095f6 100%);
  }
`;

const PreviewImg = styled.img`
  width: 180px;
  border-radius: 12px;
  margin-bottom: 10px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.13);
  border: 2px solid #0095f6;
`;

const StyledTextarea = styled.textarea`
  width: 90%;
  min-width: 220px;
  max-width: 380px;
  min-height: 70px;
  border-radius: 10px;
  padding: 10px 12px;
  border: 1.5px solid #232323;
  background: #222;
  color: #fff;
  font-size: 15px;
  outline: none;
  margin: 0 auto 0 auto;
  display: block;
  transition: border 0.2s;
  resize: none;
  &:focus {
    border: 1.5px solid #0095f6;
  }
`;

const FormFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 2px;
`;

const CharCount = styled.span`
  font-size: 13px;
  color: ${props => props.$error ? '#e63946' : '#aaa'};
`;

const ActionButton = styled.button`
  background: linear-gradient(90deg, #0095f6 0%, #6a82fb 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 22px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  margin-left: 10px;
  transition: background 0.18s;
  &:hover {
    background: linear-gradient(90deg, #6a82fb 0%, #0095f6 100%);
  }
  &:disabled {
    background: #444;
    cursor: not-allowed;
  }
`;

const CancelButton = styled.button`
  background: #232323;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 18px;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  margin-left: 10px;
  transition: background 0.18s;
  &:hover {
    background: #333;
  }
`;

const ErrorMsg = styled.p`
  color: #e63946;
  margin-top: 8px;
  text-align: center;
`;

export default CrearPublicacion;
