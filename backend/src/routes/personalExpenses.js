import express from 'express';
import { auth } from '../middlewares/auth.js';
import { createPersonalExpense, deletePersonalExpense, listPersonalExpenses, updatePersonalExpense } from '../controllers/personalExpenseController.js';

const router = express.Router();
router.use(auth);
router.get('/', listPersonalExpenses);
router.post('/', createPersonalExpense);
router.put('/:id', updatePersonalExpense);
router.delete('/:id', deletePersonalExpense);

export default router;
