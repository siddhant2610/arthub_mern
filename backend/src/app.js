//app.js
const express = require('express');
const app = express();
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const routes = require('./routes'); // your routes/index.js
const communityRoutes = require('./routes/communityRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
app.use(express.json());


// app.use(cors());
app.use(
  cors({
    origin: 'http://localhost:3000',
    credentials: true,
  })
);
// ... other requires and middlewares
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/reviews', reviewRoutes);
// ensure uploads folder exists

const uploadsDir = path.join(__dirname, '../uploads');

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });



app.use(express.json()); // parse JSON bodies
app.use(express.urlencoded({ extended: true })); // parse urlencoded bodies
app.use('/posts', communityRoutes); // works with your Community.jsx which posts
// serve uploads statically at /uploads
app.use('/uploads', express.static(uploadsDir));
// mount API
app.use('/api/v1', routes);
// simple root
app.get('/', (req, res) => res.send('Welcome to Arthub API'));
// error handler
app.use((err, req, res, next) => {
    console.error('ERROR:', err.message || err);
    res.status(500).json({ success: false, message: err.message || 'Server error' });
});

// === MongoDB + listen (hard-coded for local dev) ===
const MONGO_URI = 'mongodb://127.0.0.1:27017/arthub'; // change if needed
const PORT = 5001;

mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => {
        console.log('✅ MongoDB connected');

        app.listen(PORT, () => {

            console.log(`🚀 Server started on http://localhost:${PORT}`);

        });

    })

    .catch(err => {

        console.error('❌ MongoDB connection error:', err.message || err);

        process.exit(1);

    });


