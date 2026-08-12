import express from 'express';
import upload from '../config/cloudinary.js';
import { 
    createCategory, 
    getCategories, 
    getCategoryById, 
    updateCategory, 
    deleteCategory 
} from '../controllers/category.controller.js';

const router = express.Router();

router.post('/create', upload.any(), createCategory);
router.get('/getcategory', getCategories);
router.get('/:id', getCategoryById);
router.put('/:id', upload.any(), updateCategory);
router.delete('/:id', deleteCategory);

export default router;
