import type { LucideIcon } from "lucide-react-native";
import type { ComponentProps } from "react";
import { Pressable } from "react-native";
import { cn } from "./cn";
import { Icon } from "./icon";
import { Text } from "./text";

const height = 32;
const minTouchHeight = 48;
const touchPadding = (minTouchHeight - height) / 2;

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
    ghost: {
        container: "px-3 hover:bg-muted active:bg-border",
        content: "text-muted-foreground",
    },
};

type ButtonProps = Omit<ComponentProps<typeof Pressable>, "children" | "className" | "style"> & {
    children: string;
    icon?: LucideIcon;
    variant?: keyof typeof variants;
};

export function Button({ children, icon, variant = "primary", ...props }: ButtonProps) {
    const { container, content } = variants[variant];
    return (
        <Pressable
            role="button"
            hitSlop={{ bottom: touchPadding, top: touchPadding }}
            className={cn(
                "min-h-8 flex-row items-center justify-center gap-1.5 rounded-md py-1 shadow-none",
                "web:outline-offset-2 web:outline-ring web:focus-visible:outline web:focus-visible:outline-2",
                container,
                props.disabled && "opacity-50 web:pointer-events-none",
            )}
            {...props}
        >
            {icon && <Icon as={icon} className={content} />}
            <Text className={cn("text-label", content)}>{children}</Text>
        </Pressable>
    );
}
