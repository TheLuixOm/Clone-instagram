import React, { useRef, useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";

function Registro() {
  const navigate = useNavigate();
  const username = useRef();
  const email = useRef();
  const password = useRef();
  const confirmPassword = useRef();

  const [error, setError] = useState("");

  const handleRegisterForm = async (e) => {
    e.preventDefault();

    const user = username.current.value.trim();
    const mail = email.current.value.trim();
    const pass = password.current.value.trim();
    const confirm = confirmPassword.current.value.trim();

    if (!user || !mail || !pass || !confirm) {
      setError("Todos los campos son obligatorios.");
      return;
    }

    if (!mail.includes("@")) {
      setError("Correo inválido.");
      return;
    }

    if (pass.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (pass !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    // Llamada al backend para registrar usuario
    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, email: mail, password: pass })
      });
      const data = await res.json();
      if (res.ok) {
        alert("Registro exitoso. Ahora puedes iniciar sesión.");
        navigate("/");
      } else {
        setError(data.error || "Error al registrar usuario");
      }
    } catch (err) {
      setError("Error de conexión con el servidor");
    }
  };

  return (
    <RegisterContainer>
      <div className="registerWrapper">
        <div className="registerLeft">
          <img
            src="/images/logo.png"
            className="registerImage"
            alt="registro"
          />
        </div>
        <div className="registerRight">
          <div className="registerFormWrapper">
            <h1 className="logo">Luistagram</h1>
            <form className="registerForm" onSubmit={handleRegisterForm}>
              <input
                type="text"
                placeholder="Nombre de usuario"
                ref={username}
                required
              />
              <input
                type="email"
                placeholder="Correo electrónico"
                ref={email}
                required
              />
              <input
                type="password"
                placeholder="Contraseña"
                ref={password}
                required
                minLength={6}
              />
              <input
                type="password"
                placeholder="Confirmar contraseña"
                ref={confirmPassword}
                required
              />
              {error && <p className="error">{error}</p>}
              <button type="submit">Registrarse</button>
            </form>
            <p className="loginLink">
              ¿Ya tienes una cuenta?{" "}
              <span onClick={() => navigate("/")}>Inicia sesión</span>
            </p>
          </div>
        </div>
      </div>
    </RegisterContainer>
  );
}

const RegisterContainer = styled.div`
  width: 100vw;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #000;
  margin: 0;

  .registerWrapper {
    width: 100%;
    max-width: 950px;
    display: flex;
    height: 600px;
    box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.15);
    border-radius: 18px;
    background: #181818;
    overflow: hidden;
  }

  .registerLeft {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(120deg, #161616ff 0%, #d1d1d1ff 100%);

    @media (max-width: 877px) {
      display: none;
    }

    .registerImage {
      height: 340px;
      filter: drop-shadow(0 4px 24px rgba(0,0,0,0.12));
      border-radius: 16px;
    }
  }

  .registerRight {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    background: transparent;
  }

  .registerFormWrapper {
    width: 370px;
    border: 1.5px solid #232323;
    border-radius: 12px;
    padding: 38px 28px 32px 28px;
    display: flex;
    flex-direction: column;
    align-items: center;
    background: #232323;
    box-shadow: 0 2px 16px 0 rgba(0,0,0,0.10);
  }

  .logo {
    font-family: "Dancing Script", cursive;
    font-size: 54px;
    margin-bottom: 32px;
    color: #fff;
    letter-spacing: 1px;
    text-shadow: 0 2px 8px rgba(0,149,246,0.08);
  }

  .registerForm {
    display: flex;
    flex-direction: column;
    width: 100%;

    input {
      margin-bottom: 14px;
      padding: 12px 14px;
      font-size: 15px;
      border-radius: 8px;
      border: 1.5px solid #232323;
      background: #181818;
      transition: border 0.2s, box-shadow 0.2s;
      outline: none;
      color: #fff;
      box-shadow: 0 1px 2px 0 rgba(0,0,0,0.03);
    }
    input:focus {
      border: 1.5px solid #0095f6;
      background: #232323;
      box-shadow: 0 2px 8px 0 rgba(0,149,246,0.08);
    }

    .error {
      color: #e63946;
      background: #2d0007;
      border-radius: 6px;
      font-size: 13px;
      margin-bottom: 12px;
      text-align: center;
      padding: 7px 0;
      border: 1px solid #e63946;
      box-shadow: 0 1px 4px 0 rgba(230,57,70,0.07);
    }

    button {
      margin-top: 10px;
      padding: 12px;
      background: linear-gradient(90deg, #0095f6 0%, #6a82fb 100%);
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 2px 8px 0 rgba(0,149,246,0.10);
      letter-spacing: 0.5px;
      transition: background 0.2s, transform 0.1s;
    }
    button:hover {
      background: linear-gradient(90deg, #6a82fb 0%, #0095f6 100%);
      transform: translateY(-2px) scale(1.03);
    }
  }

  .loginLink {
    margin-top: 22px;
    font-size: 15px;
    color: #fff;
    text-align: center;

    span {
      color: #0095f6;
      font-weight: 600;
      cursor: pointer;
      margin-left: 5px;
      text-decoration: underline;
      transition: color 0.2s;
    }
    span:hover {
      color: #6a82fb;
    }
  }
`;

export default Registro;
