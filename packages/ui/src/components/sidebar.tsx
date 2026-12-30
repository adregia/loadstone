import type { LucideIcon } from "lucide-react-native";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import type { ReactNode } from "react";
import { Pressable, View, type ViewProps } from "react-native";
import { cn } from "../utils/cn";
import { verticalHitSlop } from "../utils/touch";
import { BrandMark } from "./brand-mark";
import { Frost } from "./frost";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { type NavItemProps, NavPressable } from "./nav-item";
import { SchemeContent } from "./scheme-content";
import { Text } from "./text";

interface SidebarProps extends ViewProps {
    "aria-label": string;
    collapsed: boolean;
    onCollapsedChange: (collapsed: boolean) => void;
    footer: ReactNode;
}

export function Sidebar({
    "aria-label": label,
    collapsed,
    onCollapsedChange,
    footer,
    children,
    className,
    ...props
}: SidebarProps) {
    return (
        <PlaceInRow collapsed={collapsed} className={className} {...props}>
            <FloatingPanel
                collapsed={collapsed}
                onBlankPress={() => {
                    onCollapsedChange(false);
                }}
            >
                <Frost className="flex-1 justify-between overflow-hidden border-r border-border/80 py-3">
                    <View className="gap-4 px-2">
                        <View className="h-8 flex-row items-center gap-2.5 px-1">
                            <BrandMark />
                            <Text
                                aria-hidden={collapsed}
                                className={cn(
                                    "text-brand-wordmark-sm",
                                    fade,
                                    transparentWhen(collapsed),
                                )}
                            >
                                Loadstone
                            </Text>
                        </View>
                        <View role="navigation" aria-label={label} className="gap-1">
                            {children}
                        </View>
                    </View>
                    <View className="border-t border-border px-2 pt-3">{footer}</View>
                </Frost>
                <View className="absolute -right-3 top-4">
                    <IconButton
                        variant="sm"
                        icon={collapsed ? ChevronRight : ChevronLeft}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        onPress={() => {
                            onCollapsedChange(!collapsed);
                        }}
                    />
                </View>
            </FloatingPanel>
        </PlaceInRow>
    );
}

function PlaceInRow({ collapsed, className, ...props }: ViewProps & { collapsed: boolean }) {
    return (
        <View
            className={cn("z-10 transition-[width]", collapsed ? "w-14" : "w-56", className)}
            {...props}
        />
    );
}

interface FloatingPanelProps {
    collapsed: boolean;
    onBlankPress: () => void;
    children: ReactNode;
}

function FloatingPanel({ collapsed, onBlankPress, children }: FloatingPanelProps) {
    return (
        <Pressable
            accessible={false}
            tabIndex={-1}
            onPress={collapsed ? onBlankPress : undefined}
            className={cn(
                "absolute inset-y-0 left-0 shadow-xs transition-[width,box-shadow]",
                collapsed
                    ? "w-14 hover:w-16 hover:shadow-lg web:cursor-pointer"
                    : "w-56 web:cursor-auto",
            )}
        >
            {children}
        </Pressable>
    );
}

const fade = "transition-[color,opacity]";
const transparentWhen = (collapsed: boolean) => (collapsed ? "opacity-0" : "opacity-100");

interface SidebarItemContent {
    icon: LucideIcon;
    label: string;
}

interface SidebarItemProps extends NavItemProps {
    collapsed: boolean;
    dark?: SidebarItemContent;
}

export function SidebarItem({ icon, label, collapsed, dark, ...props }: SidebarItemProps) {
    const color = props.isFocused ? "text-foreground" : "text-muted-foreground";
    const row = "flex-row items-center gap-2.5";
    const content = (item: SidebarItemContent) => (
        <>
            <Icon as={item.icon} className={cn("size-4 web:transition-colors", color)} />
            <Text className={cn("text-label", fade, color, transparentWhen(collapsed))}>
                {item.label}
            </Text>
        </>
    );
    return (
        <NavPressable
            aria-label={label}
            hitSlop={verticalHitSlop(36)}
            className={cn(
                "min-h-9 overflow-hidden rounded-md border border-border/0 px-2.5 shadow-none hover:bg-muted active:bg-border",
                row,
                props.isFocused && "border-border/70 bg-muted shadow-xs",
            )}
            {...props}
        >
            {dark ? (
                <SchemeContent
                    className={row}
                    light={content({ icon, label })}
                    dark={content(dark)}
                />
            ) : (
                content({ icon, label })
            )}
        </NavPressable>
    );
}
