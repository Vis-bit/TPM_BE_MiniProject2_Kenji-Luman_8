import app from "./app.js";
import config from "./config/config.js";
import { prisma } from "./utils/prisma.js";

async function checkDatabaseConnection() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log("Database connected successfully.");
  } catch (err) {
    console.error("Failed to connect to database:", err.message);
    process.exit(1);
  }
}

await checkDatabaseConnection();

app.listen(config.port, () => {
  console.log(
    `API is running at http://localhost:${config.port}/api (Swagger: /api/docs)`,
  );
});
