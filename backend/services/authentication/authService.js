const crypto = require('node:crypto');
const { promisify } = require('node:util');
const userRepository = require('../../data-access/userRepository');

const scryptAsync = promisify(crypto.scrypt);

// Dummy hash for unknown usernames
const DUMMY_HASH = `scrypt$${'0'.repeat(32)}$${'0'.repeat(128)}`;

// Verify the password against the stored hash
async function verifyPassword(password, storedHash) {
    const [algorithm, saltHex, hashHex] = storedHash.split('$');

    if (
        algorithm !== 'scrypt' ||
        !/^[0-9a-f]{32}$/i.test(saltHex) ||
        !/^[0-9a-f]{128}$/i.test(hashHex)
    ) {
        return false;
    }

    const salt = Buffer.from(saltHex, 'hex');
    const storedKey = Buffer.from(hashHex, 'hex');

    const derivedKey = await scryptAsync(
        password,
        salt,
        64
    );

    return crypto.timingSafeEqual(storedKey, derivedKey);
}

// Authenticate a user
async function authenticate(username, password, role) {
    const user = await userRepository.findByUsername(username);

    const passwordValid = await verifyPassword(
        password,
        user ? user.password_hash : DUMMY_HASH
    );

    if (!user || !passwordValid || user.role !== role) {
        return null;
    }

    // Return user information without the password hash
    return {
        user_id: user.user_id,
        username: user.username,
        full_name: user.full_name,
        role: user.role
    };
}

module.exports = {
    authenticate
};