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
  if (!pathOrUrl) return null;

  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    if (pathOrUrl.startsWith('http://') && !isLocalHost(pathOrUrl)) {
      return pathOrUrl.replace('http://', 'https://');
    }
    return pathOrUrl;
  }

  if (pathOrUrl.startsWith('/static/')) {
    const base = getBaseUrl(req);
    return `${base}${pathOrUrl}`;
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

module.exports = {
  getBaseUrl,
  toPublicUrl,
  getFilePath,
};
