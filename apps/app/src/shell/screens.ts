import { TabSlot, type UseTabsOptions } from "expo-router/ui";
import { cssInterop } from "nativewind";

export const tabsOptions: UseTabsOptions = { backBehavior: "history" };

/**
 * Shows the current tab's screen. `flex-1` because a plain `TabSlot` never shrinks, so a long
 * screen would grow past the window instead of scrolling.
 */
export const Screens = cssInterop(TabSlot, { className: "style" });
