import type { LucideIcon } from "lucide-react-native";
import type { ComponentProps } from "react";
import { Pressable, View } from "react-native";
import { cn } from "../utils/cn";
import { verticalHitSlop } from "../utils/touch";
import { Icon } from "./icon";
import { Text } from "./text";

const variants = {
    primary: {
        container: "bg-primary px-3.5 shadow-xs hover:bg-primary/90 active:bg-primary/80",
        content: "text-primary-foreground",
    },
    teal: {
        container: "bg-teal px-3.5 shadow-xs hover:bg-teal/90 active:bg-teal/80",
        content: "text-teal-foreground",
    },
    outline: {
        container: "border border-border bg-control px-3 shadow-xs hover:bg-muted active:bg-border",
        content: "text-foreground",
    },
    destructive: {
        container: "bg-error px-3.5 shadow-xs hover:bg-error/90 active:bg-error/80",
        content: "text-background",
    },
    ghost: {
        container: "px-3 hover:bg-muted active:bg-border",
        content: "text-muted-foreground",
    },
};

type ButtonProps = Omit<ComponentProps<typeof Pressable>, "children" | "className" | "style"> & {
    children: string;
    icon?: LucideIcon;
    variant?: keyof typeof variants;
    /** Shows only the icon until the button is pointed at or gets the keyboard focus. */
    collapsed?: boolean;
};

const whenPointed =
    "group-hover:max-w-32 group-hover:opacity-100 web:group-focus-visible:max-w-32 web:group-focus-visible:opacity-100";

export function Button({ children, icon, variant = "primary", collapsed, ...props }: ButtonProps) {
    const { container, content } = variants[variant];
    const label = <Text className={cn("shrink-0 text-label", content)}>{children}</Text>;
    return (
        <Pressable
            role="button"
            aria-label={collapsed ? children : undefined}
            hitSlop={verticalHitSlop(32)}
            className={cn(
                "min-h-8 flex-row items-center justify-center gap-1.5 rounded-md py-1 shadow-none transition-colors",
                "web:outline-offset-2 web:outline-ring web:focus-visible:outline web:focus-visible:outline-2",
                container,
                collapsed && "group gap-0 px-2",
                props.disabled && "opacity-50 web:pointer-events-none",
            )}
            {...props}
        >
            {icon && <Icon as={icon} className={cn(content, collapsed && "size-4")} />}
            {collapsed ? (
                // A width can't shrink below its padding, so the row inside has the spacing.
                <View
                    className={cn(
                        "max-w-0 overflow-hidden opacity-0 transition-[max-width,opacity]",
                        whenPointed,
                    )}
                >
                    <View className="flex-row pl-1.5">{label}</View>
                </View>
            ) : (
                label
            )}
        </Pressable>
    );
}
