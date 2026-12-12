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
