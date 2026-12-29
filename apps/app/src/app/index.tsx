import { View } from "react-native";
import { Text } from "@loadstone/ui";

export default function HomeScreen() {
    return (
        <View className="flex-1 items-center justify-center bg-background">
            <Text role="heading" className="text-brand-wordmark">
                Loadstone
            </Text>
        </View>
    );
}
