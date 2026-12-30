import type { ReactNode } from "react";
import { View, type ViewProps } from "react-native";
import { cn } from "../utils/cn";
import { Text } from "./text";

export function Card({ className, ...props }: ViewProps) {
    return (
        <View
            className={cn("rounded-lg border border-border bg-card p-5 shadow-xs", className)}
            {...props}
        />
    );
}

interface CardHeaderProps {
    title: string;
    description: string;
    badge?: ReactNode;
}

export function CardHeader({ title, description, badge }: CardHeaderProps) {
    return (
        <View className="flex-row items-center justify-between gap-3">
            <View className="shrink">
                <Text role="heading" aria-level={3} className="text-title-md">
                    {title}
                </Text>
                <Text className="text-body-sm text-muted-foreground">{description}</Text>
            </View>
            {badge}
        </View>
    );
}
