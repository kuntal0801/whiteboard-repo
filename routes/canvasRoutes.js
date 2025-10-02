const express = require('express');
const router = express.Router();
const { getAllCanvases, createCanvas, deleteCanvas, updateCanvas, loadCanvasByUUID, shareCanvas} = require('../controllers/canvasController');
const authenticationMiddleware = require('../middlewares/authenticationMiddleware');

// Route to get all canvases for a user
router.get('/', authenticationMiddleware, getAllCanvases);

// Route to create a new canvas for a user 
router.post('/', authenticationMiddleware, createCanvas);

// Route to delete a canvas by its ID (only owner can delete)
router.delete('/:id', authenticationMiddleware, deleteCanvas);

// Route to update a canvas by its UUID
router.put('/:uuid', authenticationMiddleware, updateCanvas);

// Route to load a canvas by its uuid
router.get('/load/:uuid', authenticationMiddleware, loadCanvasByUUID);

// Route to share a canvas with another user by email
router.put('/share/:uuid', authenticationMiddleware, shareCanvas);

module.exports = router;