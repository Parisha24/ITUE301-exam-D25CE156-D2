const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
    try {
        const token = req.headers.authorization.split(" ")[1];

        const data = jwt.verify(token, process.env.JWT_SECRET);

        req.user = { id: data.id, role: data.role };
        next();
    } catch (err) {
        res.status(401).json({
            success: false,
            message: "Invalid or missing token"
        });
    }
};