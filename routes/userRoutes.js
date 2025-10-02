const express = require('express');
const router = express.Router();
const {registerUser, loginUser, getUserProfile, logoutUser} = require('../controllers/userController'); // destructuring
const { get } = require('mongoose');

router.post('/register', registerUser);

router.post('/login', loginUser);

router.post('/logout', logoutUser);

router.get('/profile', getUserProfile);

module.exports = router;