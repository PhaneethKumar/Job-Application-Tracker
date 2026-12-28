require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/mongodb');
const userRoutes = require('./routes/user.route');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/users', userRoutes);

app.use((_req, res) => {
    res.status(404).json({ message: 'Route not found' });
});
app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(error.statusCode || 500).json({
        message: error.message || 'Internal server error',
    });
});

async function startServer() {
    await connectDB();
    const port = process.env.PORT;

    if (!port) {
        throw new Error('PORT is not configured');
    }

    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
    });
}

startServer().catch((error) => {
    console.error('Server startup failed:', error);
    process.exitCode = 1;
});