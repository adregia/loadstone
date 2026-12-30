import * as Tabs from "@rn-primitives/tabs";
import { cn } from "../utils/cn";
import { verticalHitSlop } from "../utils/touch";
import { Text } from "./text";

const variants = {
    sm: { list: "border-border bg-muted", trigger: "px-2.5 py-1", height: 24 },
    md: { list: "border-border/80 bg-surface-low/85", trigger: "px-3 py-2.5", height: 36 },
};

interface TabItem<Value extends string> {
    value: Value;
    label: string;
    code?: boolean;
    disabled?: boolean;
}

interface SegmentedTabsProps<Value extends string> {
    "aria-label": string;
    items: readonly TabItem<Value>[];
    size?: keyof typeof variants;
    equalWidths?: boolean;
    value: Value;
    onValueChange: (value: Value) => void;
}

export function SegmentedTabs<Value extends string>({
    "aria-label": label,
    items,
    size = "sm",
    equalWidths,
    value,
    onValueChange,
}: SegmentedTabsProps<Value>) {
    const { list, trigger, height } = variants[size];
    return (
        <Tabs.Root
            value={value}
            onValueChange={(next) => {
                const item = items.find((candidate) => candidate.value === next);
                if (item && !item.disabled) onValueChange(item.value);
            }}
        >
            <Tabs.List
                aria-label={label}
                className={cn("flex-row gap-1 rounded-lg border p-1", list)}
            >
                {items.map((item) => {
                    const selected = item.value === value;
                    return (
                        <Tabs.Trigger
                            key={item.value}
                            value={item.value}
                            disabled={item.disabled}
                            hitSlop={verticalHitSlop(height)}
                            // Radix would point this at a tab panel, and the screen owns the content.
                            aria-controls={undefined}
                            className={cn(
                                "rounded-md shadow-none transition-colors hover:bg-selected/50 active:bg-selected/70",
                                "web:outline-ring web:focus-visible:outline web:focus-visible:outline-2",
                                trigger,
                                equalWidths && "flex-1 items-center",
                                item.disabled && "opacity-50 web:pointer-events-none",
                                selected &&
                                    "bg-selected shadow-xs hover:bg-selected active:bg-selected",
                            )}
                        >
                            <Text
                                className={cn(
                                    "transition-colors",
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
