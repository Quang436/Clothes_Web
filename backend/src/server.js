const app = require("./app");
const config = require("./config");
const connectDB = require("./config/database");

const startServer = async () => {
  await connectDB(config.MONGO_URI);

  app.listen(config.PORT, () => {
    console.log(`Server is running on http://localhost:${config.PORT}`);
  });
};

startServer();

