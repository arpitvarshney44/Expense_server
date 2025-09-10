import express from 'express'
import { body, validationResult } from 'express-validator'
import Income from '../models/Income.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// Get all incomes
router.get('/', authenticateToken, async (req, res) => {
  try {
    const incomes = await Income.find({ userId: req.user._id }).sort({ date: -1 })
    res.json(incomes)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Create new income
router.post('/', authenticateToken, [
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('source').notEmpty().withMessage('Source is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('date').isISO8601().withMessage('Valid date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const income = new Income({ ...req.body, userId: req.user._id })
    const savedIncome = await income.save()
    res.status(201).json(savedIncome)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Get income by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, userId: req.user._id })
    if (!income) {
      return res.status(404).json({ message: 'Income not found' })
    }
    res.json(income)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Update income
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const income = await Income.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    )
    if (!income) {
      return res.status(404).json({ message: 'Income not found' })
    }
    res.json(income)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Delete income
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const income = await Income.findOneAndDelete({ _id: req.params.id, userId: req.user._id })
    if (!income) {
      return res.status(404).json({ message: 'Income not found' })
    }
    res.json({ message: 'Income deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router