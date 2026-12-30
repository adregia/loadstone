import Upload from "lucide-react-native/icons/upload";
import { type ComponentProps, useState } from "react";
import { View } from "react-native";
import { Button, Dialog, Input, RadioCards, Text } from "@loadstone/ui";
import { programStore } from "../device-program-store";
import { pickFile, readProgram } from "../files";
import { withTitle } from "../program-text";
import { starters } from "../starters";
import { useAction } from "../use-action";
import { ErrorMessage } from "./error-message";

const pasted = "Pasted text";

const sources = [
    ...starters.map(({ title, description }) => ({ value: title, label: title, description })),
    { value: pasted, label: pasted, description: "Paste the text of a program." },
];

type NewProgramDialogProps = Pick<
    ComponentProps<typeof Dialog>,
    "open" | "onOpenChange" | "trigger" | "returnFocusTo"
>;

export function NewProgramDialog(props: NewProgramDialogProps) {
    return (
        <Dialog
            closeLabel="Close"
            title="New program"
            description="Name it, and choose what to start from."
            {...props}
        >
            <NewProgramForm
                close={() => {
                    props.onOpenChange(false);
                }}
            />
        </Dialog>
    );
}

function NewProgramForm({ close }: { close: () => void }) {
    const [name, setName] = useState("");
    const [source, setSource] = useState(starters[0]?.title ?? pasted);
    const [paste, setPaste] = useState("");
    const { error, run } = useAction();
    const starter = starters.find(({ title }) => title === source);
    const incomplete = !starter && paste.trim() === "";

    function create(read: () => Promise<string> | string) {
        run(async () => {
            const text = await read();
            await programStore.create(name.trim() ? withTitle(text, name) : text);
            close();
        });
    }
    function createFromSource() {
        if (!incomplete) create(() => starter?.text ?? paste);
    }

    return (
        <View className="gap-5 border-t border-border p-5">
            <View className="gap-2">
                <Text className="text-label text-muted-foreground">Name</Text>
                <Input
                    autoFocus
                    aria-label="Name"
                    placeholder={starter?.text ? starter.title : "Optional"}
                    value={name}
                    onChangeText={setName}
                    onSubmitEditing={createFromSource}
                />
            </View>
            <View className="gap-2">
                <Text className="text-label text-muted-foreground">Start from</Text>
                <RadioCards
                    aria-label="Start from"
                    items={sources}
                    value={source}
                    onValueChange={setSource}
                />
                {!starter && (
                    <Input
                        code={paste !== ""}
                        multiline
                        aria-label="Program text"
                        placeholder="Paste the text here"
                        value={paste}
                        onChangeText={setPaste}
                    />
                )}
            </View>
            <ErrorMessage message={error} />
            <View className="flex-row flex-wrap justify-between gap-2">
                <Button
                    variant="outline"
                    icon={Upload}
                    onPress={() => {
                        pickFile((file) => {
                            create(() => readProgram(file));
                        });
                    }}
                >
                    Import a .wkl file
                </Button>
                <Button disabled={incomplete} onPress={createFromSource}>
                    Create program
                </Button>
            </View>
        </View>
    );
}
