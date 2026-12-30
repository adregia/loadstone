import { useTabTrigger } from "expo-router/ui";
import { views } from "./views";

export function useView() {
    const { getTrigger, switchTab } = useTabTrigger({ name: views[0].name });
    return {
        view: views.find(({ name }) => getTrigger(name)?.isFocused) ?? views[0],
        switchView: (name: string) => {
            switchTab(name, {});
        },
    };
}
