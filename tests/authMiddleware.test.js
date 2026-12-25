const { test } = require('node:test');
const assert = require('node:assert/strict');

const {
    requireAuth,
    requireRole
} = require('../backend/api/middleware/authMiddleware');

// Create a simulated HTTP response for testing
function createResponse() {
    return {
        statusCode: 200,
        body: null,

        status(code) {
            this.statusCode = code;
            return this;
        },

        json(data) {
            this.body = data;
            return this;
        }
    };
}

// Test unauthenticated access
test('Unauthenticated user is rejected', () => {
    const req = { session: {} };
    const res = createResponse();

    requireAuth(req, res, () => {
        assert.fail('Access should be denied');
    });

    assert.equal(res.statusCode, 401);
});

// Test authenticated access
test('Authenticated user is allowed', () => {
    const req = {
        session: {
            user: { role: 'child' }
        }
    };

    const res = createResponse();
    let allowed = false;

    requireAuth(req, res, () => {
        allowed = true;
    });

    assert.equal(allowed, true);
});

// Test teacher access
test('Teacher can access teacher resources', () => {
    const req = {
        session: {
            user: { role: 'teacher' }
        }
    };

    const res = createResponse();
    let allowed = false;

    requireRole('teacher')(req, res, () => {
        allowed = true;
    });

    assert.equal(allowed, true);
});

// Test child access
test('Child can access child resources', () => {
    const req = {
        session: {
            user: { role: 'child' }
        }
    };

    const res = createResponse();
    let allowed = false;

    requireRole('child')(req, res, () => {
        allowed = true;
    });

    assert.equal(allowed, true);
});

// Prevent children from accessing teacher resources
test('Child cannot access teacher resources', () => {
    const req = {
        session: {
            user: { role: 'child' }
        }
    };

    const res = createResponse();

    requireRole('teacher')(req, res, () => {
        assert.fail('Access should be denied');
    });

    assert.equal(res.statusCode, 403);
});

// Prevent unauthenticated role-based access
test('Unauthenticated user cannot access protected resources', () => {
    const req = { session: {} };
    const res = createResponse();

    requireRole('teacher')(req, res, () => {
        assert.fail('Access should be denied');
    });

    assert.equal(res.statusCode, 401);
});