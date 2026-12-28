import { Title } from "@loadstone/ui";
import { StyleSheet, View } from "react-native";

export default function HomeScreen() {
    return (
        <View style={styles.screen}>
            <Title>Loadstone</Title>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        alignItems: "center",
        flex: 1,
        justifyContent: "center",
    },
});
