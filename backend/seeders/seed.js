const sequelize = require('../config/database');
const { User, Product } = require('../models');

const products = [
  {
    name: 'MacBook Pro 16"',
    description: 'Powerful laptop with M3 Pro chip, 16GB RAM, 512GB SSD',
    price: 2499.00,
    category: 'Laptops',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop',
    stock: 25,
    brand: 'Apple',
    rating: 4.8,
    numReviews: 124,
    isFeatured: true
  },
  {
    name: 'Dell XPS 15',
    description: 'Premium Windows laptop with Intel i7, 32GB RAM, 1TB SSD',
    price: 1899.00,
    category: 'Laptops',
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400&h=300&fit=crop',
    stock: 30,
    brand: 'Dell',
    rating: 4.6,
    numReviews: 89
  },
  {
    name: 'iPhone 15 Pro',
    description: 'Latest iPhone with A17 Pro chip, 256GB storage',
    price: 1199.00,
    category: 'Phones',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop',
    stock: 50,
    brand: 'Apple',
    rating: 4.9,
    numReviews: 256,
    isFeatured: true
  },
  {
    name: 'Samsung Galaxy S24',
    description: 'Android flagship with Snapdragon 8 Gen 3, 512GB',
    price: 999.00,
    category: 'Phones',
    image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=300&fit=crop',
    stock: 45,
    brand: 'Samsung',
    rating: 4.7,
    numReviews: 178
  },
  {
    name: 'AirPods Pro',
    description: 'Wireless earbuds with active noise cancellation',
    price: 249.00,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=300&fit=crop',
    stock: 100,
    brand: 'Apple',
    rating: 4.8,
    numReviews: 512
  },
  {
    name: 'iPad Air',
    description: 'Versatile tablet with M1 chip, 256GB storage',
    price: 749.00,
    category: 'Tablets',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop',
    stock: 35,
    brand: 'Apple',
    rating: 4.7,
    numReviews: 203,
    isFeatured: true
  },
  {
    name: 'Sony WH-1000XM5',
    description: 'Premium noise-cancelling headphones',
    price: 399.00,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&h=300&fit=crop',
    stock: 60,
    brand: 'Sony',
    rating: 4.9,
    numReviews: 341
  },
  {
    name: 'LG UltraWide Monitor',
    description: '34-inch curved monitor, 3440x1440 resolution',
    price: 599.00,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop',
    stock: 20,
    brand: 'LG',
    rating: 4.6,
    numReviews: 95
  }
];

const seedDatabase = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('✓ Database synced');

    await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@techhub.com',
      password: 'admin123',
      isAdmin: true
    });

    await User.create({
      firstName: 'John',
      lastName: 'Doe',
      email: 'customer@test.com',
      password: 'customer123',
      address: '123 Main St',
      city: 'New York',
      postalCode: '10001',
      country: 'US',
      phone: '555-0123'
    });

    console.log('✓ Users created');

    await Product.bulkCreate(products);
    console.log('✓ Products seeded');

    console.log('\n✓ Database initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
