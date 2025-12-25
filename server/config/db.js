const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
    try {
        let mongoUri = process.env.MONGO_URI;

        if (!mongoUri || mongoUri.includes('localhost')) {
            console.log('Local MongoDB URI detected or missing. Attempting to start in-memory MongoDB...');
            try {
                const mongod = await MongoMemoryServer.create();
                mongoUri = mongod.getUri();
                console.log(`In-memory MongoDB started at: ${mongoUri}`);
            } catch (err) {
                 console.log('Failed to start in-memory Mongo, trying default URI');
            }
        }

        const conn = await mongoose.connect(mongoUri || 'mongodb://localhost:27017/video-app');
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
