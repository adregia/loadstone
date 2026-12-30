import Calendar from "lucide-react-native/icons/calendar";
import CircleCheck from "lucide-react-native/icons/circle-check";
import Download from "lucide-react-native/icons/download";
import FileText from "lucide-react-native/icons/file-text";
import Link2 from "lucide-react-native/icons/link-2";
import Plus from "lucide-react-native/icons/plus";
import RefreshCw from "lucide-react-native/icons/refresh-cw";
import Users from "lucide-react-native/icons/users";
import { type ReactNode, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    Badge,
    BottomBar,
    BottomBarItem,
    BrandMark,
    Button,
    Card,
    CardHeader,
    Dialog,
    DropdownMenu,
    Frost,
    FrostBackdrop,
    Icon,
    IconButton,
    Input,
    Popover,
    RadioCards,
    SegmentedTabs,
    Sidebar,
    SidebarItem,
    Table,
    Text,
} from "@loadstone/ui";
import { ThemeButton, ThemeSidebarItem } from "../theme/theme-button";

export default function StyleGuideScreen() {
    const insets = useSafeAreaInsets();
    return (
        <ScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ paddingBottom: insets.bottom, paddingTop: insets.top }}
        >
            <View className="mx-auto w-full max-w-[1280px] gap-10 p-6">
                <View className="flex-row items-center justify-between">
                    <Text role="heading" aria-level={1} className="text-brand-wordmark">
                        Loadstone
                    </Text>
                    <ThemeButton />
                </View>
                <Colors />
                <Typography />
                <Geometry />
                <Specimens />
                <States />
                <Shell />
            </View>
        </ScrollView>
    );
}

function Section({
    label,
    title,
    children,
}: {
    label: string;
    title: string;
    children: ReactNode;
}) {
    return (
        <View className="gap-4">
            <View className="gap-1.5">
                <Text className="text-overline uppercase text-muted-foreground">{label}</Text>
                <Text role="heading" aria-level={2} className="text-headline-md">
                    {title}
                </Text>
            </View>
            {children}
        </View>
    );
}

function Caption({ children }: { children: string }) {
    return <Text className="text-caption text-muted-foreground">{children}</Text>;
}

const swatches = [
    ["background", "bg-background"],
    ["card", "bg-card"],
    ["surface-low", "bg-surface-low"],
    ["control", "bg-control"],
    ["muted", "bg-muted"],
    ["selected", "bg-selected"],
    ["border", "bg-border"],
    ["ring", "bg-ring"],
    ["foreground", "bg-foreground"],
    ["muted-foreground", "bg-muted-foreground"],
    ["primary", "bg-primary"],
    ["primary-foreground", "bg-primary-foreground"],
    ["teal", "bg-teal"],
    ["teal-foreground", "bg-teal-foreground"],
    ["teal-soft", "bg-teal-soft"],
    ["teal-soft-foreground", "bg-teal-soft-foreground"],
    ["coral", "bg-coral"],
    ["coral-soft", "bg-coral-soft"],
    ["coral-soft-foreground", "bg-coral-soft-foreground"],
    ["success", "bg-success"],
    ["error", "bg-error"],
    ["scrim", "bg-scrim"],
    ["brand", "bg-brand"],
] as const;

function Colors() {
    return (
        <Section label="02 · Color tokens" title="Semantic & Surface Palette">
            <View className="flex-row flex-wrap gap-3">
                {swatches.map(([name, fill]) => (
                    <View key={name} className="w-40 gap-1">
                        <View className={`h-14 rounded-md border border-border ${fill}`} />
                        <Caption>{name}</Caption>
                    </View>
                ))}
            </View>
        </Section>
    );
}

const typeSamples = [
    ["brand-wordmark", "Loadstone", "text-brand-wordmark"],
    ["brand-wordmark-sm", "Loadstone", "text-brand-wordmark-sm"],
    ["display-lg", "Four-Day Strength", "text-display-lg"],
    ["headline-lg", "Week 1: Accumulation", "text-headline-lg"],
    ["headline-md", "Type Hierarchy", "text-headline-md"],
    ["title-lg", "Day 1: Lower Primary", "text-title-lg"],
    ["title-md", "Back Squat", "text-title-md"],
    ["body-md", "Control eccentric for 3 seconds; pause on chest.", "text-body-md"],
    ["body-sm", "// Competition stance, 3s eccentric", "text-body-sm"],
    ["label", "Sync Program", "text-label"],
    ["table-header", "Set Group", "text-table-header"],
    ["code-md", "3x5 140kg @8.5 · lp(+2.5kg)", "text-code-md"],
    ["code-sm", "four-day-strength.wkl", "text-code-sm"],
    ["caption", "Input Field & Segmented Tabs", "text-caption"],
    ["overline", "05 · Component kit", "text-overline uppercase"],
    ["font-medium", "DM Sans 500", "font-medium"],
    ["font-semibold", "DM Sans 600", "font-semibold"],
    ["font-bold", "DM Sans 700", "font-bold"],
] as const;

