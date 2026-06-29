import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ApiError } from "../../shared/api/client";
import { Badge, Button, Panel } from "../../shared/ui";
import { campaignApi } from "./campaignApi";
import type { CampaignGoalId, Phase1Dashboard, QueueWorkbenchFilters } from "./campaignTypes";
import { AgentJobsWorkbench } from "./workbenches/AgentJobsWorkbench";
import { CrmNotificationsWorkbench } from "./workbenches/CrmNotificationsWorkbench";
import { GoalCards } from "./GoalCards";
import { FriendRequestWorkbench } from "./workbenches/FriendRequestWorkbench";
import { GroupsWorkbench } from "./workbenches/GroupsWorkbench";
import { GroupInviteWorkbench } from "./workbenches/GroupInviteWorkbench";
import { InviteWorkbench } from "./workbenches/InviteWorkbench";
import { MessageWorkbench } from "./workbenches/MessageWorkbench";
import { PhoneLeadsWorkbench } from "./workbenches/PhoneLeadsWorkbench";
import { PostWorkbench } from "./workbenches/PostWorkbench";
import { ProfileSetsWorkbench } from "./workbenches/ProfileSetsWorkbench";
import { QueueWorkbench } from "./workbenches/QueueWorkbench";
import { SourceGroupsWorkbench } from "./workbenches/SourceGroupsWorkbench";

type CampaignWorkbenchOptions = {
    friendRequestGroupId: string;
    friendRequestUidsText: string;
    groupInviteSourceGroupId: string;
    groupInviteUidsText: string;
    messageQuickGroupId: string;
    messageQuickUidsText: string;
    openFriendRequestFromGroup: (groupId: string) => void;
    openFriendRequestFromUid: (uid: string) => void;
    openGroupInviteFromGroup: (groupId: string) => void;
    openGroupInviteFromUid: (uid: string) => void;
    openMessageFromGroup: (groupId: string) => void;
    openMessageFromUid: (uid: string) => void;
    queueFilters: QueueWorkbenchFilters;
    openQueueReview: (filters: QueueWorkbenchFilters) => void;
};

