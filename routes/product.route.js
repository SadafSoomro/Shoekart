import express from 'express';
import upload from '../config/cloudinary.js';
import { 
    createProduct, 
    getProducts, 
    getProductById, 
    updateProduct, 
    deleteProduct 
} from '../controllers/product.controller.js';

const router = express.Router();

router.post('/', upload.any(), createProduct);
router.get('/', getProducts);
router.get('/:id', getProductById);
router.put('/:id', upload.any(), updateProduct);
router.delete('/:id', deleteProduct);

export default router;
