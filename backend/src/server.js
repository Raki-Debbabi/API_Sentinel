import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';

await connectDB();
const server = app.listen(env.port, () => console.log(`API listening on http://localhost:${env.port}`));

const shutdown = async () => {
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
