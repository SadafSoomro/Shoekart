import express from 'express';
import upload from '../config/cloudinary.js';
import { 
    createBanner, 
    getBanners, 
    getBannerById, 
    updateBanner, 
    deleteBanner 
} from '../controllers/banner.controller.js';

const router = express.Router();

router.post('/upload', upload.any(), createBanner);
router.get('/', getBanners);
router.get('/:id', getBannerById);
router.put('/:id', upload.any(), updateBanner);
router.delete('/:id', deleteBanner);

export default router;
