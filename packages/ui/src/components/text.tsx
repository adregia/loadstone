import type { ComponentProps } from "react";
import { Text as NativeText } from "react-native";
import { cn } from "../utils/cn";

export function Text({ className, ...props }: ComponentProps<typeof NativeText>) {
    return <NativeText className={cn("text-body-md text-foreground", className)} {...props} />;
}
