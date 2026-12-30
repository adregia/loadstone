import { View } from "react-native";
import { cn } from "../utils/cn";
import { Text } from "./text";

const variants = {
    teal: {
        container: "rounded-full bg-teal-soft",
        content: "text-body-sm font-medium text-teal-soft-foreground",
    },
    coral: {
        container: "rounded-full bg-coral-soft",
        content: "text-body-sm font-medium text-coral-soft-foreground",
    },
    code: {
        container: "rounded border border-border bg-muted",
        content: "text-code-sm text-teal",
    },
};

interface BadgeProps {
    children: string;
    variant: keyof typeof variants;
}

export function Badge({ children, variant }: BadgeProps) {
    const { container, content } = variants[variant];
    return (
        <View className={cn("px-2 py-0.5", container)}>
            <Text className={content}>{children}</Text>
        </View>
    );
}
