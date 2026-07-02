const { toPublicUrl, getBaseUrl } = require('./url');

const DEFAULT_IMAGE_URL = process.env.DEFAULT_IMAGE_URL || '/images/placeholder.png';

function absoluteUrl(pathOrUrl, req) {
  if (!pathOrUrl) return null;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) return pathOrUrl;
  const base = getBaseUrl(req);
  const clean = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${clean}`;
}

function getProductImage(image, req) {
  if (image && (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('/'))) {
    return toPublicUrl(image, req);
  }
  return absoluteUrl(DEFAULT_IMAGE_URL, req);
}

function serializeProduct(p, req) {
  if (!p) return null;
  return {
    id: p._id,
    name: p.name,
    description: p.description,
    price: p.price,
    discountPrice: p.discountPrice || null,
    image: getProductImage(p.image, req),
    isSpecialOffer: p.isSpecialOffer || false,
    restaurant_id: p.restaurant_id || null,
    category_id: p.category_id || null,
    rating: p.rating || 0,
    reviews_count: p.reviews_count || 0,
    available: p.available !== false,
  };
}

function serializeCategory(c, req) {
  if (!c) return null;
  return {
    id: c._id,
    name: c.name,
    image: getProductImage(c.image, req),
    description: c.description || '',
  };
}

function serializeCartItem(item, req) {
  if (!item) return null;
  return {
    id: item._id,
    user_id: item.user_id,
    product_id: item.product_id,
    quantity: item.quantity,
    product: serializeProduct(item.product, req),
  };
}

function serializeFavorite(fav, req) {
  if (!fav) return null;
  return {
    id: fav._id,
    user_id: fav.user_id,
    product_id: fav.product_id,
    product: serializeProduct(fav.product, req),
  };
}

function serializeOrderItem(item, req) {
  if (!item) return null;
  return {
    productId: item.product_id,
    productName: item.product_name || 'Unknown Item',
    productImage: item.product_image
      ? getProductImage(item.product_image, req)
      : absoluteUrl(DEFAULT_IMAGE_URL, req),
    quantity: item.quantity,
    price: item.price,
    lineTotal: item.price * item.quantity,
  };
}

function serializeOrder(order, req) {
  if (!order) return null;
  return {
    id: order._id,
    orderName: order.order_name || '',
    status: order.status,
    totalPrice: order.total_price,
    deliveryAddress: order.delivery_address,
    pickupAddress: order.pickup_address || '',
    notes: order.notes || '',
    items: (order.items || []).map((i) => serializeOrderItem(i, req)),
    createdAt: order.created_at,
    updatedAt: order.updated_at,
  };
}

function serializeUser(user, req) {
  if (!user) return null;
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar ? toPublicUrl(user.avatar, req) : absoluteUrl(DEFAULT_IMAGE_URL, req),
    role: user.role,
  };
}

module.exports = {
  DEFAULT_IMAGE_URL,
  absoluteUrl,
  getProductImage,
  serializeProduct,
  serializeCategory,
  serializeCartItem,
  serializeFavorite,
  serializeOrderItem,
  serializeOrder,
  serializeUser,
};
