// src/models/User.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const userSchema = new Schema({
    name: {
        type : String,
        required : true,
        trim : true
    },
    email : {
        type : String,
        required : true,
        trim : true,
        unique : true
    },
    password:{
        type: String,
        required : true,
        trim: true
    },
    profilePicture: {
        type: String
    },

    // socialMedia kept as array of strings
    socialMedia: [{
        type : String
    }],

    // added bio (artist bio)
    bio: {
        type: String
    },

    // portfolio path (PDF/DOC) saved as string path to uploads
    portfolio: {
        type: String
    },

    orders:[{
        type : mongoose.Schema.Types.ObjectId,
        ref:"Order"
    }],

    artwork:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Artwork"
    }],

    role:{
        type: String,
        enum:['buyer','artist']
    }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
module.exports = User;
