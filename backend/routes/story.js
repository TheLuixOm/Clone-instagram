const express = require('express');
const router = express.Router();
const Story = require('../models/Story');
const User = require('../models/User');
const path = require('path');
const multer = require('multer');
const storyStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../public/story_images'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${ext}`);
  }
});
const storyUpload = multer({
  storage: storyStorage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Solo se permiten imágenes'));
    }
    cb(null, true);
  },
  limits: { fileSize: 2 * 1024 * 1024 }
});
const fs = require('fs');

// Crear historia 
router.post('/', storyUpload.single('image'), async (req, res) => {
  try {
    const { userId, text } = req.body;
    if (!req.file) return res.status(400).json({ error: 'Imagen requerida' });
    // Extraer menciones del texto
    let mentions = [];
    if (text) {
      const matches = text.match(/@([a-zA-Z0-9_]+)/g);
      if (matches) mentions = matches.map(m => m.slice(1));
    }
    const story = new Story({
      user: userId,
      image: '/story_images/' + req.file.filename,
      text,
      mentions,
    });
    await story.save();
    res.json(story);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Obtener historias activas de usuarios seguidos
router.get('/feed/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate('following');
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    const followingIds = user.following.map(f => f._id);
    const stories = await Story.find({ user: { $in: followingIds } })
      .populate('user', 'username photoURL')
      .sort({ createdAt: -1 });
    res.json(stories);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Obtener historias activas de un usuario
router.get('/user/:userId', async (req, res) => {
  try {
    const stories = await Story.find({ user: req.params.userId })
      .populate('user', 'username photoURL')
      .sort({ createdAt: -1 });
    res.json(stories);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Marcar historia como vista
router.post('/view/:storyId', async (req, res) => {
  try {
    const { userId } = req.body;
    const story = await Story.findById(req.params.storyId);
    if (!story) return res.status(404).json({ error: 'Historia no encontrada' });
    if (!story.viewers.includes(userId)) {
      story.viewers.push(userId);
      await story.save();
    }
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
