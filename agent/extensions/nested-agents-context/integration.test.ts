import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { ModelRegistry } from "@earendil-works/pi-coding-agent";

const DEFAULT_PI_PACKAGE = fileURLToPath(
	new URL("../../node_modules/@earendil-works/pi-coding-agent/dist/index.js", import.meta.url),
);

async function loadPiRuntime() {
	const modulePath = process.env.PI_CODING_AGENT_DIST_INDEX ?? DEFAULT_PI_PACKAGE;
	if (!existsSync(modulePath)) {
		throw new Error(`Pi coding-agent dist index not found: ${modulePath}`);
	}
	return import(pathToFileURL(modulePath).href);
}

async function createRunner({
	pi,
	cwd,
	extensionPath,
}: {
	pi: typeof import("@earendil-works/pi-coding-agent");
	cwd: string;
	extensionPath: string;
}) {
	const agentDir = join(cwd, ".agent");
	mkdirSync(agentDir);
	const extensionsResult = await pi.discoverAndLoadExtensions([extensionPath], cwd, agentDir, pi.createEventBus());
	assert.deepEqual(extensionsResult.errors, []);
	assert.equal(extensionsResult.extensions.length, 1);

	const runner = new pi.ExtensionRunner(
		extensionsResult.extensions,
		extensionsResult.runtime,
		cwd,
		pi.SessionManager.inMemory(cwd),
		{} as ModelRegistry,
	);
	runner.setUIContext(undefined, "print");
	return runner;
}

test("live Pi extension runner loads nested context on the next before_agent_start", async () => {
	const pi = await loadPiRuntime();
	const extensionPath = dirname(fileURLToPath(import.meta.url));
	const cwd = mkdtempSync(join(tmpdir(), "nested-context-live-"));
	const sub = join(cwd, "sub");
	mkdirSync(sub);

	const rootAgents = join(cwd, "AGENTS.md");
	const subAgents = join(sub, "AGENTS.md");
	writeFileSync(rootAgents, "root startup rules");
	writeFileSync(subAgents, "sub live rules");
	writeFileSync(join(sub, "file.ts"), "export {};\n");

	const runner = await createRunner({ pi, cwd, extensionPath });
	await runner.emit({ type: "session_start", reason: "startup" });

	const beforeAccess = await runner.emitBeforeAgentStart("prompt", undefined, "BASE", {
		cwd,
		contextFiles: [{ path: rootAgents, content: "root startup rules" }],
	});
	assert.equal(beforeAccess, undefined);

	await runner.emit({
		type: "tool_execution_start",
		toolCallId: "tool-1",
		toolName: "read",
		args: { path: "sub/file.ts" },
	});

	const afterAccess = await runner.emitBeforeAgentStart("prompt", undefined, "BASE", {
		cwd,
		contextFiles: [{ path: rootAgents, content: "root startup rules" }],
	});

	assert.ok(afterAccess?.systemPrompt);
	const systemPrompt = afterAccess.systemPrompt;
	assert.match(systemPrompt, /<project_context>/);
	const realSubAgents = realpathSync.native(subAgents);
	assert.match(systemPrompt, new RegExp(`<project_instructions path="${realSubAgents.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}">`));
	assert.match(systemPrompt, /sub live rules/);
	assert.doesNotMatch(systemPrompt, /root startup rules/);
});
