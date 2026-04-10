
import React, { useState, useEffect } from "react";
import Comments from "./Comments";
import { Link } from "react-router-dom";

// Funcion para renderizar menciones como enlaces en captions usando Link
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
import { useNavigate, useLocation } from "react-router-dom";
import styled from "styled-components";
import { FaHome, FaSearch, FaCompass, FaFilm, FaFacebookMessenger, FaHeart, FaPlusSquare, FaUser, FaBars } from "react-icons/fa";


function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [followLoading, setFollowLoading] = useState({});

  // Historias
  const [storiesBar, setStoriesBar] = useState([]);
  useEffect(() => {
    if (!user) return;
    fetch(`/api/story/feed/${user._id}`)
      .then(res => res.json())
      .then(data => Array.isArray(data) ? setStoriesBar(data) : setStoriesBar([]))
      .catch(() => setStoriesBar([]));
  }, [user]);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser) {
      navigate("/");
      return;
    }
    setUser(storedUser);
    if (storedUser) {
      console.log('Usuario logueado photoURL:', storedUser.photoURL);
    }

    // Feed
    setLoading(true);
    fetch(`/api/post/feed`)
      .then(res => res.json())
      .then(data => {
        setPosts(data.posts || []);
        if (data.posts) {
          data.posts.forEach(post => {
            if (post.user) {
              console.log('Post de', post.user.username, 'photoURL:', post.user.photoURL);
            }
          });
        }
        setLoading(false);
      })
      .catch(() => {
        setError("No se pudo cargar el feed");
        setLoading(false);
      });

    // Sugerencias
    fetch(`http://localhost:5000/api/post/suggestions/${storedUser._id}`)
      .then(res => res.json())
      .then(data => {
        setSuggestions(data);
        if (Array.isArray(data)) {
          data.forEach(sug => {
            console.log('Sugerencia', sug.username, 'photoURL:', sug.photoURL);
          });
        }
      })
      .catch(() => setSuggestions([]));
  }, [navigate, location.pathname]);

  const [following, setFollowing] = useState([]);
  useEffect(() => {
    if (!user) return;
    fetch(`http://localhost:5000/api/auth/user/${user._id}`)
      .then(res => res.json())
      .then(data => {
        // Normalizar a array de ID string
        const ids = (data.following || []).map(f => typeof f === 'string' ? f : f._id);
        setFollowing(ids);
      })
      .catch(() => setFollowing([]));
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  // Seguir usuario
  const handleFollow = async (followId) => {
    if (!user) return;
    setFollowLoading(prev => ({ ...prev, [followId]: true }));
    await fetch("http://localhost:5000/api/post/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user._id, followId })
    });
    setFollowing(prev => [...prev, followId]);
    setFollowLoading(prev => ({ ...prev, [followId]: false }));
  };

  // Dejar de seguir usuario
  const handleUnfollow = async (unfollowId) => {
    if (!user) return;
    setFollowLoading(prev => ({ ...prev, [unfollowId]: true }));
    await fetch("http://localhost:5000/api/post/unfollow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user._id, unfollowId })
    });
    setFollowing(prev => prev.filter(id => id !== unfollowId));
    setFollowLoading(prev => ({ ...prev, [unfollowId]: false }));
  };

  return (
    <HomeContainer>
      <SidebarLeft>
        <div className="logo">luistagram</div>
        <nav>
          <NavItem onClick={() => navigate("/home")}><FaHome /><span>Inicio</span></NavItem>
          <NavItem onClick={() => navigate("/historias")}><FaCompass /><span>Historias</span></NavItem>
          <NavItem onClick={() => navigate("/busqueda")}><FaSearch /><span>Búsqueda</span></NavItem>
          <NavItem><FaFilm /><span>Reels</span></NavItem>
          <NavItem onClick={() => navigate("/mensajes") }><FaFacebookMessenger /><span>Mensajes</span></NavItem>
          <NavItem><FaHeart /><span>Notificaciones</span></NavItem>
          <NavItem onClick={() => navigate("/crear")}><FaPlusSquare /><span>Crear</span></NavItem>
          <NavItem onClick={() => navigate("/perfil") }><FaUser /><span>Perfil</span></NavItem>
          <NavItem><FaBars /><span>Más</span></NavItem>
        </nav>
      </SidebarLeft>

      <MainContent>

        {/* Feed y perfil */}
        <div style={{ width: "100%" }}>
          <StoriesBar>
            {/* Historias de usuarios que se siguen */}
            {storiesBar.length === 0 && user && (
              <Story>
                <img src="/images/avatar1.jpg" alt={user.username} />
                <span>{user.username}</span>
              </Story>
            )}
            {storiesBar.map(story => (
              <Story key={story._id} onClick={() => navigate(`/historias/${story.user._id}`)} style={{cursor:'pointer'}}>
                <img
                  src={
                    story.image.startsWith('http')
                      ? story.image
                      : story.image.startsWith('/story_images/')
                        ? `http://localhost:5000${story.image}`
                        : `http://localhost:5000/story_images/${story.image}`
                  }
                  alt={story.user?.username}
                  style={{
                    border: story.viewers && story.viewers.includes(user._id) ? '2.5px solid #aaa' : '2.5px solid #c13584',
                    filter: story.viewers && story.viewers.includes(user._id) ? 'grayscale(0.7)' : 'none'
                  }}
                />
                <span>{story.user?.username}</span>
              </Story>
            ))}
          </StoriesBar>
          <Feed>
            {loading ? (
              <p style={{ color: '#fff', textAlign: 'center' }}>Cargando publicaciones...</p>
            ) : error ? (
              <p style={{ color: '#e63946', textAlign: 'center' }}>{error}</p>
            ) : posts.length === 0 ? (
              <p style={{ color: '#fff', textAlign: 'center' }}>No hay publicaciones de tus seguidos.</p>
            ) : (
              posts
                .filter(post => {
                  // Mostrar solo si el usuario actual sigue al autor o es su propio post
                  return post.user && (following.includes(post.user._id) || post.user._id === user._id);
                })
                .map(post => (
                  <Post key={post._id}>
                    <div className="postHeader">
                      <img
                        src={
                          post.user && post.user.photoURL && post.user.photoURL.startsWith('http')
                            ? post.user.photoURL
                            : post.user && post.user.photoURL && post.user.photoURL.startsWith('/profile_images/')
                              ? `http://localhost:5000${post.user.photoURL}`
                              : "/images/avatar1.jpg"
                        }
                        alt={post.user?.username || 'user'}
                      />
                      <span>@{post.user?.username || 'usuario'}</span>
                    </div>
                    {post.image && (
                      <img className="postImage" src={post.image.startsWith('http') ? post.image : `/post_images/${post.image}`} alt="post" />
                    )}
                    <div className="postFooter">
                      <p><strong>@{post.user?.username || 'usuario'}</strong> {renderMentions(post.caption)}</p>
                      <Comments postId={post._id} user={user} />
                    </div>
                  </Post>
                ))
            )}
          </Feed>
        </div>
        <Sidebar>
          <ProfileBox>
            <img
              className="avatar"
              src={
                user && user.photoURL && user.photoURL.startsWith('http')
                  ? user.photoURL
                  : user && user.photoURL && user.photoURL.startsWith('/profile_images/')
                    ? `http://localhost:5000${user.photoURL}`
                    : "/images/avatar1.jpg"
              }
              alt="profile"
            />
            <div>
              <div className="username">{user?.username}</div>
              <div className="name">{user?.email}</div>
              <button onClick={handleLogout}>Cerrar sesión</button>
            </div>
          </ProfileBox>
          <h3>Sugerencias para ti</h3>
          {suggestions.length === 0 ? (
            <p style={{ color: '#aaa', fontSize: 14 }}>No hay sugerencias.</p>
          ) : (
            suggestions.map(sug => (
              <div className="suggestion" key={sug._id}>
                <img
                  className="avatar"
                  src={
                    sug.photoURL && sug.photoURL.startsWith('http')
                      ? sug.photoURL
                      : sug.photoURL && sug.photoURL.startsWith('/profile_images/')
                        ? `http://localhost:5000${sug.photoURL}`
                        : "/images/avatar1.jpg"
                  }
                  alt={sug.username}
                />
                <span className="username">@{sug.username}</span>
                {following.includes(sug._id) ? (
                  <button disabled={followLoading[sug._id]} onClick={() => handleUnfollow(sug._id)}>
                    {followLoading[sug._id] ? '...' : 'Siguiendo'}
                  </button>
                ) : (
                  <button disabled={followLoading[sug._id]} onClick={() => handleFollow(sug._id)}>
                    {followLoading[sug._id] ? '...' : 'Seguir'}
                  </button>
                )}
              </div>
            ))
          )}
        </Sidebar>
      </MainContent>
    </HomeContainer>
  );
}

