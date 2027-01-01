import { compareText } from "../format";
import { type Exercise, toNameKey } from "./exercise";

export function searchExercises(exercises: readonly Exercise[], query: string): Exercise[] {
    const wanted = toSearchText(query);
    return exercises
        .map((exercise) => ({ exercise, rank: rank(exercise, wanted) }))
        .filter(({ rank }) => rank !== noMatch)
        .sort((a, b) => a.rank - b.rank || compareText(a.exercise.name, b.exercise.name))
        .map(({ exercise }) => exercise);
}

const noMatch = -1;

function rank({ name, searchAliases }: Exercise, query: string): number {
    const text = toSearchText(name);
    return [
        text.startsWith(query),
        hasWordStarting(text, query),
        searchAliases.some((alias) => hasWordStarting(toSearchText(alias), query)),
        withoutSpaces(text).includes(withoutSpaces(query)),
    ].indexOf(true);
}

function hasWordStarting(text: string, query: string): boolean {
    return ` ${text}`.includes(` ${query}`);
}

function toSearchText(text: string): string {
    return toNameKey(text)
        .replace(/[\s-]+/g, " ")
        .trim();
}

function withoutSpaces(text: string): string {
    return text.replaceAll(" ", "");
}
