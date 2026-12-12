import { cpSync, mkdirSync, rmSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
mkdirSync("dist/vendor");
for (const [pkg, file] of [
  ["@techstark/opencv-js", "dist/opencv.js"],
  ["jspdf", "dist/jspdf.umd.min.js"],
  ["@fontsource-variable/manrope", "files/manrope-latin-wght-normal.woff2"],
]) {
  cpSync(
    "node_modules/" + pkg + "/" + file,
    "dist/vendor/" + file.split("/").pop(),
  );
  cpSync(
    "node_modules/" + pkg + "/LICENSE",
    "dist/vendor/" + pkg.split("/").pop() + "-LICENSE.txt",
  );
}

// Only the public build and the designated preview include the time-limited beta.
rmSync("generated-functions", { recursive: true, force: true });
mkdirSync("generated-functions");
if (
  process.env.CONTEXT === "production" ||
  (process.env.CONTEXT === "deploy-preview" &&
    process.env.HEAD === "dev/gemini-poc")
) {
  cpSync("poc/availability.mjs", "generated-functions/availability.mjs");
  cpSync("poc/analyze.mjs", "generated-functions/analyze.mjs");
  cpSync("poc/review.js", "dist/js/review.js");
  const { readFileSync, writeFileSync } = await import("node:fs");
  const page = readFileSync("dist/index.html", "utf8");
  writeFileSync(
    "dist/index.html",
    page
      .replace("V7.1", "V7.5.1")
      .replace("</body>", '<script src="js/review.js"></script></body>'),
  );
}
