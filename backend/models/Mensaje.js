const mongoose = require('mongoose');

const MensajeSchema = new mongoose.Schema({
  remitente: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  destinatarios: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  texto: { type: String, required: false, default: '' },
  imagen: { type: String, required: false },
  fecha: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Mensaje', MensajeSchema);
