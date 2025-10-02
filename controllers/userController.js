const userModel = require('../models/userModel');
const jwt = require('jsonwebtoken');

require('dotenv').config();

const JWT_Secret = process.env.JWT_SECRET;

// register user
const registerUser = async (req, res) => {
    try{
        const {name, email, password} = req.body;
        const newUser = await userModel.register(name, email, password);
        // Generate JWT token
        const token = jwt.sign({ id: newUser._id, email: newUser.email }, JWT_Secret);
        res.status(201).json({message: 'User registered successfully', token, user: newUser});
    }catch(error){
        res.status(500).json({message: 'Error registering user', error: error.message});
    }
};

// login user
const loginUser = async (req, res) => {
    try{
        const {email, password} = req.body;
        const user = await userModel.login(email, password); // calls login from userController
        
        // Generate JWT token
        const token = jwt.sign({ id: user._id, email: user.email }, JWT_Secret);
        user.token = token; // attach token to user object (don't save to DB)

        res.status(200).json({message: 'User logged in successfully', token});
    }catch(error){
        res.status(500).json({message: 'Error logging in user', error: error.message});
    }
};

// get user profile
const getUserProfile = async (req, res) => {
    try{
        // Get token from authorization header from request headers
        const authHeader = req.headers.authorization;
        if(!authHeader || !authHeader.startsWith('Bearer ')){
            return res.status(401).json({message: 'Unauthorized'});
        }
        const token = authHeader.split(' ')[1];
        // Verify token
        const decoded = jwt.verify(token, JWT_Secret);
        if(!decoded || !decoded.email){
            return res.status(401).json({message: 'Invalid token'});
        }
        const user = await userModel.getUser(decoded.email);
        if(!user){
            return res.status(404).json({message: 'User not found'});
        }
        res.status(200).json({message: 'User profile fetched successfully', token, user});
    }catch(error){
        res.status(401).json({message: 'Unauthorized', error: error.message});
    }
};

// logout user
const logoutUser = async (req, res) => {
    try {
        // Since JWT is stateless, we can't invalidate it directly
        // We'll just tell the client to remove it from storage
        res.status(200).json({ message: "User logged out successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error logging out user", error: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    logoutUser
};
