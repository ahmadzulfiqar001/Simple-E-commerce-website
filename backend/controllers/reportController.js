const Order = require('../models/Order');
const User = require('../models/User');

exports.getSalesReport = async (req, res, next) => {
  try {
    // Totals
    const totals = await Order.aggregate([
      { $group: { _id: null, totalOrders: { $sum: 1 }, totalRevenue: { $sum: '$totalAmount' }, avgOrderValue: { $avg: '$totalAmount' } } },
      { $project: { _id: 0, totalOrders: 1, totalRevenue: { $round: ['$totalRevenue', 2] }, avgOrderValue: { $round: ['$avgOrderValue', 2] } } },
    ]);

    // Revenue by month (last 12)
    const revenueByMonth = await Order.aggregate([
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, revenue: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
      { $project: { _id: 0, month: { $concat: [{ $toString: '$_id.year' }, '-', { $toString: '$_id.month' }] }, revenue: { $round: ['$revenue', 2] }, count: 1 } },
    ]);

    // Sales by status
    const salesByStatus = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
      { $project: { _id: 0, status: '$_id', count: 1, revenue: { $round: ['$revenue', 2] } } },
      { $sort: { revenue: -1 } },
    ]);

    const t = totals[0] || { totalOrders: 0, totalRevenue: 0, avgOrderValue: 0 };
    res.json({ success: true, data: { ...t, revenueByMonth, salesByStatus } });
  } catch (err) { next(err); }
};

exports.getTopProducts = async (req, res, next) => {
  try {
    const top = await Order.aggregate([
      { $match: { status: { $nin: ['cancelled'] } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.product', name: { $first: '$items.name' }, imageUrl: { $first: '$items.imageUrl' }, totalQuantitySold: { $sum: '$items.quantity' }, totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.priceAtPurchase'] } } } },
      { $sort: { totalQuantitySold: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'prod' } },
      { $unwind: { path: '$prod', preserveNullAndEmpty: true } },
      { $project: { _id: 0, productId: '$_id', name: 1, imageUrl: 1, category: '$prod.category', totalQuantitySold: 1, totalRevenue: { $round: ['$totalRevenue', 2] } } },
    ]);
    res.json({ success: true, data: top });
  } catch (err) { next(err); }
};

exports.getTopCustomers = async (req, res, next) => {
  try {
    const customers = await Order.aggregate([
      { $match: { status: { $nin: ['cancelled'] } } },
      { $group: { _id: '$user', totalOrders: { $sum: 1 }, totalSpent: { $sum: '$totalAmount' } } },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'userInfo' } },
      { $unwind: '$userInfo' },
      { $project: { _id: 0, userId: '$_id', name: '$userInfo.name', email: '$userInfo.email', totalOrders: 1, totalSpent: { $round: ['$totalSpent', 2] } } },
    ]);
    res.json({ success: true, data: customers });
  } catch (err) { next(err); }
};
