import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import Banner from './models/banner.model.js';
import Category from './models/category.model.js';
import Product from './models/product.model.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing banners, categories, products...');
    await Banner.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});

    console.log('Creating Shoe Banners...');
    const banners = await Banner.insertMany([
      {
        title: 'Summer Shoe Sale - Up to 40% Off',
        imageUrl: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1200',
        isActive: true,
      },
      {
        title: 'New Nike Air Max Collection',
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200',
        isActive: true,
      },
      {
        title: 'Premium Leather Shoes & Boots',
        imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=1200',
        isActive: true,
      },
    ]);

    console.log('Creating Shoe Categories...');
    const categories = await Category.insertMany([
      {
        name: 'Sneakers',
        description: 'Trendy and casual lifestyle sneakers for everyday wear',
        imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500',
      },
      {
        name: 'Running Shoes',
        description: 'Lightweight and high-performance running shoes',
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
      },
      {
        name: 'Formal Shoes',
        description: 'Elegant leather dress shoes and oxfords',
        imageUrl: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=500',
      },
      {
        name: 'Boots',
        description: 'Durable and stylish outdoor leather boots',
        imageUrl: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=500',
      },
      {
        name: 'Sports & Basketball',
        description: 'Athletic shoes engineered for court performance',
        imageUrl: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500',
      },
    ]);

    console.log('Creating Shoe Products (5 per category, dynamically)...');

    // 5 products per category — each category gets its own shoe lineup
    const CATEGORY_PRODUCTS = {
      Sneakers: [
        {
          name: 'Nike Air Force 1 \'07',
          description: 'Iconic basketball-inspired sneaker with clean leather upper and timeless style.',
          price: 20999,
          imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600',
        },
        {
          name: 'Adidas Superstar',
          description: 'Classic shell-toe sneaker with leather upper and signature 3-Stripes.',
          price: 18999,
          imageUrl: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600',
        },
        {
          name: 'Puma RS-X Triple',
          description: 'Retro-inspired chunky sneaker with modern aesthetic and cushioning.',
          price: 18999,
          imageUrl: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600',
        },
        {
          name: 'New Balance 574 Classic',
          description: 'Timeless suede and mesh sneaker with ENCAP midsole support.',
          price: 16999,
          imageUrl: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=600',
        },
        {
          name: 'Vans Old Skool Core',
          description: 'Classic side-stripe skate shoe with durable canvas and suede uppers.',
          price: 12999,
          imageUrl: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600',
        },
      ],
      'Running Shoes': [
        {
          name: 'Nike Air Max 270',
          description: 'Iconic Air cushioning with lightweight breathable mesh for all-day comfort.',
          price: 24999,
          imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
        },
        {
          name: 'Adidas Ultraboost Light',
          description: 'Responsive Boost midsole offering maximum energy return for runners.',
          price: 28500,
          imageUrl: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600',
        },
        {
          name: 'Nike Pegasus 40',
          description: 'Reliable everyday running shoe with responsive Zoom Air cushioning.',
          price: 19999,
          imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600',
        },
        {
          name: 'Asics Gel-Kayano 29',
          description: 'Premium stability running shoe with GEL cushioning for long distances.',
          price: 23999,
          imageUrl: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600',
        },
        {
          name: 'Brooks Ghost 15',
          description: 'Smooth cushioned road runner with soft DNA LOFT midsole.',
          price: 26999,
          imageUrl: 'https://images.unsplash.com/photo-1548407260-da850faa41e3?w=600',
        },
      ],
      'Formal Shoes': [
        {
          name: 'Clarks Leather Oxford',
          description: 'Handcrafted genuine leather dress shoes for business and formal occasions.',
          price: 21999,
          imageUrl: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600',
        },
        {
          name: 'Allen Edmonds Park Avenue',
          description: 'Classic cap-toe oxford crafted from premium polished leather.',
          price: 39999,
          imageUrl: 'https://images.unsplash.com/photo-1614252369348-2d4b1a1f3e4f?w=600',
        },
        {
          name: 'Bata Formal Derby',
          description: 'Affordable everyday leather derby shoes with a smart business look.',
          price: 9999,
          imageUrl: 'https://images.unsplash.com/photo-1595341888016-a392ef81b7de?w=600',
        },
        {
          name: 'Hush Puppies Oxford',
          description: 'Comfort-first genuine leather oxford with cushioned insole.',
          price: 14999,
          imageUrl: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600',
        },
        {
          name: 'Cole Haan Grandpro',
          description: 'Lightweight modern dress sneaker with soft leather and flexible sole.',
          price: 25999,
          imageUrl: 'https://images.unsplash.com/photo-1605812860427-4024433a70fd?w=600',
        },
      ],
      Boots: [
        {
          name: 'Timberland Premium Boots',
          description: 'Classic 6-inch premium leather waterproof work and outdoor boots.',
          price: 34999,
          imageUrl: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=600',
        },
        {
          name: 'Dr. Martens 1460',
          description: 'Iconic 8-eye leather boot with air-cushioned sole and bold styling.',
          price: 32999,
          imageUrl: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600',
        },
        {
          name: 'Caterpillar Work Boots',
          description: 'Durable steel-toe work boots built for heavy-duty outdoor use.',
          price: 27999,
          imageUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600',
        },
        {
          name: 'Red Wing Iron Ranger',
          description: 'Heritage leather boot with sturdy construction and timeless rugged style.',
          price: 45999,
          imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600',
        },
        {
          name: 'Columbia Newton Ridge',
          description: 'Waterproof hiking boot with traction grip for trail adventures.',
          price: 21999,
          imageUrl: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600',
        },
      ],
      'Sports & Basketball': [
        {
          name: 'Air Jordan 1 Retro High',
          description: 'High-top basketball heritage sneakers with premium leather craftsmanship.',
          price: 39999,
          imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600',
        },
        {
          name: 'Nike LeBron 20',
          description: 'Performance basketball shoe with responsive cushioning for explosive play.',
          price: 35999,
          imageUrl: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600',
        },
        {
          name: 'Adidas Harden Vol 7',
          description: 'Signature guard shoe with lightweight support and court grip.',
          price: 28999,
          imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
        },
        {
          name: 'Under Armour Curry 10',
          description: 'Fast and stable basketball sneaker built for elite shooting guards.',
          price: 29999,
          imageUrl: 'https://images.unsplash.com/photo-1600185365778-7875a8b1bfca?w=600',
        },
        {
          name: 'Nike Kyrie Infinity',
          description: 'Agile basketball shoe with multidirectional traction and lockdown fit.',
          price: 24999,
          imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600',
        },
      ],
    };

    const allProducts = [];
    categories.forEach((cat) => {
      const list = CATEGORY_PRODUCTS[cat.name] || [];
      list.forEach((p) => {
        allProducts.push({
          ...p,
          category: cat._id,
          stock: Math.floor(Math.random() * 30) + 5,
        });
      });
    });

    await Product.insertMany(allProducts);
    console.log(
      `Created ${allProducts.length} products (${Object.keys(CATEGORY_PRODUCTS).length} categories x 5 each)`
    );

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedData();
