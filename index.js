const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session')
const customer_routes = require('./router/auth_users.js').authenticated;
const genl_routes = require('./router/general.js').general;

const app = express();

app.use(express.json());

app.use("/customer",session({secret:"fingerprint_customer",resave: true, saveUninitialized: true}))

app.use("/customer/auth/*", function auth(req, res, next) {
  try {
    // 1) Must have a session with an authorization object
    const authSession = req.session && req.session.authorization;
    if (!authSession || !authSession.accessToken) {
      return res.status(401).json({ message: "Unauthorized: no session/token." });
    }

    const token = authSession.accessToken;

    // 2) Verify JWT (use the same secret you used when signing the token)
    jwt.verify(token, "access", (err, decoded) => {
      if (err) {
        return res.status(403).json({ message: "Forbidden: invalid/expired token." });
      }

      // 3) Attach decoded info to request for downstream handlers (optional)
      req.user = decoded; // e.g., { username: 'alice', iat: ..., exp: ... }

      return next();
    });
  } catch (e) {
    return res.status(500).json({ message: "Auth error.", error: e.message });
  }
});

 
const PORT =5000;

app.use("/customer", customer_routes);
app.use("/", genl_routes);

app.listen(PORT,()=>console.log("Server is running"));
