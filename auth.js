const passport = require("passport");
const { ExtractJwt, Strategy } = require("passport-jwt");
const Users = require("../db/models/users");
const config = require("../config");
const CustomError = require("./error");
const Response = require("./response");
const { HTTP_CODES, ROLES } = require("../config/Enumfile");

module.exports = function () {
  const strategy = new Strategy({
    secretOrKey: config.JWT.SECRET,                       
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken() 
  }, async (payload, done) => {
    try {
      
      const user = await Users.findById(payload.id);
      if (!user) return done(null, false);                 

      done(null, {
        id: user._id.toString(),
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role
      });
    } catch (err) {
      done(err, false);
    }
  });

  passport.use(strategy);

  return {
    initialize: () => passport.initialize(),
    authenticate: () => passport.authenticate("jwt", { session: false }),
    checkAdmin: () => (req, res, next) => {
      if (req.user.role !== ROLES.ADMIN) {
        const response = Response.errorResponse(
          new CustomError(HTTP_CODES.FORBIDDEN, "Yetki hatası", "Bu işlem için admin olmalısınız")
        );
        return res.status(response.code).json(response);
      }
      next();
    }
  };
};