import type { ReactNode } from "react";
import { View } from "react-native";
import { Button, Text } from "@loadstone/ui";
import { SectionScreen } from "../../shell/section-screen";
import { NewerDatabaseError } from "../../storage/database";
import { programStore, useProgramStore } from "../device-program-store";
import type { Programs } from "../program-store";

export function ProgramGate({ children }: { children: (programs: Programs) => ReactNode }) {
    const state = useProgramStore();
    switch (state.status) {
        case "opening":
            return (
                <SectionScreen>
                    <Text role="status" className="text-muted-foreground">
                        Opening your programs…
                    </Text>
                </SectionScreen>
            );
        case "failed":
            return (
                <SectionScreen title="Your programs didn’t open">
                    <Text role="alert" className="text-muted-foreground">
                        {state.error instanceof NewerDatabaseError
                            ? "A newer version of Loadstone saved them. Reload this page to get that version."
                            : "They may be open in another tab, and only one tab can use them at a time. Close any other Loadstone tabs, then try again."}
                    </Text>
                    <View className="flex-row">
                        <Button
                            onPress={() => {
                                void programStore.open();
                            }}
                        >
                            Try again
                        </Button>
                    </View>
                </SectionScreen>
            );
        case "ready":
            return children(state.programs);
    }
}
