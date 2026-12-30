import type { LucideIcon } from "lucide-react-native";
import type { ComponentProps } from "react";
import { Pressable } from "react-native";
import { cn } from "../utils/cn";
import { touchPadding } from "../utils/touch";
import { Icon } from "./icon";
import { SchemeContent } from "./scheme-content";

const variants = {
    sm: { container: "size-6 bg-selected", content: "text-muted-foreground", height: 24 },
    md: { container: "size-9 bg-control", content: "size-4", height: 36 },
    ghost: {
        container: "size-7 border-border/0 shadow-none",
        content: "size-4 text-muted-foreground",
        height: 28,
    },
};

type IconButtonProps = Omit<
    ComponentProps<typeof Pressable>,
    "children" | "className" | "style"
> & {
    "aria-label": string;
    icon: LucideIcon;
    darkIcon?: LucideIcon;
    variant?: keyof typeof variants;
};

export function IconButton({ icon, darkIcon, variant = "md", ...props }: IconButtonProps) {
    const { container, content, height } = variants[variant];
    const light = <Icon as={icon} className={content} />;
    return (
        <Pressable
            role="button"
            hitSlop={touchPadding(height)}
            className={cn(
                "items-center justify-center rounded-md border border-border shadow-xs transition-colors hover:bg-muted active:bg-border",
                "web:outline-offset-2 web:outline-ring web:focus-visible:outline web:focus-visible:outline-2",
                container,
            )}
            {...props}
        >
            {darkIcon ? (
                <SchemeContent light={light} dark={<Icon as={darkIcon} className={content} />} />
            ) : (
                light
            )}
        </Pressable>
    );
}
