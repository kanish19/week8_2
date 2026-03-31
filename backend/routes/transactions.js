import express from 'express';
import {
  getTransactions,
  addTransaction,
  deleteTransaction,
} from '../controllers/transactions.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getTransactions).post(addTransaction);
router.route('/:id').delete(deleteTransaction);

export default router;
