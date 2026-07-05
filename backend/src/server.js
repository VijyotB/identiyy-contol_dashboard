const app = require("./app");

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Identity Controls Dashboard API listening on http://localhost:${PORT}`);
});
