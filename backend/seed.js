require('dotenv').config();
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Payment = require('./models/Payment');

const PRODUCTS = [
  { name: 'Sony WH-1000XM5 Headphones', description: 'Industry-leading noise cancelling with crystal clear calls and up to 30-hour battery life.', price: 349.99, category: 'Electronics', stock: 45, brand: 'Sony', featured: true, tags: ['audio', 'wireless', 'noise-cancelling'], imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600' },
  { name: 'Apple MacBook Pro 14"', description: 'Supercharged by M3 Pro chip for extraordinary performance and up to 18 hours of battery.', price: 1999.99, category: 'Electronics', stock: 20, brand: 'Apple', featured: true, tags: ['laptop', 'apple', 'M3'], imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600' },
  { name: 'Samsung 4K OLED TV 55"', description: 'Quantum Dot OLED display with 144Hz for gaming and vibrant colors for movies.', price: 1299.99, category: 'Electronics', stock: 15, brand: 'Samsung', featured: false, tags: ['tv', '4k', 'oled'], imageUrl: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829e1?w=600' },
  { name: 'Mechanical Gaming Keyboard', description: 'RGB backlit mechanical keyboard with Cherry MX switches and programmable macros.', price: 149.99, category: 'Electronics', stock: 60, brand: 'Corsair', featured: false, tags: ['keyboard', 'gaming', 'rgb'], imageUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600' },
  { name: 'Wireless Charging Pad', description: '15W fast wireless charger compatible with iPhone 15, Samsung Galaxy, and all Qi devices.', price: 39.99, category: 'Electronics', stock: 120, brand: 'Anker', featured: false, tags: ['charger', 'wireless', 'qi'], imageUrl: 'https://images.unsplash.com/photo-1615526675159-e248c3021d3f?w=600' },

  { name: 'Levi\'s 501 Original Jeans', description: 'The original straight fit with a button fly. Made with 99% cotton for a classic look.', price: 79.99, category: 'Clothing', stock: 80, brand: 'Levi\'s', featured: true, tags: ['jeans', 'denim', 'classic'], imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600' },
  { name: 'Nike Air Max 270', description: 'Inspired by Air Max icons before it, the Nike Air Max 270 delivers exceptional comfort.', price: 149.99, category: 'Clothing', stock: 55, brand: 'Nike', featured: true, tags: ['shoes', 'sneakers', 'running'], imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600' },
  { name: 'Adidas Ultraboost 22', description: 'The most responsive Ultraboost ever. A running shoe built for athletes who want more.', price: 189.99, category: 'Clothing', stock: 40, brand: 'Adidas', featured: false, tags: ['shoes', 'running', 'boost'], imageUrl: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600' },
  { name: 'Premium Cotton Hoodie', description: 'Ultra-soft heavyweight 400gsm cotton fleece hoodie with a relaxed fit.', price: 64.99, category: 'Clothing', stock: 90, brand: 'Uniqlo', featured: false, tags: ['hoodie', 'casual', 'cotton'], imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600' },

  { name: 'Atomic Habits', description: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones by James Clear.', price: 18.99, category: 'Books', stock: 200, brand: 'Penguin', featured: true, tags: ['self-help', 'habits', 'bestseller'], imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600' },
  { name: 'The Psychology of Money', description: 'Timeless lessons on wealth, greed, and happiness by Morgan Housel.', price: 16.99, category: 'Books', stock: 150, brand: 'Harriman House', featured: false, tags: ['finance', 'money', 'psychology'], imageUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600' },
  { name: 'Clean Code', description: 'A Handbook of Agile Software Craftsmanship by Robert C. Martin.', price: 45.99, category: 'Books', stock: 75, brand: 'Prentice Hall', featured: false, tags: ['programming', 'software', 'coding'], imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600' },

  { name: 'KitchenAid Stand Mixer', description: 'Powerful 5-quart stand mixer with 10 speeds and a tilt-head design for easy bowl access.', price: 449.99, category: 'Home & Kitchen', stock: 25, brand: 'KitchenAid', featured: true, tags: ['mixer', 'baking', 'kitchen'], imageUrl: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600' },
  { name: 'Nespresso Vertuo Coffee Machine', description: 'Brew up to 5 cup sizes from single-serve capsules with Centrifusion technology.', price: 199.99, category: 'Home & Kitchen', stock: 35, brand: 'Nespresso', featured: false, tags: ['coffee', 'espresso', 'machine'], imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600' },
  { name: 'Instant Pot Duo 7-in-1', description: 'The #1 best-selling multi-use programmable pressure cooker for fast, easy meals.', price: 89.99, category: 'Home & Kitchen', stock: 60, brand: 'Instant Pot', featured: false, tags: ['cooker', 'pressure', 'multi-use'], imageUrl: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=600' },
  { name: 'Dyson V15 Detect Vacuum', description: 'Laser illuminates invisible dust, and it is automatically scientifically proven to remove it.', price: 749.99, category: 'Home & Kitchen', stock: 18, brand: 'Dyson', featured: true, tags: ['vacuum', 'cordless', 'dyson'], imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600' },

  { name: 'Peloton Bike+', description: 'The ultimate home cycling experience with a 24" rotating HD touchscreen.', price: 2495.00, category: 'Sports', stock: 10, brand: 'Peloton', featured: true, tags: ['cycling', 'fitness', 'cardio'], imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600' },
  { name: 'Hydro Flask Water Bottle 32oz', description: 'TempShield insulation keeps drinks cold 24 hours, hot 12 hours. BPA-free.', price: 44.99, category: 'Sports', stock: 150, brand: 'Hydro Flask', featured: false, tags: ['water bottle', 'insulated', 'outdoor'], imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600' },
  { name: 'Yoga Mat Premium', description: 'Extra thick 6mm non-slip yoga mat with alignment lines and carry strap.', price: 34.99, category: 'Sports', stock: 100, brand: 'Manduka', featured: false, tags: ['yoga', 'fitness', 'mat'], imageUrl: 'https://images.unsplash.com/photo-1601925228876-e5b74c5ec45d?w=600' },
  { name: 'Wilson Tennis Racket Pro', description: 'Pro staff 97 v14 used by Roger Federer. 97 sq inch head, 18x20 string pattern.', price: 229.99, category: 'Sports', stock: 30, brand: 'Wilson', featured: false, tags: ['tennis', 'racket', 'pro'], imageUrl: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=600' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🔌 MongoDB connected');

    await User.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    await Payment.deleteMany({});
    console.log('🗑  Collections cleared');

    const admin = await User.create({ name: 'Admin', email: 'admin@shop.com', password: 'admin123', role: 'admin' });
    const alice = await User.create({ name: 'Alice Johnson', email: 'alice@shop.com', password: 'pass123', role: 'customer' });
    const bob = await User.create({ name: 'Bob Smith', email: 'bob@shop.com', password: 'pass123', role: 'customer' });
    const carol = await User.create({ name: 'Carol White', email: 'carol@shop.com', password: 'pass123', role: 'customer' });
    console.log('👤 4 users created');

    const products = await Product.insertMany(PRODUCTS);
    console.log(`📦 ${products.length} products created`);

    // Add sample ratings
    const ratingUsers = [alice._id, bob._id, carol._id];
    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      const numRatings = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < numRatings; j++) {
        p.ratings.push({
          user: ratingUsers[j % ratingUsers.length],
          rating: Math.floor(Math.random() * 2) + 4,
          review: ['Great product!', 'Very happy with purchase', 'Highly recommend', 'Exceeded expectations'][j % 4],
        });
      }
      await p.save();
    }

    const shippingBase = {
      fullName: 'Alice Johnson', street: '123 Elm Street',
      city: 'New York', postalCode: '10001', country: 'USA', phone: '+1-555-0101',
    };
    const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    const orderDefs = [
      { user: alice._id, items: [{ p: 0, q: 1 }, { p: 4, q: 2 }], status: 'delivered' },
      { user: alice._id, items: [{ p: 9, q: 1 }, { p: 10, q: 1 }], status: 'shipped' },
      { user: bob._id, items: [{ p: 1, q: 1 }], status: 'processing' },
      { user: bob._id, items: [{ p: 5, q: 2 }, { p: 6, q: 1 }], status: 'pending' },
      { user: carol._id, items: [{ p: 12, q: 1 }], status: 'delivered' },
      { user: carol._id, items: [{ p: 16, q: 1 }], status: 'cancelled' },
      { user: alice._id, items: [{ p: 3, q: 1 }, { p: 17, q: 3 }], status: 'pending' },
      { user: bob._id, items: [{ p: 13, q: 1 }, { p: 18, q: 2 }], status: 'shipped' },
    ];

    const createdOrders = [];
    for (const def of orderDefs) {
      const items = def.items.map(({ p, q }) => ({
        product: products[p]._id, quantity: q,
        priceAtPurchase: products[p].price, name: products[p].name, imageUrl: products[p].imageUrl,
      }));
      const totalAmount = items.reduce((s, i) => s + i.priceAtPurchase * i.quantity, 0);
      const ship = { ...shippingBase };
      if (def.user.toString() === bob._id.toString()) { ship.fullName = 'Bob Smith'; ship.phone = '+1-555-0202'; }
      if (def.user.toString() === carol._id.toString()) { ship.fullName = 'Carol White'; ship.phone = '+1-555-0303'; }
      const order = await Order.create({ user: def.user, items, totalAmount, status: def.status, shippingAddress: ship, paymentStatus: def.status === 'delivered' ? 'paid' : 'unpaid' });
      createdOrders.push(order);
    }
    console.log(`🧾 ${createdOrders.length} orders created`);

    // 5 payments
    const paymentDefs = [
      { order: 0, user: alice._id, method: 'card', status: 'completed' },
      { order: 1, user: alice._id, method: 'bank_transfer', status: 'pending' },
      { order: 2, user: bob._id, method: 'card', status: 'pending' },
      { order: 4, user: carol._id, method: 'cash', status: 'completed' },
      { order: 7, user: bob._id, method: 'card', status: 'failed' },
    ];
    for (const def of paymentDefs) {
      const ord = createdOrders[def.order];
      await Payment.create({ order: ord._id, user: def.user, amount: ord.totalAmount, method: def.method, status: def.status, transactionId: uuidv4() });
    }
    console.log('💳 5 payments created');

    console.log('\n✅ Seed complete!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin:    admin@shop.com / admin123');
    console.log('Alice:    alice@shop.com / pass123');
    console.log('Bob:      bob@shop.com / pass123');
    console.log('Carol:    carol@shop.com / pass123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seed();
