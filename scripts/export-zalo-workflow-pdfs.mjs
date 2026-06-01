import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    statSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { spawn } from "node:child_process";

const repoRoot = resolve(import.meta.dirname, "..");
const sourceDir = join(repoRoot, "docs", "zalo-group-workflows");
const outputDir = join(sourceDir, "print-pdfs");
const htmlDir = join(outputDir, "_html");
const chromePath = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const docs = [
    ["README.md", "README - Zalo Group Workflows"],
    ["reader-guide-and-implementation-plan.md", "Reader Guide And Implementation Plan"],
    ["implementation-status-matrix.md", "Implementation Status Matrix"],
    ["operator-template-pack.md", "Operator Template Pack"],
    ["first-7-days-operating-sop.md", "First 7 Days Operating SOP"],
    ["end-to-end-zalo-operating-flow-audit.md", "End-To-End Zalo Operating Flow Audit"],
    ["CONTEXT.md", "Zalo Group Workflows Context"],
    ["COMPACTION-CONTEXT.md", "Zalo Group Workflows Compaction Context"],
    ["zalo-operating-data-model.md", "Zalo Operating Data Model"],
    ["zalo-operating-library-registry.md", "Zalo Operating Library Registry"],
    ["business-inventory-and-kb-registry.md", "Business Inventory And Knowledge Base Registry"],
    ["brand-concept-and-business-model-alignment.md", "Brand Concept And Business Model Alignment"],
    ["zalo-community-comprehensive-research-distill.md", "Zalo Community Comprehensive Research Distill"],
    ["target-customer-research-and-segmentation.md", "Target Customer Research And Segmentation"],
    ["leader-pos-profile-and-group-development-playbook.md", "Leader POS Profile And Group Development Playbook"],
    ["group-architecture-by-goal-and-customer-segment.md", "Group Architecture By Goal And Customer Segment"],
    ["optimized-zalo-group-naming-strategy.md", "Optimized Zalo Group Naming Strategy"],
    ["zalo-account-readiness-and-profile-blueprint.md", "Zalo Account Readiness And Profile Blueprint"],
    ["general-group-setup-and-connection-workflow.md", "General Group Setup And Connection Workflow"],
    ["source-group-discovery-playbook.md", "Source Group Discovery Playbook"],
    ["invite-conversion-pack-playbook.md", "Invite Conversion Pack Playbook"],
    ["owned-group-care-and-moderation-playbook.md", "Owned Group Care And Moderation Playbook"],
    ["customer-state-and-level-model.md", "Customer State And Level Model"],
    ["sale-kit-conversion-and-follow-up-playbook.md", "Sale Kit Conversion And Follow-Up Playbook"],
    ["quote-follow-up-playbook.md", "Quote Follow-Up Playbook"],
    ["agent-runner-operating-model.md", "Agent Runner Operating Model"],
];

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function slug(value) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase();
}

function inlineMarkdown(value) {
    let text = escapeHtml(value);
    text = text.replace(/`([^`]+)`/g, "<code>$1</code>");
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, href) => {
        return `<a href="${escapeHtml(href)}">${label}</a>`;
    });
    return text;
}

function splitTableRow(line) {
    return line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim());
}

function isTableDivider(line) {
    return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}

function isBlockStart(line) {
    return /^#{1,6}\s+/.test(line)
        || /^```/.test(line)
        || /^\s*[-*]\s+/.test(line)
        || /^\s*\d+\.\s+/.test(line)
        || /^\s*>/.test(line)
        || /^\s*\|/.test(line);
}

