//Orders.js in models


 

const mongoose = require('mongoose');


 

const orderSchema = new mongoose.Schema({

    buyer: {

        type: mongoose.Schema.Types.ObjectId,

        ref: 'User',

        required: true

    },


 

    items: [{

        artwork: { type: mongoose.Schema.Types.ObjectId, ref: 'Artwork', required: true },

        price: { type: Number, required: true },

        quantity: { type: Number, default: 1, min: 1 }

    }],


 

    shippingAddress: {

        name: { type: String },

        line1: { type: String, required: true },

        city: { type: String, required: true },

        state: { type: String },

        country: { type: String, required: true },

        pincode: { type: String, required: true }

    },


 

    paymentMethod: {

        type: String,

        enum: ['Credit Card', 'Debit Card', 'UPI', 'Net Banking', 'Cash on Delivery', 'Wallet', 'Other'],

        default: 'Cash on Delivery',

        required: true

    },


 

    status: {

        type: String,

        enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],

        default: 'Pending'

    },


 

    trackingId: {

        type: String,

        default: () => 'TRK' + Math.floor(Math.random() * 1000000)

    },

    totalAmount: { type: Number, required: true },


 

    createdAt: {

        type: Date,

        default: Date.now

    }


 

}, { timeStamps: true, versionKey: false });





 

module.exports = mongoose.model('Order', orderSchema);