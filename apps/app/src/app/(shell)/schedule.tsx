import { FrostBackdrop } from "@loadstone/ui";
import { PhoneHeader } from "../../shell/phone-header";
import { PlaceholderScreen } from "../../shell/placeholder-screen";

export default function ScheduleScreen() {
    return (
        <FrostBackdrop className="flex-1" over={<PhoneHeader />}>
            <PlaceholderScreen title="Schedule" under="section" />
        </FrostBackdrop>
    );
}
