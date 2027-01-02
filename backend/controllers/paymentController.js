
const Razorpay = require('razorpay');
const crypto = require('crypto');

const getRazorpayInstance = () => {
    if (
        !process.env.RAZORPAY_KEY_ID ||
        !process.env.RAZORPAY_KEY_SECRET
    ) {
        throw new Error('Razorpay credentials are missing');
    }

    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
};

// CREATE RAZORPAY ORDER
const createOrder = async (req, res) => {
    try {
        const amount = Number(req.body.amount);

        if (!Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({
                message: 'Invalid payment amount'
            });
        }

        const instance = getRazorpayInstance();

        const options = {
            amount: Math.round(amount * 100),
            currency: 'INR',
            receipt: `netmart_${Date.now()}`
        };

        const order = await instance.orders.create(options);

        return res.status(200).json(order);

    } catch (error) {
        console.error('Razorpay order error:', error);

        return res.status(500).json({
            message: 'Unable to create Razorpay order',
            error: error.message
        });
    }
};

// VERIFY RAZORPAY PAYMENT
const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                message: 'Missing payment verification details'
            });
        }

        const secret = process.env.RAZORPAY_KEY_SECRET;

        if (!secret) {
            throw new Error('Razorpay secret is missing');
        }

        const sign = `${razorpay_order_id}|${razorpay_payment_id}`;

        const expectedSign = crypto
            .createHmac('sha256', secret)
            .update(sign)
            .digest('hex');

        const actualBuffer = Buffer.from(razorpay_signature, 'hex');
        const expectedBuffer = Buffer.from(expectedSign, 'hex');

        if (
            actualBuffer.length !== expectedBuffer.length ||
            !crypto.timingSafeEqual(actualBuffer, expectedBuffer)
        ) {
            return res.status(400).json({
                message: 'Invalid payment signature'
            });
        }

        // Confirm payment status with Razorpay
        const instance = getRazorpayInstance();

        const payment = await instance.payments.fetch(
            razorpay_payment_id
        );

        if (
            payment.order_id !== razorpay_order_id ||
            (payment.status !== 'captured' && payment.status !== 'authorized')
        ) {
            return res.status(400).json({
                message: 'Payment is not successfully captured'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Payment verified successfully',
            paymentId: razorpay_payment_id,
            orderId: razorpay_order_id
        });

    } catch (error) {
        console.error('Payment verification error:', error);

        return res.status(500).json({
            success: false,
            message: 'Payment verification failed'
        });
    }
};

module.exports = {
    createOrder,
    verifyPayment
};
