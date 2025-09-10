import express from 'express'
import { body, validationResult } from 'express-validator'
import Expense from '../models/Expense.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// Get all expenses
router.get('/', authenticateToken, async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user._id }).sort({ date: -1 })
    res.json(expenses)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Create new expense
router.post('/', authenticateToken, [
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('category').notEmpty().withMessage('Category is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('date').isISO8601().withMessage('Valid date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const expense = new Expense({ ...req.body, userId: req.user._id })
    const savedExpense = await expense.save()
    res.status(201).json(savedExpense)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Get expense by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id })
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' })
    }
    res.json(expense)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Update expense
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    )
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' })
    }
    res.json(expense)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Delete expense
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id })
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' })
    }
    res.json({ message: 'Expense deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router