type DashboardStatus = "idle" | "loading" | "success" | "error";

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function metric(value: unknown) {
    return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function countByKey(counts: Record<string, number> | undefined, key: string) {
    return metric(counts?.[key]);
}

function formatDashboardTime(value?: string) {
    if (!value) return "Dashboard chưa tải.";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? `Cập nhật ${value}` : `Cập nhật ${parsed.toLocaleString("vi-VN")}`;
}

function topCountLabel(counts: Record<string, number> | undefined, fallback: string) {
    const top = Object.entries(counts ?? {}).sort((left, right) => right[1] - left[1])[0];
    return top ? `${top[0]} ${top[1]}` : fallback;
}

function CampaignDashboard() {
    const [dashboard, setDashboard] = useState<Phase1Dashboard>();
    const [status, setStatus] = useState<DashboardStatus>("idle");
    const [message, setMessage] = useState("Đang tải tổng quan Sales.");

    async function loadDashboard() {
        setStatus("loading");
        setMessage("Đang tải tổng quan Sales.");
        try {
            const nextDashboard = await campaignApi.dashboard();
            setDashboard(nextDashboard);
            setStatus("success");
            setMessage(formatDashboardTime(nextDashboard.generated_at));
        } catch (error) {
            setDashboard(undefined);
            setStatus("error");
            setMessage(errorMessage(error));
        }
    }

    useEffect(() => {
        void loadDashboard();
    }, []);

    const actionStatuses = dashboard?.action_queue?.by_status;
    const queuedActions = countByKey(actionStatuses, "queued");
    const approvedActions = countByKey(actionStatuses, "approved");
    const issueActions = countByKey(actionStatuses, "failed") + countByKey(actionStatuses, "blocked");
    const stageEntries = Object.entries(dashboard?.stage_funnel ?? {})
        .sort((left, right) => right[1] - left[1])
        .slice(0, 3);

    return (
        <Panel
            title="Tổng quan Sales"
            description={message}
            actions={
                <Button
                    icon={<RefreshCw size={16} aria-hidden="true" />}
                    onClick={() => void loadDashboard()}
                    disabled={status === "loading"}
                >
                    Làm mới tổng quan
                </Button>
            }
        >
            <div className="campaign-dashboard" aria-label="Tổng quan Sales">
                <article className="campaign-dashboard-card">
                    <span>Tài khoản</span>
                    <strong>{metric(dashboard?.accounts?.total)} tài khoản</strong>
                    <div>
                        <Badge tone={metric(dashboard?.accounts?.risk) ? "danger" : "neutral"}>
                            {metric(dashboard?.accounts?.risk)} cần chú ý
                        </Badge>
                        <Badge tone="success">
                            {countByKey(dashboard?.accounts?.by_status, "active")} sẵn sàng
                        </Badge>
                    </div>
                </article>
                <article className="campaign-dashboard-card">
                    <span>Khách SĐT</span>
                    <strong>{metric(dashboard?.phone_leads?.total)} SĐT</strong>
                    <div>
                        <Badge tone="success">{metric(dashboard?.phone_leads?.resolved)} đã dò</Badge>
                        <Badge tone="neutral">
                            {topCountLabel(dashboard?.phone_leads?.by_stage, "chưa có stage")}
                        </Badge>
                    </div>
                </article>
                <article className="campaign-dashboard-card">
                    <span>Nhóm & thành viên</span>
                    <strong>{metric(dashboard?.group_candidates?.scanned_members)} thành viên</strong>
                    <div>
                        <Badge tone="info">{metric(dashboard?.group_candidates?.total)} nhóm</Badge>
                        <Badge tone="success">{metric(dashboard?.group_candidates?.inspected)} đã kiểm tra</Badge>
                    </div>
                </article>
                <article className="campaign-dashboard-card">
                    <span>Hàng chờ gửi</span>
                    <strong>{metric(dashboard?.action_queue?.total)} thao tác</strong>
                    <div>
                        <Badge tone={queuedActions ? "warning" : "neutral"}>{queuedActions} chờ duyệt</Badge>
                        <Badge tone={approvedActions ? "info" : "neutral"}>{approvedActions} đã duyệt</Badge>
                        <Badge tone={issueActions ? "danger" : "neutral"}>{issueActions} lỗi/chặn</Badge>
                    </div>
                </article>
                <article className="campaign-dashboard-card">
                    <span>Tác vụ tự động</span>
                    <strong>{metric(dashboard?.agent_jobs?.total)} tác vụ</strong>
                    <div>
                        <Badge tone={metric(dashboard?.agent_jobs?.queued) ? "warning" : "neutral"}>
                            {metric(dashboard?.agent_jobs?.queued)} chờ chạy
                        </Badge>
                        <Badge tone={metric(dashboard?.agent_jobs?.running) ? "info" : "neutral"}>
                            {metric(dashboard?.agent_jobs?.running)} đang chạy
                        </Badge>
                    </div>
                </article>
                <article className="campaign-dashboard-card">
                    <span>Tin nhắn & nhắc việc</span>
                    <strong>{metric(dashboard?.inbox?.new_notifications)} inbox mới</strong>
                    <div>
                        <Badge tone={metric(dashboard?.inbox?.sla_overdue) ? "danger" : "neutral"}>
                            {metric(dashboard?.inbox?.sla_overdue)} quá hạn
                        </Badge>
                        <Badge tone="neutral">{metric(dashboard?.notifications?.total)} nhắc việc</Badge>
                    </div>
                </article>
                {stageEntries.length ? (
                    <article className="campaign-dashboard-card campaign-dashboard-card-wide">
                        <span>Giai đoạn khách</span>
                        <strong>{stageEntries.map(([stage, count]) => `${stage} ${count}`).join(" · ")}</strong>
                    </article>
                ) : null}
                {status === "error" ? (
                    <article className="campaign-dashboard-card campaign-dashboard-card-wide">
                        <span>Lỗi tổng quan</span>
                        <strong>{message}</strong>
                    </article>
                ) : null}
            </div>
        </Panel>
    );
}

function renderWorkbench(goal: CampaignGoalId, options: CampaignWorkbenchOptions) {
    if (goal === "groups") {
        return (
            <GroupsWorkbench
                onOpenFriendRequest={options.openFriendRequestFromGroup}
                onOpenFriendRequestUid={options.openFriendRequestFromUid}
                onOpenGroupInvite={options.openGroupInviteFromGroup}
                onOpenGroupInviteUid={options.openGroupInviteFromUid}
                onOpenMessage={options.openMessageFromGroup}
                onOpenMessageUid={options.openMessageFromUid}
                onOpenQueueReview={options.openQueueReview}
            />
        );
    }
    if (goal === "source-groups") return <SourceGroupsWorkbench />;
    if (goal === "phone-leads") return <PhoneLeadsWorkbench onOpenQueueReview={options.openQueueReview} />;
    if (goal === "invites") return <InviteWorkbench onOpenQueueReview={options.openQueueReview} />;
    if (goal === "group-invites") {
        return (
            <GroupInviteWorkbench
                initialSourceGroupId={options.groupInviteSourceGroupId}
                initialUidsText={options.groupInviteUidsText}
                onOpenQueueReview={options.openQueueReview}
            />
        );
    }
    if (goal === "friend-requests") {
        return (
            <FriendRequestWorkbench
                initialGroupId={options.friendRequestGroupId}
                initialUidsText={options.friendRequestUidsText}
                onOpenQueueReview={options.openQueueReview}
            />
        );
    }
    if (goal === "post") return <PostWorkbench onOpenQueueReview={options.openQueueReview} />;
    if (goal === "messages") {
        return (
            <MessageWorkbench
                initialQuickGroupId={options.messageQuickGroupId}
                initialQuickUidsText={options.messageQuickUidsText}
                onOpenQueueReview={options.openQueueReview}
            />
        );
    }
    if (goal === "accounts") return <ProfileSetsWorkbench onOpenQueueReview={options.openQueueReview} />;
    if (goal === "crm") return <CrmNotificationsWorkbench />;
    if (goal === "agent-jobs") return <AgentJobsWorkbench />;
    return <QueueWorkbench initialFilters={options.queueFilters} />;
}

export function CampaignPage() {
    const [activeGoal, setActiveGoal] = useState<CampaignGoalId>("source-groups");
    const [friendRequestGroupId, setFriendRequestGroupId] = useState("");
    const [friendRequestUidsText, setFriendRequestUidsText] = useState("");
    const [groupInviteSourceGroupId, setGroupInviteSourceGroupId] = useState("");
    const [groupInviteUidsText, setGroupInviteUidsText] = useState("");
    const [messageQuickGroupId, setMessageQuickGroupId] = useState("");
    const [messageQuickUidsText, setMessageQuickUidsText] = useState("");
    const [queueFilters, setQueueFilters] = useState<QueueWorkbenchFilters>({});

    function selectGoal(goal: CampaignGoalId) {
        if (goal === "queue") setQueueFilters({});
        if (goal === "friend-requests") {
            setFriendRequestGroupId("");
            setFriendRequestUidsText("");
        }
        if (goal === "group-invites") {
            setGroupInviteSourceGroupId("");
            setGroupInviteUidsText("");
        }
        if (goal === "messages") {
            setMessageQuickGroupId("");
            setMessageQuickUidsText("");
        }
        setActiveGoal(goal);
    }

    function openFriendRequestFromGroup(groupId: string) {
        setFriendRequestGroupId(groupId);
        setFriendRequestUidsText("");
        setActiveGoal("friend-requests");
    }

    function openFriendRequestFromUid(uid: string) {
        setFriendRequestGroupId("");
        setFriendRequestUidsText(uid);
        setActiveGoal("friend-requests");
    }

    function openGroupInviteFromGroup(groupId: string) {
        setGroupInviteSourceGroupId(groupId);
        setGroupInviteUidsText("");
        setActiveGoal("group-invites");
    }

    function openGroupInviteFromUid(uid: string) {
        setGroupInviteSourceGroupId("");
        setGroupInviteUidsText(uid);
        setActiveGoal("group-invites");
    }

    function openMessageFromGroup(groupId: string) {
        setMessageQuickGroupId(groupId);
        setMessageQuickUidsText("");
        setActiveGoal("messages");
    }

    function openMessageFromUid(uid: string) {
        setMessageQuickGroupId("");
        setMessageQuickUidsText(uid);
        setActiveGoal("messages");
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
                <p>Chọn việc cần làm, kiểm tra danh sách và nội dung trước khi duyệt gửi.</p>
            </header>
            <CampaignDashboard />
            <GoalCards activeGoal={activeGoal} onSelect={selectGoal} />
            {renderWorkbench(activeGoal, {
                friendRequestGroupId,
                friendRequestUidsText,
                groupInviteSourceGroupId,
                groupInviteUidsText,
                messageQuickGroupId,
                messageQuickUidsText,
                openFriendRequestFromGroup,
                openFriendRequestFromUid,
                openGroupInviteFromGroup,
                openGroupInviteFromUid,
                openMessageFromGroup,
                openMessageFromUid,
                queueFilters,
                openQueueReview,
            })}
        </div>
    );
}