const HomeContainer = styled.div`
  width: 100vw;
  min-height: 100vh;
  background: #000;
  font-family: 'Segoe UI', Arial, sans-serif;
  display: flex;
`;

const SidebarLeft = styled.aside`
  width: 245px;
  min-width: 200px;
  background: #000;
  color: #fff;
  border-right: 1px solid #222;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 32px 12px 0 24px;
  height: 100vh;
  position: sticky;
  top: 0;
  .logo {
    font-family: "Dancing Script", cursive;
    font-size: 32px;
    font-weight: bold;
    margin-bottom: 32px;
    color: #fff;
    letter-spacing: 1px;
  }
  nav {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
`;

const NavItem = styled.div`
  display: flex;
  align-items: center;
  gap: 18px;
  font-size: 18px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  color: #fff;
  transition: background 0.15s;
  &:hover {
    background: #181818;
  }
  span {
    font-size: 16px;
    font-weight: 500;
  }
`;

const Navbar = styled.div`
  width: 100%;
  height: 64px;
  background: rgba(255,255,255,0.95);
  box-shadow: 0 2px 12px 0 rgba(0,149,246,0.07);
  border-bottom: 1.5px solid #e0e7ff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 32px;

  .logo {
    font-family: "Dancing Script", cursive;
    font-size: 34px;
    font-weight: bold;
    color: #0095f6;
    letter-spacing: 1px;
    text-shadow: 0 2px 8px rgba(0,149,246,0.08);
  }

  .navLinks button {
    margin-left: 16px;
    background: linear-gradient(90deg, #0095f6 0%, #6a82fb 100%);
    border: none;
    color: #fff;
    font-size: 15px;
    font-weight: 500;
    border-radius: 7px;
    padding: 8px 18px;
    cursor: pointer;
    box-shadow: 0 1px 6px 0 rgba(0,149,246,0.10);
    transition: background 0.2s, transform 0.1s;
  }
  .navLinks button:hover {
    background: linear-gradient(90deg, #6a82fb 0%, #0095f6 100%);
    transform: translateY(-2px) scale(1.04);
  }
`;

