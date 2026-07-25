import assert from "node:assert/strict";
import test from "node:test";
import productionizeExtension from "./index.ts";

function createMockExtensionApi() {
	const registeredTools: Array<any> = [];
	const registeredCommands: Array<any> = [];
	return {
		registeredTools,
		registeredCommands,
		api: {
			on() {},
			registerTool(tool: any) {
				registeredTools.push(tool);
			},
			registerCommand(name: string, command: any) {
				registeredCommands.push({ name, ...command });
			},
		} as any,
	};
}

test("registers the productionize command without exposing a model tool", () => {
	const mock = createMockExtensionApi();

	productionizeExtension(mock.api);

	assert.deepEqual(mock.registeredCommands.map((command) => command.name), ["productionize"]);
	assert.deepEqual(mock.registeredTools, []);
});
