import mongoose from 'mongoose'

export async function connectDB() {
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/feedbackform'
  try {
    console.log('Using MONGO_URI:', String(MONGO_URI).slice(0, 60) + (String(MONGO_URI).length > 60 ? '...' : ''))
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    console.log('MongoDB connected successfully')
  } catch (err) {
    console.error('MongoDB connection error:', err.message || err)
    // Don't exit; allow server to run but warn
  }
}

export default connectDB
