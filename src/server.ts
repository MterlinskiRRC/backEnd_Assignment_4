import app from "./app";

// Read the server port from environment or default locally.
const PORT: number = Number(process.env.PORT) || 3000;

// Start listening for incoming HTTP requests.
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});