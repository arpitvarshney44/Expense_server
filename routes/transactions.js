import express from 'express'
import Expense from '../models/Expense.js'
import Income from '../models/Income.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// Get all transactions (combined income and expenses)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [expenses, incomes] = await Promise.all([
      Expense.find({ userId: req.user._id }),
      Income.find({ userId: req.user._id })
    ])

    const transactions = [
      ...expenses.map(expense => ({
        ...expense.toObject(),
        type: 'expense',
        categoryOrSource: expense.category
      })),
      ...incomes.map(income => ({
        ...income.toObject(),
        type: 'income',
        categoryOrSource: income.source
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date))

    res.json(transactions)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router