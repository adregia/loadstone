import * as Menu from "@rn-primitives/dropdown-menu";
import type { LucideIcon } from "lucide-react-native";
import Check from "lucide-react-native/icons/check";
import type { ReactNode } from "react";
import { View } from "react-native";
import { cn } from "../utils/cn";
import { verticalHitSlop } from "../utils/touch";
import { Frost } from "./frost";
import { Icon } from "./icon";
import { Text } from "./text";

interface MenuItem<Value extends string> {
    value: Value;
    label: string;
    description?: string;
    icon: LucideIcon;
    code?: boolean;
}

interface DropdownMenuProps<Value extends string> {
    /** Names the trigger. Include the current value, because this replaces the trigger's text. */
    "aria-label": string;
    trigger: (open: boolean) => ReactNode;
    title?: string;
    items: readonly MenuItem<Value>[];
    value: Value;
    onValueChange?: (value: Value) => void;
}

/**
 * A menu that marks the current one of its items. It needs a `PortalHost` at the root of the app.
 * The trigger is a `group`, so its content can react to `group-hover` and `group-focus-visible`.
 */
export function DropdownMenu<Value extends string>({
    "aria-label": label,
    trigger,
    title,
    items,
    value,
    onValueChange,
}: DropdownMenuProps<Value>) {
    return (
        <Menu.Root>
            <Menu.Trigger
                role="button"
                aria-label={label}
                hitSlop={verticalHitSlop(32)}
                className={cn(
                    "group min-h-8 flex-row items-center rounded-md border border-border bg-control px-2 shadow-xs transition-colors hover:bg-muted active:bg-border",
                    "web:outline-offset-2 web:outline-ring web:focus-visible:outline web:focus-visible:outline-2",
                )}
            >
                <TriggerContent>{trigger}</TriggerContent>
            </Menu.Trigger>
            <Menu.Portal>
                {/* On native this catches the touch that dismisses the menu. Radix does that on Web. */}
                <Menu.Overlay className="absolute inset-0 web:static">
                    <Menu.Content align="start" sideOffset={6} className="w-72">
                        {/* The surface animates itself. It can't blur while a parent fades. */}
                        <Frost
                            surface="popover"
                            className="origin-top-left animate-menu-in gap-0.5 p-1"
                        >
                            {title && (
                                <>
                                    <Menu.Label className="px-2 py-1.5 text-table-header font-semibold text-muted-foreground">
                                        {title}
                                    </Menu.Label>
                                    <Menu.Separator className="my-0.5 h-px bg-border" />
                                </>
                            )}
                            <Menu.RadioGroup
                                value={value}
                                onValueChange={(next) => {
                                    const item = items.find(
                                        (candidate) => candidate.value === next,
                                    );
                                    if (item) onValueChange?.(item.value);
                                }}
                                className="gap-0.5"
                            >
                                {items.map((item) => (
                                    <Menu.RadioItem
                                        key={item.value}
                                        value={item.value}
                                        className={cn(
                                            "flex-row items-center gap-2.5 rounded-md px-2.5 py-2 transition-colors active:bg-muted web:outline-none web:focus:bg-muted",
                                            item.value === value && "bg-muted",
                                        )}
                                    >
                                        <Icon
                                            as={item.icon}
                                            className="size-4 text-muted-foreground"
                                        />
                                        <View className="flex-1">
                                            <Text
                                                className={
                                                    item.code
                                                        ? "text-code-sm"
                                                        : "text-body-sm font-medium"
                                                }
                                            >
                                                {item.label}
                                            </Text>
                                            {item.description && (
                                                <Text className="text-body-sm text-muted-foreground">
                                                    {item.description}
                                                </Text>
                                            )}
                                        </View>
                                        <Menu.ItemIndicator>
                                            <Icon as={Check} className="size-4" />
                                        </Menu.ItemIndicator>
                                    </Menu.RadioItem>
                                ))}
                            </Menu.RadioGroup>
                        </Frost>
                    </Menu.Content>
                </Menu.Overlay>
            </Menu.Portal>
        </Menu.Root>
    );
}

function TriggerContent({ children }: { children: (open: boolean) => ReactNode }) {
    return children(Menu.useRootContext().open);
}
