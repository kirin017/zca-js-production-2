import { useState } from "react";
import { Panel } from "../../shared/ui";
import type { CampaignGoalId } from "./campaignTypes";
import { GoalCards } from "./GoalCards";
import { SourceGroupsWorkbench } from "./workbenches/SourceGroupsWorkbench";

const GOAL_TITLES: Record<CampaignGoalId, string> = {
    "source-groups": "Nguồn nhóm",
    invites: "Kéo thành viên",
    post: "Đăng bài",
    messages: "Nhắn tin",
    queue: "Hàng đợi/Kiểm lỗi",
};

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
            {activeGoal === "source-groups" ? (
                <SourceGroupsWorkbench />
            ) : (
                <section className="workbench-grid">
                    <Panel title={GOAL_TITLES[activeGoal]} description="Setup panel">
                        <p>Chọn tài khoản, nguồn, target, quota, workbook hoặc template tùy mục tiêu.</p>
                    </Panel>
                    <Panel title="Preview & validation" description="Kiểm lỗi trước khi duyệt hoặc xếp hàng">
                        <p>Dry-run, duplicate audit, unresolved placeholders, unsafe links và bảng duyệt hiển thị tại đây.</p>
                    </Panel>
                </section>
            )}
        </div>
    );
}
