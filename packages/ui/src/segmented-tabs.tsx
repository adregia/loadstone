import * as Tabs from "@rn-primitives/tabs";
import { cn } from "./cn";
import { Text } from "./text";

interface TabItem<Value extends string> {
    value: Value;
    label: string;
    code?: boolean;
}

interface SegmentedTabsProps<Value extends string> {
    "aria-label": string;
    items: readonly TabItem<Value>[];
    value: Value;
    onValueChange: (value: Value) => void;
}

const height = 24;
const minTouchHeight = 48;
const touchPadding = (minTouchHeight - height) / 2;

export function SegmentedTabs<Value extends string>({
    "aria-label": label,
    items,
    value,
    onValueChange,
}: SegmentedTabsProps<Value>) {
    return (
        <Tabs.Root
            value={value}
            onValueChange={(next) => {
                const item = items.find((candidate) => candidate.value === next);
                if (item) onValueChange(item.value);
            }}
        >
            <Tabs.List
                aria-label={label}
                className="flex-row gap-1 rounded-lg border border-border bg-muted p-1"
            >
                {items.map((item) => {
                    const selected = item.value === value;
                    return (
                        <Tabs.Trigger
                            key={item.value}
                            value={item.value}
                            hitSlop={{ bottom: touchPadding, top: touchPadding }}
                            // Radix would point this at a tab panel, and the screen owns the content.
                            aria-controls={undefined}
                            className={cn(
                                "rounded-md px-2.5 py-1 shadow-none hover:bg-selected/50 active:bg-selected/70",
                                "web:outline-ring web:focus-visible:outline web:focus-visible:outline-2",
                                selected &&
                                    "bg-selected shadow-xs hover:bg-selected active:bg-selected",
                            )}
                        >
                            <Text
                                className={cn(
                                    item.code ? "text-code-sm" : "text-label",
                                    !selected && "text-muted-foreground",
                                )}
                            >
                                {item.label}
                            </Text>
                        </Tabs.Trigger>
                    );
                })}
            </Tabs.List>
        </Tabs.Root>
    );
}
