const { successResponse, badRequest, notFound } = require('../utils/response');
const locationService = require('../services/locationService');

exports.getLocations = async (req, res) => {
  try {
    const locations = await locationService.getLocations(req.user.user_id);
    successResponse(res, locations);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.saveLocation = async (req, res) => {
  try {
    const { latitude, longitude, label, address } = req.body;

    if (latitude == null || longitude == null) {
      return badRequest(res, 'Latitude and longitude required');
    }

    const resolvedAddress =
      address || `${latitude}, ${longitude}`;

    const location = await locationService.saveLocation(
      req.user.user_id,
      latitude,
      longitude,
      label || 'Home',
      resolvedAddress
    );

    successResponse(res, location, 'Location saved', 201);
  } catch (error) {
    badRequest(res, error.message);
  }
};

exports.updateLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { latitude, longitude, label, address } = req.body;

    if (latitude == null || longitude == null) {
      return badRequest(res, 'Latitude and longitude required');
    }

    const resolvedAddress =
      address || `${latitude}, ${longitude}`;

    await locationService.updateLocation(
      req.user.user_id,
      id,
      latitude,
      longitude,
      label,
      resolvedAddress
    );

    successResponse(res, {}, 'Location updated');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.deleteLocation = async (req, res) => {
  try {
    const { id } = req.params;

    await locationService.deleteLocation(req.user.user_id, id);
    successResponse(res, {}, 'Location deleted');
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.getCurrentAddress = async (req, res) => {
  try {
    const location = await locationService.getCurrentAddress(req.user.user_id);
    successResponse(res, location);
  } catch (error) {
    if (error.message.includes('not found')) {
      return notFound(res, error.message);
    }
    badRequest(res, error.message);
  }
};

exports.updateCurrentAddress = async (req, res) => {
  try {
    const { latitude, longitude, label, address } = req.body;

    if (latitude == null || longitude == null) {
      return badRequest(res, 'Latitude and longitude required');
    }

    const resolvedAddress =
      address || `${latitude}, ${longitude}`;

    const location = await locationService.upsertCurrentAddress(
      req.user.user_id,
      latitude,
      longitude,
      label,
      resolvedAddress
    );

    successResponse(res, location, 'Address updated');
  } catch (error) {
    badRequest(res, error.message);
  }
};
