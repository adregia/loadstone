import type { LucideIcon, LucideProps } from "lucide-react-native";
import { cssInterop } from "nativewind";
import { cn } from "../utils/cn";

interface IconProps {
    as: LucideIcon;
    className?: string;
}

function LucideSvg({ as: Svg, ...props }: IconProps & LucideProps) {
    return <Svg {...props} />;
}

cssInterop(LucideSvg, {
    className: {
        target: "style",
        nativeStyleToProp: { color: true, height: true, width: true },
    },
});

export function Icon({ as, className }: IconProps) {
    return (
        <LucideSvg
            as={as}
            aria-hidden
            strokeWidth={1.75}
            className={cn("size-3.5 shrink-0 text-foreground", className)}
        />
    );
}
