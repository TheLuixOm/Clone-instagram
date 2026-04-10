require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');


const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/post');
const mensajeRoutes = require('./routes/mensaje');
const storyRoutes = require('./routes/story');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/profile_images', express.static(__dirname + '/public/profile_images'));
app.use('/post_images', express.static(__dirname + '/post_images'));
app.use('/mensaje_images', express.static(__dirname + '/mensaje_images'));
app.use('/story_images', express.static(__dirname + '/public/story_images'));

mongoose.connect(process.env.MONGO_URI, { dbName: 'luistagram' })
  .then(() => console.log('MongoDB conectado'))
  .catch(err => console.error(err));



app.use('/api/auth', authRoutes);
app.use('/api/post', postRoutes);
app.use('/api/mensaje', mensajeRoutes);
app.use('/api/story', storyRoutes);

app.listen(5000, () => console.log('Servidor backend en puerto 5000'));
