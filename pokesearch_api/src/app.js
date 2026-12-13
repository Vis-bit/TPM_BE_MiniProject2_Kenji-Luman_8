import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import config from "./config/config.js";
import pokemonRoutes from "./routes/pokemon.js";
import swaggerSpec from "./config/swagger.js";
import { errorHandler } from "./middlewares/errors.js";
import categoryRoutes from "./routes/category.js";

const app = express();

app.use(
  cors({
    origin: config.corsOrigin,
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());

app.use("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/api/pokemon", pokemonRoutes);
app.use("/api/categories", categoryRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

app.use(errorHandler);

export default app;
