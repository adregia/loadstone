import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronUp from "lucide-react-native/icons/chevron-up";
import ChevronsUpDown from "lucide-react-native/icons/chevrons-up-down";
import FileText from "lucide-react-native/icons/file-text";
import Share from "lucide-react-native/icons/share";
import Trash2 from "lucide-react-native/icons/trash-2";
import { View } from "react-native";
import { Button, DropdownMenu, Frost, Icon, Text } from "@loadstone/ui";
import { DeleteDialog } from "../programs/components/delete-dialog";
import { ProgramSwitcher } from "../programs/components/program-switcher";
import { SaveIndicator } from "../programs/components/save-indicator";
import { ShareDialog } from "../programs/components/share-dialog";
import type { Program } from "../programs/program-store";
import { programTitle } from "../programs/program-text";
import { useView } from "./use-view";
import { views } from "./views";

export function ProgramBar({ program }: { program: Program }) {
    return (
        <Frost className="absolute inset-x-0 top-0 hidden pt-safe shadow-xs md:flex">
            <View className="h-program-bar">
                <View className="h-14 w-full max-w-[1280px] flex-row items-center justify-between gap-4 px-6">
                    <ProgramSwitcher program={program} variant="outline">
                        <Icon as={FileText} />
                        <Text numberOfLines={1} className="max-w-96 shrink text-label">
                            {programTitle(program.text)}
                        </Text>
                        <Icon as={ChevronsUpDown} className="text-muted-foreground" />
                    </ProgramSwitcher>
                    <View className="flex-row gap-2">
                        <ShareDialog
                            program={program}
                            trigger={
                                <Button collapsed variant="outline" icon={Share}>
                                    Share
                                </Button>
                            }
                        />
                        <DeleteDialog
                            program={program}
                            trigger={
                                <Button collapsed variant="outline" icon={Trash2}>
                                    Delete
                                </Button>
                            }
                        />
                    </View>
                </View>
                <View className="flex-1 justify-center border-y border-border/80 bg-muted/75 dark:bg-background/75">
                    <View className="w-full max-w-[1280px] flex-row items-center justify-between gap-4 px-6">
                        <ViewMenu />
                        <SaveIndicator save={program.save} />
                    </View>
                </View>
            </View>
        </Frost>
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
