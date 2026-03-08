// Simple auth middleware (you can expand this later)
const auth = (req, res, next) => {
  // For now, we'll just pass through
  // In a real app, you'd verify JWT token here
  req.userId = req.headers['user-id'] || 'test-user-id';
  next();
};

module.exports = auth;