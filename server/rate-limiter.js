/**
 * Rate limiter with progressive backoff for brute force protection
 * 
 * Features:
 * - IP-based rate limiting
 * - Progressive timeout (exponential backoff)
 * - Configurable thresholds and penalties
 * - In-memory storage (can be extended to Redis)
 */

class RateLimiter {
  constructor(options = {}) {
    this.maxAttempts = options.maxAttempts || 5; // Max attempts per window
    this.windowMs = options.windowMs || 15 * 60 * 1000; // 15 minutes
    this.backoffMultiplier = options.backoffMultiplier || 2; // Exponential backoff
    this.maxPenaltyMs = options.maxPenaltyMs || 24 * 60 * 60 * 1000; // 24 hours
    
    this.attempts = new Map(); // IP -> { count, firstAttempt, blocked, blockedUntil, consecutiveFailures }
  }

  /**
   * Check if request is rate limited
   * @param {string} identifier - IP address or user ID
   * @param {boolean} isFailure - Whether this attempt failed (for progressive backoff)
   * @returns {{ allowed: boolean, retryAfter: number, message: string }}
   */
  check(identifier, isFailure = false) {
    const now = Date.now();
    let record = this.attempts.get(identifier) || {
      count: 0,
      firstAttempt: now,
      blocked: false,
      blockedUntil: 0,
      consecutiveFailures: 0,
    };

    // Check if still blocked from previous brute force
    if (record.blocked && now < record.blockedUntil) {
      const retryAfter = Math.ceil((record.blockedUntil - now) / 1000);
      return {
        allowed: false,
        retryAfter,
        message: `Too many failed attempts. Retry after ${retryAfter}s.`,
      };
    }

    // Reset if window has passed
    if (now - record.firstAttempt > this.windowMs) {
      record = {
        count: 0,
        firstAttempt: now,
        blocked: false,
        blockedUntil: 0,
        consecutiveFailures: 0,
      };
    }

    // Increment attempt counter
    record.count++;

    // Handle failure (progressive backoff)
    if (isFailure) {
      record.consecutiveFailures++;
      
      // Progressive penalties: 1st fail = 1min, 2nd = 2min, 3rd = 4min, etc.
      const penaltyMs = Math.min(
        60000 * Math.pow(this.backoffMultiplier, record.consecutiveFailures - 1),
        this.maxPenaltyMs
      );
      
      record.blocked = true;
      record.blockedUntil = now + penaltyMs;
      
      this.attempts.set(identifier, record);
      
      const retryAfter = Math.ceil(penaltyMs / 1000);
      return {
        allowed: false,
        retryAfter,
        message: `Invalid token. Please try again in ${retryAfter}s.`,
      };
    }

    // Reset consecutive failures on success
    record.consecutiveFailures = 0;
    record.blocked = false;
    record.blockedUntil = 0;

    // Check if limit exceeded
    if (record.count > this.maxAttempts) {
      record.blocked = true;
      const penaltyMs = 60000; // 1 minute initial penalty
      record.blockedUntil = now + penaltyMs;
      
      this.attempts.set(identifier, record);
      
      return {
        allowed: false,
        retryAfter: Math.ceil(penaltyMs / 1000),
        message: `Rate limit exceeded. Retry after ${Math.ceil(penaltyMs / 1000)}s.`,
      };
    }

    this.attempts.set(identifier, record);
    
    return {
      allowed: true,
      retryAfter: 0,
      message: "",
    };
  }

  /**
   * Reset rate limit for an identifier
   */
  reset(identifier) {
    this.attempts.delete(identifier);
  }

  /**
   * Cleanup old entries (call periodically to prevent memory leaks)
   */
  cleanup() {
    const now = Date.now();
    const toDelete = [];
    
    for (const [identifier, record] of this.attempts.entries()) {
      // Delete if entry is old and no longer blocked
      if (now - record.firstAttempt > this.windowMs * 2 && !record.blocked) {
        toDelete.push(identifier);
      }
    }
    
    toDelete.forEach(id => this.attempts.delete(id));
  }
}

module.exports = RateLimiter;
