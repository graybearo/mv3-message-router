export interface Messages {
	GET_COUNT: { input: void; output: { count: number } };
	INCREMENT: { input: { by: number; from: "popup" | "content" }; output: { count: number } };
	RESET: { input: void; output: { count: number } };
}