function Typography() {
    return (
        <Section label="03 · Typography" title="Type Hierarchy">
            <Card className="gap-4">
                {typeSamples.map(([name, sample, style]) => (
                    <View key={name} className="gap-1 md:flex-row md:items-center">
                        <View className="md:w-80">
                            <Caption>{name}</Caption>
                        </View>
                        <Text className={style}>{sample}</Text>
                    </View>
                ))}
            </Card>
        </Section>
    );
}

const radii = [
    ["sm · 4px", "rounded-sm"],
    ["def · 6px", "rounded"],
    ["md · 8px", "rounded-md"],
    ["lg · 12px", "rounded-lg"],
    ["xl · 16px", "rounded-xl"],
    ["full", "rounded-full"],
] as const;

const spacings = [
    ["1 · 4px", "w-1"],
    ["2 · 8px", "w-2"],
    ["3 · 12px", "w-3"],
    ["4 · 16px", "w-4"],
    ["6 · 24px", "w-6"],
    ["8 · 32px", "w-8"],
] as const;

const icons = [
    [FileText, "text-foreground"],
    [Users, "text-muted-foreground"],
    [Calendar, "text-teal"],
    [Link2, "text-coral"],
    [CircleCheck, "text-success"],
    [Download, "text-error"],
] as const;

function Geometry() {
    return (
        <Section label="04 · Geometry & surfaces" title="Corner Radius, Spacing & Icons">
            <View className="gap-4 md:flex-row">
                <Card className="gap-3 md:flex-1">
                    <Text className="font-semibold">Corner Radius Scale</Text>
                    <View className="flex-row flex-wrap gap-2.5">
                        {radii.map(([name, radius]) => (
                            <View
                                key={name}
                                className={`w-28 items-center border border-border bg-muted p-2.5 ${radius}`}
                            >
                                <Text className="text-caption">{name}</Text>
                            </View>
                        ))}
                    </View>
                </Card>
                <Card className="gap-2 md:flex-1">
                    <Text className="font-semibold">Spacing Scale (4px Base)</Text>
                    {spacings.map(([name, width]) => (
                        <View key={name} className="flex-row items-center gap-3">
                            <View className="w-24">
                                <Caption>{name}</Caption>
                            </View>
                            <View className={`h-2 rounded-full bg-primary ${width}`} />
                        </View>
                    ))}
                </Card>
                <Card className="gap-3 md:flex-1">
                    <Text className="font-semibold">Lucide Icons (1.75px Stroke)</Text>
                    <View className="flex-row gap-4">
                        {icons.map(([icon, ink]) => (
                            <Icon key={ink} as={icon} className={ink} />
                        ))}
                    </View>
                    <View className="flex-row gap-4">
                        {icons.map(([icon, ink]) => (
                            <Icon key={ink} as={icon} className={`size-6 ${ink}`} />
                        ))}
                    </View>
                </Card>
            </View>
        </Section>
    );
}

const views = [
    { value: "builder", label: "Builder" },
    { value: "table", label: "Table" },
    { value: "wkl", label: ".wkl", code: true },
] as const;

const setGroups = [
    { name: "Warmup", load: "100kg", reps: "1x5", target: "@5", warmup: true },
    { name: "Top Work", load: "140kg", reps: "3x5", target: "@8.5", warmup: false },
];

type SetGroup = (typeof setGroups)[number];

