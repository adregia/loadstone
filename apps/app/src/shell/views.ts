import type { Href } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import Calendar from "lucide-react-native/icons/calendar";
import CodeXml from "lucide-react-native/icons/code-xml";
import LayoutList from "lucide-react-native/icons/layout-list";
import Table2 from "lucide-react-native/icons/table-2";

interface View {
    name: string;
    href: Href;
    label: string;
    shortLabel: string;
    shortLabelInCode?: boolean;
    description: string;
    icon: LucideIcon;
}

export const views: readonly [View, ...View[]] = [
    {
        name: "builder",
        href: "/",
        label: "Classic Builder",
        shortLabel: "Builder",
        description: "Structured exercise cards",
        icon: LayoutList,
    },
    {
        name: "table",
        href: "/table",
        label: "Table",
        shortLabel: "Table",
        description: "Spreadsheet-style grid",
        icon: Table2,
    },
    {
        name: "calendar",
        href: "/calendar",
        label: "Calendar",
        shortLabel: "Calendar",
        description: "Monthly training schedule",
        icon: Calendar,
    },
    {
        name: "wkl",
        href: "/wkl",
        label: ".wkl Spec",
        shortLabel: ".wkl",
        shortLabelInCode: true,
        description: "Direct Workload script editor",
        icon: CodeXml,
    },
];
