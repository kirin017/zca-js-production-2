import { useState } from "react";
import type { CampaignGoalId, QueueWorkbenchFilters } from "./campaignTypes";
import { AgentJobsWorkbench } from "./workbenches/AgentJobsWorkbench";
import { GoalCards } from "./GoalCards";
import { FriendRequestWorkbench } from "./workbenches/FriendRequestWorkbench";
import { GroupsWorkbench } from "./workbenches/GroupsWorkbench";
import { GroupInviteWorkbench } from "./workbenches/GroupInviteWorkbench";
import { InviteWorkbench } from "./workbenches/InviteWorkbench";
import { MessageWorkbench } from "./workbenches/MessageWorkbench";
import { PhoneLeadsWorkbench } from "./workbenches/PhoneLeadsWorkbench";
import { PostWorkbench } from "./workbenches/PostWorkbench";
import { QueueWorkbench } from "./workbenches/QueueWorkbench";
import { SourceGroupsWorkbench } from "./workbenches/SourceGroupsWorkbench";

type CampaignWorkbenchOptions = {
    queueFilters: QueueWorkbenchFilters;
    openQueueReview: (filters: QueueWorkbenchFilters) => void;
};

function renderWorkbench(goal: CampaignGoalId, options: CampaignWorkbenchOptions) {
    if (goal === "groups") return <GroupsWorkbench onOpenQueueReview={options.openQueueReview} />;
    if (goal === "source-groups") return <SourceGroupsWorkbench />;
    if (goal === "phone-leads") return <PhoneLeadsWorkbench onOpenQueueReview={options.openQueueReview} />;
    if (goal === "invites") return <InviteWorkbench onOpenQueueReview={options.openQueueReview} />;
    if (goal === "group-invites") return <GroupInviteWorkbench onOpenQueueReview={options.openQueueReview} />;
    if (goal === "friend-requests") return <FriendRequestWorkbench onOpenQueueReview={options.openQueueReview} />;
    if (goal === "post") return <PostWorkbench onOpenQueueReview={options.openQueueReview} />;
    if (goal === "messages") return <MessageWorkbench onOpenQueueReview={options.openQueueReview} />;
    if (goal === "agent-jobs") return <AgentJobsWorkbench />;
    return <QueueWorkbench initialFilters={options.queueFilters} />;
}

export function CampaignPage() {
    const [activeGoal, setActiveGoal] = useState<CampaignGoalId>("source-groups");
    const [queueFilters, setQueueFilters] = useState<QueueWorkbenchFilters>({});

    function selectGoal(goal: CampaignGoalId) {
        if (goal === "queue") setQueueFilters({});
        setActiveGoal(goal);
    }

    function openQueueReview(filters: QueueWorkbenchFilters) {
        setQueueFilters(filters);
        setActiveGoal("queue");
    }

    return (
        <div className="campaign-page">
            <header className="campaign-hero">
                <p className="eyebrow">Vận hành tăng trưởng</p>
                <h1>Chiến dịch</h1>
                <p>Chọn mục tiêu trước, sau đó làm việc trong setup và preview/validation rõ ràng.</p>
            </header>
            <GoalCards activeGoal={activeGoal} onSelect={selectGoal} />
            {renderWorkbench(activeGoal, { queueFilters, openQueueReview })}
        </div>
    );
}