function Specimens() {
    const [view, setView] = useState<(typeof views)[number]["value"]>("builder");
    return (
        <Section label="05 · Component kit" title="shadcn/ui Primitives">
            <View className="gap-4 md:flex-row">
                <Card testID="controls-specimen" className="gap-5 md:flex-1">
                    <View className="gap-2">
                        <Caption>Buttons & Badges</Caption>
                        <View className="flex-row flex-wrap items-center gap-2">
                            <Button>Sync Program</Button>
                            <Button variant="outline">Export .wkl</Button>
                            <Button variant="ghost">Ghost</Button>
                            <Badge variant="teal">lp +2.5kg</Badge>
                            <Badge variant="coral">@8.5 RPE</Badge>
                        </View>
                    </View>
                    <View className="gap-2">
                        <Caption>Input Field & Segmented Tabs</Caption>
                        <View className="gap-3 md:flex-row md:items-center">
                            <View className="md:flex-1">
                                <Input aria-label="Set" defaultValue="Back Squat 3x5 140kg @8" />
                            </View>
                            <View className="md:flex-1">
                                <SegmentedTabs
                                    aria-label="View"
                                    items={views}
                                    value={view}
                                    onValueChange={setView}
                                />
                            </View>
                        </View>
                    </View>
                </Card>
                <Card testID="table-specimen" className="gap-3 md:flex-1">
                    <CardHeader
                        title="Back Squat"
                        description="// Competition stance, 3s eccentric"
                        badge={<Badge variant="code">lp(+2.5kg)</Badge>}
                    />
                    <Table<SetGroup>
                        aria-label="Back Squat set groups"
                        rows={setGroups}
                        rowKey={(group) => group.name}
                        columns={[
                            {
                                header: "Set Group",
                                flex: 184,
                                text: (group) => group.name,
                                tone: (group) => (group.warmup ? "muted" : "default"),
                            },
                            {
                                header: "Load",
                                flex: 129,
                                align: "right",
                                text: (group) => group.load,
                            },
                            {
                                header: "Reps",
                                flex: 116,
                                align: "right",
                                text: (group) => group.reps,
                            },
                            {
                                header: "Target",
                                flex: 135,
                                align: "right",
                                text: (group) => group.target,
                                tone: (group) => (group.warmup ? "muted" : "coral"),
                            },
                        ]}
                    />
                </Card>
            </View>
        </Section>
    );
}

const halves = [
    { value: "on", label: "Available" },
    { value: "off", label: "Disabled", disabled: true },
] as const;

const buttonVariants = ["primary", "teal", "outline", "destructive", "ghost"] as const;

const cards = [
    { value: "first", label: "First choice", description: "What it means" },
    { value: "second", label: "Second choice", description: "What it means" },
] as const;

function States() {
    const [card, setCard] = useState<(typeof cards)[number]["value"]>("first");
    return (
        <Section label="06 · Component states" title="Icons, Placeholders & Disabled">
            <Card className="gap-4">
                {buttonVariants.map((variant) => (
                    <View key={variant} className="flex-row flex-wrap items-center gap-2">
                        <Button variant={variant}>{variant}</Button>
                        <Button variant={variant} icon={variant === "teal" ? Plus : RefreshCw}>
                            With icon
                        </Button>
                        <Button collapsed variant={variant} icon={RefreshCw}>
                            Collapsed
                        </Button>
                        <Button variant={variant} disabled>
                            Disabled
                        </Button>
                    </View>
                ))}
                <View className="gap-3 md:flex-row">
                    <View className="md:flex-1">
                        <Input aria-label="Empty input" placeholder="Back Squat 3x5 140kg @8" />
                    </View>
                    <View className="md:flex-1">
                        <Input
                            aria-label="Disabled input"
                            defaultValue="Back Squat 3x5 140kg @8"
                            editable={false}
                        />
                    </View>
                </View>
                <RadioCards
                    aria-label="Radio cards"
                    items={cards}
                    value={card}
                    onValueChange={setCard}
                />
                <View className="gap-3 md:flex-row">
                    <View className="md:flex-1">
                        <Input
                            code
                            multiline
                            aria-label="Multiline input"
                            defaultValue={"# Week 1\n## Day 1\nBack Squat / 3x5 @8 / 140kg"}
                        />
                    </View>
                    <View className="md:flex-1">
                        <SegmentedTabs
                            aria-label="Tabs with one disabled"
                            equalWidths
                            items={halves}
                            value="on"
                            onValueChange={() => undefined}
                        />
                    </View>
                </View>
            </Card>
        </Section>
    );
}

function DialogSpecimen() {
    const [open, setOpen] = useState(false);
    return (
        <Dialog
            closeLabel="Close"
            title="Dialog"
            description="A panel that takes over the screen until it’s closed."
            trigger={<Button variant="outline">Dialog</Button>}
            open={open}
            onOpenChange={setOpen}
        >
            <View className="border-t border-border px-5 py-3">
                <Text className="text-body-sm">
                    Any content goes here, and scrolls if it’s long.
                </Text>
            </View>
        </Dialog>
    );
}

