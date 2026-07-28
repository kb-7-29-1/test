const fs = require('fs');
const logPath = 'C:\\Users\\78831\\.gemini\\antigravity-ide\\brain\\365ec40e-11aa-4a64-81ed-b5b9ce1dc5a5\\.system_generated\\logs\\transcript_full.jsonl';

const fileContent = fs.readFileSync(logPath, 'utf8');
const lines = fileContent.split('\n');

let bestMatch = null;
let maxLength = 0;

for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    try {
        const obj = JSON.parse(line);
        // Look for tool calls inside the step
        if (obj.tool_calls) {
            for (const tool of obj.tool_calls) {
                if (tool.name === 'write_to_file' || tool.name === 'replace_file_content') {
                    const targetFile = tool.args.TargetFile || '';
                    if (targetFile.includes('page.tsx')) {
                        const content = tool.args.CodeContent || tool.args.ReplacementContent || '';
                        if (content.length > maxLength) {
                            maxLength = content.length;
                            bestMatch = {
                                lineIndex: i,
                                toolName: tool.name,
                                content: content,
                                targetFile: targetFile
                            };
                        }
                    }
                }
            }
        }
        // Also look inside PLANNER_RESPONSE or other fields if it's there
    } catch (e) {
        // ignore
    }
}

if (bestMatch) {
    console.log(`Found best match in line ${bestMatch.lineIndex} via tool ${bestMatch.toolName} (length: ${bestMatch.content.length})`);
    fs.writeFileSync('c:\\Users\\78831\\kbkb\\temp\\recovered_page.tsx', bestMatch.content, 'utf8');
    console.log("Saved recovered code to temp\\recovered_page.tsx");
} else {
    console.log("No tool call matches found. Searching text contents for large string containing Home...");
    // Let's do a regex search in raw lines for something that looks like the whole file
    for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i];
        if (line.includes('export default function Home') && line.length > 50000) {
            console.log(`Found raw text block in line ${i} of length ${line.length}`);
            // Let's try to extract the JSON string value
            // We can match it roughly
            const match = line.match(/"CodeContent":"([\s\S]+?)"/);
            if (match) {
                // Decode JSON escaped string
                const decoded = JSON.parse('"' + match[1] + '"');
                fs.writeFileSync('c:\\Users\\78831\\kbkb\\temp\\recovered_page.tsx', decoded, 'utf8');
                console.log("Extracted and saved via regex!");
                break;
            }
        }
    }
}
