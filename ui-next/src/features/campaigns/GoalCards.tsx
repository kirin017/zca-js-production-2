import {
    ClipboardList,
    Database,
    BellRing,
    MessageSquareText,
    Newspaper,
    Phone,
    Send,
    ShieldAlert,
    UserCog,
    UserPlus,
    Users,
} from "lucide-react";
import type { CampaignGoalId } from "./campaignTypes";

export const CAMPAIGN_GOALS: Array<{
    id: CampaignGoalId;
    label: string;
    description: string;
    accent: string;
    Icon: typeof Database;
}> = [
    {
        id: "groups",
        label: "Nhóm",
        description: "Nhập link nhóm, xếp hàng inspect_group và theo dõi nguồn quét.",
        accent: "info",
        Icon: Users,
    },
    {
        id: "source-groups",
        label: "Nguồn nhóm",
        description: "Kho nhóm nguồn, trạng thái, tag quan trọng và mapping nhóm đích.",
        accent: "info",
        Icon: Database,
    },
    {
        id: "phone-leads",
        label: "Khách SĐT",
        description: "Nhập số điện thoại, phân khúc và queue resolve_phone.",
        accent: "neutral",
        Icon: Phone,
    },
    {
        id: "invites",
        label: "Kéo thành viên",
        description: "Ứng viên, lời mời, salutation, duplicate audit và queue mời.",
        accent: "success",
        Icon: Send,
    },
    {
        id: "group-invites",
        label: "Mời nhóm",
        description: "Preview UID, quota và queue invite_group vào nhóm đã có.",
        accent: "info",
        Icon: UserPlus,
    },
    {
        id: "friend-requests",
        label: "Kết bạn",
        description: "Preview UID, quota và queue send_friend_request an toàn.",
        accent: "success",
        Icon: UserPlus,
    },
    {
        id: "post",
        label: "Đăng bài",
        description: "Workbook, lịch đăng, preview placeholder và queue post nhóm.",
        accent: "purple",
        Icon: Newspaper,
    },
    {
        id: "messages",
        label: "Nhắn tin",
        description: "Audience, template, dry-run, duyệt và chạy campaign tin nhắn.",
        accent: "neutral",
        Icon: MessageSquareText,
    },
    {
        id: "accounts",
        label: "Tài khoản",
        description: "Bộ hồ sơ MKT và queue update_profile chờ duyệt.",
        accent: "neutral",
        Icon: UserCog,
    },
    {
        id: "crm",
        label: "CRM/Thông báo",
        description: "Xem notification, kiểm cấu hình ZaloCRM và đồng bộ event có chủ đích.",
        accent: "info",
        Icon: BellRing,
    },
    {
        id: "agent-jobs",
        label: "Agent jobs",
        description: "Điều phối job AI/ops: claim, complete, block, requeue theo chiến dịch.",
        accent: "info",
        Icon: ClipboardList,
    },
    {
        id: "queue",
        label: "Hàng đợi/Kiểm lỗi",
        description: "Queue, quota, failed, blocked, skipped và audit thao tác.",
        accent: "warning",
        Icon: ShieldAlert,
    },
];

export function GoalCards({
    activeGoal,
    onSelect,
}: {
    activeGoal: CampaignGoalId;
    onSelect: (goal: CampaignGoalId) => void;
}) {
    return (
        <div className="goal-grid" aria-label="Mục tiêu chiến dịch">
            {CAMPAIGN_GOALS.map(({ id, label, description, Icon, accent }) => (
                <button
                    key={id}
                    type="button"
                    className={
                        id === activeGoal ? `goal-card goal-card-${accent} active` : `goal-card goal-card-${accent}`
                    }
                    onClick={() => onSelect(id)}
                >
                    <span className="goal-icon">
                        <Icon size={18} aria-hidden="true" />
                    </span>
                    <strong>{label}</strong>
                    <span>{description}</span>
                </button>
            ))}
        </div>
    );
}
