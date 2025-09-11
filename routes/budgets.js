import express from 'express'
import Budget from '../models/Budget.js'
import Expense from '../models/Expense.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// Get all budgets with spending
router.get('/', authenticateToken, async (req, res) => {
  try {
    const budgets = await Budget.find({ userId: req.user._id })
    const currentMonth = new Date()
    currentMonth.setDate(1)
    currentMonth.setHours(0, 0, 0, 0)
    
    const budgetsWithSpending = await Promise.all(
      budgets.map(async (budget) => {
        const spent = await Expense.aggregate([
          {
            $match: {
              userId: req.user._id,
              category: budget.category,
              date: { $gte: currentMonth }
            }
          },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ])
        
        return {
          ...budget.toObject(),
          spent: spent[0]?.total || 0,
          remaining: budget.amount - (spent[0]?.total || 0)
        }
      })
    )
    
    res.json(budgetsWithSpending)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Create/Update budget
router.post('/', authenticateToken, async (req, res) => {
  try {
    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, category: req.body.category },
      { ...req.body, userId: req.user._id },
      { new: true, upsert: true }
    )
    res.json(budget)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

export default router