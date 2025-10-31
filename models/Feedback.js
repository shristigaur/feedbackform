import mongoose from 'mongoose'

const FeedbackSchema = new mongoose.Schema({
  name: { type: String, default: 'Anonymous' },
  email: { type: String, default: null },
  message: { type: String, required: true },
  rating: { type: Number, default: 5 },
  at: { type: Date, default: Date.now },
})

export default mongoose.models.Feedback || mongoose.model('Feedback', FeedbackSchema)
