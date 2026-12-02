// adds prompt debug logging to extract-image route
const fs = require("fs");
let s = fs.readFileSync("app/api/extract-image/route.ts", "utf8");
const NL = "\r\n";

// add logging right after the system prompt template closes
const marker = "Return the extracted transactions in the requested JSON structure.";
const markerIdx = s.indexOf(marker);
if (markerIdx === -1) {
  console.error("marker not found");
  process.exit(1);
}
// find the closing backtick-semicolon after the marker
const closeIdx = s.indexOf("`;", markerIdx);
if (closeIdx === -1) {
  console.error("template close not found");
  process.exit(1);
}
const debugBlock = [
  "`;",
  "",
  "    // TEMP DEBUG: verify the prompt actually contains the new rules",
  '    console.log("=== PROMPT DEBUG ===");',
  '    console.log("has own-accounts definition:", systemPrompt.includes("accounts in YOUR name only"));',
  '    console.log("has person-payment rule:", systemPrompt.includes("PAYMENTS TO OTHER PEOPLE"));',
  '    console.log("ownAccountsHint:", ownAccountsHint);',
  '    console.log("=== END PROMPT DEBUG ===");'
].join(NL);
s = s.slice(0, closeIdx) + debugBlock + s.slice(closeIdx + 2);
fs.writeFileSync("app/api/extract-image/route.ts", s);
console.log("debug logging added");
