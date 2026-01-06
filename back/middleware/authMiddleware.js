const jwt = require( "jsonwebtoken");
const User = require( "../models/User");
const asyncHandler = require( "express-async-handler");

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, 'mySuperSecretKey123');      
      req.user = await User.findById(decoded.id).select("-password");
      next();
    } catch (error) {
      res.status(401).json({ message: "Token is not valid" });
    }
  } else {
    res.status(401).json({ message: "No token, authorization denied" });
  }
});

module.exports = protect
