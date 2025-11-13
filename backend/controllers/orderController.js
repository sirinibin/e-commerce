const { Order, OrderItem, Cart, Product } = require('../models');
const { createPaymentIntent } = require('../utils/stripe');
const { sendEmail } = require('../utils/email');

exports.createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    console.log('Creating order for user:', req.user.id);

    const cartItems = await Cart.findAll({
      where: { userId: req.user.id },
      include: [Product]
    });

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of cartItems) {
      totalAmount += parseFloat(item.Product.price) * item.quantity;
      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price: item.Product.price,
        productName: item.Product.name,
        productImage: item.Product.image
      });
    }

    const shippingCost = 10.00;
    const taxAmount = totalAmount * 0.1;
    totalAmount += shippingCost + taxAmount;

    const orderNumber = 'ORD-' + Date.now();

    const order = await Order.create({
      userId: req.user.id,
      orderNumber,
      totalAmount,
      shippingCost,
      taxAmount,
      paymentMethod,
      shippingAddress
    });

    console.log('Order created:', order.id, order.orderNumber);

    for (const item of orderItems) {
      await OrderItem.create({
        ...item,
        orderId: order.id
      });
    }

    console.log('Order items created:', orderItems.length);

    if (paymentMethod === 'stripe') {
      const paymentIntent = await createPaymentIntent(totalAmount * 100);
      order.stripePaymentIntentId = paymentIntent.client_secret;
      await order.save();
      console.log('Stripe payment intent created');
    }

    await Cart.destroy({ where: { userId: req.user.id } });

    console.log('Cart cleared for user:', req.user.id);

    res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [OrderItem],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [OrderItem]
    });

    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    console.log('Admin fetching all orders. User:', req.user.email, 'Role:', req.user.role);

    const orders = await Order.findAll({
      include: [OrderItem],
      order: [['createdAt', 'DESC']]
    });

    console.log('Found orders:', orders.length);

    res.json(orders);
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);

    if (order) {
      order.status = req.body.status;
      if (req.body.status === 'delivered') {
        order.deliveredAt = new Date();
      }
      await order.save();
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
