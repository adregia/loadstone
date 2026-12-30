import type { LucideIcon } from "lucide-react-native";
import type { ComponentProps, ReactNode } from "react";
import { Pressable } from "react-native";
import { cn } from "../utils/cn";

type PressableProps = Omit<ComponentProps<typeof Pressable>, "children" | "className" | "style">;

/** Includes what Expo Router's `TabTrigger` passes to its child. */
export interface NavItemProps extends PressableProps {
    icon: LucideIcon;
    label: string;
    href?: string;
    isFocused?: boolean;
}

interface NavPressableProps extends PressableProps {
    "aria-label": string;
    children: ReactNode;
    className: string;
    href?: string;
    isFocused?: boolean;
}

export function NavPressable({ className, href, isFocused, ...props }: NavPressableProps) {
    const link = href === undefined ? { role: "button" as const } : { href, role: "link" as const };
    return (
        <Pressable
            {...props}
            {...link}
            // Browsers read `aria-current`, and native platforms read the selected state.
            aria-current={isFocused ? "page" : undefined}
            accessibilityState={{ selected: isFocused }}
            // `TabTrigger` also passes a layout style, which would override the classes.
            style={undefined}
            className={cn(
                "transition-colors web:outline-ring web:focus-visible:outline web:focus-visible:outline-2",
                className,
            )}
        />
    );
}
