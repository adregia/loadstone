import * as RadioGroup from "@rn-primitives/radio-group";
import Check from "lucide-react-native/icons/check";
import { View } from "react-native";
import { cn } from "../utils/cn";
import { Icon } from "./icon";
import { Text } from "./text";

interface RadioCard<Value extends string> {
    value: Value;
    label: string;
    description: string;
}

interface RadioCardsProps<Value extends string> {
    "aria-label": string;
    items: readonly RadioCard<Value>[];
    value: Value;
    onValueChange: (value: Value) => void;
}

export function RadioCards<Value extends string>({
    "aria-label": label,
    items,
    value,
    onValueChange,
}: RadioCardsProps<Value>) {
    return (
        <RadioGroup.Root
            aria-label={label}
            value={value}
            onValueChange={(next) => {
                const item = items.find((candidate) => candidate.value === next);
                if (item) onValueChange(item.value);
            }}
            className="gap-2"
        >
            {items.map((item) => (
                <RadioGroup.Item
                    key={item.value}
                    value={item.value}
                    aria-label={item.label}
                    className={cn(
                        "flex-row items-center gap-3 rounded-md border border-border bg-control px-3 py-2.5 shadow-xs transition-colors hover:bg-muted",
                        "web:outline-offset-2 web:outline-ring web:focus-visible:outline web:focus-visible:outline-2",
                        item.value === value && "border-foreground bg-muted",
                    )}
                >
                    <View className="flex-1">
                        <Text className="text-label">{item.label}</Text>
                        <Text className="text-body-sm text-muted-foreground">
                            {item.description}
                        </Text>
                    </View>
                    <Icon as={Check} className={item.value === value ? "" : "opacity-0"} />
                </RadioGroup.Item>
            ))}
        </RadioGroup.Root>
    );
}
