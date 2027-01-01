import { TabList, Tabs, TabTrigger } from "expo-router/ui";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { BottomBar, BottomBarItem, FrostBackdrop, Sidebar, SidebarItem } from "@loadstone/ui";
import { startExerciseStore } from "../../exercises/device-exercise-store";
import { startProgramStore } from "../../programs/device-program-store";
import { Screens, tabsOptions } from "../../shell/screens";
import { sections } from "../../shell/sections";
import { ThemeSidebarItem } from "../../theme/theme-button";

export default function ShellLayout() {
    const [collapsed, setCollapsed] = useState(true);
    useEffect(startProgramStore, []);
    useEffect(startExerciseStore, []);
    return (
        <Tabs asChild options={tabsOptions}>
            <View className="flex-1 bg-card px-safe md:flex-row">
                <Sidebar
                    aria-label="Sections"
                    collapsed={collapsed}
                    onCollapsedChange={setCollapsed}
                    footer={<ThemeSidebarItem collapsed={collapsed} />}
                    className="my-safe hidden md:flex"
                >
                    {sections.map(({ name, label, icon }) => (
                        <TabTrigger key={name} name={name} asChild>
                            <SidebarItem icon={icon} label={label} collapsed={collapsed} />
                        </TabTrigger>
                    ))}
                </Sidebar>
                {/* This only tells the router which routes are tabs. */}
                <TabList asChild>
                    <View className="hidden">
                        {sections.map(({ name, href }) => (
                            <TabTrigger key={name} name={name} href={href} />
                        ))}
                    </View>
                </TabList>
                <FrostBackdrop
                    className="flex-1"
                    over={
                        <BottomBar
                            aria-label="Sections"
                            className="absolute inset-x-0 bottom-0 pb-safe md:hidden"
                        >
                            {sections.map(({ name, label, icon }) => (
                                <TabTrigger key={name} name={name} asChild>
                                    <BottomBarItem icon={icon} label={label} />
                                </TabTrigger>
                            ))}
                        </BottomBar>
                    }
                >
                    <Screens className="flex-1" />
                </FrostBackdrop>
            </View>
        </Tabs>
    );
}
