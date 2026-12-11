import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const directory = process.argv[2];
const limit = Number(process.argv[3]);
if (!directory || !Number.isSafeInteger(limit) || limit < 0) {
  throw new Error("Передайте каталог и предел размера в байтах");
}

let fileCount = 0;
const getSize = (path) => {
  let bytes = 0;
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const child = join(path, entry.name);
    if (entry.isDirectory()) {
      bytes += getSize(child);
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      bytes += statSync(child).size;
      fileCount += 1;
    }
  }
  return bytes;
};

const bytes = getSize(directory);
if (fileCount === 0) {
  throw new Error("В комплекте не найдены JS-файлы");
}
console.log(`JS bytes: ${bytes}; limit: ${limit}`);
process.exitCode = bytes > limit ? 1 : 0;
