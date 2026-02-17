const jwt = require("jsonwebtoken");

const authenticate = (token) => {
  if (!token) return null;

  try {
    // Handle "Bearer <token>" format
    const actualToken = token.startsWith("Bearer ")
      ? token.slice(7)
      : token;

    const decoded = jwt.verify(actualToken, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    return null;
  }
};

module.exports = { authenticate };
