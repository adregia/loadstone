import { type ComponentProps, useState } from "react";
import { View } from "react-native";
import { Button, Dialog, Input } from "@loadstone/ui";
import { programStore } from "../device-program-store";
import type { Program } from "../program-store";
import { programTitle, withTitle } from "../program-text";

interface RenameDialogProps extends Pick<
    ComponentProps<typeof Dialog>,
    "open" | "onOpenChange" | "returnFocusTo"
> {
    current: Program;
}

export function RenameDialog({ current, ...props }: RenameDialogProps) {
    return (
        <Dialog
            closeLabel="Close"
            title="Rename program"
            description="The name is the title in the program’s text."
            {...props}
        >
            <RenameForm
                text={current.text}
                close={() => {
                    props.onOpenChange(false);
                }}
            />
        </Dialog>
    );
}

function RenameForm({ text, close }: { text: string; close: () => void }) {
    const title = programTitle(text);
    const [name, setName] = useState(title);
    const empty = name.trim() === "";
    async function rename() {
        if (empty) return;
        if (name.trim() !== title) {
            programStore.edit(withTitle(text, name));
            await programStore.flush();
        }
        close();
    }
    return (
        <View className="gap-5 border-t border-border p-5">
            <Input
                autoFocus
                selectTextOnFocus
                aria-label="Name"
                value={name}
                onChangeText={setName}
                onSubmitEditing={() => void rename()}
            />
            <View className="flex-row justify-end gap-2">
                <Button variant="outline" onPress={close}>
                    Cancel
                </Button>
                <Button disabled={empty} onPress={() => void rename()}>
                    Rename
                </Button>
            </View>
        </View>
    );
}
