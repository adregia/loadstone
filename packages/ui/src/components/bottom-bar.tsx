import { View, type ViewProps } from "react-native";
import { cn } from "../utils/cn";
import { Frost } from "./frost";
import { Icon } from "./icon";
import { type NavItemProps, NavPressable } from "./nav-item";
import { Text } from "./text";

export function BottomBar({ children, ...props }: ViewProps & { "aria-label": string }) {
    return (
        <Frost role="navigation" {...props}>
            <View className="h-bottom-bar flex-row border-t border-border/80">{children}</View>
        </Frost>
    );
}

export function BottomBarItem({ icon, label, ...props }: NavItemProps) {
    const color = props.isFocused ? "text-foreground" : "text-muted-foreground";
    return (
        <NavPressable
            aria-label={label}
            className="min-h-12 flex-1 items-center justify-center gap-1 py-2 web:-outline-offset-2"
            {...props}
        >
            <Icon as={icon} className={cn("size-5 web:transition-colors", color)} />
            <Text className={cn("text-label transition-colors", color)}>{label}</Text>
        </NavPressable>
    );
}
