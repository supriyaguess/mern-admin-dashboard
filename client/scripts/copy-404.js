// Render static sites serve /404.html for unmatched paths. Copy the SPA shell
// there so deep links / hard refreshes load the app and react-router takes over.
const fs = require("fs");
const path = require("path");

const buildDir = path.resolve(process.env.BUILD_PATH || "build");
const src = path.join(buildDir, "index.html");
const dest = path.join(buildDir, "404.html");

if (!fs.existsSync(src)) {
  console.error(`copy-404: ${src} not found`);
  process.exit(1);
}
fs.copyFileSync(src, dest);
console.log(`copy-404: ${src} -> ${dest}`);
