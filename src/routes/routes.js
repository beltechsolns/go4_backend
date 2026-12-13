const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const authController = require('../controllers/authController');
const productController = require('../controllers/productController');
const cartController = require('../controllers/cartController');
const orderController = require('../controllers/orderController');
const profileController = require('../controllers/profileController');
const restaurantController = require('../controllers/restaurantController');
const favoriteController = require('../controllers/favoriteController');
const locationController = require('../controllers/locationController');
const riderController = require('../controllers/riderController');
const notificationController = require('../controllers/notificationController');
const multer = require('multer');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: parseInt(process.env.MAX_UPLOAD_SIZE) || 10485760 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and GIF are allowed.'));
    }
  },
});

// Auth
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/refresh', authMiddleware, authController.refreshToken);
router.get('/auth/me', authMiddleware, authController.me);
router.post('/auth/logout', authMiddleware, authController.logout);
router.post('/auth/forgot-password', authController.forgotPassword);
router.post('/auth/reset-password', authController.resetPassword);

// Products
router.get('/products/categories', productController.getCategories);
router.get('/products/categories/:id', productController.getCategoryByID);
router.get('/products', productController.getProducts);
router.get('/products/:id', productController.getProductByID);
router.post('/products', authMiddleware, upload.single('image'), productController.createProduct);
router.post('/products/:id/image', authMiddleware, upload.single('image'), productController.uploadProductImage);
router.patch('/products/:id/special-offer', authMiddleware, productController.toggleSpecialOffer);
router.get('/categories', productController.getCategories);

// Special Offers
router.get('/special-offers', productController.getSpecialOffers);

// Restaurants
router.get('/restaurants', restaurantController.getRestaurants);
router.get('/restaurants/:id', restaurantController.getRestaurantByID);
router.get('/restaurants/:id/products', restaurantController.getRestaurantProducts);
router.post('/restaurants', authMiddleware, upload.single('image'), restaurantController.createRestaurant);
router.post('/restaurants/:id/rate', authMiddleware, restaurantController.rateRestaurant);

// Cart
router.get('/cart', authMiddleware, cartController.getCart);
router.post('/cart', authMiddleware, cartController.addToCart);
router.post('/cart/items', authMiddleware, cartController.addToCart);
router.put('/cart/:id', authMiddleware, cartController.updateCartItem);
router.put('/cart/items/:id', authMiddleware, cartController.updateCartItem);
router.delete('/cart/:id', authMiddleware, cartController.removeCartItem);
router.delete('/cart/items/:id', authMiddleware, cartController.removeCartItem);
router.delete('/cart', authMiddleware, cartController.clearCart);

// Orders
router.post('/orders', authMiddleware, orderController.createOrder);
router.get('/orders', authMiddleware, orderController.getOrders);
router.get('/orders/pending', authMiddleware, roleMiddleware(['rider']), orderController.getPendingOrders);
router.get('/orders/delivered', authMiddleware, orderController.getDeliveredOrders);
router.get('/orders/:id', authMiddleware, orderController.getOrderByID);
router.put('/orders/:id/status', authMiddleware, orderController.updateOrderStatus);
router.put('/orders/:id/confirm-delivery', authMiddleware, orderController.confirmDelivery);
router.put('/orders/:id/cancel', authMiddleware, orderController.cancelOrder);

// Profile
router.get('/profile', authMiddleware, profileController.getProfile);
router.put('/profile', authMiddleware, profileController.updateProfile);
router.post('/profile/avatar', authMiddleware, upload.single('avatar'), profileController.uploadAvatar);

// Favorites
router.get('/favorites', authMiddleware, favoriteController.getFavorites);
router.post('/favorites', authMiddleware, favoriteController.addFavorite);
router.post('/favorites/:product_id', authMiddleware, favoriteController.addFavoriteByProductId);
router.delete('/favorites/:id', authMiddleware, favoriteController.removeFavorite);

// Location / Address
router.get('/locations', authMiddleware, locationController.getLocations);
router.post('/locations', authMiddleware, locationController.saveLocation);
router.put('/locations/:id', authMiddleware, locationController.updateLocation);
router.delete('/locations/:id', authMiddleware, locationController.deleteLocation);
router.post('/location', authMiddleware, locationController.saveLocation);
router.put('/location/:id', authMiddleware, locationController.updateLocation);
router.get('/address/current', authMiddleware, locationController.getCurrentAddress);
router.put('/address/current', authMiddleware, locationController.updateCurrentAddress);

// Notifications
router.get('/notifications', authMiddleware, notificationController.getNotifications);
router.put('/notifications/:id/read', authMiddleware, notificationController.markAsRead);

// Rider
router.get('/rider/dashboard', authMiddleware, roleMiddleware(['rider']), riderController.getDashboard);
router.get('/rider/earnings', authMiddleware, roleMiddleware(['rider']), riderController.getEarnings);
router.put('/rider/status', authMiddleware, roleMiddleware(['rider']), riderController.updateStatus);
router.get('/rider/orders/available', authMiddleware, roleMiddleware(['rider']), riderController.getAvailableOrders);
router.get('/rider/orders/active', authMiddleware, roleMiddleware(['rider']), riderController.getActiveOrders);
router.get('/rider/orders/completed', authMiddleware, roleMiddleware(['rider']), riderController.getCompletedOrders);
router.get('/rider/orders/:id', authMiddleware, roleMiddleware(['rider']), riderController.getOrderById);
router.put('/rider/orders/:id/accept', authMiddleware, roleMiddleware(['rider']), riderController.acceptOrder);
router.put('/rider/orders/:id/start', authMiddleware, roleMiddleware(['rider']), riderController.startDelivery);
router.put('/rider/orders/:id/arrive', authMiddleware, roleMiddleware(['rider']), riderController.arriveOrder);
router.put('/rider/orders/:id/complete', authMiddleware, roleMiddleware(['rider']), riderController.completeDelivery);
router.post('/rider/location', authMiddleware, roleMiddleware(['rider']), riderController.updateLocation);
router.put('/rider/location', authMiddleware, roleMiddleware(['rider']), riderController.updateLocation);

module.exports = router;
