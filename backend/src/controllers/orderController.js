// src/controllers/orderController.js


 

const Order = require("../models/Orders");


 

const Artwork = require('../models/Artwork');


 

/**


 

 * Create order (existing behavior)


 

 */


 

exports.createOrder = async (req, res) => {


 

  try {


 

    const { items, shippingAddress, paymentMethod } = req.body;


 

    if (!items || !items.length) return res.status(400).json({ success:false, message:'Cart is empty' });


 

    if (!shippingAddress) return res.status(400).json({ success:false, message:'Shipping address required' });


 

    if (!paymentMethod) return res.status(400).json({ success:false, message:'Payment method required' });


 

    let total = 0;


 

    const orderItems = [];


 

    for (const it of items) {


 

      const art = await Artwork.findById(it.artwork);


 

      if (!art) return res.status(404).json({ success:false, message:`Artwork ${it.artwork} not found` });


 

      if (art.stock < (it.quantity || 1)) return res.status(400).json({ success:false, message:`Artwork ${art.title} insufficient stock` });


 

      total += art.price * (it.quantity || 1);


 

      orderItems.push({ artwork: art._id, price: art.price, quantity: it.quantity || 1 });


 

    }


 

    const order = await Order.create({


 

      buyer: req.user._id,


 

      items: orderItems,


 

      shippingAddress,


 

      paymentMethod,


 

      totalAmount: total


 

    });


 

    // decrease stock and increment salesCount


 

    for (const it of orderItems) {


 

      await Artwork.findByIdAndUpdate(it.artwork, { $inc: { stock: -it.quantity, salesCount: it.quantity } });


 

    }


 

    return res.status(201).json({


 

      success: true,


 

      orderId: order._id,


 

      trackingId: order.trackingId,


 

      message: "Order placed successfully"


 

    });


 

  } catch (err) {


 

    return res.status(500).json({ success:false, message: err.message });


 

  }


 

};


 

/**


 

 * Get single order (existing behavior)


 

 */


 

exports.getOrder = async (req, res) => {


 

  try {


 

    const order = await Order.findById(req.params.id).populate('items.artwork').populate('buyer', 'name email');

   

   


 

    if (!order) return res.status(404).json({ success:false, message:'Order not found' });


 

    if (order.buyer._id.toString() !== req.user._id.toString() && req.user.role !== 'admin')


 

      return res.status(403).json({ success:false, message:'Forbidden' });


 

    return res.json({ success:true, order });


 

  } catch (err) {


 

    return res.status(500).json({ success:false, message: err.message });


 

  }


 

};


 

/**


 

 * Update order status (existing behavior)


 

 */


 

exports.updateOrderStatus = async (req, res) => {


 

  try {


 

    if (!['artist','admin'].includes(req.user.role)) return res.status(403).json({ success:false, message:'Forbidden' });


 

    const { status, paymentStatus } = req.body;


 

    const order = await Order.findByIdAndUpdate(req.params.id, { status, paymentStatus }, { new: true });


 

    if (!order) return res.status(404).json({ success:false, message:'Order not found' });


 

    return res.json({ success:true, order, message:'Order updated' });


 

  } catch (err) {


 

    return res.status(500).json({ success:false, message: err.message });


 

  }


 

};


 

/**


 

 * List orders (NEW)


 

 *


 

 * Supported query params:


 

 * - buyerId or userId : return orders for that buyer (only if requestor is that buyer or admin)


 

 * - if no buyerId/userId : return orders for the authenticated user (buyer)


 

 *


 

 * Response: array of orders populated with artwork info and buyer basic info.


 

 */


 

exports.listOrders = async (req, res) => {


 

  try {


 

    // const { buyerId, userId } = req.query;

    const {buyerId, userId} = req.user;


 

    const targetBuyerId = buyerId || userId || null;


 

    let filter = {};


 

    if (targetBuyerId) {


 

      // allow only the buyer themselves or admin to fetch another buyer's orders


 

      if (req.user._id.toString() !== targetBuyerId.toString() && req.user.role !== 'admin') {


 

        return res.status(403).json({ success: false, message: 'Forbidden' });


 

      }


 

      filter.buyer = targetBuyerId;


 

    } else {


 

      // default: return orders for the authenticated user


 

      filter.buyer = req.user._id;


 

    }


 

    // find and populate


 

    const orders = await Order.find(filter).sort({ createdAt: -1 }).populate('items.artwork').populate('buyer', 'name email');


 

    return res.json({ success: true, orders });


 

  } catch (err) {


 

    return res.status(500).json({ success:false, message: err.message });


 

  }


 

};