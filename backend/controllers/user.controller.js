const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

const saltRounds = 10;
const tokenExpiresIn = '1d';

function getJwtSecret() {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
    }
    return process.env.JWT_SECRET;
}

function createAuthToken(user, secret) {
    return jwt.sign({ sub: user._id.toString() }, secret, { expiresIn: tokenExpiresIn });
}

function publicUser(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
}

async function registerUser(req, res, next) {
    const { name, email, password } = req.body || {};
    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    try {
        const secret = getJwtSecret();
        const user = await User.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: await bcrypt.hash(password, saltRounds),
        });
        const token = createAuthToken(user, secret);

        return res.status(201).json({
            message: 'Registration successful',
            token,
            user: publicUser(user),
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'An account with this email already exists' });
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        return next(error);
    }
}

async function loginUser(req, res, next) {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim()) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const secret = getJwtSecret();
        const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
        if (!user || !password || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        const token = createAuthToken(user, secret);

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: publicUser(user),
        });
    } catch (error) {
        return next(error);
    }
}

module.exports = { registerUser, loginUser };