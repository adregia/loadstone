import * as Primitive from "@rn-primitives/dialog";
import X from "lucide-react-native/icons/x";
import type { ReactElement, ReactNode, RefObject } from "react";
import { ScrollView, View } from "react-native";
import { IconButton } from "./icon-button";
import { Text } from "./text";

interface DialogProps {
    title: string;
    description: ReactNode;
    /** Names the button that closes the dialog. */
    closeLabel: string;
    /** The button that opens the dialog. It gets the focus back afterward. */
    trigger?: ReactElement;
    /** What gets the focus instead, for a dialog that has no trigger. */
    returnFocusTo?: RefObject<{ focus: () => void } | null>;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    children: ReactNode;
}

export function Dialog({
    title,
    description,
    closeLabel,
    trigger,
    returnFocusTo,
    open,
    onOpenChange,
    children,
}: DialogProps) {
    return (
        <Primitive.Root open={open} onOpenChange={onOpenChange}>
            {trigger && <Primitive.Trigger asChild>{trigger}</Primitive.Trigger>}
            <Primitive.Portal>
                <Primitive.Overlay
                    tabIndex={-1}
                    className="absolute inset-0 items-center justify-center bg-scrim/40 web:fixed web:cursor-auto"
                >
                    <Primitive.Content
                        onCloseAutoFocus={() => {
                            returnFocusTo?.current?.focus();
                        }}
                        className="max-h-[calc(100dvh-32px)] w-[480px] max-w-[calc(100vw-32px)] animate-menu-in overflow-hidden rounded-xl border border-border bg-card shadow-lg"
                    >
                        <View className="flex-row items-start justify-between gap-3 p-5 pb-4">
                            <View className="shrink gap-1">
                                <Primitive.Title asChild>
                                    <Text role="heading" aria-level={2} className="text-title-lg">
                                        {title}
                                    </Text>
                                </Primitive.Title>
                                <Primitive.Description asChild>
                                    <Text className="text-body-sm text-muted-foreground">
                                        {description}
                                    </Text>
                                </Primitive.Description>
                            </View>
                            <Primitive.Close asChild>
                                <IconButton variant="ghost" icon={X} aria-label={closeLabel} />
                            </Primitive.Close>
                        </View>
                        <ScrollView className="shrink">{children}</ScrollView>
                    </Primitive.Content>
                </Primitive.Overlay>
            </Primitive.Portal>
        </Primitive.Root>
    );
}
