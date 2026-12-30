import type { LucideIcon } from "lucide-react-native";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Copy from "lucide-react-native/icons/copy";
import Download from "lucide-react-native/icons/download";
import Info from "lucide-react-native/icons/info";
import Share from "lucide-react-native/icons/share";
import { type ReactElement, useState } from "react";
import { Pressable, View } from "react-native";
import { Dialog, Icon, SegmentedTabs, Text } from "@loadstone/ui";
import { formatFileSize } from "../../format";
import { programStore } from "../device-program-store";
import { downloadFile } from "../files";
import type { Program } from "../program-store";
import { programFile } from "../program-text";

interface ShareDialogProps {
    program: Program;
    trigger: ReactElement;
}

export function ShareDialog({ program, trigger }: ShareDialogProps) {
    const [open, setOpen] = useState(false);
    const file = programFile(program.text);
    return (
        <Dialog
            closeLabel="Close"
            title="Share program"
            description={
                <>
                    <Text className="text-code-sm text-muted-foreground">{file.name}</Text>
                    {` · ${formatFileSize(file.size)}`}
                </>
            }
            trigger={trigger}
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (next) void programStore.flush();
            }}
        >
            <VersionChoice />
            <SendOption file={file} />
            <ShareOption
                icon={Download}
                title="Save as a file"
                description={file.name}
                onPress={() => {
                    downloadFile(file);
                }}
            />
            <CopyOption text={program.text} />
            <TrainingRecordNote />
        </Dialog>
    );
}

const versions = [
    { value: "current", label: "Current" },
    // Needs the record of workouts (OVE-46).
    { value: "started", label: "As started", disabled: true },
] as const;

function VersionChoice() {
    const [version, setVersion] = useState<(typeof versions)[number]["value"]>("current");
    return (
        <View className="gap-2 px-5 pb-4">
            <Text className="text-label text-muted-foreground">Version</Text>
            <SegmentedTabs
                aria-label="Version"
                equalWidths
                items={versions}
                value={version}
                onValueChange={setVersion}
            />
            <Text className="text-body-sm text-muted-foreground">
                Current is the program as it is now. As started will be available once you’ve logged
                a workout.
            </Text>
        </View>
    );
}

function SendOption({ file }: { file: File }) {
    const [failed, setFailed] = useState(false);
    const [supported] = useState(
        // Browsers without the API don't have the method, whatever the types say.
        () => "canShare" in navigator && navigator.canShare({ files: [file] }),
    );
    async function send() {
        setFailed(false);
        try {
            await navigator.share({ files: [file] });
        } catch (error) {
            const cancelled = error instanceof DOMException && error.name === "AbortError";
            setFailed(!cancelled);
        }
    }
    return (
        <ShareOption
            icon={Share}
            title="Send with another app"
            description={
                supported ? "Opens the system share sheet" : "This browser can’t send .wkl files"
            }
            error={
                failed
                    ? "This browser didn’t send the file. Save it, then send it yourself."
                    : undefined
            }
            disabled={!supported}
            onPress={() => void send()}
        />
    );
}

function CopyOption({ text }: { text: string }) {
    const [result, setResult] = useState<"copied" | "failed">();
    async function copy() {
        try {
            await navigator.clipboard.writeText(text);
            setResult("copied");
        } catch {
            setResult("failed");
        }
    }
    return (
        <ShareOption
            icon={Copy}
            title="Copy as text"
            description={
                result === "copied"
                    ? "Copied to the clipboard"
                    : "Paste it into a message, a note, or another editor"
            }
            error={
                result === "failed"
                    ? "This browser didn’t copy it. Save it as a file instead."
                    : undefined
            }
            onPress={() => void copy()}
        />
    );
}

interface ShareOptionProps {
    icon: LucideIcon;
    title: string;
    description: string;
    error?: string;
    disabled?: boolean;
    onPress: () => void;
}

function ShareOption({ icon, title, description, error, disabled, onPress }: ShareOptionProps) {
    const dimmed = disabled ? "opacity-50" : "";
    return (
        <Pressable
            role="button"
            disabled={disabled}
            onPress={onPress}
            className={`flex-row items-center gap-3 border-t border-border px-5 py-3 transition-colors hover:bg-muted active:bg-border web:-outline-offset-2 web:outline-ring web:focus-visible:outline web:focus-visible:outline-2 ${disabled ? "web:pointer-events-none" : ""}`}
        >
            <View className={`size-9 items-center justify-center rounded-md bg-muted ${dimmed}`}>
                <Icon as={icon} className="size-4" />
            </View>
            <View className="flex-1">
                <Text className={`font-medium ${dimmed}`}>{title}</Text>
                <View role="status">
                    <Text
                        className={`text-body-sm ${error ? "text-error" : "text-muted-foreground"}`}
                    >
                        {error ?? description}
                    </Text>
                </View>
            </View>
            <Icon as={ChevronRight} className={`text-muted-foreground ${dimmed}`} />
        </Pressable>
    );
}

function TrainingRecordNote() {
    return (
        <View className="flex-row gap-2.5 border-t border-border bg-surface-low px-5 py-3.5">
            <Icon as={Info} className="mt-px text-muted-foreground" />
            <View className="flex-1 items-start gap-1.5">
                <Text className="text-body-sm text-muted-foreground">
                    A .wkl file only represents the program. Your schedule, logged workouts, and
                    notes are stored in your training record.
                </Text>
                {/* Needs the record of workouts (OVE-46). */}
                <Pressable role="button" disabled className="opacity-50 web:pointer-events-none">
                    <Text className="text-label text-teal">Export training record (.json)</Text>
                </Pressable>
            </View>
        </View>
    );
}