const places = [
    { value: "programs", label: "Programs", icon: FileText, description: "Written in Workload" },
    { value: "schedule", label: "Schedule", icon: Calendar, description: "Planned workouts" },
] as const;

function Shell() {
    const [collapsed, setCollapsed] = useState(false);
    const [place, setPlace] = useState<(typeof places)[number]["value"]>("programs");
    const { label: placeLabel } = places.find(({ value }) => value === place) ?? places[0];
    const items = places.map(({ value, label, icon }) => ({
        key: value,
        label,
        icon,
        isFocused: value === place,
        onPress: () => {
            setPlace(value);
        },
    }));
    return (
        <Section label="07 · App shell" title="Navigation, Menus, Dialogs & Brand Mark">
            <View className="gap-4 md:flex-row">
                <Card className="gap-3 md:flex-1">
                    <Caption>Sidebar</Caption>
                    <View className="h-80 flex-row">
                        <Sidebar
                            aria-label="Sidebar specimen"
                            collapsed={collapsed}
                            onCollapsedChange={setCollapsed}
                            footer={<ThemeSidebarItem collapsed={collapsed} />}
                        >
                            {items.map(({ key, ...item }) => (
                                <SidebarItem key={key} collapsed={collapsed} {...item} />
                            ))}
                        </Sidebar>
                    </View>
                </Card>
                <Card className="gap-5 md:flex-1">
                    <View className="gap-2">
                        <Caption>Bottom Bar</Caption>
                        <BottomBar aria-label="Bottom bar specimen">
                            {items.map(({ key, ...item }) => (
                                <BottomBarItem key={key} {...item} />
                            ))}
                        </BottomBar>
                    </View>
                    <View className="gap-2">
                        <Caption>Dropdown Menu</Caption>
                        <View className="flex-row">
                            <DropdownMenu
                                aria-label={`Section: ${placeLabel}`}
                                title="Section"
                                items={places}
                                value={place}
                                onValueChange={setPlace}
                                trigger={() => <Text className="text-label">Choose a section</Text>}
                            />
                        </View>
                    </View>
                    <View className="gap-2">
                        <Caption>Popover & Dialog</Caption>
                        <View className="flex-row items-center gap-3">
                            <Popover
                                aria-label="Show the popover"
                                panelLabel="Popover specimen"
                                trigger={<Text className="text-label">Popover</Text>}
                            >
                                {(close) => (
                                    <View className="gap-3 p-4">
                                        <Text className="text-body-sm">
                                            A panel of any content beside its trigger.
                                        </Text>
                                        <Button variant="outline" onPress={close}>
                                            Close
                                        </Button>
                                    </View>
                                )}
                            </Popover>
                            <DialogSpecimen />
                        </View>
                    </View>
                    <View className="gap-2">
                        <Caption>Brand Mark & Icon Buttons</Caption>
                        <View className="flex-row items-center gap-3">
                            <BrandMark />
                            <BrandMark className="size-8" />
                            <IconButton aria-label="Refresh" icon={RefreshCw} />
                            <IconButton aria-label="Add" icon={Plus} variant="sm" />
                            <IconButton
                                aria-label="Refresh quietly"
                                icon={RefreshCw}
                                variant="ghost"
                            />
                        </View>
                    </View>
                    <View className="gap-2">
                        <Caption>Frosted Surface</Caption>
                        <FrostBackdrop
                            className="h-24 overflow-hidden rounded-lg"
                            over={
                                <Frost surface="popover" className="absolute inset-x-4 top-4 p-3">
                                    <Text className="text-body-sm">
                                        Bars, the sidebar, and menus blur what’s behind them.
                                    </Text>
                                </Frost>
                            }
                        >
                            <View className="flex-1 flex-row">
                                <View className="flex-1 bg-teal" />
                                <View className="flex-1 bg-coral" />
                                <View className="flex-1 bg-primary" />
                            </View>
                        </FrostBackdrop>
                    </View>
                    <View className="gap-2">
                        <Caption>Segmented Tabs for Phones</Caption>
                        <SegmentedTabs
                            aria-label="Section"
                            size="md"
                            items={places}
                            value={place}
                            onValueChange={setPlace}
                        />
                    </View>
                </Card>
            </View>
        </Section>
    );
}
