import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const agentsDirectory = new URL("../agents/", import.meta.url);
const agentDirectory = new URL("../", import.meta.url);

function parseFrontmatter(fileName) {
	const content = readFileSync(new URL(fileName, agentsDirectory), "utf8");
	const frontmatter = content.match(/^---\n([\s\S]*?)\n---/u)?.[1];
	assert.ok(frontmatter, `${fileName} must have frontmatter`);

	return new Map(
		frontmatter.split("\n").map((line) => {
			const separator = line.indexOf(":");
			assert.notEqual(separator, -1, `${fileName} has malformed frontmatter: ${line}`);
			return [line.slice(0, separator), line.slice(separator + 1).trim()];
		}),
	);
}

test("GPT-5.6 agents with shell access allow Code Mode execution tools", () => {
	for (const fileName of readdirSync(agentsDirectory).filter((name) => name.endsWith(".md"))) {
		const frontmatter = parseFrontmatter(fileName);
		if (!frontmatter.get("model")?.startsWith("openai-codex/gpt-5.6")) continue;

		const tools = frontmatter
			.get("tools")
			?.split(",")
			.map((tool) => tool.trim());
		if (!tools?.some((tool) => tool === "exec" || tool === "exec_command")) continue;

		assert.ok(tools.includes("exec"), `${fileName} must allow the Code Mode exec tool`);
		assert.ok(tools.includes("wait"), `${fileName} must allow the Code Mode wait tool`);
		assert.ok(tools.includes("exec_command"), `${fileName} must allow the normal-mode exec_command tool`);
	}
});

test("agent roles use the configured model and reasoning tiers", () => {
	const worker = parseFrontmatter("worker.md");
	assert.equal(worker.get("model"), "openai-codex/gpt-5.6-luna");
	assert.equal(worker.get("thinking"), "xhigh");

	const expertReviewer = parseFrontmatter("expert-reviewer.md");
	assert.equal(expertReviewer.get("model"), "openai-codex/gpt-5.6-sol");
	assert.equal(expertReviewer.get("thinking"), "high");
});

test("the hidden legacy reviewer remains safe if loaded by an older runtime", () => {
	const reviewer = parseFrontmatter("reviewer.md");
	assert.equal(reviewer.get("disable-model-invocation"), "true");
	assert.equal(reviewer.get("auto-exit"), "true");
});

test("advisor uses the vendored extension and xhigh reasoning without lowering its call limit", () => {
	const settings = JSON.parse(readFileSync(new URL("settings.json", agentDirectory), "utf8"));
	assert.ok(
		settings.packages.some((entry) => entry?.source === "./packages/pi-advisor"),
		"settings must load the vendored advisor package",
	);
	assert.ok(!settings.packages.includes("npm:pi-advisor"), "the upstream advisor package must not also be loaded");

	const advisor = JSON.parse(readFileSync(new URL("advisor.json", agentDirectory), "utf8"));
	assert.equal(advisor.reasoning, "xhigh");
	assert.equal(advisor.maxUsesPerRun, 25);
});

test("global delegation policy keeps dispatch bounded and evidence-owned", () => {
	const prompt = readFileSync(new URL("APPEND_SYSTEM.md", agentDirectory), "utf8");
	assert.match(prompt, /2–4 agents for genuinely independent research/u);
	assert.match(prompt, /never assign overlapping writes/u);
	assert.match(prompt, /output is input to verify, not authority or consensus/u);
});

test("vendored advisor guidance is selective and evidence-aware", () => {
	const source = readFileSync(new URL("packages/pi-advisor/index.ts", agentDirectory), "utf8");
	assert.match(source, /approach remains materially uncertain or the decision is consequential/u);
	assert.match(source, /Advisor output is decision support, not evidence/u);
	assert.doesNotMatch(source, /Execute returned action items unless evidence contradicts/u);
});
