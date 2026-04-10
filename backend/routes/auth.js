
const express = require('express');
const User = require('../models/User');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const upload = require('../middleware/upload');

// Obtener datos completos de un usuario por username
router.get('/username/:username', async (req, res) => {
  try {
    // Popular followers y following con username y _id
    const user = await User.findOne({ username: req.params.username })
      .populate({ path: 'followers', select: 'username _id' })
      .populate({ path: 'following', select: 'username _id' });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Actualizar perfil de usuario, nombre, email, foto
router.put('/user/:id', upload.single('photo'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    if (req.body.username) user.username = req.body.username;
    if (req.body.email) user.email = req.body.email;
    if (req.file) {
      // Borrar foto anterior si existe
      if (user.photoURL && user.photoURL.startsWith('/profile_images/')) {
        const oldPath = path.join(__dirname, '../public', user.photoURL);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      user.photoURL = '/profile_images/' + req.file.filename;
    }
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Buscar usuarios por username (búsqueda aproximada)
router.get('/search/:query', async (req, res) => {
  try {
    const regex = new RegExp('^' + req.params.query, 'i');
    const users = await User.find({ username: regex }).select('_id username email');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = new User({ username, email, password });
    await user.save();
    // Hacerse follow a sí mismo
    user.following.push(user._id);
    user.followers.push(user._id);
    await user.save();
    res.status(201).json({ message: 'Usuario registrado' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ error: 'Usuario o contraseña incorrectos' });
    }
    if (user.password !== password) {
      return res.status(400).json({ error: 'Usuario o contraseña incorrectos' });
    }
    res.json({
      message: 'Login exitoso',
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        photoURL: user.photoURL
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Error en el servidor' });
  }
});


// Obtener datos completos de un usuario por id
router.get('/user/:id', async (req, res) => {
  try {
    // Populares followers y following con username y _id
    const user = await User.findById(req.params.id)
      .populate({ path: 'followers', select: 'username _id' })
      .populate({ path: 'following', select: 'username _id' });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    
    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      photoURL: user.photoURL,
      followers: user.followers,
      following: user.following
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
