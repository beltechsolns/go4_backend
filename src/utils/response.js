const successResponse = (res, data, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

const errorResponse = (res, message, statusCode = 500, errors = null) => {
  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

const badRequest = (res, message, errors = null) => {
  errorResponse(res, message, 400, errors);
};

const unauthorized = (res, message = 'Unauthorized') => {
  errorResponse(res, message, 401);
};

const forbidden = (res, message = 'Forbidden') => {
  errorResponse(res, message, 403);
};

const notFound = (res, message = 'Not Found') => {
  errorResponse(res, message, 404);
};

const conflict = (res, message = 'Conflict') => {
  errorResponse(res, message, 409);
};

const internalError = (res, message = 'Internal Server Error') => {
  errorResponse(res, message, 500);
};

module.exports = {
  successResponse,
  errorResponse,
  badRequest,
  unauthorized,
  forbidden,
  notFound,
  conflict,
  internalError,
};
