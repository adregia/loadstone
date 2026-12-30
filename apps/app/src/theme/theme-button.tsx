import Moon from "lucide-react-native/icons/moon";
import Sun from "lucide-react-native/icons/sun";
import { IconButton, SidebarItem } from "@loadstone/ui";
import { toggleTheme } from "./theme";

const label = "Switch between dark mode and light mode";

export function ThemeButton() {
    return <IconButton icon={Moon} darkIcon={Sun} aria-label={label} onPress={toggleTheme} />;
}

export function ThemeSidebarItem({ collapsed }: { collapsed: boolean }) {
    return (
        <SidebarItem
            icon={Moon}
            label="Dark mode"
            dark={{ icon: Sun, label: "Light mode" }}
            aria-label={label}
            collapsed={collapsed}
            onPress={toggleTheme}
        />
    );
}
