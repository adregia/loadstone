import type { ComponentProps } from "react";
import { TextInput } from "react-native";
import { cn } from "./cn";

type InputProps = Omit<ComponentProps<typeof TextInput>, "className" | "style"> & {
    "aria-label": string;
};

export function Input({ editable = true, ...props }: InputProps) {
    return (
        <TextInput
            editable={editable}
            aria-disabled={!editable}
            className={cn(
                "min-h-9 rounded-md border border-border bg-control px-3 py-0 shadow-xs",
                "text-body-sm font-medium text-foreground placeholder:text-muted-foreground",
                "web:outline-ring web:outline-offset-2 web:focus-visible:outline web:focus-visible:outline-2",
                !editable && "opacity-50",
            )}
            {...props}
        />
    );
}
