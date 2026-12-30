import { View } from "react-native";
import { Text } from "@loadstone/ui";

interface ErrorMessageProps {
    message: string | undefined;
}

/**
 * Keep this mounted even without a message, so that screen readers notice when one appears. Until
 * then it's out of the layout, where it would add a gap.
 */
export function ErrorMessage({ message }: ErrorMessageProps) {
    return (
        <View role="alert" className={message ? "" : "absolute"}>
            {message && <Text className="text-body-sm text-error">{message}</Text>}
        </View>
    );
}