const MainContent = styled.div`
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 40px 0 0 0;
  gap: 40px;
`;

const StoriesBar = styled.div`
  display: flex;
  align-items: center;
  gap: 18px;
  background: #181818;
  border-radius: 12px;
  padding: 18px 18px 10px 18px;
  margin-bottom: 32px;
  overflow-x: auto;
`;

const Story = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 68px;
  img {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    border: 2.5px solid #c13584;
    object-fit: cover;
    margin-bottom: 6px;
  }
  span {
    color: #fff;
    font-size: 13px;
    text-align: center;
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const Feed = styled.div`
  flex: 2;
  max-width: 470px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 32px;
`;

const Sidebar = styled.div`
  flex: 1;
  min-width: 320px;
  max-width: 350px;
  margin-left: 0;
  background: transparent;
  border-radius: 16px;
  box-shadow: none;
  padding: 0 0 0 24px;
  height: fit-content;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  h3 {
    margin-top: 32px;
    color: #fff;
    font-size: 17px;
    margin-bottom: 18px;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
  .suggestion {
    display: flex;
    align-items: center;
    margin-top: 14px;
    color: #fff;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    padding: 7px 0;
    border-radius: 7px;
    transition: background 0.18s;
    gap: 12px;
    button {
      background: #0095f6;
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 4px 14px;
      font-size: 13px;
      font-weight: 600;
      margin-left: 10px;
      cursor: pointer;
      transition: background 0.18s;
    }
    button:hover {
      background: #1877f2;
    }
    .username {
      font-size: 15px;
      color: #fff;
      font-weight: 500;
    }
  }
  .avatar {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    margin-right: 0;
    object-fit: cover;
    border: 1.5px solid #0095f6;
  }
`;

const ProfileBox = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
  .avatar {
    width: 54px;
    height: 54px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid #0095f6;
  }
  .username {
    color: #fff;
    font-weight: 600;
    font-size: 16px;
  }
  .name {
    color: #aaa;
    font-size: 14px;
    margin-bottom: 4px;
  }
  button {
    background: none;
    color: #0095f6;
    border: none;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    padding: 0;
    margin-top: 2px;
    transition: color 0.18s;
  }
  button:hover {
    color: #1877f2;
  }
`;

const Post = styled.div`
  background: #181818;
  border: 1px solid #222;
  border-radius: 16px;
  box-shadow: 0 2px 16px 0 rgba(0,0,0,0.10);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 0;

  .postHeader {
    display: flex;
    align-items: center;
    padding: 16px 20px 10px 20px;
    background: transparent;

    img {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      margin-right: 14px;
      object-fit: cover;
      border: 2px solid #0095f6;
    }

    span {
      font-weight: 600;
      color: #fff;
      font-size: 16px;
    }
  }

  .postImage {
    width: 100%;
    height: 370px;
    object-fit: cover;
    background: #222;
    border-radius: 0;
    border-top: 1px solid #222;
    border-bottom: 1px solid #222;
    display: block;
  }

  .postFooter {
    padding: 16px 20px 18px 20px;
    background: transparent;

    p {
      margin: 0;
      color: #fff;
      font-size: 15px;
    }
    strong {
      color: #0095f6;
    }
  }
`;
 
export default Home;
