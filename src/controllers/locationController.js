const { successResponse, badRequest } = require('../utils/response');
const locationService = require('../services/locationService');
const asyncHandler = require('../utils/asyncHandler');

exports.getLocations = asyncHandler(async (req, res) => {
  const locations = await locationService.getLocations(req.user.user_id);
  successResponse(res, locations);
});

exports.saveLocation = asyncHandler(async (req, res) => {
  const { latitude, longitude, label, address } = req.body;
  if (latitude == null || longitude == null) return badRequest(res, 'Latitude and longitude required');

  const resolvedAddress = address || `${latitude}, ${longitude}`;
  const location = await locationService.saveLocation(req.user.user_id, latitude, longitude, label || 'Home', resolvedAddress);
  successResponse(res, location, 'Location saved', 201);
});

exports.updateLocation = asyncHandler(async (req, res) => {
  const { latitude, longitude, label, address } = req.body;
  if (latitude == null || longitude == null) return badRequest(res, 'Latitude and longitude required');

  const resolvedAddress = address || `${latitude}, ${longitude}`;
  await locationService.updateLocation(req.user.user_id, req.params.id, latitude, longitude, label, resolvedAddress);
  successResponse(res, {}, 'Location updated');
});

exports.deleteLocation = asyncHandler(async (req, res) => {
  await locationService.deleteLocation(req.user.user_id, req.params.id);
  successResponse(res, {}, 'Location deleted');
});

exports.getCurrentAddress = asyncHandler(async (req, res) => {
  const location = await locationService.getCurrentAddress(req.user.user_id);
  successResponse(res, location);
});

exports.updateCurrentAddress = asyncHandler(async (req, res) => {
  const { latitude, longitude, label, address } = req.body;
  if (latitude == null || longitude == null) return badRequest(res, 'Latitude and longitude required');

  const resolvedAddress = address || `${latitude}, ${longitude}`;
  const location = await locationService.upsertCurrentAddress(req.user.user_id, latitude, longitude, label, resolvedAddress);
  successResponse(res, location, 'Address updated');
});
