const mongoose = require('mongoose');

const StorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  image: { type: String, required: true },
  text: { type: String },
  createdAt: { type: Date, default: Date.now },
  viewers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], 
  mentions: [{ type: String }], 
});


StorySchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

module.exports = mongoose.model('Story', StorySchema);
