const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const prisma = require("./database");
const jwt = require("jsonwebtoken");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;

        if (!email) {
          return done(new Error("No email found from Google"), null);
        }

        let user = await prisma.user.findUnique({
          where: { email },
        });

        // Create organization for first-time users
        if (!user) {
          const org = await prisma.organization.create({
            data: {
              name: profile.displayName + "'s Org",
            },
          });

          user = await prisma.user.create({
            data: {
              email,
              name: profile.displayName,
              password: "", // OAuth user
              role: "ADMIN",
              organizationId: org.id,
            },
          });
        }

        const token = jwt.sign(
          {
            userId: user.id,
            organizationId: user.organizationId,
            role: user.role,
          },
          process.env.JWT_SECRET,
          { expiresIn: "15m" }
        );

        return done(null, { user, token });
      } catch (err) {
        return done(err, null);
      }
    }
  )
);