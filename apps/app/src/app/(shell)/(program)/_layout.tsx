import { TabList, Tabs, TabTrigger } from "expo-router/ui";
import { View } from "react-native";
import { FrostBackdrop, SegmentedTabs } from "@loadstone/ui";
import { PhoneHeader } from "../../../shell/phone-header";
import { placeholderProgram } from "../../../shell/placeholder-program";
import { ProgramBar } from "../../../shell/program-bar";
import { Screens, tabsOptions } from "../../../shell/screens";
import { useView } from "../../../shell/use-view";
import { views } from "../../../shell/views";

export default function ProgramLayout() {
    return (
        <Tabs asChild options={tabsOptions}>
            <View className="flex-1">
                {/* This only tells the router which routes are tabs. */}
                <TabList asChild>
                    <View className="hidden">
                        {views.map(({ name, href }) => (
                            <TabTrigger key={name} name={name} href={href} />
                        ))}
                    </View>
                </TabList>
                <FrostBackdrop
                    className="flex-1"
                    over={
                        <>
                            <ProgramBar />
                            <PhoneHeader fileName={placeholderProgram.fileName}>
                                <ViewTabs />
                            </PhoneHeader>
                        </>
                    }
                >
                    <Screens className="flex-1" />
                </FrostBackdrop>
            </View>
        </Tabs>
    );
}

function ViewTabs() {
    const { view, switchView } = useView();
    return (
        <SegmentedTabs
            aria-label="View"
            size="md"
            items={views.map(({ name, shortLabel, shortLabelInCode }) => ({
                value: name,
                label: shortLabel,
                code: shortLabelInCode,
            }))}
            value={view.name}
            onValueChange={switchView}
        />
    );
}
