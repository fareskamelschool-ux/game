// NOTE: These modules have to be loaded in a particular order
import "@hboictcloud/metadata";
import "./global";
import "./metadata.generated";

// Import all required modules
import cors from "cors";
import { config } from "dotenv";
import express, { Express } from "express";
import { router } from "./routes";

// Create an Express application
export const app: Express = express();

// Load the .env files
config({ quiet: true });
config({ path: ".env.local", override: true, quiet: true });

// Enable CORS headers
app.use(cors());

// Enable JSON-body support for requests
app.use(express.json());

// Forward all requests to the router for further handling
app.use("/", router);

// Start the Express application by listening for connections on the configured port
const port: number = (process.env.PORT || 8080) as number;

if (process.env.NODE_ENV !== "test") {
    app.listen(port, () => {
        console.log(`API is running on http://localhost:${port}`);
    });
}