function renderMarkdown(markdown) {
    const lines = markdown.replace(/\r\n/g, "\n").split("\n");
    const html = [];

    for (let i = 0; i < lines.length;) {
        const line = lines[i];

        if (!line.trim()) {
            i += 1;
            continue;
        }

        const fence = line.match(/^```(.*)$/);
        if (fence) {
            const code = [];
            i += 1;
            while (i < lines.length && !/^```/.test(lines[i])) {
                code.push(lines[i]);
                i += 1;
            }
            if (i < lines.length) i += 1;
            html.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
            continue;
        }

        const heading = line.match(/^(#{1,6})\s+(.*)$/);
        if (heading) {
            const level = heading[1].length;
            html.push(`<h${level}>${inlineMarkdown(heading[2].trim())}</h${level}>`);
            i += 1;
            continue;
        }

        if (
            i + 1 < lines.length
            && /^\s*\|/.test(line)
            && isTableDivider(lines[i + 1])
        ) {
            const headers = splitTableRow(line);
            i += 2;
            const rows = [];
            while (i < lines.length && /^\s*\|/.test(lines[i]) && lines[i].trim().includes("|")) {
                rows.push(splitTableRow(lines[i]));
                i += 1;
            }
            html.push("<table>");
            html.push(`<thead><tr>${headers.map((cell) => `<th>${inlineMarkdown(cell)}</th>`).join("")}</tr></thead>`);
            html.push("<tbody>");
            for (const row of rows) {
                html.push(`<tr>${row.map((cell) => `<td>${inlineMarkdown(cell)}</td>`).join("")}</tr>`);
            }
            html.push("</tbody></table>");
            continue;
        }

        if (/^\s*[-*]\s+/.test(line)) {
            const items = [];
            while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
                items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
                i += 1;
            }
            html.push(`<ul>${items.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</ul>`);
            continue;
        }

        if (/^\s*\d+\.\s+/.test(line)) {
            const items = [];
            while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
                items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
                i += 1;
            }
            html.push(`<ol>${items.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</ol>`);
            continue;
        }

        if (/^\s*>/.test(line)) {
            const quote = [];
            while (i < lines.length && /^\s*>/.test(lines[i])) {
                quote.push(lines[i].replace(/^\s*>\s?/, ""));
                i += 1;
            }
            html.push(`<blockquote>${inlineMarkdown(quote.join(" "))}</blockquote>`);
            continue;
        }

        const paragraph = [line.trim()];
        i += 1;
        while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
            paragraph.push(lines[i].trim());
            i += 1;
        }
        html.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
    }

    return html.join("\n");
}

