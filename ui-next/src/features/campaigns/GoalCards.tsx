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
        description: "Nhập link nhóm, kiểm tra nhóm và theo dõi nguồn khách.",
        accent: "info",
        Icon: Users,
    },
    {
        id: "source-groups",
        label: "Nguồn nhóm",
        description: "Kho nhóm nguồn, trạng thái, tag quan trọng và nhóm đích.",
        accent: "info",
        Icon: Database,
    },
    {
        id: "phone-leads",
        label: "Khách SĐT",
        description: "Nhập số điện thoại, phân khúc và dò thông tin Zalo.",
        accent: "neutral",
        Icon: Phone,
    },
    {
        id: "invites",
        label: "Kéo thành viên",
        description: "Chọn ứng viên, soát trùng và chuẩn bị lời mời.",
        accent: "success",
        Icon: Send,
    },
    {
        id: "group-invites",
        label: "Mời nhóm",
        description: "Xem trước danh sách, giới hạn ngày và mời vào nhóm.",
        accent: "info",
        Icon: UserPlus,
    },
    {
        id: "friend-requests",
        label: "Kết bạn",
        description: "Xem trước danh sách, giới hạn ngày và gửi kết bạn an toàn.",
        accent: "success",
        Icon: UserPlus,
    },
    {
        id: "post",
        label: "Đăng bài",
        description: "Chuẩn bị nội dung, lịch đăng và duyệt bài trước khi đăng nhóm.",
        accent: "purple",
        Icon: Newspaper,
    },
    {
        id: "messages",
        label: "Nhắn tin",
        description: "Chọn tệp khách, mẫu tin, xem thử và duyệt chiến dịch.",
        accent: "neutral",
        Icon: MessageSquareText,
    },
    {
        id: "accounts",
        label: "Tài khoản",
        description: "Hồ sơ marketing và thay đổi tài khoản chờ duyệt.",
        accent: "neutral",
        Icon: UserCog,
    },
    {
        id: "crm",
        label: "CRM/Thông báo",
        description: "Xem nhắc việc, kiểm cấu hình CRM và đồng bộ dữ liệu cần thiết.",
        accent: "info",
        Icon: BellRing,
    },
    {
        id: "agent-jobs",
        label: "Tác vụ tự động",
        description: "Theo dõi việc tự động: nhận việc, hoàn tất, chặn hoặc chạy lại.",
        accent: "info",
        Icon: ClipboardList,
    },
    {
        id: "queue",
        label: "Hàng đợi/Kiểm lỗi",
        description: "Danh sách chờ duyệt, giới hạn ngày, lỗi và lịch sử thao tác.",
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
