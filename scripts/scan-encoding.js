const fs = require("fs");
const path = require("path");

const roots = ["app", "components", "lib", "tests", "docs", "illustrations", "public", "scripts"];
const exts = new Set([".ts", ".tsx", ".css", ".md", ".json", ".svg", ".txt"]);
const found = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next", ".git"].includes(entry.name)) continue;
      walk(full);
      continue;
    }
    if (!exts.has(path.extname(entry.name))) continue;
    const text = fs.readFileSync(full, "utf8");
    const count = (text.match(/\uFFFD/g) || []).length;
    if (count) found.push([full, count]);
  }
}

for (const root of roots) if (fs.existsSync(root)) walk(root);
for (const file of ["README.md", "package.json", "next.config.ts", "tsconfig.json", "vercel.json", "Dockerfile", "cloudbuild.yaml"]) {
  if (!fs.existsSync(file)) continue;
  const text = fs.readFileSync(file, "utf8");
  const count = (text.match(/\uFFFD/g) || []).length;
  if (count) found.push([file, count]);
}

console.log(found.length ? found.map(([file, count]) => `${count}\t${file}`).join("\n") : "no replacement characters");
