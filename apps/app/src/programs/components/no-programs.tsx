import Plus from "lucide-react-native/icons/plus";
import { useState } from "react";
import { View } from "react-native";
import { Button, Text } from "@loadstone/ui";
import { SectionScreen } from "../../shell/section-screen";
import { NewProgramDialog } from "./new-program-dialog";

export function NoPrograms() {
    const [open, setOpen] = useState(true);
    return (
        <SectionScreen title="No programs yet">
            <Text className="text-muted-foreground">
                Programs you create or import are kept on this device.
            </Text>
            <View className="flex-row">
                <NewProgramDialog
                    open={open}
                    onOpenChange={setOpen}
                    trigger={<Button icon={Plus}>New program</Button>}
                />
            </View>
        </SectionScreen>
    );
}
