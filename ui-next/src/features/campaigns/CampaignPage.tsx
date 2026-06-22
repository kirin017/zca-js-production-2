import { useState } from "react";
import type { CampaignGoalId } from "./campaignTypes";
import { GoalCards } from "./GoalCards";
import { InviteWorkbench } from "./workbenches/InviteWorkbench";
import { MessageWorkbench } from "./workbenches/MessageWorkbench";
import { PostWorkbench } from "./workbenches/PostWorkbench";
import { QueueWorkbench } from "./workbenches/QueueWorkbench";
import { SourceGroupsWorkbench } from "./workbenches/SourceGroupsWorkbench";

function renderWorkbench(goal: CampaignGoalId) {
    if (goal === "source-groups") return <SourceGroupsWorkbench />;
    if (goal === "invites") return <InviteWorkbench />;
    if (goal === "post") return <PostWorkbench />;
    if (goal === "messages") return <MessageWorkbench />;
    return <QueueWorkbench />;
}

export function CampaignPage() {
    const [activeGoal, setActiveGoal] = useState<CampaignGoalId>("source-groups");

    return (
        <div className="campaign-page">
            <header className="campaign-hero">
                <p className="eyebrow">Vận hành tăng trưởng</p>
                <h1>Chiến dịch</h1>
                <p>Chọn mục tiêu trước, sau đó làm việc trong setup và preview/validation rõ ràng.</p>
            </header>
            <GoalCards activeGoal={activeGoal} onSelect={setActiveGoal} />
            {renderWorkbench(activeGoal)}
        </div>
    );
}
