const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    
    if (req.baseUrl && req.baseUrl.includes('/api/story')) {
      cb(null, path.join(__dirname, '../public/story_images'));
    } else if (req.baseUrl && req.baseUrl.includes('/api/post')) {
      cb(null, path.join(__dirname, '../public/post_images'));
    } else if (req.baseUrl && req.baseUrl.includes('/api/mensaje')) {
      cb(null, path.join(__dirname, '../public/mensaje_images'));
    } else {
      cb(null, path.join(__dirname, '../public/profile_images'));
    }
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${ext}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Solo se permiten imágenes'));
    }
    cb(null, true);
  },
  limits: { fileSize: 2 * 1024 * 1024 } 
});

module.exports = upload;
