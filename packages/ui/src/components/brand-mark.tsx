import { View } from "react-native";
import { Path, Svg } from "react-native-svg";
import { cn } from "../utils/cn";

export function BrandMark({ className }: { className?: string }) {
    return (
        <View aria-hidden className={cn("size-7", className)}>
            <Svg width="100%" height="100%" viewBox="0 0 336 336" fill="none">
                <Path
                    d="M73.5 0H262.5C303.066 0 336 32.9342 336 73.5V262.5C336 303.066 303.066 336 262.5 336H73.5C32.9342 336 0 303.066 0 262.5V73.5C0 32.9342 32.9342 0 73.5 0Z"
                    fill="#18181B"
                />
                <Path
                    d="M102.24 281.48L49.74 228.98L49.74 227.48L107.02 203.76L107.02 205.26L142.74 240.98Z"
                    fill="#FFB545"
                />
                <Path
                    d="M49.74 228.98L49.74 131.02L50.8 129.96L108.08 153.68L107.02 154.74L107.02 205.26Z"
                    fill="#FF8A47"
                />
                <Path
                    d="M49.74 131.02L119.02 61.74L120.52 61.74L144.24 119.02L142.74 119.02L107.02 154.74Z"
                    fill="#F76659"
                />
                <Path
                    d="M119.02 61.74L216.98 61.74L218.04 62.8L194.32 120.08L193.26 119.02L142.74 119.02Z"
                    fill="#E84A7A"
                />
                <Path
                    d="M216.98 61.74L286.26 131.02L286.26 132.52L228.98 156.24L228.98 154.74L193.26 119.02Z"
                    fill="#A94BBF"
                />
                <Path
                    d="M286.26 131.02L286.26 228.98L285.2 230.04L227.92 206.32L228.98 205.26L228.98 154.74Z"
                    fill="#7056E8"
                />
                <Path
                    d="M286.26 228.98L233.76 281.48L193.26 240.98L228.98 205.26Z"
                    fill="#3D6DF5"
                />
            </Svg>
        </View>
    );
}
