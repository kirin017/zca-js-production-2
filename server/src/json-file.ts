import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { randomUUID } from "node:crypto";

function ensureParentDir(file: string): void {
    const dir = dirname(file);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

function backupCorruptFile(file: string): void {
    if (!existsSync(file)) return;
    const dir = dirname(file);
    const backup = join(dir, `${basename(file)}.corrupt-${Date.now()}.bak`);
    copyFileSync(file, backup);
}

export function readJsonFile<T>(file: string, fallback: T): T {
    if (!existsSync(file)) return fallback;
    try {
        return JSON.parse(readFileSync(file, "utf-8")) as T;
    } catch {
        backupCorruptFile(file);
        return fallback;
    }
}

export function writeJsonFileAtomic<T>(file: string, value: T): void {
    ensureParentDir(file);
    const tempFile = join(dirname(file), `.${basename(file)}.${process.pid}.${randomUUID()}.tmp`);
    writeFileSync(tempFile, JSON.stringify(value, null, 2), "utf-8");
    renameSync(tempFile, file);
}

export function getJsonFileStatus(file: string) {
    if (!existsSync(file)) return { ok: true, exists: false };
    try {
        JSON.parse(readFileSync(file, "utf-8"));
        return { ok: true, exists: true };
    } catch (error) {
        return {
            ok: false,
            exists: true,
            message: error instanceof Error ? error.message : String(error),
        };
    }
}
