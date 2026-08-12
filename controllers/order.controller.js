import Order from '../models/order.model.js';

// POST /orders — create a new order (called from the app checkout)
export const createOrder = async (req, res) => {
    try {
        const {
            orderId,
            user,
            shipping,
            items,
            subtotal,
            delivery,
            total,
            paymentMethod,
            couponCode,
            couponDiscount,
        } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res
                .status(400)
                .json({ success: false, message: 'Order must contain at least one item' });
        }

        const order = await Order.create({
            orderId: orderId || `SK-${Math.floor(100000 + Math.random() * 900000)}`,
            user: user || {},
            shipping: shipping || {},
            items,
            subtotal: Number(subtotal) || 0,
            delivery: Number(delivery) || 0,
            couponCode: couponCode || '',
            couponDiscount: Number(couponDiscount) || 0,
            total: Number(total) || 0,
            paymentMethod: paymentMethod || 'Cash',
            status: 'Pending',
        });

        res.status(201).json({ success: true, data: order });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// GET /orders — list all orders (admin)
export const getOrders = async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /orders/my-orders — get user's own orders
export const getUserOrders = async (req, res) => {
    try {
        const orders = await Order.find({ "user.email": req.user.email }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /orders/:id — get single order (admin)
export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        res.status(200).json({ success: true, data: order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// PUT /orders/:id — update order (mainly status)
export const updateOrder = async (req, res) => {
    try {
        const { status } = req.body;
        const allowed = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
        const update = {};
        if (status) {
            if (!allowed.includes(status)) {
                return res.status(400).json({ success: false, message: 'Invalid status' });
            }
            update.status = status;
        }
        const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        res.status(200).json({ success: true, data: order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE /orders/:id — delete order (admin)
export const deleteOrder = async (req, res) => {
    try {
        const order = await Order.findByIdAndDelete(req.params.id);
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
        res.status(200).json({ success: true, message: 'Order deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
