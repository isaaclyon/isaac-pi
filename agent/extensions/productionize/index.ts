import type { ExtensionAPI, ExtensionCommandContext, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { reconstructAutoState, parseProductionizeArgs } from "./auto.ts";
import { buildProductionizeFailurePrompt } from "./handoff.ts";
import { ProductionizePanel } from "./panel.ts";
import type { ProductionizeState } from "./types.ts";
import { createInitialState, markRunningCancelled, runWorkflow, unknownFailure, type ProductionizeRunOptions } from "./workflow.ts";

interface ActiveRun {
	sessionFile: string;
	controller: AbortController;
}

interface ProductionizeDependencies {
	reconstructAutoState: typeof reconstructAutoState;
	createInitialState: typeof createInitialState;
	runWorkflow: typeof runWorkflow;
	buildProductionizeFailurePrompt: typeof buildProductionizeFailurePrompt;
}

const defaultDeps: ProductionizeDependencies = {
	reconstructAutoState,
	createInitialState,
	runWorkflow,
	buildProductionizeFailurePrompt,
};

function getSessionFile(ctx: ExtensionContext): string {
	return ctx.sessionManager.getSessionFile() ?? `${ctx.cwd}:productionize`;
}

export default function productionizeExtension(pi: ExtensionAPI, deps: ProductionizeDependencies = defaultDeps): void {
	let activeRun: ActiveRun | undefined;

	const clearActiveRun = (sessionFile: string): void => {
		if (activeRun?.sessionFile === sessionFile) activeRun = undefined;
	};

	const createController = (ctx: ExtensionContext): AbortController | undefined => {
		const sessionFile = getSessionFile(ctx);
		if (activeRun) return undefined;
		const controller = new AbortController();
		activeRun = { sessionFile, controller };
		return controller;
	};

	const launchPanel = async (
		ctx: ExtensionContext,
		state: ProductionizeState,
		options: ProductionizeRunOptions,
	): Promise<{ action: "close" | "handoff" } | undefined> => {
		if (!ctx.hasUI) return;
		const sessionFile = getSessionFile(ctx);
		const controller = createController(ctx);
		if (!controller) return;

		let requestRender: (() => void) | undefined;
		let result: { action: "close" | "handoff" } | undefined;

		try {
			result = await ctx.ui.custom<{ action: "close" | "handoff" }>((tui, theme, _keybindings, done) => {
				const panel = new ProductionizePanel(state, theme, done, () => controller.abort());
				requestRender = () => {
					panel.invalidate();
					tui.requestRender();
				};

				void deps.runWorkflow(pi, ctx, state, controller.signal, () => requestRender?.(), options).catch((error) => {
					if (controller.signal.aborted || state.cancelRequested) {
						state.outcome = "cancelled";
						state.status = "Productionize cancelled.";
						markRunningCancelled(state);
					} else {
						const failure = unknownFailure(state.auto.activeCheckpoint ?? "branch", "Workflow", error);
						state.outcome = "failed";
						state.failure = failure.failure;
					}
					requestRender?.();
				});

				return panel;
			});
		} finally {
			clearActiveRun(sessionFile);
		}

		return result;
	};

	pi.on("session_start", (_event, ctx) => {
		if (!ctx.hasUI || ctx.mode !== "tui") return;
		const restored = deps.reconstructAutoState(ctx.sessionManager.getEntries() as Array<{ type?: string; customType?: string; data?: unknown }>);
		const state = restored.state;
		if (!state || !state.auto.enabled) return;
		if (state.outcome !== "running") return;
		void launchPanel(ctx, state, { auto: true });
	});

	pi.on("session_shutdown", () => {
		activeRun?.controller.abort();
		activeRun = undefined;
	});

	pi.registerCommand("productionize", {
		description: "Branch, commit, push, open a PR, watch CI, squash-merge, or run one named stage with a progress TUI",
		handler: async (args: string, ctx: ExtensionCommandContext) => {
			if (!ctx.hasUI) {
				ctx.ui.notify("/productionize requires interactive Pi", "error");
				return;
			}

			const parsed = parseProductionizeArgs(args);
			if (parsed.usageError) {
				ctx.ui.notify(parsed.usageError, "warning");
				return;
			}

			await ctx.waitForIdle();
			const scoped = parsed.targetStep ? { startFrom: "branch" as const, stopAfter: parsed.targetStep } : {};
			const state = deps.createInitialState({ auto: parsed.auto, ...scoped });
			if (parsed.auto) state.status = "Starting productionize auto mode...";
			else if (parsed.targetStep) state.status = `Starting productionize through ${parsed.targetStep}...`;
			const result = await launchPanel(ctx, state, { auto: parsed.auto, ...scoped });
			if (result?.action === "handoff" && state.failure) {
				pi.sendUserMessage(deps.buildProductionizeFailurePrompt(state));
			}
		},
	});
}
