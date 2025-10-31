import express from 'express'
import Feedback from '../models/Feedback.js'

const router = express.Router()

// GET all feedback
router.get('/', async (req, res) => {
  try {
    const all = await Feedback.find().sort({ at: -1 }).lean()
    res.json(all)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

// POST new feedback
router.post('/', async (req, res) => {
  try {
    const { name, email, message, rating } = req.body
    if (!message) return res.status(400).json({ error: 'Message is required' })
    const created = await Feedback.create({ name: name || 'Anonymous', email: email || null, message, rating: rating || 5 })
    res.status(201).json(created)
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

// DELETE feedback by id
router.delete('/:id', async (req, res) => {
  try {
    const id = req.params.id
    const result = await Feedback.findByIdAndDelete(id)
    if (!result) return res.status(404).json({ error: 'Not found' })
    res.status(204).end()
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

export default router
