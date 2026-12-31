const formatResponse = (res, statusCode, success, message, data = null) => {
  const response = {
    success,
    message,
  };
  if (data !== null && data !== undefined) {
    response.data = data;
  }
  return res.status(statusCode).json(response);
};

formatResponse.success = (message, data = null) => {
  const response = { success: true, message };
  if (data !== null && data !== undefined) {
    response.data = data;
  }
  return response;
};

formatResponse.error = (message, data = null) => {
  const response = { success: false, message };
  if (data !== null && data !== undefined) {
    response.data = data;
  }
  return response;
};

module.exports = formatResponse;
