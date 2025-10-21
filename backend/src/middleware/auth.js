//auth.js in middleware

// src/middleware/auth.js

const jwt = require('jsonwebtoken');

const User = require('../models/User');


 

const auth = async (req, res, next) => {

 try {

   const authHeader = req.headers.authorization || '';

   const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

   if (!token) return res.status(401).json({ success: false, message: 'Not authorized: missing token' });


 

   const decoded = jwt.verify(token, process.env.JWT_SECRET || 'somesecret');

   // optionally fetch user

   const user = await User.findById(decoded.id).select('-password');

   if (!user) return res.status(401).json({ success: false, message: 'Not authorized: user not found' });


 

   req.user = user; // attach user to request

   next();

 } catch (err) {

   return res.status(401).json({ success: false, message: 'Not authorized', error: err.message });

 }

};


 

module.exports = auth;

