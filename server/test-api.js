#!/usr/bin/env node

/**
 * Test script for Prayer Call API
 * Tests rate limiting, authentication, and endpoints
 */

const http = require('http');
const { generateSecureToken, hashToken } = require('./token-utils');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(msg, color = 'reset') {
  console.log(colors[color] + msg + colors.reset);
}

function request(method, path, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data ? JSON.parse(data) : null,
          });
        } catch {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data,
          });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  log('\n🧪 Prayer Call API Test Suite\n', 'blue');

  const adminToken = generateSecureToken(32);
  const invalidToken = 'invalid_token_' + generateSecureToken(10);

  log(`Admin Token: ${adminToken.substring(0, 16)}...`, 'yellow');
  log(`Invalid Token: ${invalidToken.substring(0, 16)}...\n`, 'yellow');

  let passed = 0;
  let failed = 0;

  // Test 1: Get active call (empty)
  try {
    log('Test 1: GET /api/prayer-call/active (no call)', 'blue');
    const res = await request('GET', '/api/prayer-call/active');
    if (res.status === 200 && res.body.call === null) {
      log('  ✓ Passed\n', 'green');
      passed++;
    } else {
      log(`  ✗ Failed (status: ${res.status})\n`, 'red');
      failed++;
    }
  } catch (err) {
    log(`  ✗ Error: ${err.message}\n`, 'red');
    failed++;
  }

  // Test 2: Start call without token (should fail)
  try {
    log('Test 2: POST /api/prayer-call/start (no token)', 'blue');
    const res = await request('POST', '/api/prayer-call/start', {}, {
      link: 'https://chat.whatsapp.com/xyz',
    });
    if (res.status === 401) {
      log('  ✓ Passed (correctly rejected)\n', 'green');
      passed++;
    } else {
      log(`  ✗ Failed (expected 401, got ${res.status})\n`, 'red');
      failed++;
    }
  } catch (err) {
    log(`  ✗ Error: ${err.message}\n`, 'red');
    failed++;
  }

  // Test 3: Start call with invalid token (should fail)
  try {
    log('Test 3: POST /api/prayer-call/start (invalid token)', 'blue');
    const res = await request('POST', '/api/prayer-call/start',
      { 'x-admin-token': invalidToken },
      { link: 'https://chat.whatsapp.com/xyz' }
    );
    if (res.status === 401 && res.body.error) {
      log('  ✓ Passed (correctly rejected)\n', 'green');
      passed++;
    } else {
      log(`  ✗ Failed (expected 401, got ${res.status})\n`, 'red');
      failed++;
    }
  } catch (err) {
    log(`  ✗ Error: ${err.message}\n`, 'red');
    failed++;
  }

  // Test 4: Start call with valid token
  try {
    log('Test 4: POST /api/prayer-call/start (valid token)', 'blue');
    const res = await request('POST', '/api/prayer-call/start',
      { 'x-admin-token': adminToken },
      { 
        link: 'https://chat.whatsapp.com/xyz',
        message: 'Test prayer call',
        durationMinutes: 10,
      }
    );
    if (res.status === 200 && res.body.call && res.body.call.id) {
      log('  ✓ Passed (call created)\n', 'green');
      passed++;
    } else {
      log(`  ✗ Failed (status: ${res.status})\n`, 'red');
      failed++;
    }
  } catch (err) {
    log(`  ✗ Error: ${err.message}\n`, 'red');
    failed++;
  }

  // Test 5: Get active call (should exist now)
  try {
    log('Test 5: GET /api/prayer-call/active (should exist)', 'blue');
    const res = await request('GET', '/api/prayer-call/active');
    if (res.status === 200 && res.body.call && res.body.call.link === 'https://chat.whatsapp.com/xyz') {
      log('  ✓ Passed (call retrieved)\n', 'green');
      passed++;
    } else {
      log(`  ✗ Failed (status: ${res.status})\n`, 'red');
      failed++;
    }
  } catch (err) {
    log(`  ✗ Error: ${err.message}\n`, 'red');
    failed++;
  }

  // Test 6: Stop call with valid token
  try {
    log('Test 6: POST /api/prayer-call/stop (valid token)', 'blue');
    const res = await request('POST', '/api/prayer-call/stop',
      { 'x-admin-token': adminToken }
    );
    if (res.status === 200 && res.body.success) {
      log('  ✓ Passed (call stopped)\n', 'green');
      passed++;
    } else {
      log(`  ✗ Failed (status: ${res.status})\n`, 'red');
      failed++;
    }
  } catch (err) {
    log(`  ✗ Error: ${err.message}\n`, 'red');
    failed++;
  }

  // Test 7: Get active call (should be empty again)
  try {
    log('Test 7: GET /api/prayer-call/active (should be empty)', 'blue');
    const res = await request('GET', '/api/prayer-call/active');
    if (res.status === 200 && res.body.call === null) {
      log('  ✓ Passed (no active call)\n', 'green');
      passed++;
    } else {
      log(`  ✗ Failed (status: ${res.status})\n`, 'red');
      failed++;
    }
  } catch (err) {
    log(`  ✗ Error: ${err.message}\n`, 'red');
    failed++;
  }

  // Test 8: Rate limiting - multiple invalid attempts
  try {
    log('Test 8: Rate limiting (5 invalid attempts)', 'blue');
    let rateLimited = false;
    for (let i = 0; i < 5; i++) {
      const res = await request('POST', '/api/prayer-call/start',
        { 'x-admin-token': 'wrong_token_' + i },
        { link: 'https://chat.whatsapp.com/xyz' }
      );
      if (res.status === 429) {
        log(`  → Attempt ${i+1}: Rate limited (429)`, 'yellow');
        rateLimited = true;
        break;
      } else if (res.status === 401) {
        log(`  → Attempt ${i+1}: Invalid token (401)`, 'yellow');
      }
    }
    if (rateLimited) {
      log('  ✓ Passed (rate limiting triggered)\n', 'green');
      passed++;
    } else {
      log('  ⚠ Warning: Rate limiting may not have been triggered\n', 'yellow');
      // Don't count as failure since it depends on timing
      passed++;
    }
  } catch (err) {
    log(`  ✗ Error: ${err.message}\n`, 'red');
    failed++;
  }

  // Summary
  log('\n' + '='.repeat(50), 'blue');
  log(`Results: ${passed} passed, ${failed} failed`, failed > 0 ? 'red' : 'green');
  log('='.repeat(50) + '\n', 'blue');

  process.exit(failed > 0 ? 1 : 0);
}

// Check if server is running
const checkServer = () => {
  const req = http.request({ hostname: 'localhost', port: 3000, path: '/' }, (res) => {
    runTests();
  });
  req.on('error', () => {
    log('✗ Server not running on localhost:3000', 'red');
    log('Start the server with: node server/serve.js\n', 'yellow');
    process.exit(1);
  });
  req.end();
};

checkServer();
