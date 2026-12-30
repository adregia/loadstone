import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronUp from "lucide-react-native/icons/chevron-up";
import ChevronsUpDown from "lucide-react-native/icons/chevrons-up-down";
import Download from "lucide-react-native/icons/download";
import File from "lucide-react-native/icons/file";
import { View } from "react-native";
import { Button, DropdownMenu, Frost, Icon, Text } from "@loadstone/ui";
import { placeholderProgram } from "./placeholder-program";
import { useView } from "./use-view";
import { views } from "./views";

export function ProgramBar() {
    return (
        <Frost className="absolute inset-x-0 top-0 hidden pt-safe shadow-xs md:flex">
            <View className="h-program-bar">
                <View className="h-14 w-full max-w-[1280px] flex-row items-center justify-between px-6">
                    <ProgramSwitcher />
                    <Button variant="outline" icon={Download} disabled>
                        Export .wkl
                    </Button>
                </View>
                <View className="flex-1 justify-center border-y border-border/80 bg-muted/75 dark:bg-background/75">
                    <View className="w-full max-w-[1280px] flex-row px-6">
                        <ViewMenu />
                    </View>
                </View>
            </View>
        </Frost>
    );
}

function ProgramSwitcher() {
    const { fileName } = placeholderProgram;
    return (
        <DropdownMenu
            aria-label={`Program: ${fileName}`}
            items={[{ value: fileName, label: fileName, icon: File, code: true }]}
            value={fileName}
            trigger={() => (
                <View className="flex-row items-center gap-2 px-1">
                    <Icon as={File} className="text-muted-foreground" />
                    <Text className="text-code-sm">{fileName}</Text>
                    <Icon as={ChevronsUpDown} className="text-muted-foreground" />
                </View>
            )}
        />
    );
}

const shown = "max-w-56 opacity-100";
const whenPointed =
    "group-hover:max-w-56 group-hover:opacity-100 web:group-focus-visible:max-w-56 web:group-focus-visible:opacity-100";

function ViewMenu() {
    const { view, switchView } = useView();
    return (
        <DropdownMenu
            aria-label={`View: ${view.label}`}
            title="Editor Paradigm"
            items={views.map(({ name, label, description, icon }) => ({
                value: name,
                label,
                description,
                icon,
            }))}
            value={view.name}
            onValueChange={switchView}
            trigger={(open) => (
                <>
                    <Icon as={view.icon} className="size-4" />
                    {/* A width can't shrink below its padding, so the row inside has the spacing. */}
                    <View
                        className={`overflow-hidden transition-[max-width,opacity] ${open ? shown : `max-w-0 opacity-0 ${whenPointed}`}`}
                    >
                        <View className="flex-row items-center gap-2 pl-2">
                            <Text className="shrink-0 text-label text-muted-foreground">View</Text>
                            <View className="h-3.5 w-px bg-border" />
                            <Text className="shrink-0 text-label">{view.label}</Text>
                            <Icon
                                as={open ? ChevronUp : ChevronDown}
                                className="text-muted-foreground"
                            />
                        </View>
                    </View>
                </>
            )}
        />
    );
}
