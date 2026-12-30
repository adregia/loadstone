import { View } from "react-native";
import { cn } from "../utils/cn";
import { Text } from "./text";

const tones = {
    default: "text-foreground",
    muted: "text-muted-foreground",
    coral: "text-coral",
};

interface Column<Row> {
    header: string;
    flex: number;
    align?: "right";
    text: (row: Row) => string;
    tone?: (row: Row) => keyof typeof tones;
}

interface TableProps<Row> {
    "aria-label": string;
    columns: readonly Column<Row>[];
    rows: readonly Row[];
    rowKey: (row: Row) => string;
}

export function Table<Row>({ "aria-label": label, columns, rows, rowKey }: TableProps<Row>) {
    return (
        <View
            role="table"
            aria-label={label}
            className="overflow-hidden rounded-md border border-border"
        >
            <View
                role="row"
                className={cn("flex-row bg-muted", rows.length > 0 && "border-b border-border")}
            >
                {columns.map((column) => (
                    <View
                        key={column.header}
                        role="columnheader"
                        style={{ flex: column.flex }}
                        className={cn("py-2", column.align === "right" && "items-end")}
                    >
                        <Text
                            className={cn(
                                "px-3 text-table-header text-muted-foreground",
                                column.align === "right" && "text-right",
                            )}
                        >
                            {column.header}
                        </Text>
                    </View>
                ))}
            </View>
            {rows.map((row, index) => (
                <View
                    key={rowKey(row)}
                    role="row"
                    className={cn("min-h-8 flex-row", index > 0 && "border-t border-border")}
                >
                    {columns.map((column) => {
                        const tone = column.tone?.(row) ?? "default";
                        return (
                            <View
                                key={column.header}
                                role="cell"
                                style={{ flex: column.flex }}
                                className={cn(
                                    "justify-center py-1.5",
                                    column.align === "right" && "items-end",
                                )}
                            >
                                <Text
                                    className={cn(
                                        "px-3 text-body-sm font-medium",
                                        tones[tone],
                                        column.align === "right" && "text-right",
                                    )}
                                >
                                    {column.text(row)}
                                </Text>
                            </View>
                        );
                    })}
                </View>
            ))}
        </View>
    );
}