function pageHtml(title, sourceName, body) {
    return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>
@page { size: A4; margin: 14mm 13mm 16mm; }
* { box-sizing: border-box; }
body {
    color: #111827;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
    font-size: 10.5pt;
    line-height: 1.45;
    margin: 0;
}
.doc-meta {
    border-bottom: 1px solid #d1d5db;
    color: #4b5563;
    font-size: 8.5pt;
    margin-bottom: 14px;
    padding-bottom: 8px;
}
h1, h2, h3, h4 {
    color: #0f172a;
    line-height: 1.2;
    page-break-after: avoid;
}
h1 { font-size: 22pt; margin: 0 0 10px; }
h2 { border-top: 1px solid #e5e7eb; font-size: 15pt; margin: 22px 0 8px; padding-top: 12px; }
h3 { font-size: 12.5pt; margin: 16px 0 6px; }
h4 { font-size: 11pt; margin: 12px 0 5px; }
p, ul, ol { margin: 6px 0 9px; }
li { margin: 2px 0; }
code {
    background: #f3f4f6;
    border-radius: 3px;
    font-family: "SFMono-Regular", Consolas, monospace;
    font-size: 0.92em;
    padding: 0 3px;
}
pre {
    background: #f8fafc;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    font-size: 8.8pt;
    line-height: 1.35;
    overflow-wrap: anywhere;
    padding: 10px;
    white-space: pre-wrap;
}
pre code { background: transparent; padding: 0; }
table {
    border-collapse: collapse;
    font-size: 8.5pt;
    margin: 10px 0 14px;
    page-break-inside: auto;
    width: 100%;
}
thead { display: table-header-group; }
tr { page-break-inside: avoid; }
th, td {
    border: 1px solid #d1d5db;
    padding: 4px 5px;
    text-align: left;
    vertical-align: top;
    word-break: break-word;
}
th { background: #f1f5f9; font-weight: 700; }
blockquote {
    border-left: 3px solid #94a3b8;
    color: #334155;
    margin: 10px 0;
    padding: 4px 0 4px 10px;
}
a { color: #1d4ed8; text-decoration: none; }
</style>
</head>
<body>
<h1>${escapeHtml(title)}</h1>
<div class="doc-meta">Source: ${escapeHtml(sourceName)} · Exported for print</div>
${body}
</body>
</html>`;
}

function sleep(ms) {
    return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

async function stopChrome(child) {
    if (child.exitCode !== null || child.signalCode !== null) return;

    child.kill("SIGTERM");
    await Promise.race([
        new Promise((resolveExit) => child.once("exit", resolveExit)),
        sleep(2_000),
    ]);

    if (child.exitCode === null && child.signalCode === null) {
        child.kill("SIGKILL");
        await sleep(250);
    }
}

async function waitForPdf(pdfPath, child, timeoutMs) {
    const startedAt = Date.now();
    let lastSize = 0;
    let stableSince = 0;

    while (Date.now() - startedAt < timeoutMs) {
        if (existsSync(pdfPath)) {
            const size = statSync(pdfPath).size;

            if (size > 0 && size === lastSize) {
                stableSince ||= Date.now();
                if (Date.now() - stableSince >= 750) return;
            } else {
                lastSize = size;
                stableSince = 0;
            }
        }

        if (child.exitCode !== null || child.signalCode !== null) {
            if (existsSync(pdfPath) && statSync(pdfPath).size > 0) return;
            throw new Error(`Chrome exited before creating ${basename(pdfPath)}`);
        }

        await sleep(250);
    }

    throw new Error(`Chrome timed out while exporting ${basename(pdfPath)}`);
}

async function runChrome(htmlPath, pdfPath) {
    const profileDir = mkdtempSync(join(tmpdir(), "zalo-workflow-pdf-"));
    let stdout = "";
    let stderr = "";

    try {
        const child = spawn(chromePath, [
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--disable-background-networking",
            "--disable-extensions",
            "--disable-sync",
            "--no-first-run",
            "--no-default-browser-check",
            "--print-to-pdf-no-header",
            `--user-data-dir=${profileDir}`,
            `--print-to-pdf=${pdfPath}`,
            `file://${htmlPath}`,
        ], { stdio: ["ignore", "pipe", "pipe"] });

        child.stdout.on("data", (chunk) => {
            stdout += chunk.toString();
        });
        child.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });

        try {
            await waitForPdf(pdfPath, child, 30_000);
        } catch (error) {
            const detail = stderr || stdout || error.message;
            throw new Error(`Chrome failed for ${basename(pdfPath)}\n${detail}`);
        } finally {
            await stopChrome(child);
        }
    } finally {
        rmSync(profileDir, { recursive: true, force: true });
    }
}

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(htmlDir, { recursive: true });

const manifest = [];

for (const [index, [fileName, title]] of docs.entries()) {
    const number = String(index + 1).padStart(2, "0");
    const sourcePath = join(sourceDir, fileName);
    const markdown = readFileSync(sourcePath, "utf8");
    const outputBase = `${number}-${slug(title)}.pdf`;
    const htmlPath = join(htmlDir, outputBase.replace(/\.pdf$/, ".html"));
    const pdfPath = join(outputDir, outputBase);

    writeFileSync(htmlPath, pageHtml(title, fileName, renderMarkdown(markdown)));
    console.log(`Exporting ${number}/${docs.length}: ${outputBase}`);
    await runChrome(htmlPath, pdfPath);
    manifest.push(`${number}. ${title} -> ${outputBase}`);
}

writeFileSync(join(outputDir, "PRINT-ORDER.txt"), `${manifest.join("\n")}\n`);
rmSync(htmlDir, { recursive: true, force: true });
console.log(`Exported ${docs.length} PDFs to ${outputDir}`);
