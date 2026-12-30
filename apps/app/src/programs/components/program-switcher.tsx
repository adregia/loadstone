import type { LucideIcon } from "lucide-react-native";
import Check from "lucide-react-native/icons/check";
import Pencil from "lucide-react-native/icons/pencil";
import Plus from "lucide-react-native/icons/plus";
import Search from "lucide-react-native/icons/search";
import Upload from "lucide-react-native/icons/upload";
import { type ComponentProps, type ReactNode, useRef, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { Icon, Popover, type PopoverTrigger, Text } from "@loadstone/ui";
import { programStore, useProgramStore } from "../device-program-store";
import { pickFile, readProgram } from "../files";
import type { Program } from "../program-store";
import { programTitle } from "../program-text";
import { saveLabel } from "../save-label";
import { useAction } from "../use-action";
import { useNow } from "../use-now";
import { ErrorMessage } from "./error-message";
import { NewProgramDialog } from "./new-program-dialog";
import { RenameDialog } from "./rename-dialog";

interface ProgramSwitcherProps {
    program: Program;
    variant: ComponentProps<typeof Popover>["variant"];
    children: ReactNode;
}

export function ProgramSwitcher({ program, variant, children }: ProgramSwitcherProps) {
    const [dialog, setDialog] = useState<"new" | "rename">();
    const triggerRef = useRef<PopoverTrigger>(null);
    const onOpenChange = (open: boolean) => {
        if (!open) setDialog(undefined);
    };
    return (
        <View className="shrink">
            <Popover
                aria-label={`Program: ${programTitle(program.text)}`}
                panelLabel="Programs"
                variant={variant}
                trigger={children}
                triggerRef={triggerRef}
            >
                {(close) => (
                    <ProgramPicker
                        current={program}
                        close={close}
                        onDialog={(next) => {
                            close();
                            setDialog(next);
                        }}
                    />
                )}
            </Popover>
            <NewProgramDialog
                open={dialog === "new"}
                onOpenChange={onOpenChange}
                returnFocusTo={triggerRef}
            />
            <RenameDialog
                current={program}
                open={dialog === "rename"}
                onOpenChange={onOpenChange}
                returnFocusTo={triggerRef}
            />
        </View>
    );
}

interface ProgramPickerProps {
    current: Program;
    close: () => void;
    onDialog: (dialog: "new" | "rename") => void;
}

function ProgramPicker({ current, close, onDialog }: ProgramPickerProps) {
    const [query, setQuery] = useState("");
    const { error, run } = useAction();
    return (
        <>
            <View className="h-11 flex-row items-center gap-2.5 border-b border-border px-4">
                <Icon as={Search} className="text-muted-foreground" />
                <TextInput
                    aria-label="Find a program"
                    placeholder="Find a program"
                    value={query}
                    onChangeText={setQuery}
                    className="h-full flex-1 text-body-md text-foreground placeholder:text-muted-foreground web:outline-none"
                />
            </View>
            <Text className="px-4 pb-1.5 pt-3 text-overline uppercase text-muted-foreground">
                On this device
            </Text>
            <FoundPrograms
                query={query}
                current={current}
                onPick={({ id }) => {
                    run(async () => {
                        await programStore.switchTo(id);
                        close();
                    });
                }}
            />
            <View className="gap-0.5 border-t border-border p-1.5">
                <PickerRow
                    icon={Pencil}
                    label="Rename this program"
                    onPress={() => {
                        onDialog("rename");
                    }}
                />
                <PickerRow
                    icon={Plus}
                    label="New program"
                    onPress={() => {
                        onDialog("new");
                    }}
                />
                <PickerRow
                    icon={Upload}
                    label="Import a .wkl file"
                    onPress={() => {
                        pickFile((file) => {
                            run(async () => {
                                await programStore.create(await readProgram(file));
                                close();
                            });
                        });
                    }}
                />
            </View>
            <View className={error ? "px-4 pb-3" : ""}>
                <ErrorMessage message={error} />
            </View>
        </>
    );
}

interface FoundProgramsProps {
    query: string;
    current: Program;
    onPick: (program: Program) => void;
}

function FoundPrograms({ query, current, onPick }: FoundProgramsProps) {
    const state = useProgramStore();
    const now = useNow();
    const wanted = query.trim().toLowerCase();
    const found = (state.status === "ready" ? state.programs : [])
        .map((program) => ({ program, title: programTitle(program.text) }))
        .filter(({ title }) => title.toLowerCase().includes(wanted));
    return (
        <>
            <View role="status">
                {found.length === 0 && (
                    <Text className="px-4 pb-3 pt-1.5 text-body-sm text-muted-foreground">
                        No program has “{query.trim()}” in its title.
                    </Text>
                )}
            </View>
            {found.length > 0 && (
                <ScrollView
                    role="list"
                    aria-label="Programs on this device"
                    className="max-h-80"
                    contentContainerClassName="gap-0.5 px-1.5 pb-1.5"
                >
                    {found.map(({ program, title }) => (
                        <View key={program.id} role="listitem">
                            <PickerRow
                                icon={Check}
                                label={title}
                                description={saveLabel(program.save, now)}
                                selected={program.id === current.id}
                                onPress={() => {
                                    onPick(program);
                                }}
                            />
                        </View>
                    ))}
                </ScrollView>
            )}
        </>
    );
}

interface PickerRowProps {
    icon: LucideIcon;
    label: string;
    description?: string;
    selected?: boolean;
    onPress: () => void;
}

function PickerRow({ icon, label, description, selected, onPress }: PickerRowProps) {
    return (
        <Pressable
            role="button"
            aria-current={selected ? "true" : undefined}
            onPress={onPress}
            className={`min-h-9 flex-row items-center gap-2.5 rounded-md px-2.5 py-2 transition-colors hover:bg-muted active:bg-border web:-outline-offset-2 web:outline-ring web:focus-visible:outline web:focus-visible:outline-2 ${selected ? "bg-muted" : ""}`}
        >
            <Icon as={icon} className={selected === false ? "opacity-0" : ""} />
            <View className="flex-1">
                <Text numberOfLines={1} className="text-label">
                    {label}
                </Text>
                {description && (
                    <Text className="text-body-sm text-muted-foreground">{description}</Text>
                )}
            </View>
        </Pressable>
    );
}
