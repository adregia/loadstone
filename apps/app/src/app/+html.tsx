import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import type { ReactNode } from "react";
import { showThemeBeforePaint } from "../theme/theme";

export default function Html({ children }: { children: ReactNode }) {
    const { bodyAttributes, bodyNodes, headNodes, htmlAttributes } = useServerDocumentContext();
    return (
        <html lang="en" {...htmlAttributes}>
            <head>
                <meta charSet="utf-8" />
                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1, shrink-to-fit=no"
                />
                <script>{`{${showThemeBeforePaint}}`}</script>
                <ScrollViewStyleReset />
                {headNodes}
            </head>
            <body {...bodyAttributes}>
                {children}
                {bodyNodes}
            </body>
        </html>
    );
}
