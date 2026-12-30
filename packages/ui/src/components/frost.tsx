import { BlurTargetView, BlurView, type BlurViewProps } from "expo-blur";
import { cssInterop, useColorScheme } from "nativewind";
import { type ComponentRef, createContext, type ReactNode, use, useRef } from "react";
import { Platform, View, type ViewProps } from "react-native";
import { cn } from "../utils/cn";

const variants = {
    bar: "bg-card/80 dark:bg-card/70",
    popover: "bg-control/70",
};

interface FrostProps extends ViewProps {
    surface?: keyof typeof variants;
}

export function Frost({ surface = "bar", className, children, ...props }: FrostProps) {
    const web = Platform.OS === "web";
    return (
        <View
            className={cn(
                surface === "popover" && "rounded-lg border border-border/80 shadow-lg",
                web && [variants[surface], "backdrop-blur-[40px]"],
                className,
            )}
            {...props}
        >
            {web ? (
                <View
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-highlight"
                />
            ) : (
                // A tint from the system can't be turned off, so the fill goes on top of the blur.
                <Blur className={cn("absolute inset-0", surface === "popover" && "rounded-[11px]")}>
                    <View className={cn("flex-1", variants[surface])} />
                </Blur>
            )}
            {children}
        </View>
    );
}

type BlurTarget = BlurViewProps["blurTarget"];

const TargetContext = createContext<BlurTarget>(undefined);
const StyledBlurView = cssInterop(BlurView, { className: "style" });
const StyledTarget = cssInterop(BlurTargetView, { className: "style" });

function Blur({ className, children }: { className: string; children: ReactNode }) {
    const { colorScheme } = useColorScheme();
    const target = use(TargetContext);
    return (
        <StyledBlurView
            className={cn("overflow-hidden", className)}
            intensity={100}
            tint={
                colorScheme === "dark"
                    ? "systemUltraThinMaterialDark"
                    : "systemUltraThinMaterialLight"
            }
            blurTarget={target}
            // Android blurs only a view that it's told about, and only from Android 12.
            blurMethod={target ? "dimezisBlurViewSdk31Plus" : "none"}
        >
            {children}
        </StyledBlurView>
    );
}

interface FrostBackdropProps extends ViewProps {
    /** The frosted surfaces. Position them with `absolute`. */
    over: ReactNode;
}

/**
 * Lays frosted surfaces over its children, which fill it. On Android a surface can only blur a
 * view that it isn't inside, and this makes its children that view.
 */
export function FrostBackdrop({ over, children, ...props }: FrostBackdropProps) {
    const targetRef = useRef<ComponentRef<typeof View>>(null);
    return (
        <View {...props}>
            <StyledTarget ref={targetRef} className="flex-1">
                {children}
            </StyledTarget>
            <TargetContext value={targetRef}>{over}</TargetContext>
        </View>
    );
}
