import type { Href } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import Calendar from "lucide-react-native/icons/calendar";
import FileText from "lucide-react-native/icons/file-text";

interface Section {
    name: string;
    href: Href;
    label: string;
    icon: LucideIcon;
}

export const sections: readonly Section[] = [
    { name: "programs", href: "/", label: "Programs", icon: FileText },
    { name: "schedule", href: "/schedule", label: "Schedule", icon: Calendar },
];
