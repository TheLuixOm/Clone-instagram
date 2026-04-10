
const express = require('express');
const Post = require('../models/Post');
const User = require('../models/User');
const router = express.Router();

// Agregar un comentario a una publicacion
router.post('/:postId/comment', async (req, res) => {
  try {
    const { userId, text } = req.body;
    if (!userId || !text) return res.status(400).json({ error: 'Faltan datos' });
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Publicación no encontrada' });
    post.comments.push({ user: userId, text });
    await post.save();
    res.status(201).json({ message: 'Comentario agregado' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Obtener todos los comentarios de una publicacion con info de usuario
router.get('/:postId/comments', async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId).populate('comments.user', 'username email photoURL');
    if (!post) return res.status(404).json({ error: 'Publicación no encontrada' });
    const comments = post.comments.map(c => ({
      _id: c._id,
      text: c.text,
      date: c.date,
      user: c.user ? {
        _id: c.user._id,
        username: c.user.username,
        email: c.user.email,
        photoURL: c.user.photoURL
      } : null
    }));
    res.json(comments);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../post_images'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Crear nueva publicacion 
router.post('/create', upload.single('image'), async (req, res) => {
  try {
    const { userId, caption } = req.body;
    if (!userId) return res.status(400).json({ error: 'Falta userId' });
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    let image = null;
    if (req.file) image = req.file.filename;
    const post = new Post({
      user: userId,
      image,
      caption,
    });
    await post.save();
    res.status(201).json({ message: 'Publicación creada', post });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// Seguir a un usuario
router.post('/follow', async (req, res) => {
  try {
    const { userId, followId } = req.body;
    if (userId === followId) return res.status(400).json({ error: 'No puedes seguirte a ti mismo' });
    const user = await User.findById(userId);
    const followUser = await User.findById(followId);
    if (!user || !followUser) return res.status(404).json({ error: 'Usuario no encontrado' });
    if (!user.following.includes(followId)) user.following.push(followId);
    if (!followUser.followers.includes(userId)) followUser.followers.push(userId);
    await user.save();
    await followUser.save();
    res.json({ message: 'Ahora sigues a este usuario' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Dejar de seguir a un usuario
router.post('/unfollow', async (req, res) => {
  try {
    const { userId, unfollowId } = req.body;
    if (userId === unfollowId) return res.status(400).json({ error: 'No puedes dejar de seguirte a ti mismo' });
    const user = await User.findById(userId);
    const unfollowUser = await User.findById(unfollowId);
    if (!user || !unfollowUser) return res.status(404).json({ error: 'Usuario no encontrado' });
    user.following = user.following.filter(id => id.toString() !== unfollowId);
    unfollowUser.followers = unfollowUser.followers.filter(id => id.toString() !== userId);
    await user.save();
    await unfollowUser.save();
    res.json({ message: 'Has dejado de seguir a este usuario' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Obtener el feed de todas las publicaciones (mas reciente primero)
router.get('/feed', async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).populate('user', 'username email photoURL');
    // Formatea la respuesta
    const formatted = posts.map(post => ({
      _id: post._id,
      caption: post.caption,
      image: post.image,
      user: post.user ? {
        _id: post.user._id,
        username: post.user.username,
        email: post.user.email,
        photoURL: post.user.photoURL
      } : null,
      createdAt: post.createdAt,
    }));
    res.json({ posts: formatted });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// Obtener todos los usuarios excepto el propio
router.get('/suggestions/:userId', async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.params.userId } }, 'username email photoURL');
    res.json(users);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
