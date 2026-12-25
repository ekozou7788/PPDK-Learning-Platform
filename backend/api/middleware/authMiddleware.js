// Check whether the user is logged in
function requireAuth(req, res, next) {
    if (!req.session || !req.session.user) {
        return res.status(401).json({
            error: 'Authentication required'
        });
    }

    next();
}

// Check whether the user has the required role
function requireRole(role) {
    return function (req, res, next) {
        if (!req.session || !req.session.user) {
            return res.status(401).json({
                error: 'Authentication required'
            });
        }

        if (req.session.user.role !== role) {
            return res.status(403).json({
                error: 'Access denied'
            });
        }

        next();
    };
}

module.exports = {
    requireAuth,
    requireRole
};