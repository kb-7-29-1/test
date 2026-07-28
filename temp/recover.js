const fs = require('fs');
const path = require('path');

const logPath = 'C:\\Users\\78831\\.gemini\\antigravity-ide\\brain\\365ec40e-11aa-4a64-81ed-b5b9ce1dc5a5\\.system_generated\\logs\\transcript_full.jsonl';

if (!fs.existsSync(logPath)) {
    console.error("Log file does not exist!");
    process.exit(1);
}

const fileContent = fs.readFileSync(logPath, 'utf8');
const lines = fileContent.split('\n');

console.log(`Read ${lines.length} lines from log.`);

// Let's search for any write_to_file or replace_file_content calls for page.tsx
// Let's search for any write_to_file or replace_file_content calls for page.tsx
// Let's search for any write_to_file or replace_file_content calls for page.tsx
// Let's search for any write_to_file or replace_file_content calls for page.tsx
// Let's search for any write_to_file or replace_file_content calls for page.tsx
// Let's search for any write_to_file or replace_file_content calls for page.tsx
// or any tool output/input containing a large chunk of page.tsx.
let found = [];
for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    try {
        const obj = JSON.parse(line);
        const str = JSON.stringify(obj);
        if (str.includes('page.tsx')) {
            console.log(`Line ${i} matches page.tsx`);
            // Check if there is CodeContent or TargetFile
            // Let's look for write_to_file calls.
            if (str.includes('write_to_file') && str.includes('CodeContent')) {
                console.log(`Found write_to_file at line ${i}`);
                found.push({ lineIndex: i, type: 'write_to_file', obj });
            }
            if (str.includes('replace_file_content') && str.includes('ReplacementContent')) {
                console.log(`Found replace_file_content at line ${i}`);
                found.push({ lineIndex: i, type: 'replace_file_content', obj });
            }
        }
    } catch (e) {
        // ignore JSON parse errors
    }
}

console.log(`Found ${found.length} potential matches.`);

// Let's inspect the latest match
if (found.length > 0) {
    const lastMatch = found[found.length - 1];
    console.log(`Last match type: ${lastMatch.type} at line ${lastMatch.lineIndex}`);
    // Save to temp
    fs.writeFileSync('c:\\Users\\78831\\kbkb\\temp\\extracted_match.json', JSON.stringify(lastMatch.obj, null, 2), 'utf8');
    console.log("Saved match to temp\\extracted_match.json");
} else {
    console.log("No write_to_file matches found. Let's do a wider search.");
    // Search for any string that looks like a huge code block containing "export default function Home"
    for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i].trim();
        if (!line) continue;
        if (line.includes('export default function Home') && line.length > 50000) {
            console.log(`Found huge line ${i} with export default function Home (length: ${line.length})`);
            fs.writeFileSync('c:\\Users\\78831\\kbkb\\temp\\extracted_huge_line.json', line, 'utf8');
            break;
        }
    }
}
