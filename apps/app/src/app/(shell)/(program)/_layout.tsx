import { TabList, Tabs, TabTrigger } from "expo-router/ui";
import { View } from "react-native";
import { FrostBackdrop, SegmentedTabs } from "@loadstone/ui";
import { NoPrograms } from "../../../programs/components/no-programs";
import { ProgramGate } from "../../../programs/components/program-gate";
import type { Program } from "../../../programs/program-store";
import { PhoneHeader } from "../../../shell/phone-header";
import { ProgramBar } from "../../../shell/program-bar";
import { Screens, tabsOptions } from "../../../shell/screens";
import { useView } from "../../../shell/use-view";
import { views } from "../../../shell/views";

export default function ProgramLayout() {
    return (
        <ProgramGate>
            {([current]) => (current ? <ProgramViews program={current} /> : <NoPrograms />)}
        </ProgramGate>
    );
}

function ProgramViews({ program }: { program: Program }) {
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
                            <ProgramBar program={program} />
                            <PhoneHeader program={program}>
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
