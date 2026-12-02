// adds field-level debug logging to transactions API validation
const fs = require("fs");
let s = fs.readFileSync("app/api/transactions/route.ts", "utf8");
const NL = "\r\n";
const anchor = [
  "      if (",
  '        typeof merchant !== "string" ||',
  '        typeof description !== "string" ||',
  '        typeof category !== "string" ||',
  '        typeof date !== "string" ||',
  "        !merchant.trim() ||",
  "        !description.trim() ||",
  "        !category.trim() ||",
  '        !/^\\d{4}-\\d{2}-\\d{2}$/.test(date)',
  "      ) {",
  '        return NextResponse.json(',
  '          { error: "Please check the transaction details." },',
  "          { status: 400 }",
  "        );",
  "      }"
].join(NL);
const rep = [
  "      if (",
  '        typeof merchant !== "string" ||',
  '        typeof description !== "string" ||',
  '        typeof category !== "string" ||',
  '        typeof date !== "string" ||',
  "        !merchant.trim() ||",
  "        !description.trim() ||",
  "        !category.trim() ||",
  '        !/^\\d{4}-\\d{2}-\\d{2}$/.test(date)',
  "      ) {",
  "        // TEMP DEBUG: show exactly which field failed",
  '        console.error("FIELD VALIDATION FAILED:", JSON.stringify({',
  "          type, amount, merchant, description, category, date,",
  "          merchantType: typeof merchant,",
  "          descType: typeof description,",
  "          catType: typeof category,",
  "          dateType: typeof date,",
  '          dateTest: /^\\d{4}-\\d{2}-\\d{2}$/.test(date ?? "")',
  "        }));",
  '        return NextResponse.json(',
  '          { error: "Please check the transaction details." },',
  "          { status: 400 }",
  "        );",
  "      }"
].join(NL);
if (!s.includes(anchor)) {
  console.error("VALIDATION ANCHOR NOT FOUND");
  process.exit(1);
}
s = s.replace(anchor, rep);
fs.writeFileSync("app/api/transactions/route.ts", s);
console.log("validation debug added");
