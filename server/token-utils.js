/**
 * Secure token generation utilities
 */

const crypto = require('crypto');

/**
 * Generate a cryptographically secure random token
 * @param {number} length - Length in bytes (default 32 = 64 hex chars)
 * @returns {string} - Hex-encoded token
 */
function generateSecureToken(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Hash a token for storage (never store plain tokens)
 * @param {string} token - Plain token
 * @returns {string} - SHA-256 hash
 */
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Compare a plain token with its hash
 * @param {string} plainToken - Plain token
 * @param {string} hash - Stored hash
 * @returns {boolean} - Whether they match
 */
function verifyToken(plainToken, hash) {
  const computed = hashToken(plainToken);
  // Use timing-safe comparison to prevent timing attacks
  return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(hash));
}

/**
 * Get client IP address from request
 * Respects X-Forwarded-For and X-Real-IP headers for proxy setups
 * @param {http.IncomingMessage} req
 * @returns {string} - IP address
 */
function getClientIP(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    // x-forwarded-for can be a comma-separated list; get the first IP
    return forwarded.split(',')[0].trim();
  }
  return req.headers['x-real-ip'] || req.socket.remoteAddress || 'unknown';
}

module.exports = {
  generateSecureToken,
  hashToken,
  verifyToken,
  getClientIP,
};
