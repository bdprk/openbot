import { describe, expect, it } from "vitest";
import { isNoUpdateToolCall, ROUTINE_NO_UPDATE_TOOL } from "./routine-quiet-runs";
import { openBotTool } from "./thread-items";

describe("hashed OpenBot MCP tool names", () => {
  it("strips hashed mcp__openbot_<hash>__ prefixes in openBotTool", () => {
    expect(
      openBotTool({
        id: "1",
        type: "dynamicToolCall",
        tool: "mcp__openbot_a1b2c3d4__react_to_user_message",
      }),
    ).toBe("react_to_user_message");

    expect(
      openBotTool({
        id: "2",
        type: "toolCall",
        name: "mcp__openbot_a1b2c3d4__react_to_user_message",
      }),
    ).toBe("react_to_user_message");

    expect(
      openBotTool({
        id: "3",
        type: "dynamicToolCall",
        tool: "mcp__openbot_browser__open",
      }),
    ).toBe("mcp__openbot_browser__open");
  });

  it("recognizes hashed mcp__openbot_<hash>__ routine_no_update calls", () => {
    expect(
      isNoUpdateToolCall({
        id: "4",
        type: "dynamicToolCall",
        tool: `mcp__openbot_a1b2c3d4__${ROUTINE_NO_UPDATE_TOOL}`,
      }),
    ).toBe(true);

    expect(
      isNoUpdateToolCall({
        id: "5",
        type: "toolCall",
        name: `mcp__openbot_a1b2c3d4__${ROUTINE_NO_UPDATE_TOOL}`,
      }),
    ).toBe(true);
  });
});
