//authController.js in controllers

// src/controllers/authController.js
const User = require("../models/User")
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');


 

exports.signup = async (req, res) => {


 

    try {


 

        const { name, email, password, role } = req.body;


 

        if (!name || !email || !password) return res.status(400).json({ success: false, message: 'Missing required fields' });


 

        const existing = await User.findOne({ email });


 

        if (existing) return res.status(409).json({ success: false, message: 'Email already registered' });


 

        const salt = await bcrypt.genSalt(10);


 

        const hash = await bcrypt.hash(password, salt);


 

        const user = await User.create({ name, email, password: hash, role: role || 'buyer' });


 

        // no email integration: return popup-ready message


 

        return res.status(201).json({ success: true, message: 'Account created successfully', userId: user._id });


 

    } catch (err) {


 

        return res.status(500).json({ success: false, message: err.message });


 

    }


 

};


 

exports.login = async (req, res) => {


 

    try {


 

        const { email, password } = req.body;


 

        if (!email || !password) return res.status(400).json({ success: false, message: 'Missing email or password' });


 

        const user = await User.findOne({ email });


 

        if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });


 

        const match = await bcrypt.compare(password, user.password);


 

        if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });


 

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'somesecret', { expiresIn: '1d' });


 

        return res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });


 

    } catch (err) {


 

        return res.status(500).json({ success: false, message: err.message });


 

    }


 

};



 