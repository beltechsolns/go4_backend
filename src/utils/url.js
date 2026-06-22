function isLocalHost(url) {
  return /localhost|127\.0\.0\.1|\[::1\]/i.test(url);
}

function getBaseUrl(req) {
  if (process.env.BASE_URL) {
    let base = process.env.BASE_URL.replace(/\/$/, '');
    if (base.startsWith('http://') && !isLocalHost(base)) {
      base = base.replace('http://', 'https://');
    }
    return base;
  }

  const protocol =
    process.env.NODE_ENV === 'production' ? 'https' : req.protocol || 'http';
  const host = req.get('host');

  return `${protocol}://${host}`;
}

function toPublicUrl(pathOrUrl, req) {
  if (!pathOrUrl) {
    return null;
  }

  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    if (pathOrUrl.startsWith('http://') && !isLocalHost(pathOrUrl)) {
      return pathOrUrl.replace('http://', 'https://');
    }
    return pathOrUrl;
  }

  const base = getBaseUrl(req);
  const imagePath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  let url = `${base}${imagePath}`;

  if (url.startsWith('http://') && !isLocalHost(url)) {
    url = url.replace('http://', 'https://');
  }

  return url;
}

function getFilePath(fileId) {
  return `/files/${fileId}`;
}

function formatProduct(product, req) {
  if (!product) {
    return product;
  }

  return {
    ...product,
    image: toPublicUrl(product.image, req),
  };
}

function formatCategory(category, req) {
  if (!category) {
    return category;
  }

  return {
    ...category,
    image: toPublicUrl(category.image, req),
  };
}

function formatCartItem(item, req) {
  if (!item) {
    return item;
  }

  return {
    ...item,
    product: formatProduct(item.product, req),
  };
}

function formatFavorite(favorite, req) {
  if (!favorite) {
    return favorite;
  }

  return {
    ...favorite,
    product: formatProduct(favorite.product, req),
  };
}

module.exports = {
  getBaseUrl,
  toPublicUrl,
  getFilePath,
  formatProduct,
  formatCategory,
  formatCartItem,
  formatFavorite,
};
