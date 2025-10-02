const jwt = require('jsonwebtoken');
require('dotenv').config();
const JWT_Secret = process.env.JWT_SECRET;

const authenticationMiddleware = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({ message: 'Unauthorized access' });
        }
        const decoded = jwt.verify(token, JWT_Secret);
        req.email = decoded.email;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Authentication Failed' });
    }
};

module.exports = authenticationMiddleware;
