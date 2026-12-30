import * as Primitive from "@rn-primitives/popover";
import type { ComponentRef, ReactNode, RefObject } from "react";
import { cn } from "../utils/cn";
import { verticalHitSlop } from "../utils/touch";
import { Frost } from "./frost";

const variants = {
    outline:
        "min-h-8 gap-2 border border-border bg-control px-3 shadow-xs hover:bg-muted active:bg-border",
    plain: "gap-2.5",
};

export type PopoverTrigger = ComponentRef<typeof Primitive.Trigger>;

interface PopoverProps {
    /** Names the trigger. Include the current value, because this replaces the trigger's text. */
    "aria-label": string;
    panelLabel: string;
    trigger: ReactNode;
    triggerRef?: RefObject<PopoverTrigger | null>;
    variant?: keyof typeof variants;
    children: (close: () => void) => ReactNode;
}

/**
 * A panel of any content beside its trigger. The first control in it gets the focus. It's never
 * taller than the space it has, so let a part of the content shrink and scroll.
 */
export function Popover({
    "aria-label": label,
    panelLabel,
    trigger,
    triggerRef,
    variant = "outline",
    children,
}: PopoverProps) {
    return (
        <Primitive.Root className="shrink">
            <Primitive.Trigger
                ref={triggerRef}
                aria-label={label}
                hitSlop={verticalHitSlop(32)}
                className={cn(
                    "flex-row items-center rounded-md transition-colors",
                    "web:outline-offset-2 web:outline-ring web:focus-visible:outline web:focus-visible:outline-2",
                    variants[variant],
                )}
            >
                {trigger}
            </Primitive.Trigger>
            <Primitive.Portal>
                <Primitive.Overlay className="absolute inset-0 web:static">
                    <Primitive.Content
                        role="group"
                        aria-label={panelLabel}
                        align="start"
                        sideOffset={6}
                        className="w-[400px] max-w-[calc(100vw-32px)]"
                    >
                        <Frost
                            surface="popover"
                            className="origin-top-left animate-menu-in web:max-h-[--radix-popover-content-available-height]"
                        >
                            <Panel>{children}</Panel>
                        </Frost>
                    </Primitive.Content>
                </Primitive.Overlay>
            </Primitive.Portal>
        </Primitive.Root>
    );
}

function Panel({ children }: Pick<PopoverProps, "children">) {
    const { onOpenChange } = Primitive.useRootContext();
    return children(() => {
        onOpenChange(false);
    });
}
