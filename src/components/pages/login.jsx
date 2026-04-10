import React, { useContext, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();
  const [show1, setShow1] = useState(1);
  const username = useRef();
  const password = useRef();

  useEffect(() => {
    const interval = setInterval(() => {
      setShow1((prev) => (prev < 4 ? prev + 1 : 1));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const [error, setError] = useState("");

  const HandlerLoginForm = async (e) => {
    e.preventDefault();

    const user = username.current.value;
    const pass = password.current.value;

    if (!user || pass.length < 6) {
      setError("Nombre de usuario o contraseña inválidos");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: user, password: pass })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setError("");
        navigate("/home");
      } else {
        setError(data.error || "Nombre de usuario o contraseña inválidos");
      }
    } catch (err) {
      setError("Error de conexión con el servidor");
    }
  };

  return (
    <LoginContainer>
      <div className="loginWrapper">
        <div className="loginLeft">
          <div className="frontImgWrapper">
            <img
              src="/images/loginpage1.png"
              className={show1 === 1 ? "frontImg show" : "frontImg hide"}
              alt="slide1"
            />
            <img
              src="/images/loginpage2.png"
              className={show1 === 2 ? "frontImg show" : "frontImg hide"}
              alt="slide2"
            />
            <img
              src="/images/loginpage3.png"
              className={show1 === 3 ? "frontImg show" : "frontImg hide"}
              alt="slide3"
            />
            <img
              src="/images/loginpage4.png"
              className={show1 === 4 ? "frontImg show" : "frontImg hide"}
              alt="slide4"
            />
          </div>
        </div>
        <div className="loginRight">
          <div className="loginRightWrapper">
            <div className="loginRightTop">
              <div className="loginRightTopTop">
                <span className="loginRightTopLogo">Luistagram</span>
              </div>
              <div className="loginRightTopForm">
                <form className="loginBox" onSubmit={HandlerLoginForm}>
                  <input
                    placeholder="Username"
                    type="text"
                    required
                    className="loginInput"
                    ref={username}
                  />
                  <input
                    placeholder="Password"
                    type="password"
                    required
                    minLength="6"
                    className="loginInput"
                    ref={password}
                  />
                  <button className="loginButton">Connect</button>
                  {error && (
                    <p style={{ color: '#e63946', background: '#2d0007', borderRadius: 6, fontSize: 13, margin: '10px 0 0 0', textAlign: 'center', padding: '7px 0', border: '1px solid #e63946' }}>{error}</p>
                  )}
                </form>
              </div>
            </div>
            <div className="loginRightBottom">
              <center>
                <span color="#131313ff">¿Aún no tienes una cuenta?</span>
                <span
                  className="SignUptext"
                  onClick={() => {
                    navigate("/registro");
                  }}
                >
                  Regístrate
                </span>
              </center>
            </div>
          </div>
        </div>
      </div>
    </LoginContainer>
  );
}

const LoginContainer = styled.div`
  width: 100vw;
  min-height: 100vh;
  display: flex;
  margin-top: 0;
  justify-content: center;
  background: #000;

  .hide {
    opacity: 0;
    transition: opacity 1.5s ease-out;
    visibility: hidden;
  }

  .show {
    opacity: 1;
    transition: opacity 1.5s ease-in;
    z-index: 2;
    visibility: visible;
  }

  .loginWrapper {
    width: 100%;
    height: 70%;
    display: flex;
  }

  .loginLeft {
    flex: 1;
    display: flex;
    position: relative;
    width: 100%;
    height: 600px;
    background-image: url("/images/loginPage.png");
    min-width: 460px;
    background-repeat: no-repeat;
    background-position: right 2px;

    @media (max-width: 877px) {
      display: none;
    }
  }

  .frontImgWrapper {
    display: flex;
  }

  .frontImg {
    position: absolute;
    top: 28px;
    right: 59px;
    height: 540px;
    width: 250px;
    border-radius: 8px;
  }

  .loginRight {
    flex: 1;
    display: flex;
    height: max-content;

    @media (max-width: 877px) {
      justify-content: center;
    }
  }

  .loginRightWrapper {
    width: 360px;
    border: 1px solid #232323;
    border-radius: 10px;
    padding-bottom: 10px;
    background: #181818;
    box-shadow: 0 2px 16px 0 rgba(0,0,0,0.10);
  }

  .loginRightTop {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .loginRightTopTop {
    display: flex;
    width: 100%;
    justify-content: center;
    margin: 35px 0;
  }

  .loginRightTopLogo {
    font-family: "Dancing Script", cursive;
    font-size: 60px;
    font-weight: bold;
    color: #fff;
    letter-spacing: 1px;
    text-shadow: 0 2px 8px rgba(0,149,246,0.08);
  }

  .loginRightTopForm {
    display: flex;
    justify-content: center;
    width: 100%;
  }

  .loginBox {
    display: flex;
    align-items: center;
    flex-direction: column;
    width: 70%;
    padding-bottom: 20px;
  }

  .loginInput {
    height: 34px;
    width: 100%;
    border-radius: 7px;
    border: 1.5px solid #232323;
    font-size: 15px;
    margin-bottom: 12px;
    padding: 0px 10px;
    background: #232323;
    color: #fff;
    transition: border 0.2s, background 0.2s;
  }
  .loginInput:focus {
    border: 1.5px solid #0095f6;
    background: #181818;
  }

  .loginButton {
    margin-top: 10px;
    width: 100%;
    height: 34px;
    background: linear-gradient(90deg, #0095f6 0%, #6a82fb 100%);
    color: #fff;
    border-radius: 7px;
    border: none;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 1px 6px 0 rgba(0,149,246,0.10);
    transition: background 0.2s, transform 0.1s;
  }
  .loginButton:hover {
    background: linear-gradient(90deg, #6a82fb 0%, #0095f6 100%);
    color: #fff;
    transform: translateY(-2px) scale(1.03);
  }

  .SignUptext {
    color: #0095f6;
    font-weight: 500;
    margin-left: 5px;
    cursor: pointer;
    text-decoration: underline;
    transition: color 0.2s;
  }
  .SignUptext:hover {
    color: #6a82fb;
  }
  center span {
    color: #fff;
  }
`;

export default Login;
