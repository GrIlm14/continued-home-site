// Plain object on purpose: the pre-deploy command runs `drizzle-kit migrate`
// in the standalone container where drizzle-kit isn't in node_modules, so the
// config must not import from it.
const config = {
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
};

export default config;