import { type ReactElement, useState } from "react";
import { View } from "react-native";
import { Button, Dialog, Text } from "@loadstone/ui";
import { programStore } from "../device-program-store";
import type { Program } from "../program-store";
import { programTitle } from "../program-text";
import { useAction } from "../use-action";
import { ErrorMessage } from "./error-message";

interface DeleteDialogProps {
    program: Program;
    trigger: ReactElement;
}

export function DeleteDialog({ program, trigger }: DeleteDialogProps) {
    const [open, setOpen] = useState(false);
    return (
        <Dialog
            closeLabel="Close"
            title="Delete this program?"
            description={`“${programTitle(program.text)}” and all its earlier versions will be deleted from this device. You can’t undo this.`}
            trigger={trigger}
            open={open}
            onOpenChange={setOpen}
        >
            <DeleteForm
                id={program.id}
                close={() => {
                    setOpen(false);
                }}
            />
        </Dialog>
    );
}

function DeleteForm({ id, close }: { id: string; close: () => void }) {
    const { error, run } = useAction();
    return (
        <View className="gap-4 border-t border-border p-5">
            <Text className="text-body-sm text-muted-foreground">
                To keep a copy, cancel, then save it as a file via Share.
            </Text>
            <ErrorMessage message={error} />
            <View className="flex-row justify-end gap-2">
                <Button variant="outline" onPress={close}>
                    Cancel
                </Button>
                <Button
                    variant="destructive"
                    onPress={() => {
                        run(async () => {
                            await programStore.remove(id);
                            close();
                        });
                    }}
                >
                    Delete program
                </Button>
            </View>
        </View>
    );
}
