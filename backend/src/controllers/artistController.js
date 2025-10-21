//artistController.js is controllers

// src/controllers/artistController.js

const Artwork = require('../models/Artwork');

const Order = require('../models/Orders');


 

exports.getDashboard = async (req, res) => {

 try {

   // Ensure only artists can access

   if (req.user.role !== 'artist') {

     return res.status(403).json({ success:false, message:'Only artists can view dashboard' });

   }


 

   // 1. Get artist's artworks

   const artworks = await Artwork.find({ artist: req.user._id });


 

   // 2. Get all orders containing this artist's artworks

   const orders = await Order.find({ "items.artwork": { $in: artworks.map(a => a._id) } });


 

   // 3. Compute metrics

   let totalRevenue = 0;

   let totalSold = 0;


 

   for (const order of orders) {

     for (const item of order.items) {

       if (artworks.some(a => a._id.equals(item.artwork))) {

         totalRevenue += item.price * item.quantity;

         totalSold += item.quantity;

       }

     }

   }


 

   // 4. Sales by month (analytics)

   const salesByMonth = await Order.aggregate([

     { $unwind: "$items" },

     { $match: { "items.artwork": { $in: artworks.map(a => a._id) } } },

     {

       $group: {

         _id: { month: { $month: "$createdAt" }, year: { $year: "$createdAt" } },

         revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },

         units: { $sum: "$items.quantity" }

       }

     },

     { $sort: { "_id.year": 1, "_id.month": 1 } }

   ]);


 

   return res.json({

     success: true,

     summary: {

       totalArtworks: artworks.length,

       totalSold,

       totalRevenue

     },

     artworks,

     salesByMonth

   });

 } catch (err) {

   console.error(err);

   return res.status(500).json({ success:false, message: err.message });

 }

};

