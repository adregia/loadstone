import type { ReactNode } from "react";
import { Text } from "react-native";

export function Title({ children }: { children: ReactNode }) {
    return <Text role="heading">{children}</Text>;
}
