/**
 * Prayer Call API endpoints with rate limiting and authentication
 * 
 * Endpoints:
 * - GET /api/prayer-call/active - Get current active call
 * - POST /api/prayer-call/start - Start a new prayer call (requires admin token)
 * - POST /api/prayer-call/stop - Stop active prayer call (requires admin token)
 */

const RateLimiter = require('./rate-limiter');
const { verifyToken, getClientIP, hashToken } = require('./token-utils');

/**
 * PrayerCallAPI class
 * 
 * Manages prayer call state and API endpoints with security measures
 */
class PrayerCallAPI {
  constructor(adminTokenHash, options = {}) {
    // Store hashed admin token (never store plain tokens)
    this.adminTokenHash = adminTokenHash;
    
    // Rate limiter for auth attempts (prevents brute force on admin token)
    this.authLimiter = new RateLimiter({
      maxAttempts: 5,
      windowMs: 15 * 60 * 1000, // 15 minutes
      backoffMultiplier: 2,
      maxPenaltyMs: 24 * 60 * 60 * 1000, // 24 hours
    });
    
    // Rate limiter for general API access
    this.apiLimiter = new RateLimiter({
      maxAttempts: 100,
      windowMs: 60 * 1000, // 1 minute
    });
    
    // Current active prayer call
    this.activeCall = null;
    
    // Start cleanup interval (every 5 minutes)
    this.cleanupInterval = setInterval(() => {
      this.authLimiter.cleanup();
      this.apiLimiter.cleanup();
    }, 5 * 60 * 1000);
  }

  /**
   * Verify admin token with rate limiting
   * @param {string} token - Admin token to verify
   * @param {string} clientIP - Client IP for rate limiting
   * @returns {{ valid: boolean, message: string, retryAfter?: number }}
   */
  verifyAdminToken(token, clientIP) {
    // Check general rate limit first
    const apiCheck = this.apiLimiter.check(clientIP);
    if (!apiCheck.allowed) {
      return { valid: false, message: apiCheck.message, retryAfter: apiCheck.retryAfter };
    }

    // Verify token
    let isValid = false;
    try {
      isValid = verifyToken(token, this.adminTokenHash);
    } catch (err) {
      // Timing-safe comparison error - treat as invalid
      isValid = false;
    }

    // Check auth rate limit (progressive backoff on failures)
    const authCheck = this.authLimiter.check(clientIP, !isValid);
    if (!authCheck.allowed) {
      return { valid: false, message: authCheck.message, retryAfter: authCheck.retryAfter };
    }

    if (!isValid) {
      return { valid: false, message: 'Invalid admin token' };
    }

    // Reset backoff on successful auth
    this.authLimiter.reset(clientIP);
    return { valid: true };
  }

  /**
   * Start a prayer call
   */
  startCall(params) {
    const now = Date.now();
    const durationMinutes = Math.max(1, Math.min(120, params.durationMinutes || 10));
    const expiresAt = now + durationMinutes * 60 * 1000;

    this.activeCall = {
      id: `call_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      startedAt: now,
      expiresAt,
      link: params.link,
      message: params.message || null,
    };

    return this.activeCall;
  }

  /**
   * Stop the active prayer call
   */
  stopCall() {
    this.activeCall = null;
  }

  /**
   * Get the active prayer call (no auth required)
   */
  getActiveCall() {
    if (!this.activeCall) return null;

    // Check if call has expired
    if (Date.now() > this.activeCall.expiresAt) {
      this.activeCall = null;
      return null;
    }

    return this.activeCall;
  }

  /**
   * Handle HTTP request
   */
  handleRequest(req, res) {
    const method = req.method;
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;

    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-token');
    res.setHeader('Content-Type', 'application/json');

    if (method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    const clientIP = getClientIP(req);

    // GET /api/prayer-call/active
    if (method === 'GET' && pathname === '/api/prayer-call/active') {
      const apiCheck = this.apiLimiter.check(clientIP);
      if (!apiCheck.allowed) {
        res.writeHead(429, { 'Retry-After': apiCheck.retryAfter });
        res.end(JSON.stringify({ error: apiCheck.message }));
        return;
      }

      const call = this.getActiveCall();
      res.writeHead(200);
      res.end(JSON.stringify({ call }));
      return;
    }

    // POST /api/prayer-call/start
    if (method === 'POST' && pathname === '/api/prayer-call/start') {
      const adminToken = req.headers['x-admin-token'];
      
      if (!adminToken) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Admin token required' }));
        return;
      }

      const tokenCheck = this.verifyAdminToken(adminToken, clientIP);
      if (!tokenCheck.valid) {
        res.writeHead(tokenCheck.retryAfter ? 429 : 401);
        if (tokenCheck.retryAfter) {
          res.setHeader('Retry-After', tokenCheck.retryAfter);
        }
        res.end(JSON.stringify({ error: tokenCheck.message }));
        return;
      }

      // Parse request body
      let body = '';
      req.on('data', chunk => {
        body += chunk;
        if (body.length > 1024 * 10) { // 10KB max
          req.socket.destroy();
        }
      });

      req.on('end', () => {
        try {
          const data = JSON.parse(body);
          
          // Validate inputs
          if (!data.link || typeof data.link !== 'string') {
            res.writeHead(400);
            res.end(JSON.stringify({ error: 'Missing or invalid link' }));
            return;
          }

          const call = this.startCall(data);
          res.writeHead(200);
          res.end(JSON.stringify({ call }));
        } catch (err) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'Invalid request body' }));
        }
      });
      return;
    }

    // POST /api/prayer-call/stop
    if (method === 'POST' && pathname === '/api/prayer-call/stop') {
      const adminToken = req.headers['x-admin-token'];
      
      if (!adminToken) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Admin token required' }));
        return;
      }

      const tokenCheck = this.verifyAdminToken(adminToken, clientIP);
      if (!tokenCheck.valid) {
        res.writeHead(tokenCheck.retryAfter ? 429 : 401);
        if (tokenCheck.retryAfter) {
          res.setHeader('Retry-After', tokenCheck.retryAfter);
        }
        res.end(JSON.stringify({ error: tokenCheck.message }));
        return;
      }

      this.stopCall();
      res.writeHead(200);
      res.end(JSON.stringify({ success: true }));
      return;
    }

    // 404
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not found' }));
  }

  /**
   * Cleanup on shutdown
   */
  destroy() {
    clearInterval(this.cleanupInterval);
  }
}

module.exports = PrayerCallAPI;
