const express = require('express');
const router = express.Router();

const path = require('path');
const fs = require('fs');
const Mensaje = require('../models/Mensaje');
const User = require('../models/User');

// Multer para imagenes de mensajes
const multer = require('multer');
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../mensaje_images');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + ext);
  }
});
const upload = multer({ storage });

// Enviar mensaje directo (texto y/o imagen)
router.post('/', upload.single('imagen'), async (req, res) => {
  try {
    const { from, to, mensaje } = req.body;
    if (!from || !to || (!mensaje && !req.file)) {
      return res.status(400).json({ error: 'Faltan datos requeridos' });
    }
    // Buscar usuarios
    const remitente = await User.findOne({ username: from });
    const destinatario = await User.findOne({ username: to });
    if (!remitente || !destinatario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    // Verificar que el destinatario sigue al remitente
    if (!destinatario.following.includes(remitente._id)) {
      return res.status(403).json({ error: 'Solo puedes enviar mensajes a usuarios que te siguen' });
    }
    // Guardar mensaje
    let imagen = null;
    if (req.file) {
      imagen = req.file.filename;
    }
    const nuevoMensaje = new Mensaje({
      remitente: remitente._id,
      destinatarios: [destinatario._id],
      texto: mensaje || '',
      imagen
    });
    await nuevoMensaje.save();
    res.status(201).json({ message: 'Mensaje enviado', imagen: imagen ? `/mensaje_images/${imagen}` : null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtener mensajes entre dos usuarios 
router.get('/', async (req, res) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) {
      return res.status(400).json({ error: 'Faltan parámetros' });
    }
    const remitente = await User.findOne({ username: from });
    const destinatario = await User.findOne({ username: to });
    if (!remitente || !destinatario) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    // Buscar mensajes donde remitente y destinatario sean ambos participantes
    const mensajes = await Mensaje.find({
      $or: [
        { remitente: remitente._id, destinatarios: destinatario._id },
        { remitente: destinatario._id, destinatarios: remitente._id }
      ]
    }).sort({ fecha: 1 });

    
    const mensajesFormateados = mensajes.map(m => ({
      from: m.remitente.equals(remitente._id) ? from : to,
      text: m.texto,
      imagen: m.imagen ? `/mensaje_images/${m.imagen}` : null,
      time: m.fecha
    }));
    res.json(mensajesFormateados);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
