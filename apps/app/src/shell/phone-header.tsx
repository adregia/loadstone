import ChevronsUpDown from "lucide-react-native/icons/chevrons-up-down";
import Share from "lucide-react-native/icons/share";
import Trash2 from "lucide-react-native/icons/trash-2";
import type { ReactNode } from "react";
import { View } from "react-native";
import { BrandMark, Frost, Icon, IconButton, Text } from "@loadstone/ui";
import { DeleteDialog } from "../programs/components/delete-dialog";
import { ProgramSwitcher } from "../programs/components/program-switcher";
import { NotSavedAlert } from "../programs/components/save-indicator";
import { ShareDialog } from "../programs/components/share-dialog";
import type { Program } from "../programs/program-store";
import { programTitle } from "../programs/program-text";
import { ThemeButton } from "../theme/theme-button";

interface PhoneHeaderProps {
    program?: Program;
    children?: ReactNode;
}

export function PhoneHeader({ program, children }: PhoneHeaderProps) {
    const height = children ? "h-phone-header-tabs" : "h-phone-header";
    return (
        <Frost className="absolute inset-x-0 top-0 pt-safe shadow-xs md:hidden">
            <View className={`justify-center gap-2.5 border-b border-border/80 px-4 ${height}`}>
                <View className="flex-row items-center justify-between gap-2.5">
                    {program ? (
                        <ProgramSwitcher program={program} variant="plain">
                            <Brand>
                                <View className="flex-row items-center gap-1">
                                    <Text
                                        numberOfLines={1}
                                        className="shrink text-body-sm text-muted-foreground"
                                    >
                                        {programTitle(program.text)}
                                    </Text>
                                    <Icon as={ChevronsUpDown} className="text-muted-foreground" />
                                </View>
                            </Brand>
                        </ProgramSwitcher>
                    ) : (
                        <View className="shrink flex-row items-center gap-2.5">
                            <Brand />
                        </View>
                    )}
                    <View className="flex-row items-center gap-2">
                        {program && (
                            <>
                                <NotSavedAlert save={program.save} />
                                <ShareDialog
                                    program={program}
                                    trigger={<IconButton icon={Share} aria-label="Share" />}
                                />
                                <DeleteDialog
                                    program={program}
                                    trigger={<IconButton icon={Trash2} aria-label="Delete" />}
                                />
                            </>
                        )}
                        <ThemeButton />
                    </View>
                </View>
                {children}
            </View>
        </Frost>
    );
}

function Brand({ children }: { children?: ReactNode }) {
    return (
        <>
            <BrandMark className="size-8" />
            <View className="shrink">
                <Text className="text-brand-wordmark-sm">Loadstone</Text>
                {children}
            </View>
        </>
    );
}
