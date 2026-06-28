import { API_CATEGORIES } from "./routes/proxy.ts";

// Mock args pre-filled in UI when a method is selected — covers all categories
const MOCK_ARGS: Record<string, unknown[]> = {
    // === S1: Module A — Growth (Friends) ===
    findUser: ["0901234567"],
    getUserInfo: ["21724129124969830"],
    sendFriendRequest: ["Xin chào! Mình quan tâm sản phẩm.", "21724129124969830"],
    acceptFriendRequest: ["21724129124969830"],
    undoFriendRequest: ["21724129124969830"],
    rejectFriendRequest: ["21724129124969830"],
    removeFriend: ["21724129124969830"],
    blockUser: ["21724129124969830"],
    unblockUser: ["21724129124969830"],
    changeFriendAlias: ["21724129124969830", "Khách VIP"],
    removeFriendAlias: ["21724129124969830"],
    getFriendRequestStatus: ["21724129124969830"],
    lastOnline: ["21724129124969830"],
    findUserByUsername: ["username_zalo"],
    getMultiUsersByPhones: [["0901234567", "0912345678"]],
    getFriendOnlines: [["21724129124969830", "21724129124969830"]],
    getAvatarUrlProfile: ["21724129124969830"],
    getFullAvatar: ["21724129124969830"],
    getFriendBoardList: ["21724129124969830"],
    blockViewFeed: ["21724129124969830"],

    // === S1: Module A — Growth (Groups) ===
    getGroupInfo: ["722846840635990563"],
    getGroupMembersInfo: ["21724129124969830"],
    joinGroupLink: ["https://zalo.me/g/xxxxxx"],
    getGroupLinkInfo: [{ link: "https://zalo.me/g/xxxxxx" }],
    getGroupLinkDetail: ["722846840635990563"],
    addUserToGroup: ["21724129124969830", "722846840635990563"],
    inviteUserToGroups: ["21724129124969830", ["722846840635990563"]],
    removeUserFromGroup: ["21724129124969830", "722846840635990563"],
    leaveGroup: ["722846840635990563"],
    disperseGroup: ["722846840635990563"],
    createGroup: ["Nhóm khách VIP", ["21724129124969830", "21724129124969830"]],
    changeGroupName: ["722846840635990563", "Tên nhóm mới"],
    changeGroupOwner: ["722846840635990563", "21724129124969830"],
    // Use a local file path that exists on the deployment machine
    changeGroupAvatar: ["722846840635990563", "./test/a.png"],
    addGroupDeputy: ["21724129124969830", "722846840635990563"],
    removeGroupDeputy: ["21724129124969830", "722846840635990563"],
    addGroupBlockedMember: ["21724129124969830", "722846840635990563"],
    removeGroupBlockedMember: ["21724129124969830", "722846840635990563"],
    getGroupBlockedMember: ["722846840635990563"],
    getPendingGroupMembers: ["722846840635990563"],
    reviewPendingMemberRequest: ["722846840635990563", ["21724129124969830"], true],
    getRelatedFriendGroup: ["722846840635990563"],
    enableGroupLink: ["722846840635990563"],
    disableGroupLink: ["722846840635990563"],
    getGroupInviteBoxInfo: ["BOX_ID_HERE"],
    deleteGroupInviteBox: ["BOX_ID_HERE"],
    joinGroupInviteBox: ["INVITE_CODE_HERE"],
    updateGroupSettings: ["722846840635990563", { blockViewMes: 0, signAdminMes: 1 }],
    upgradeGroupToCommunity: ["722846840635990563"],
    getGroupChatHistory: ["722846840635990563"],

    // === S1: Account & Session ===
    getQR: ["21724129124969830"],

    // === S2: Module B — Sales (Messaging) ===
    sendMessage: [{ msg: "Xin chào! 👋" }, "21724129124969830", 0],
    sendLink: [{ url: "https://example.com", msg: "Xem thêm nhé!" }, "21724129124969830", 0],
    uploadAttachment: [["./test/a.png"], "21724129124969830", 0],
    sendVideo: [{ videoUrl: "https://example.com/video.mp4", thumbnailUrl: "https://example.com/thumb.jpg", duration: 10000, width: 640, height: 360 }, "21724129124969830", 0],
    sendVoice: ["./test/voice.ogg", "21724129124969830", 0],
    sendBankCard: [{ bankName: "BIDV", accountNumber: "1234567890", accountHolder: "Nguyễn Văn A" }, "21724129124969830", 0],
    sendCard: ["21724129124969830", "21724129124969830", 0],
    sendSticker: [{ cateId: "CATEGORY_ID", id: "STICKER_ID" }, "21724129124969830", 0],
    sendTypingEvent: ["21724129124969830", 0],
    sendSeenEvent: ["MSG_ID_HERE", "21724129124969830", 0],
    sendDeliveredEvent: ["MSG_ID_HERE", "21724129124969830", 0],
    deleteMessage: ["MSG_ID_HERE", "21724129124969830", 0],
    forwardMessage: ["MSG_ID_HERE", "21724129124969830", 0],
    undo: ["MSG_ID_HERE", "21724129124969830", 0],
    addReaction: [0, "21724129124969830", 0, "MSG_ID_HERE"],
    sendReport: [{ reason: "spam" }, "21724129124969830"],
    getStickers: ["ginger"],
    getStickersDetail: ["STICKER_ID_HERE"],
    getStickerCategoryDetail: ["CATEGORY_ID_HERE"],
    searchSticker: ["ginger"],

    // === S2: Module B — Catalog ===
    createCatalog: ["Ginger Shot & Sản phẩm sức khỏe"],
    updateCatalog: ["CATALOG_ID_HERE", { catalog_name: "Tên catalog mới" }],
    deleteCatalog: ["CATALOG_ID_HERE"],
    getProductCatalogList: ["CATALOG_ID_HERE"],
    createProductCatalog: [{ catalogId: "CATALOG_ID_HERE", productName: "Ginger Shot 10 gói", price: "150000", description: "Nước gừng ép tươi, tăng miễn dịch" }],
    updateProductCatalog: [{ catalogId: "CATALOG_ID_HERE", productId: "PRODUCT_ID_HERE", productName: "Ginger Shot 10 gói", price: "150000", description: "Nước gừng ép tươi", createTime: Date.now() }],
    deleteProductCatalog: ["CATALOG_ID_HERE", "PRODUCT_ID_HERE"],
    uploadProductPhoto: [{ file: "./test/a.png" }],

    // === S2: Module B — Auto Reply & Quick Message ===
    createAutoReply: [{ content: "Cảm ơn bạn đã nhắn tin! Mình sẽ phản hồi sớm.", isEnable: true, startTime: 0, endTime: 86400, scope: 0 }],
    updateAutoReply: ["REPLY_ID_HERE", { content: "Nội dung mới", isEnable: true, startTime: 0, endTime: 86400, scope: 0 }],
    deleteAutoReply: ["REPLY_ID_HERE"],
    addQuickMessage: [{ keyword: "gia", title: "Ginger shot 150k/10 gói. Inbox để đặt hàng!" }],
    updateQuickMessage: ["QUICK_MSG_ID_HERE", { keyword: "gia2", title: "Nội dung đã cập nhật" }],
    removeQuickMessage: ["QUICK_MSG_ID_HERE"],

    // === S2: Module B — Labels ===
    updateLabels: [{ labelData: [{ threadId: "21724129124969830", id: 1, type: 0 }], version: 1 }],

    // === S2: Module B — Reminders & Notes ===
    createNote: [{ title: "Ghi chú CRM - Khách tiềm năng" }, "722846840635990563"],
    editNote: ["NOTE_ID_HERE", { title: "Ghi chú đã cập nhật" }],
    createReminder: [{ title: "Follow-up sau 3 ngày" }, "21724129124969830", 0],
    getListReminder: [{ page: 1, count: 20 }, "21724129124969830", 0],
    getReminder: ["REMINDER_ID_HERE"],
    editReminder: ["REMINDER_ID_HERE", { title: "Nhắc nhở đã cập nhật" }],
    removeReminder: ["REMINDER_ID_HERE"],

    // === S4: Module C — Engagement ===
    addUnreadMark: ["21724129124969830", 0],
    removeUnreadMark: ["21724129124969830", 0],
    setPinnedConversations: [["21724129124969830"]],
    setMute: ["21724129124969830", 1440],
    deleteChat: ["21724129124969830", 0],
    setHiddenConversations: [["21724129124969830"]],
    updateHiddenConversPin: [["21724129124969830"]],
    updateAutoDeleteChat: ["21724129124969830", 0],
    updateArchivedChatList: [["21724129124969830"]],

    // === Poll & Notes ===
    createPoll: [{ question: "Sản phẩm nào bạn thích?", options: ["Ginger Shot", "Mật ong", "Trứng thảo dược"] }, "722846840635990563"],
    addPollOptions: ["POLL_ID_HERE", "722846840635990563", ["Nước ép"]],
    votePoll: ["POLL_ID_HERE", "722846840635990563", 0],
    lockPoll: ["POLL_ID_HERE", "722846840635990563"],
    sharePoll: ["POLL_ID_HERE", "722846840635990563", "21724129124969830", 0],
    getPollDetail: ["POLL_ID_HERE", "722846840635990563"],

    // === Account ===
    updateProfile: [{ dob: "1990-01-01", gender: 1 }],
    updateProfileBio: ["Bio mới cho tài khoản"],
    changeAccountAvatar: ["./test/a.png"],
    deleteAvatar: ["AVATAR_ID_HERE"],
    reuseAvatar: ["AVATAR_ID_HERE"],
    updateLang: ["vi"],
    updateSettings: [{ key: "value" }],
    getBizAccount: [],
    parseLink: ["https://zalo.me/g/xxxxxx"],
    updateActiveStatus: [1],
    getReminderResponses: ["REMINDER_ID_HERE"],
    getListBoard: [],

    // === Custom ===
    custom: [{ url: "https://tt-api.zalo.me/v1/api/...", method: "GET", params: {} }],
};

// One-line signatures shown below the args input
const METHOD_HINTS: Record<string, string> = {
    // S1 - Friends
    findUser: "findUser(phoneNumber: string) — SĐT: 0901234567 (tự động chuẩn hóa 84...)",
    getUserInfo: "getUserInfo(userId: string | string[]) — uid Zalo",
    sendFriendRequest: "sendFriendRequest(msg: string, userId: string)",
    acceptFriendRequest: "acceptFriendRequest(friendId: string)",
    undoFriendRequest: "undoFriendRequest(userId: string)",
    rejectFriendRequest: "rejectFriendRequest(userId: string)",
    getFriendRequestStatus: "getFriendRequestStatus(userId: string)",
    changeFriendAlias: "changeFriendAlias(userId: string, alias: string)",
    lastOnline: "lastOnline(userId: string)",
    findUserByUsername: "findUserByUsername(username: string)",
    getMultiUsersByPhones: "getMultiUsersByPhones(phones: string[])",
    // S1 - Groups
    getGroupInfo: "getGroupInfo(groupId: string | string[])",
    getGroupMembersInfo: "getGroupMembersInfo(memberId: string | string[])",
    joinGroupLink: "joinGroupLink(link: string) — https://zalo.me/g/...",
    getGroupLinkInfo: "getGroupLinkInfo({ link: string, memberPage?: number })",
    addUserToGroup: "addUserToGroup(memberId: string | string[], groupId: string)",
    inviteUserToGroups: "inviteUserToGroups(userId: string, groupId: string | string[])",
    createGroup: "createGroup(name: string, members: string[])",
    // S1 - Account
    getQR: "getQR(userId: string | string[]) — lấy QR profile user",
    // S2 - Messaging
    sendMessage: "sendMessage(content: { msg: string }, threadId: string, type: 0|1) — 0=DM, 1=Group",
    sendLink: "sendLink({ url, msg }, threadId: string, type: 0|1)",
    uploadAttachment: "uploadAttachment(sources: string[] | AttachmentSource[], threadId: string, type: 0|1) — gửi ảnh/video/file",
    sendVideo: "sendVideo({ videoUrl, thumbnailUrl, duration?, width?, height? }, threadId: string, type: 0|1) — URL trực tiếp",
    sendTypingEvent: "sendTypingEvent(threadId: string, type: 0|1)",
    sendSeenEvent: "sendSeenEvent(msgId: string, threadId: string, type: 0|1)",
    sendCard: "sendCard(userId: string, threadId: string, type: 0|1)",
    addReaction: "addReaction(react: Reactions, threadId: string, type: 0|1, msgId: string)",
    // S2 - Catalog
    createCatalog: "createCatalog(catalogName: string) — cần tài khoản Zalo Business",
    getProductCatalogList: "getProductCatalogList(catalogId: string)",
    createProductCatalog: "createProductCatalog({ catalogId, productName, price, description, files?, product_photos? })",
    updateProductCatalog: "updateProductCatalog({ catalogId, productId, productName, price, description, createTime, ... })",
    // S2 - AutoReply
    createAutoReply: "createAutoReply({ content, isEnable, startTime, endTime, scope: 0|1|2|3, uids? })",
    addQuickMessage: "addQuickMessage({ keyword: string, title: string, media? })",
    updateLabels: "updateLabels({ labelData: LabelData[], version: number })",
    // S2 - Reminders
    createReminder: "createReminder({ title, emoji?, startTime?, repeat? }, threadId: string, type: 0|1)",
    getListReminder: "getListReminder({ page?, count? }, threadId: string, type: 0|1)",
    createNote: "createNote({ title, pinAct? }, groupId: string)",
    // S4 - Conversation
    setMute: "setMute(threadId: string, duration: number) — phút",
    deleteChat: "deleteChat(threadId: string, type: 0|1)",
    addUnreadMark: "addUnreadMark(threadId: string, type: 0|1)",
    // Poll
    createPoll: "createPoll({ question, options: string[] }, groupId: string)",
    // Account
    parseLink: "parseLink(url: string) — link zalo.me",
    updateProfile: "updateProfile({ dob?, gender?, ...}) — cập nhật hồ sơ",
};

export const UI_HTML = /* html */ `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Bảng điều khiển ZCA</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%2309090b'/%3E%3Cpath d='M18 20h28L27 44h20' fill='none' stroke='%233b82f6' stroke-width='7' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='45' cy='19' r='5' fill='%2314b8a6'/%3E%3C/svg%3E">
<script src="https://cdn.tailwindcss.com"></script>
<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
<style>
  body { font-family: 'Segoe UI', sans-serif; }
  .tab-active { border-bottom: 2px solid #6366f1; color: #6366f1; font-weight: 600; }
  pre { white-space: pre-wrap; word-break: break-all; }
  textarea, select, .mono { font-family: 'Consolas', 'Courier New', monospace; }
  .sf-btn { padding: 2px 8px; border-radius: 4px; background: #1e293b; color: #94a3b8; cursor: pointer; }
  .sf-btn:hover { background: #334155; color: #e2e8f0; }
  .sf-active { background: #3730a3 !important; color: #c7d2fe !important; }
  .method-row { display: flex; align-items: center; gap: 6px; padding: 3px 8px; cursor: pointer; border-radius: 3px; }
  .method-row:hover { background: #1e293b; }
  .method-row.selected { background: #1e1b4b; }
  .cat-header { padding: 4px 8px 2px; font-size: 11px; color: #64748b; font-weight: 600; background: #0f172a; position: sticky; top: 0; z-index: 1; }

  /* Agent status bar */
  .agent-status { display:none; align-items:center; gap:8px; padding:6px 16px; font-size:12px; background:#111827; border-bottom:1px solid #1e293b; flex-shrink:0; overflow:hidden; white-space:nowrap; }
  .agent-status.show { display:flex; }
  .agent-status .as-icon { font-size:14px; flex-shrink:0; }
  .agent-status .as-text { overflow:hidden; text-overflow:ellipsis; }
  .agent-status .as-dots span { display:inline-block; animation:dotPulse 1.2s infinite; opacity:0; }
  .agent-status .as-dots span:nth-child(1) { animation-delay:0s; }
  .agent-status .as-dots span:nth-child(2) { animation-delay:.2s; }
  .agent-status .as-dots span:nth-child(3) { animation-delay:.4s; }
  @keyframes dotPulse { 0%,60%,100%{opacity:0} 30%{opacity:1} }
  .agent-status.thinking { color:#06b6d4; }
  .agent-status.calling { color:#f59e0b; }
  .agent-status.result { color:#14b8a6; }
  .agent-status.done { color:#22c55e; }

  /* Markdown in chat bubbles */
  .md-bubble h1,.md-bubble h2,.md-bubble h3,.md-bubble h4 { margin:.5em 0 .3em; font-weight:700; line-height:1.3; }
  .md-bubble h1 { font-size:1.25em; }
  .md-bubble h2 { font-size:1.1em; }
  .md-bubble h3 { font-size:1em; }
  .md-bubble p { margin:.35em 0; }
  .md-bubble ul,.md-bubble ol { margin:.35em 0; padding-left:1.5em; }
  .md-bubble li { margin:.1em 0; }
  .md-bubble code { background:rgba(99,102,241,.2); color:#c4b5fd; padding:1px 4px; border-radius:4px; font-family:'Consolas','Courier New',monospace; font-size:.87em; }
  .md-bubble pre { background:#0b0f19; border-radius:8px; padding:10px; overflow-x:auto; margin:.4em 0; }
  .md-bubble pre code { background:none; padding:0; color:#a5f3fc; }
  .md-bubble blockquote { border-left:3px solid #6366f1; margin:.4em 0; padding:.2em .7em; color:#94a3b8; background:rgba(99,102,241,.06); border-radius:0 6px 6px 0; }
  .md-bubble hr { border:none; border-top:1px solid #1e293b; margin:.6em 0; }
  .md-bubble strong { color:#fff; }
  .md-bubble em { color:#cbd5e1; }
  .md-bubble a { color:#818cf8; text-decoration:underline; }
  .md-bubble table { border-collapse:collapse; width:100%; margin:.4em 0; font-size:.9em; display:block; overflow-x:auto; }
  .md-bubble th,.md-bubble td { border:1px solid #1e293b; padding:5px 8px; text-align:left; }
  .md-bubble th { background:#1e293b; font-weight:600; color:#e2e8f0; }
  .md-bubble td { color:#cbd5e1; }
  .md-bubble tr:nth-child(even) td { background:rgba(99,102,241,.04); }

  /* Tools panel */
  .tools-overlay { display:none; position:fixed; inset:0; z-index:100; background:rgba(0,0,0,.5); }
  .tools-overlay.show { display:block; }
  .tools-panel { position:fixed; top:12px; right:12px; bottom:12px; z-index:101; width:min(480px, calc(100vw - 24px)); max-width:calc(100vw - 24px); background:#0f172a; border:1px solid #1e293b; border-radius:16px; display:flex; flex-direction:column; transform:translate3d(calc(100% + 24px),0,0); visibility:hidden; pointer-events:none; overflow:hidden; transition:transform .16s cubic-bezier(.4,0,.2,1); contain:layout paint; }
  .tools-panel.open { transform:translate3d(0,0,0) !important; transition-duration:0s; visibility:visible !important; pointer-events:auto; }
  .tools-panel-hd { display:flex; align-items:center; gap:10px; padding:14px 18px; border-bottom:1px solid #1e293b; flex-shrink:0; }
  .tools-panel-hd h2 { font-size:15px; font-weight:700; flex:1; color:#e2e8f0; }
  .tools-panel-title { min-width:0; flex:1; }
  .tools-panel-kicker { font-size:10px; text-transform:uppercase; letter-spacing:.08em; color:#64748b; margin-bottom:3px; }
  .tools-panel-subtitle { margin-top:2px; color:#94a3b8; font-size:12px; line-height:1.4; }
  .tools-close { background:none; color:#94a3b8; font-size:20px; padding:4px 8px; border-radius:6px; line-height:1; }
  .tools-close:hover { background:#1e293b; color:#fff; }
  .tools-search { margin:12px 18px 0; position:relative; }
  .tools-search input { width:100%; background:#1e293b; border:1px solid #334155; border-radius:8px; padding:8px 12px 8px 32px; color:#e2e8f0; font-size:13px; outline:none; }
  .tools-search input:focus { border-color:#6366f1; }
  .tools-search input::placeholder { color:#64748b; }
  .tools-search svg { position:absolute; left:10px; top:50%; transform:translateY(-50%); width:14px; height:14px; stroke:#64748b; fill:none; stroke-width:2; }
  #toolsList { flex:1; overflow-y:auto; padding:8px 12px 16px; display:flex; flex-direction:column; gap:6px; }
  .tp-card { background:#111827; border:1px solid #1e293b; border-radius:10px; overflow:hidden; transition:border-color .15s; }
  .tp-card:hover { border-color:#6366f1; }
  .tp-card-head { display:flex; align-items:center; gap:8px; padding:10px 14px; cursor:pointer; user-select:none; }
  .tp-card-head .tp-name { font-family:'Consolas','Courier New',monospace; font-size:12.5px; font-weight:600; color:#06b6d4; flex:1; overflow:hidden; text-overflow:ellipsis; }
  .tp-label { display:block; color:#e2e8f0; font-size:12.5px; font-weight:650; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .tp-technical-name { display:block; color:#64748b; font-size:10.5px; font-weight:500; margin-top:2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .tp-card-head .tp-arrow { color:#64748b; font-size:10px; transition:transform .2s; }
  .tp-card.open .tp-arrow { transform:rotate(180deg); }
  .tp-card-body { display:none; padding:0 14px 12px; }
  .tp-card.open .tp-card-body { display:block; }
  .tp-card-desc { font-size:12px; color:#94a3b8; line-height:1.5; margin-bottom:8px; }
  .tp-card-params-label { font-size:10px; text-transform:uppercase; letter-spacing:.06em; color:#64748b; margin-bottom:4px; }
  .tp-card-params { background:#0b0f19; border-radius:6px; padding:8px 10px; font-family:'Consolas','Courier New',monospace; font-size:11px; color:#93c5fd; white-space:pre-wrap; word-break:break-all; max-height:200px; overflow-y:auto; }
  .tp-empty { text-align:center; color:#64748b; font-size:13px; padding:40px 0; }
  .tp-count { background:#1e293b; border:1px solid #334155; border-radius:999px; padding:1px 9px; font-size:11px; color:#94a3b8; }

  /* Chat meta (timing, tokens) */
  .chat-meta { display:flex; gap:12px; flex-wrap:wrap; padding:4px 0 0; font-size:11px; color:#64748b; }
  .chat-meta span { display:flex; align-items:center; gap:3px; }
  .chat-total { margin-top:4px; padding:6px 12px; background:#111827; border:1px solid #1e293b; border-radius:8px; font-size:12px; color:#94a3b8; display:flex; gap:16px; flex-wrap:wrap; }

  /* AI provider settings */
  .ai-settings-grid { display:grid; grid-template-columns:minmax(0,1.05fr) minmax(320px,.95fr); gap:16px; }
  .ai-form-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
  .ai-form-wide { grid-column:1 / -1; }
  .ai-usage-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; }
  .ai-kpi { border:1px solid #1f2937; background:#0b1120; border-radius:12px; padding:12px; }
  .ai-kpi-label { font-size:11px; color:#94a3b8; margin-bottom:6px; }
  .ai-kpi-value { font-size:18px; color:#fff; font-weight:750; }
  .ai-kpi-meta { font-size:11px; color:#64748b; margin-top:4px; }
  .ai-status-pill { border:1px solid #334155; background:#111827; color:#cbd5e1; border-radius:999px; padding:4px 10px; font-size:12px; }
  .ai-table-wrap { overflow:auto; max-height:22rem; border:1px solid #1f2937; border-radius:12px; background:#030712; }
  #panel-ai > .supporting-panel-header {
    display:flex;
    align-items:flex-start;
    gap:12px;
    flex-wrap:wrap;
  }
  #panel-ai .supporting-panel-header-main {
    flex:1 1 280px;
    min-width:0;
  }

  /* Message inbox operations shell */
  .chat-inbox-shell { display:grid; grid-template-columns:280px minmax(300px,380px) minmax(0,1fr); min-height:0; height:100%; background:var(--app-bg); }
  .chat-filter-rail, .chat-conversation-list, .chat-workspace { min-height:0; overflow:hidden; border-color:var(--border-soft); }
  .chat-filter-rail { border-right:1px solid var(--border-soft); padding:14px; display:flex; flex-direction:column; gap:12px; background:rgba(12,17,25,.78); }
  .chat-conversation-list { border-right:1px solid var(--border-soft); display:flex; flex-direction:column; background:rgba(10,15,23,.9); }
  .chat-workspace { display:flex; flex-direction:column; background:radial-gradient(ellipse at top left, rgba(47,125,246,.055), transparent 34rem), var(--app-bg-soft); }
  .chat-rail-head, .chat-list-head, .chat-workspace-head { display:flex; align-items:center; justify-content:space-between; gap:10px; }
  .chat-list-head { padding:14px; border-bottom:1px solid var(--border-soft); }
  .chat-list-actions { display:flex; align-items:center; justify-content:flex-end; gap:8px; flex-wrap:wrap; }
  .chat-rail-title, .chat-list-title { font-size:14px; font-weight:700; color:var(--text-strong); }
  .chat-rail-subtitle { margin-top:2px; font-size:12px; color:var(--text-muted); }
  .chat-field { width:100%; border:1px solid var(--border-soft); background:rgba(255,255,255,.045); border-radius:10px; padding:9px 10px; color:var(--text); font-size:13px; }
  .chat-field:focus { border-color:rgba(94,161,255,.54); box-shadow:var(--focus-ring); outline:0; }
  .chat-field::placeholder { color:var(--text-subtle); }
  .chat-segments { display:flex; gap:6px; flex-wrap:wrap; }
  .chat-segments button { border:1px solid var(--border-soft); background:rgba(255,255,255,.035); color:var(--text-muted); border-radius:999px; padding:7px 10px; font-size:12px; min-height:34px; }
  .chat-segments button:hover { color:var(--text-strong); border-color:rgba(94,161,255,.32); background:rgba(255,255,255,.06); }
  .chat-segments button.active { color:#fff; border-color:rgba(94,161,255,.45); background:rgba(47,125,246,.24); }
  .chat-listener-list { display:flex; flex-direction:column; gap:8px; overflow:auto; min-height:0; }
  .chat-listener-card { border:1px solid var(--border-soft); background:rgba(255,255,255,.035); border-radius:12px; padding:10px; font-size:12px; color:var(--text-muted); }
  .chat-conversation-items { overflow:auto; min-height:0; flex:1; }
  .chat-conversation-row { width:100%; text-align:left; display:block; border-bottom:1px solid var(--border-soft); padding:12px 14px; background:transparent; color:var(--text); }
  .chat-conversation-row:hover, .chat-conversation-row.active { background:rgba(47,125,246,.12); }
  .chat-conversation-row.unhandled { background:rgba(255,255,255,.025); }
  .chat-conversation-row.unhandled:hover, .chat-conversation-row.unhandled.active { background:rgba(47,125,246,.16); }
  .chat-row-main { display:flex; gap:10px; min-width:0; }
  .chat-row-body { min-width:0; flex:1; }
  .chat-row-top { display:flex; align-items:center; gap:8px; min-width:0; }
  .chat-row-side { display:flex; align-items:center; justify-content:flex-end; gap:6px; flex:0 0 auto; max-width:46%; }
  .chat-row-time { color:var(--text-subtle); font-size:11px; white-space:nowrap; }
  .chat-row-title { flex:1; min-width:0; font-size:13px; font-weight:650; color:var(--text); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .chat-row-preview { margin-top:6px; color:var(--text-muted); font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .chat-conversation-row.unhandled .chat-row-title { color:var(--text-strong); font-weight:800; }
  .chat-conversation-row.unhandled .chat-row-preview { color:#dbe4ef; font-weight:700; }
  .chat-conversation-row.unhandled .chat-row-time { color:#fda4af; font-weight:750; }
  .chat-badge { display:inline-flex; align-items:center; border:1px solid var(--border-soft); border-radius:999px; padding:2px 7px; font-size:11px; color:var(--text-muted); }
  .chat-state-badge.handled { color:#9aa6b5; }
  .chat-state-badge.unhandled { color:#fecdd3; border-color:rgba(239,68,68,.42); background:rgba(239,68,68,.09); }
  .chat-unread-pill { min-width:18px; height:18px; padding:0 5px; border-radius:999px; display:inline-flex; align-items:center; justify-content:center; background:#ef4444; color:#fff; font-size:11px; font-weight:850; line-height:1; box-shadow:0 0 0 2px rgba(239,68,68,.14); }
  .chat-avatar { width:38px; height:38px; flex:0 0 38px; border-radius:999px; overflow:hidden; border:1px solid rgba(148,163,184,.22); background:linear-gradient(135deg, rgba(47,125,246,.22), rgba(16,185,129,.16)); color:#dbeafe; font-size:12px; font-weight:700; display:flex; align-items:center; justify-content:center; }
  .chat-avatar.sm { width:34px; height:34px; flex-basis:34px; font-size:11px; }
  .chat-avatar.lg { width:42px; height:42px; flex-basis:42px; font-size:13px; }
  .chat-avatar img { width:100%; height:100%; object-fit:cover; display:block; }
  .chat-avatar img.hidden { display:none; }
  .chat-avatar-fallback { width:100%; height:100%; display:flex; align-items:center; justify-content:center; }
  .chat-avatar-fallback.hidden { display:none; }
  .chat-message-list { flex:1; overflow:auto; padding:18px; display:flex; flex-direction:column; gap:10px; }
  .chat-message-bubble { max-width:min(680px,78%); border:1px solid var(--border-soft); border-radius:14px; padding:10px 12px; font-size:13px; line-height:1.5; }
  .chat-message-bubble.inbound { align-self:flex-start; background:rgba(255,255,255,.045); }
  .chat-message-bubble.outbound { align-self:flex-end; background:rgba(47,125,246,.16); border-color:rgba(94,161,255,.35); }
  .chat-message-entry { max-width:min(760px,88%); display:flex; align-items:flex-end; gap:9px; }
  .chat-message-entry.inbound { align-self:flex-start; }
  .chat-message-entry.outbound { align-self:flex-end; flex-direction:row-reverse; }
  .chat-message-entry .chat-message-bubble { max-width:100%; align-self:auto; }
  .chat-attachment-list { margin-top:8px; display:grid; gap:8px; }
  .chat-image-attachment { display:block; overflow:hidden; border:1px solid rgba(148,163,184,.2); border-radius:10px; background:rgba(0,0,0,.2); max-width:min(360px,100%); }
  .chat-image-attachment img { display:block; width:100%; max-height:360px; object-fit:contain; background:#05070b; }
  .chat-video-attachment { width:min(420px,100%); max-height:360px; border-radius:10px; border:1px solid rgba(148,163,184,.2); background:#05070b; }
  .chat-file-attachment { display:flex; align-items:center; gap:10px; min-width:0; border:1px solid rgba(148,163,184,.2); border-radius:10px; padding:9px 10px; background:rgba(255,255,255,.045); color:var(--text); }
  .chat-file-mark { flex:0 0 auto; border:1px solid rgba(94,161,255,.32); border-radius:8px; padding:4px 6px; color:#93c5fd; font-size:10px; font-weight:700; }
  .chat-file-main { min-width:0; flex:1; }
  .chat-file-name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:12px; font-weight:700; color:var(--text-strong); }
  .chat-file-meta { margin-top:2px; font-size:11px; color:var(--text-muted); }
  .chat-file-link { flex:0 0 auto; font-size:12px; color:#93c5fd; }
  .chat-composer { border-top:1px solid var(--border-soft); padding:12px; display:grid; gap:8px; background:rgba(12,17,25,.88); }
  .chat-composer textarea { min-height:84px; resize:vertical; }
  .chat-attachment-picker { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
  .chat-file-input { position:absolute; width:1px; height:1px; opacity:0; pointer-events:none; }
  .chat-attachment-preview { display:none; gap:6px; flex-wrap:wrap; }
  .chat-attachment-preview:not(:empty) { display:flex; }
  .chat-attachment-chip { display:inline-flex; align-items:center; gap:6px; max-width:100%; border:1px solid var(--border-soft); border-radius:999px; padding:5px 8px; font-size:12px; color:var(--text-muted); background:rgba(255,255,255,.04); }
  .chat-attachment-chip span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:220px; }
  .chat-empty-workspace { margin:auto; text-align:center; padding:24px; color:var(--text-muted); }

  /* Phase 1 operations UI */
  .phase1-subtab { padding:8px 12px; border-radius:8px; color:#94a3b8; font-size:13px; border:1px solid transparent; }
  .phase1-subtab:hover { color:#fff; background:#1f2937; }
  .phase1-subtab.active { color:#fff; background:#3730a3; border-color:#4f46e5; }
  .phase1-card { background:#111827; border:1px solid #1f2937; border-radius:12px; }
  .phase1-card-hd { padding:12px 16px; border-bottom:1px solid #1f2937; display:flex; align-items:center; gap:12px; }
  .phase1-card-bd { padding:16px; }
  .phase1-field { width:100%; background:#1f2937; border:1px solid #374151; border-radius:8px; padding:8px 10px; color:#e5e7eb; font-size:13px; outline:none; }
  .phase1-field:focus { border-color:#6366f1; }
  .phase1-label { display:block; font-size:11px; color:#94a3b8; margin-bottom:5px; }
  .phase1-btn { padding:8px 12px; border-radius:8px; font-size:12px; font-weight:600; background:#4f46e5; color:white; }
  .phase1-btn:hover { background:#6366f1; }
  .phase1-btn.secondary { background:#1f2937; color:#d1d5db; border:1px solid #374151; }
  .phase1-btn.secondary:hover { background:#374151; color:#fff; }
  .phase1-btn.danger { background:#7f1d1d; color:#fecaca; border:1px solid #991b1b; }
  .phase1-btn:disabled { opacity:.5; cursor:not-allowed; }
  .phase1-progress { height:8px; overflow:hidden; border-radius:999px; background:#1f2937; border:1px solid #374151; }
  .phase1-progress > span { display:block; height:100%; min-width:0; max-width:100%; background:#10b981; transition:width .2s ease; }
  .phase1-table { width:100%; text-align:left; font-size:13px; }
  .phase1-table th { color:#94a3b8; font-weight:500; padding:10px 12px; background:#030712; position:sticky; top:0; z-index:1; white-space:nowrap; }
  .phase1-table td { padding:10px 12px; border-top:1px solid #1f2937; vertical-align:top; color:#d1d5db; }
  .phase1-badge { display:inline-flex; align-items:center; border:1px solid #374151; border-radius:999px; padding:2px 8px; font-size:11px; color:#d1d5db; background:#111827; white-space:nowrap; }
  .phase1-drawer { position:fixed; top:64px; right:12px; bottom:12px; width:min(560px, calc(100vw - 24px)); background:#020617; border:1px solid #1f2937; border-radius:16px; z-index:70; transform:translate3d(calc(100% + 24px),0,0); visibility:hidden; pointer-events:none; transition:transform .16s ease; display:flex; flex-direction:column; overflow:hidden; contain:layout paint; }
  .phase1-drawer.open { transform:translate3d(0,0,0) !important; transition-duration:0s; visibility:visible !important; pointer-events:auto; }
  .phase1-kv { display:grid; grid-template-columns:150px minmax(0,1fr); gap:8px 12px; font-size:13px; }
  .phase1-kv dt { color:#64748b; }
  .phase1-kv dd { color:#e5e7eb; min-width:0; overflow:hidden; text-overflow:ellipsis; }

  :root {
    color-scheme: dark;
    --app-bg: #09090b;
    --app-bg-soft: #0d1117;
    --surface: #121418;
    --surface-raised: #181b21;
    --surface-elevated: #20242c;
    --border-soft: rgba(255,255,255,.08);
    --border-strong: rgba(255,255,255,.14);
    --text-strong: #f8fafc;
    --text: #d6dee8;
    --text-muted: #9aa6b5;
    --text-subtle: #697586;
    --primary: #3b82f6;
    --primary-hover: #60a5fa;
    --primary-soft: rgba(59,130,246,.14);
    --accent: #14b8a6;
    --accent-soft: rgba(20,184,166,.14);
    --success: #22c55e;
    --warning: #f59e0b;
    --danger: #f43f5e;
    --radius-sm: 8px;
    --radius-md: 12px;
    --radius-lg: 16px;
    --shadow-card: 0 16px 50px rgba(0,0,0,.22);
    --shadow-panel: 0 24px 90px rgba(0,0,0,.44);
    --focus-ring: 0 0 0 3px rgba(59,130,246,.25);

    /* Unified status system (redesign): xanh=ổn/online/xong · xanh dương=đang chạy ·
       vàng=cảnh báo/gần giới hạn · đỏ=lỗi/offline · xám=chờ/không hoạt động */
    --status-ok: #22c55e;
    --status-running: #38bdf8;
    --status-warn: #f59e0b;
    --status-error: #f43f5e;
    --status-idle: #8b95a5;
    --status-ok-soft: rgba(34,197,94,.14);
    --status-running-soft: rgba(56,189,248,.16);
    --status-warn-soft: rgba(245,158,11,.15);
    --status-error-soft: rgba(244,63,94,.15);
    --status-idle-soft: rgba(139,149,165,.14);
  }

  * { scrollbar-color: rgba(148,163,184,.35) transparent; }
  *:focus-visible { outline: 2px solid var(--primary-hover); outline-offset: 2px; }
  body {
    font-family: Inter, "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
    background:
      radial-gradient(circle at 14% 0%, rgba(20,184,166,.13), transparent 34rem),
      radial-gradient(circle at 90% 4%, rgba(59,130,246,.15), transparent 32rem),
      var(--app-bg);
    color: var(--text);
  }
  ::selection { background: rgba(59,130,246,.35); color: white; }
  ::-webkit-scrollbar { width: 10px; height: 10px; }
  ::-webkit-scrollbar-thumb { background: rgba(148,163,184,.22); border-radius: 999px; border: 3px solid transparent; background-clip: content-box; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(148,163,184,.38); border: 3px solid transparent; background-clip: content-box; }

  .bg-gray-950 { background-color: var(--app-bg) !important; }
  .bg-gray-900 { background-color: var(--surface) !important; }
  .bg-gray-800 { background-color: var(--surface-raised) !important; }
  .bg-gray-700 { background-color: var(--surface-elevated) !important; }
  .bg-indigo-950 { background-color: rgba(59,130,246,.16) !important; }
  .bg-indigo-900, .bg-indigo-800, .bg-indigo-700, .bg-indigo-600 { background-color: var(--primary) !important; }
  .hover\\:bg-indigo-500:hover, .hover\\:bg-indigo-600:hover { background-color: var(--primary-hover) !important; }
  .hover\\:bg-gray-800:hover, .hover\\:bg-gray-700:hover, .hover\\:bg-gray-600:hover { background-color: var(--surface-elevated) !important; }
  .border-gray-900, .border-gray-800, .border-gray-700, .border-indigo-800 { border-color: var(--border-soft) !important; }
  .border-indigo-700, .border-sky-700, .border-violet-700, .border-emerald-700, .border-amber-700 { border-color: var(--border-strong) !important; }
  .text-white, .text-gray-100 { color: var(--text-strong) !important; }
  .text-gray-200, .text-gray-300 { color: var(--text) !important; }
  .text-gray-400 { color: var(--text-muted) !important; }
  .text-gray-500, .text-gray-600 { color: var(--text-subtle) !important; }
  .text-indigo-400, .text-indigo-300 { color: #93c5fd !important; }
  .text-emerald-300, .text-emerald-400 { color: #6ee7b7 !important; }
  .text-red-300, .text-red-400 { color: #fda4af !important; }
  .text-yellow-300, .text-yellow-400, .text-amber-300 { color: #fcd34d !important; }

  button, input, select, textarea {
    transition: border-color .18s ease, background-color .18s ease, color .18s ease, box-shadow .18s ease, transform .18s ease;
  }
  button {
    min-height: 34px;
    border-radius: var(--radius-sm);
  }
  button:not(:disabled):active { transform: translateY(1px); }
  button:disabled { cursor: not-allowed; }
  input, select, textarea {
    border-color: var(--border-soft) !important;
    background-color: var(--surface-raised) !important;
    color: var(--text) !important;
  }
  input::placeholder, textarea::placeholder { color: var(--text-subtle) !important; }
  input:focus, select:focus, textarea:focus {
    border-color: rgba(96,165,250,.72) !important;
    box-shadow: var(--focus-ring);
  }
  pre {
    background:
      linear-gradient(180deg, rgba(255,255,255,.025), transparent),
      var(--app-bg-soft) !important;
    border-color: var(--border-soft) !important;
  }
  .rounded { border-radius: var(--radius-sm) !important; }
  .rounded-lg { border-radius: var(--radius-md) !important; }
  .rounded-xl { border-radius: var(--radius-lg) !important; }
  .rounded-2xl { border-radius: 18px !important; }

  .app-header {
    min-height: 64px;
    background: rgba(18,20,24,.88) !important;
    border-color: var(--border-soft) !important;
    backdrop-filter: blur(16px);
    box-shadow: 0 1px 0 rgba(255,255,255,.04), 0 18px 70px rgba(0,0,0,.22);
  }
  .brand-mark {
    width: 34px;
    height: 34px;
    border-radius: 11px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 800;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    box-shadow: 0 12px 28px rgba(20,184,166,.18);
  }
  .brand-title { font-size: 16px; font-weight: 760; color: var(--text-strong); line-height: 1.1; }
  .brand-subtitle { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
  #serverStatus {
    min-height: 34px;
    padding: 0 12px;
    border: 1px solid var(--border-soft);
    border-radius: 999px;
    background: rgba(255,255,255,.035);
  }
  .app-layout { height: calc(100dvh - 64px); }
  .app-sidebar {
    width: 280px !important;
    background: rgba(18,20,24,.76) !important;
    border-color: var(--border-soft) !important;
    backdrop-filter: blur(16px);
    overflow: hidden;
  }
  .app-main { background: rgba(9,9,11,.34); }
  .app-tabs {
    gap: 6px;
    padding: 10px 14px 0;
    background: rgba(18,20,24,.74) !important;
    border-color: var(--border-soft) !important;
    overflow-x: auto;
  }
  .app-tabs button {
    min-height: 42px;
    padding: 0 14px !important;
    border: 1px solid transparent;
    border-radius: 12px 12px 0 0;
    color: var(--text-muted) !important;
    white-space: nowrap;
  }
  .app-tabs button:hover {
    color: var(--text-strong) !important;
    background: rgba(255,255,255,.045);
  }
  .tab-active {
    color: #bfdbfe !important;
    border: 1px solid var(--border-soft) !important;
    border-bottom-color: var(--app-bg) !important;
    background: linear-gradient(180deg, rgba(59,130,246,.18), rgba(59,130,246,.06)) !important;
    font-weight: 700;
  }

  .method-row {
    min-height: 32px;
    border-radius: 10px;
    color: var(--text-muted);
  }
  .method-row:hover { background: rgba(255,255,255,.045); color: var(--text-strong); }
  .method-row.selected {
    background: linear-gradient(90deg, var(--primary-soft), rgba(20,184,166,.08));
    color: var(--text-strong);
    box-shadow: inset 3px 0 0 var(--primary);
  }
  .cat-header {
    background: rgba(9,9,11,.92);
    color: var(--text-subtle);
    letter-spacing: .02em;
    text-transform: uppercase;
  }
  .sf-btn {
    min-height: 28px;
    padding: 4px 10px;
    border: 1px solid var(--border-soft);
    border-radius: 999px;
    background: rgba(255,255,255,.04);
    color: var(--text-muted);
  }
  .sf-btn:hover { background: rgba(255,255,255,.07); color: var(--text-strong); }
  .sf-active {
    background: var(--primary-soft) !important;
    border-color: rgba(96,165,250,.45) !important;
    color: #bfdbfe !important;
  }

  .phase1-card,
  .bg-gray-900.border,
  section.bg-gray-900 {
    background:
      linear-gradient(180deg, rgba(255,255,255,.035), rgba(255,255,255,.012)),
      var(--surface) !important;
    border-color: var(--border-soft) !important;
    box-shadow: var(--shadow-card);
  }
  .phase1-card-hd,
  .phase1-card-bd {
    border-color: var(--border-soft) !important;
  }
  .phase1-subtab {
    min-height: 38px;
    border-radius: 999px;
    color: var(--text-muted);
  }
  .phase1-subtab:hover { background: rgba(255,255,255,.06); }
  .phase1-subtab.active {
    background: var(--primary-soft);
    border-color: rgba(96,165,250,.45);
    color: #dbeafe;
  }
  .phase1-field {
    border-radius: 10px;
    min-height: 38px;
  }
  .phase1-btn {
    min-height: 36px;
    border-radius: 10px;
    background: var(--primary);
    box-shadow: 0 10px 28px rgba(59,130,246,.18);
  }
  .phase1-btn:hover { background: var(--primary-hover); }
  .phase1-btn.secondary {
    background: rgba(255,255,255,.045);
    border-color: var(--border-soft);
    color: var(--text);
    box-shadow: none;
  }
  .phase1-btn.secondary:hover { background: rgba(255,255,255,.075); }
  .phase1-btn.danger {
    background: rgba(244,63,94,.13);
    border-color: rgba(244,63,94,.36);
    color: #fecdd3;
  }
  .phase1-badge {
    border-color: var(--border-soft);
    background: rgba(255,255,255,.045);
  }
  .phase1-table th {
    background: rgba(9,9,11,.94);
    color: var(--text-muted);
    text-transform: uppercase;
    font-size: 11px;
    letter-spacing: .02em;
  }
  .phase1-table td { border-color: var(--border-soft); color: var(--text); }
  .phase1-table tbody tr:hover td { background: rgba(255,255,255,.025); }
  .phase1-progress { background: rgba(255,255,255,.05); border-color: var(--border-soft); }
  .phase1-progress > span { background: linear-gradient(90deg, var(--accent), var(--success)); }
  .phase1-drawer,
  .tools-panel {
    background:
      linear-gradient(180deg, rgba(255,255,255,.04), rgba(255,255,255,.012)),
      var(--surface) !important;
    border-color: var(--border-soft) !important;
    box-shadow: var(--shadow-panel);
  }
  .tools-overlay { background: rgba(0,0,0,.64); backdrop-filter: blur(4px); }
  .tools-panel-hd, .tools-card-hd { border-color: var(--border-soft) !important; }
  .tp-card {
    background: rgba(255,255,255,.035);
    border-color: var(--border-soft);
    border-radius: 12px;
  }
  .tp-card:hover { border-color: rgba(96,165,250,.42); background: rgba(255,255,255,.055); }
  .tp-empty,
  #accountList > p,
  #historyList > p,
  #dataList > p,
  #eventLog > p,
  #chatMsgs > p {
    margin: 12px;
    padding: 18px;
    border: 1px dashed var(--border-strong);
    border-radius: var(--radius-lg);
    background: rgba(255,255,255,.028);
    color: var(--text-muted) !important;
    text-align: center;
  }
  .agent-status {
    background: rgba(18,20,24,.9);
    border-color: var(--border-soft);
  }
  .chat-total {
    background: rgba(255,255,255,.04);
    border-color: var(--border-soft);
    border-radius: 12px;
  }
  .md-bubble {
    box-shadow: 0 10px 30px rgba(0,0,0,.16);
  }

  #panel-data > div:first-child { width: min(380px, 38vw) !important; }
  #loginModal { backdrop-filter: blur(6px); }
  #loginModal > div {
    width: min(520px, calc(100vw - 32px)) !important;
    border-color: var(--border-soft) !important;
    background: var(--surface) !important;
    box-shadow: var(--shadow-panel);
  }

  @media (max-width: 1024px) {
    .app-sidebar { width: 248px !important; }
    .app-tabs { padding-left: 10px; padding-right: 10px; }
    .chat-inbox-shell { grid-template-columns:240px minmax(280px,340px) minmax(0,1fr); }
  }

  @media (max-width: 820px) {
    body { min-height: 100dvh; overflow: auto; }
    .app-header {
      position: sticky;
      top: 0;
      gap: 12px;
      padding: 12px 14px !important;
      align-items: flex-start !important;
      flex-wrap: wrap;
    }
    #serverStatus { margin-left: auto; }
    .app-layout {
      height: auto;
      min-height: calc(100dvh - 64px);
      flex-direction: column;
    }
    .app-sidebar {
      width: 100% !important;
      max-height: 38dvh;
      border-right: 0 !important;
      border-bottom: 1px solid var(--border-soft);
      overflow-y: auto;
    }
    .app-main { min-height: 680px; }
    .app-tabs { padding-top: 8px; }
    .app-tabs button { min-height: 44px; padding: 0 12px !important; }
    #panel-data { flex-direction: column; }
    #panel-data > div:first-child {
      width: 100% !important;
      max-height: 48dvh;
      border-right: 0 !important;
      border-bottom: 1px solid var(--border-soft);
    }
    #panel-messages { overflow-y:auto; }
    .chat-inbox-shell {
      display:flex;
      flex-direction:column;
      grid-template-columns:1fr;
      height:auto;
      min-height:100%;
    }
    .chat-filter-rail {
      flex:0 0 auto;
      max-height:none;
      overflow:visible;
      border-right:0;
      border-bottom:1px solid var(--border-soft);
    }
    .chat-conversation-list {
      flex:0 0 auto;
      min-height:280px;
      border-right:0;
      border-bottom:1px solid var(--border-soft);
    }
    .chat-workspace { min-height:520px; }
    .ai-settings-grid { grid-template-columns:1fr; }
    .ai-form-grid { grid-template-columns:1fr; }
    .ai-usage-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    #panel-messages > div:first-child,
    #panel-manage > div:first-child,
    #panel-listener > div:first-child,
    #panel-phase1 > div:first-child,
    #panel-mcp > div:first-child,
    #panel-data > div:nth-child(2) > div:first-child {
      gap: 8px !important;
      padding: 12px !important;
    }
    .phase1-card-hd { align-items: flex-start; }
    .phase1-card-hd .ml-auto { margin-left: 0 !important; }
    .phase1-drawer { top: 8px; right: 8px; bottom: 8px; width: calc(100vw - 16px); max-width: calc(100vw - 16px); }
  }

  @media (max-width: 520px) {
    .brand-subtitle { display: none; }
    .brand-title { font-size: 15px; }
    #serverStatus { width: 100%; justify-content: center; }
    .app-sidebar { max-height: 44dvh; }
    .ai-usage-grid { grid-template-columns:1fr; }
    #panel-ai > .supporting-panel-header .listener-secondary-action {
      width:100%;
      margin-left:0 !important;
    }
    .phase1-card-bd, .phase1-card-hd { padding: 12px; }
    .phase1-kv { grid-template-columns: 1fr; }
    .tools-panel { width: calc(100vw - 16px); max-width: calc(100vw - 16px); }
    #loginModal { align-items: flex-start; padding: 12px; overflow-y: auto; }
    #loginModal > div { max-height: calc(100dvh - 24px); }
    textarea { min-height: 42px; }
    button { min-height: 40px; }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: .01ms !important;
      animation-iteration-count: 1 !important;
      scroll-behavior: auto !important;
      transition-duration: .01ms !important;
    }
  }

  /* Second-pass premium polish */
  :root {
    --app-bg: #070a0f;
    --app-bg-soft: #0a0f17;
    --surface: #10151e;
    --surface-raised: #151b26;
    --surface-elevated: #1c2431;
    --border-soft: rgba(148,163,184,.14);
    --border-strong: rgba(203,213,225,.20);
    --text-strong: #fbfdff;
    --text: #dbe4ef;
    --text-muted: #a8b3c2;
    --text-subtle: #748196;
    --primary: #2f7df6;
    --primary-hover: #5ea1ff;
    --primary-soft: rgba(47,125,246,.18);
    --accent: #18c7b6;
    --accent-soft: rgba(24,199,182,.14);
    --radius-sm: 10px;
    --radius-md: 14px;
    --radius-lg: 18px;
    --shadow-card: inset 0 1px 0 rgba(255,255,255,.055), 0 18px 52px rgba(0,0,0,.26);
    --shadow-panel: inset 0 1px 0 rgba(255,255,255,.06), 0 28px 92px rgba(0,0,0,.48);
    --focus-ring: 0 0 0 3px rgba(94,161,255,.26);
  }

  body {
    background:
      linear-gradient(180deg, rgba(255,255,255,.018), rgba(255,255,255,0) 24rem),
      radial-gradient(ellipse at 16% 0%, rgba(24,199,182,.12), transparent 34rem),
      radial-gradient(ellipse at 88% 0%, rgba(47,125,246,.14), transparent 32rem),
      var(--app-bg);
  }

  .app-header {
    min-height: 68px;
    padding-top: 14px !important;
    padding-bottom: 14px !important;
    background:
      linear-gradient(180deg, rgba(255,255,255,.075), rgba(255,255,255,.018)),
      rgba(11,16,24,.88) !important;
    box-shadow: inset 0 -1px 0 rgba(255,255,255,.05), 0 18px 60px rgba(0,0,0,.28);
  }
  .brand-mark {
    width: 38px;
    height: 38px;
    border-radius: 13px;
    background: linear-gradient(135deg, #2f7df6 0%, #16b8c5 54%, #18c78e 100%);
    box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 16px 34px rgba(47,125,246,.28);
  }
  .brand-title {
    font-size: 17px;
    font-weight: 800;
    letter-spacing: .005em;
  }
  .brand-subtitle {
    color: var(--text-muted);
    font-size: 12.5px;
  }
  #serverStatus {
    background: rgba(255,255,255,.055);
    border-color: var(--border-soft);
    color: var(--text);
    font-weight: 650;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.055);
  }

  .app-layout { height: calc(100dvh - 68px); }
  .app-sidebar {
    background:
      linear-gradient(180deg, rgba(255,255,255,.045), rgba(255,255,255,.012)),
      rgba(11,16,24,.82) !important;
    box-shadow: inset -1px 0 0 rgba(255,255,255,.035);
  }
  .account-rail-header,
  .proxy-rail,
  .sidebar-refresh {
    border-color: var(--border-soft) !important;
  }
  .sidebar-login-action,
  .proxy-toggle,
  .sidebar-refresh button {
    border: 1px solid var(--border-soft) !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.06);
  }
  .app-sidebar > div:first-child,
  .app-sidebar > div:last-child {
    background: rgba(255,255,255,.018);
  }
  #accountList > div,
  .account-card {
    border: 1px solid transparent;
    border-radius: 14px;
    transition: background-color .18s ease, border-color .18s ease, transform .18s ease;
  }
  #accountList > div:hover,
  .account-card:hover {
    background: rgba(255,255,255,.055);
    border-color: var(--border-soft);
    transform: translateY(-1px);
  }
  .selected-account-card {
    background:
      linear-gradient(90deg, rgba(47,125,246,.18), rgba(24,199,182,.08)),
      rgba(255,255,255,.035) !important;
    border-color: rgba(94,161,255,.40) !important;
    box-shadow: inset 3px 0 0 var(--primary), inset 0 1px 0 rgba(255,255,255,.06);
  }
  .offline-account-card {
    border-color: rgba(244,63,94,.30) !important;
    background:
      linear-gradient(90deg, rgba(244,63,94,.12), rgba(245,158,11,.05)),
      rgba(255,255,255,.025) !important;
  }
  .account-status-line {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    margin-top: 3px;
    font-size: 11px;
  }
  .account-status-dot {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: #22c55e;
    box-shadow: 0 0 0 3px rgba(34,197,94,.14);
  }
  .account-status-dot.offline {
    background: #f43f5e;
    box-shadow: 0 0 0 3px rgba(244,63,94,.14);
  }
  .account-status-text {
    min-width: 0;
    color: var(--text-muted);
  }
  .account-relogin-button {
    border: 1px solid rgba(14,165,233,.58);
    background: rgba(14,165,233,.10);
    color: #bae6fd;
    border-radius: 10px;
    padding: 6px 8px;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
  }
  .account-relogin-button:hover {
    border-color: rgba(56,189,248,.9);
    color: white;
  }

  .app-main {
    background:
      linear-gradient(180deg, rgba(255,255,255,.014), rgba(255,255,255,0)),
      rgba(7,10,15,.42);
  }
  .app-tabs {
    min-height: 60px;
    align-items: center;
    padding: 10px 16px !important;
    gap: 8px;
    background: rgba(11,16,24,.72) !important;
    overflow-y: hidden;
  }
  .app-tabs button {
    min-height: 38px;
    padding: 0 15px !important;
    border-radius: 999px !important;
    border-color: transparent !important;
    background: rgba(255,255,255,.028);
    color: var(--text-muted) !important;
  }
  .app-tabs button:hover {
    background: rgba(255,255,255,.065);
    color: var(--text-strong) !important;
    transform: translateY(-1px);
  }
  .app-tabs button.tab-active {
    color: #fff !important;
    border-color: rgba(94,161,255,.44) !important;
    background:
      linear-gradient(135deg, rgba(47,125,246,.92), rgba(24,199,182,.42)) !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 12px 28px rgba(47,125,246,.26);
  }

  #panel-data > div:first-child {
    background: linear-gradient(180deg, rgba(255,255,255,.022), rgba(255,255,255,.008));
  }
  #panel-data > div:nth-child(2) > div:first-child,
  #panel-listener > div:first-child,
  #panel-manage > div:first-child,
  #panel-phase1 > div:first-child,
  #panel-mcp > div:first-child {
    background:
      linear-gradient(180deg, rgba(255,255,255,.04), rgba(255,255,255,.012)),
      rgba(12,17,25,.88) !important;
    border-color: var(--border-soft) !important;
  }
  #eventLog,
  #dataPreviewWrap,
  #historyList {
    background:
      radial-gradient(ellipse at top left, rgba(47,125,246,.055), transparent 34rem),
      var(--app-bg-soft) !important;
  }

  button.bg-indigo-600,
  button.bg-indigo-700,
  .phase1-btn:not(.secondary):not(.danger) {
    background: linear-gradient(135deg, var(--primary), #1d9bd8) !important;
    color: white !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.20), 0 12px 28px rgba(47,125,246,.22);
  }
  button.border,
  .phase1-btn.secondary {
    background: rgba(255,255,255,.045) !important;
    border-color: var(--border-soft) !important;
    color: var(--text) !important;
  }
  button.border:hover,
  .phase1-btn.secondary:hover {
    background: rgba(255,255,255,.08) !important;
    border-color: var(--border-strong) !important;
  }
  button.text-red-300,
  .phase1-btn.danger {
    background: rgba(244,63,94,.10) !important;
    border-color: rgba(244,63,94,.36) !important;
    color: #fecdd3 !important;
  }

  .method-row {
    min-height: 34px;
    padding-top: 5px;
    padding-bottom: 5px;
  }
  .method-row.selected {
    background: linear-gradient(90deg, rgba(47,125,246,.18), rgba(24,199,182,.10));
    box-shadow: inset 3px 0 0 var(--primary), inset 0 1px 0 rgba(255,255,255,.04);
  }
  .cat-header {
    padding-top: 8px;
    padding-bottom: 5px;
    font-weight: 750;
    color: #7f8da3;
  }

  .phase1-card,
  .bg-gray-900.border,
  section.bg-gray-900 {
    border-radius: 18px !important;
    background:
      linear-gradient(180deg, rgba(255,255,255,.05), rgba(255,255,255,.014)),
      rgba(16,21,30,.94) !important;
    border-color: var(--border-soft) !important;
    box-shadow: var(--shadow-card);
    transition: border-color .18s ease, transform .18s ease, box-shadow .18s ease;
  }
  .phase1-card:hover,
  .bg-gray-900.border:hover,
  section.bg-gray-900:hover {
    border-color: rgba(148,163,184,.24) !important;
    transform: translateY(-1px);
    box-shadow: inset 0 1px 0 rgba(255,255,255,.065), 0 22px 58px rgba(0,0,0,.30);
  }
  .phase1-card-hd {
    min-height: 58px;
    padding: 15px 18px;
    background: rgba(255,255,255,.018);
  }
  .phase1-card-bd { padding: 18px; }
  .phase1-card h3,
  section.bg-gray-900 h3 {
    font-weight: 760;
    letter-spacing: .002em;
  }
  .phase1-table th {
    padding-top: 12px;
    padding-bottom: 12px;
    background: rgba(8,12,18,.96);
    color: #94a3b8;
    border-bottom: 1px solid var(--border-soft);
  }
  .phase1-table td {
    padding-top: 12px;
    padding-bottom: 12px;
    line-height: 1.48;
  }
  .phase1-table tbody tr:hover td {
    background: rgba(47,125,246,.045);
  }

  input, select, textarea {
    background: rgba(255,255,255,.045) !important;
    border-color: var(--border-soft) !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.035);
  }
  input:hover, select:hover, textarea:hover {
    border-color: rgba(148,163,184,.26) !important;
  }

  .tp-empty,
  #accountList > p,
  #historyList > p,
  #dataList > p,
  #eventLog > p,
  #chatMsgs > p {
    padding: 22px;
    border-radius: 18px;
    background:
      linear-gradient(180deg, rgba(255,255,255,.04), rgba(255,255,255,.015)),
      rgba(255,255,255,.018);
    border-color: rgba(148,163,184,.22);
    color: var(--text-muted) !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.045);
  }

  .tools-panel,
  .phase1-drawer,
  #loginModal > div {
    background:
      linear-gradient(180deg, rgba(255,255,255,.055), rgba(255,255,255,.014)),
      rgba(11,16,24,.98) !important;
    border-color: var(--border-soft) !important;
    box-shadow: var(--shadow-panel);
  }
  .tp-card {
    border-radius: 14px;
    background:
      linear-gradient(180deg, rgba(255,255,255,.035), rgba(255,255,255,.014)),
      rgba(255,255,255,.022);
  }
  .tp-card:hover {
    border-color: rgba(94,161,255,.44);
    transform: translateY(-1px);
  }
  .agent-status {
    min-height: 34px;
    background: rgba(11,16,24,.90);
  }
  .md-bubble,
  .chat-total {
    box-shadow: inset 0 1px 0 rgba(255,255,255,.045), 0 12px 34px rgba(0,0,0,.20);
  }

  @media (max-width: 820px) {
    .app-header {
      min-height: 62px;
      align-items: center !important;
      padding: 12px 14px !important;
    }
    .app-layout { min-height: calc(100dvh - 62px); }
    .app-sidebar {
      display: grid !important;
      grid-template-columns: auto minmax(0, 1fr) auto auto;
      grid-template-areas: "account-head account-list proxy refresh";
      align-items: center;
      gap: 8px;
      width: 100% !important;
      max-height: none;
      padding: 8px 10px;
      overflow: visible;
      border-right: 0 !important;
      border-bottom: 1px solid var(--border-soft);
    }
    .account-rail-header {
      grid-area: account-head;
      min-width: 0;
      padding: 0 !important;
      border: 0 !important;
      gap: 8px;
      background: transparent !important;
    }
    .account-rail-title {
      display: none;
    }
    .sidebar-login-action {
      width: 40px;
      min-width: 40px;
      height: 40px;
      padding: 0 !important;
      border-radius: 12px !important;
      font-size: 0 !important;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .sidebar-login-action::before {
      content: "+";
      font-size: 22px;
      line-height: 1;
      font-weight: 800;
    }
    #accountList {
      grid-area: account-list;
      min-height: 44px;
      padding: 0 !important;
      display: flex;
      align-items: stretch;
      gap: 8px;
      overflow-x: auto;
      overflow-y: hidden;
      overscroll-behavior-inline: contain;
      scrollbar-width: none;
    }
    #accountList::-webkit-scrollbar {
      display: none;
    }
    #accountList > div,
    .account-card {
      flex: 0 0 min(280px, 100%);
      min-width: 0;
      padding: 8px 10px !important;
      transform: none !important;
    }
    #accountList > p {
      margin: 0;
      min-height: 40px;
      width: 100%;
      padding: 10px 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
    }
    .account-card p {
      line-height: 1.2;
    }
    .proxy-rail {
      grid-area: proxy;
      position: relative;
      border: 0 !important;
      background: transparent !important;
    }
    .proxy-toggle {
      width: 40px;
      height: 40px;
      padding: 0 !important;
      justify-content: center !important;
      border-radius: 12px !important;
      background: rgba(255,255,255,.045) !important;
    }
    .proxy-text {
      display: none;
    }
    #proxyToggleIcon {
      margin-left: 4px;
      font-size: 10px;
    }
    #proxyPanel {
      position: fixed;
      left: 12px;
      right: 12px;
      top: 122px;
      z-index: 50;
      max-height: calc(100dvh - 148px);
      overflow-y: auto;
      padding: 12px !important;
      border: 1px solid var(--border-soft);
      border-radius: 16px;
      background:
        linear-gradient(180deg, rgba(255,255,255,.06), rgba(255,255,255,.018)),
        rgba(11,16,24,.98);
      box-shadow: var(--shadow-panel);
    }
    .sidebar-refresh {
      grid-area: refresh;
      padding: 0 !important;
      border: 0 !important;
      background: transparent !important;
    }
    .sidebar-refresh button {
      width: 40px;
      min-width: 40px;
      height: 40px;
      padding: 0 !important;
      border-radius: 12px !important;
      font-size: 0 !important;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: rgba(255,255,255,.045) !important;
    }
    .sidebar-refresh button::before {
      content: "↻";
      font-size: 16px;
      line-height: 1;
    }
    .app-tabs {
      min-height: 58px;
      padding: 9px 12px !important;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .app-tabs::-webkit-scrollbar {
      display: none;
    }
    .app-tabs button {
      min-height: 40px;
      padding: 0 13px !important;
      flex: 0 0 auto;
    }
    #panel-data > div:first-child {
      max-height: 42dvh;
    }
  }

  @media (max-width: 520px) {
    .app-header {
      flex-wrap: nowrap;
      gap: 10px;
    }
    .brand-mark {
      width: 34px;
      height: 34px;
      border-radius: 12px;
    }
    .brand-title { font-size: 14px; }
    #serverStatus {
      width: auto;
      min-width: 78px;
      margin-left: auto;
      padding: 0 10px;
      justify-content: center;
      font-size: 12px;
    }
    .app-sidebar {
      grid-template-columns: 40px minmax(0, 1fr) 40px 40px;
      gap: 6px;
      padding: 7px 8px;
    }
    #accountList {
      min-height: 40px;
    }
    #accountList > div,
    .account-card {
      flex-basis: 100%;
      padding: 7px 9px !important;
      border-radius: 12px;
    }
    #accountList .mono,
    #accountList .account-proxy-line {
      display: none;
    }
    .app-tabs {
      display: grid !important;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      min-height: auto;
      gap: 6px;
      padding: 8px !important;
      overflow: visible;
    }
    .app-tabs button {
      width: 100%;
      min-width: 0;
      min-height: 38px;
      padding: 0 8px !important;
      justify-content: center;
      white-space: normal;
      line-height: 1.12;
      border-radius: 12px !important;
    }
    #proxyPanel {
      top: 112px;
      max-height: calc(100dvh - 132px);
    }
    .phase1-card-hd,
    .phase1-card-bd { padding: 14px; }
  }

  /* Product simplification pass */
  .app-tabs .core-tab {
    font-weight: 760;
  }
  .utility-action {
    min-height: 32px;
    border-radius: 999px !important;
    border: 1px solid var(--border-soft) !important;
    background: rgba(255,255,255,.035) !important;
    color: var(--text) !important;
    transition: background-color .18s ease, border-color .18s ease, color .18s ease, transform .18s ease;
  }
  .utility-action:hover {
    background: rgba(255,255,255,.075) !important;
    border-color: var(--border-strong) !important;
    color: var(--text-strong) !important;
    transform: translateY(-1px);
  }
  .workflow-toolbar {
    row-gap: 10px !important;
  }
  .toolbar-context {
    min-width: min(100%, 300px);
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1 1 360px;
    min-height: 40px;
  }
  .toolbar-context select {
    min-height: 38px;
    max-width: 100%;
  }
  .toolbar-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .toolbar-actions {
    margin-left: auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    flex-wrap: wrap;
  }
  .toolbar-secondary {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }
  .action-button {
    min-height: 36px;
    padding: 7px 12px;
    border-radius: 999px !important;
    font-size: 12px;
    line-height: 1;
    font-weight: 700;
    white-space: nowrap;
  }
  .action-primary {
    border: 1px solid rgba(94,161,255,.48) !important;
    background: linear-gradient(135deg, var(--primary), #1d9bd8) !important;
    color: #fff !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 12px 28px rgba(47,125,246,.24);
  }
  .action-primary:hover {
    background: linear-gradient(135deg, var(--primary-hover), #24b0ea) !important;
    transform: translateY(-1px);
  }
  .action-secondary,
  #chatMcpBtn:not(.hidden) {
    border: 1px solid var(--border-soft) !important;
    background: rgba(255,255,255,.045) !important;
    color: var(--text) !important;
    box-shadow: none !important;
  }
  .action-secondary:hover,
  #chatMcpBtn:not(.hidden):hover {
    background: rgba(255,255,255,.08) !important;
    border-color: var(--border-strong) !important;
    color: var(--text-strong) !important;
  }
  .action-danger {
    border: 1px solid rgba(244,63,94,.36) !important;
    background: rgba(244,63,94,.10) !important;
    color: #fecdd3 !important;
  }
  .action-menu {
    position: relative;
    flex: 0 0 auto;
  }
  .action-menu > summary {
    min-height: 36px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 7px 12px;
    border: 1px solid var(--border-soft);
    border-radius: 999px;
    background: rgba(255,255,255,.035);
    color: var(--text-muted);
    font-size: 12px;
    font-weight: 750;
    cursor: pointer;
    list-style: none;
    user-select: none;
  }
  .action-menu > summary::-webkit-details-marker { display: none; }
  .action-menu > summary::after {
    content: "⌄";
    color: var(--text-subtle);
    font-size: 13px;
    line-height: 1;
  }
  .action-menu[open] > summary,
  .action-menu > summary:hover {
    background: rgba(255,255,255,.075);
    border-color: var(--border-strong);
    color: var(--text-strong);
  }
  .action-menu-panel {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    z-index: 30;
    width: min(360px, calc(100vw - 32px));
    padding: 10px;
    border: 1px solid var(--border-soft);
    border-radius: 16px;
    background:
      linear-gradient(180deg, rgba(255,255,255,.055), rgba(255,255,255,.018)),
      var(--surface);
    box-shadow: var(--shadow-panel);
  }
  .action-menu-section + .action-menu-section {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--border-soft);
  }
  .action-menu-label {
    display: block;
    margin: 0 0 8px;
    color: var(--text-subtle);
    font-size: 11px;
    font-weight: 800;
    letter-spacing: .02em;
    text-transform: uppercase;
  }
  .action-menu-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .action-menu-panel button,
  .action-menu-panel select {
    width: 100%;
    min-height: 36px;
    justify-content: center;
  }
  .action-menu-panel button {
    border: 1px solid var(--border-soft);
    background: rgba(255,255,255,.045);
    color: var(--text);
    font-size: 12px;
    font-weight: 700;
  }
  .action-menu-panel button:hover {
    background: rgba(255,255,255,.08);
    border-color: var(--border-strong);
    color: var(--text-strong);
  }
  .chat-toolbar-primary {
    align-items: center;
    flex-wrap: wrap;
  }
  .chat-toolbar-primary .chat-primary-action {
    order: 1;
  }
  .chat-toolbar-primary .toolbar-secondary {
    order: 2;
  }
  #chatMcpBtn {
    order: 3;
  }
  #chatMcpBtn:not(.hidden) {
    min-height: 36px;
    padding: 7px 12px;
    border-radius: 999px !important;
    font-size: 12px;
    font-weight: 700;
  }
  .chat-destructive-action {
    display: none !important;
  }
  .chat-toolbar-primary .chat-primary-action {
    background: linear-gradient(135deg, var(--primary), #1d9bd8) !important;
    color: #fff !important;
    border-color: rgba(94,161,255,.42) !important;
  }
  .phase1-advanced-card.hidden,
  .phase1-advanced-subtab.hidden,
  .advanced-nav.hidden,
  .advanced-only.hidden {
    display: none !important;
  }
  #proxyPanel.hidden {
    display: none !important;
  }
  body.panel-modal-open {
    overflow: hidden;
  }
  .listener-toolbar {
    display: grid !important;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px !important;
    background:
      linear-gradient(180deg, rgba(255,255,255,.045), rgba(255,255,255,.014)),
      rgba(12,17,25,.92) !important;
  }
  .listener-toolbar-main {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }
  .listener-account-field {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: min(100%, 320px);
  }
  .listener-account-field > span {
    color: var(--text-muted);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .04em;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .listener-account-field select {
    min-width: 210px;
  }
  .listener-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
  }
  .listener-primary-action {
    min-height: 38px;
    padding: 0 16px !important;
    border-radius: 999px !important;
    background: linear-gradient(135deg, #059669, #0d9488) !important;
    border: 1px solid rgba(45,212,191,.34) !important;
    box-shadow: 0 12px 28px rgba(13,148,136,.20);
  }
  .listener-secondary-action {
    min-height: 36px;
    border-radius: 999px !important;
    background: rgba(255,255,255,.035) !important;
    border: 1px solid var(--border-soft) !important;
    color: var(--text-muted) !important;
  }
  .listener-filter-disclosure {
    border: 1px solid var(--border-soft);
    border-radius: 14px;
    background: rgba(255,255,255,.025);
    overflow: hidden;
  }
  .listener-filter-disclosure > summary {
    min-height: 38px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 12px;
    cursor: pointer;
    user-select: none;
    color: var(--text);
    font-size: 12px;
    font-weight: 650;
    list-style: none;
  }
  .listener-filter-disclosure > summary::-webkit-details-marker {
    display: none;
  }
  .listener-filter-disclosure > summary::after {
    content: "Mở";
    margin-left: auto;
    color: var(--text-muted);
    font-size: 11px;
    font-weight: 600;
  }
  .listener-filter-disclosure[open] > summary::after {
    content: "Thu gọn";
  }
  .listener-filter-summary {
    border: 1px solid var(--border-soft);
    border-radius: 999px;
    padding: 2px 8px;
    color: #a7f3d0;
    background: rgba(16,185,129,.10);
    font-size: 11px;
    font-weight: 700;
  }
  .listener-filter-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 0 10px 10px;
  }
  .listener-filter-chip {
    min-height: 32px;
    border: 1px solid var(--border-soft);
    border-radius: 999px !important;
    background: rgba(255,255,255,.035) !important;
    color: var(--text-muted);
  }
  .listener-filter-chip:hover {
    border-color: var(--border-strong);
    color: var(--text);
  }
  .supporting-panel-sidebar {
    background:
      linear-gradient(180deg, rgba(255,255,255,.035), rgba(255,255,255,.012)),
      rgba(12,17,25,.92) !important;
  }
  .supporting-panel-header {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 14px 16px;
  }
  .supporting-panel-header-main {
    min-width: 0;
  }
  .supporting-panel-kicker {
    margin-bottom: 4px;
    color: #7dd3fc;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: .08em;
    text-transform: uppercase;
  }
  .supporting-panel-title {
    color: var(--text-strong);
    font-size: 14px;
    font-weight: 760;
  }
  .supporting-panel-subtitle {
    margin-top: 4px;
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.45;
  }
  .supporting-disclosure {
    border-bottom: 1px solid var(--border-soft);
  }
  .supporting-disclosure > summary {
    min-height: 40px;
    display: flex;
    align-items: center;
    padding: 0 14px;
    color: var(--text);
    cursor: pointer;
    font-size: 12px;
    font-weight: 650;
    list-style: none;
  }
  .supporting-disclosure > summary::-webkit-details-marker {
    display: none;
  }
  .supporting-disclosure > summary::after {
    content: "Mở";
    margin-left: auto;
    color: var(--text-muted);
    font-size: 11px;
  }
  .supporting-disclosure[open] > summary::after {
    content: "Thu gọn";
  }
  .supporting-action-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    padding: 0 12px 12px;
  }
  .supporting-action-btn {
    min-height: 38px;
    border-radius: 10px !important;
    background: rgba(255,255,255,.035) !important;
    border-color: var(--border-soft) !important;
  }
  .supporting-action-btn:hover {
    border-color: rgba(125,211,252,.35) !important;
  }
  .supporting-result-panel {
    background:
      linear-gradient(180deg, rgba(255,255,255,.025), rgba(255,255,255,.008)),
      rgba(6,10,16,.96) !important;
  }
  .supporting-danger {
    border-color: rgba(244,63,94,.34) !important;
    color: #fecdd3 !important;
    background: rgba(244,63,94,.08) !important;
  }
  .advanced-panel-note {
    border: 1px solid var(--border-soft);
    border-radius: 14px;
    background: rgba(125,211,252,.055);
    color: var(--text-muted);
    padding: 12px;
    font-size: 12px;
    line-height: 1.5;
  }
  .advanced-drawer-header {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 14px 16px;
    border-bottom: 1px solid var(--border-soft);
  }
  .advanced-drawer-kicker {
    margin-bottom: 3px;
    color: #7dd3fc;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: .08em;
    text-transform: uppercase;
  }
  .advanced-code-panel {
    background:
      linear-gradient(180deg, rgba(14,165,233,.06), transparent 160px),
      #020617 !important;
    min-width: 0;
  }

  @media (max-width: 820px) {
    .workflow-toolbar {
      align-items: stretch !important;
    }
    .toolbar-context {
      flex: 1 1 100%;
      align-items: flex-start;
      flex-wrap: wrap;
    }
    .toolbar-actions {
      width: 100%;
      margin-left: 0;
      justify-content: flex-start;
    }
    .toolbar-secondary {
      flex: 1 1 280px;
    }
    .action-primary {
      flex: 0 0 auto;
    }
    .action-menu {
      margin-left: auto;
    }
    .action-menu-panel {
      position: fixed;
      top: auto;
      right: 12px;
      left: 12px;
      width: auto;
      max-height: min(70dvh, 520px);
      overflow-y: auto;
    }
    .listener-toolbar-main {
      align-items: stretch;
      flex-wrap: wrap;
    }
    .listener-account-field {
      flex: 1 1 100%;
      min-width: 0;
    }
    .listener-account-field select {
      flex: 1;
      min-width: 0;
    }
    .listener-actions {
      width: 100%;
      margin-left: 0;
      justify-content: flex-start;
    }
    .listener-filter-disclosure {
      width: 100%;
    }
    .tools-panel,
    .phase1-drawer {
      top: 8px;
      right: 8px;
      bottom: 8px;
      width: calc(100vw - 16px);
      max-width: calc(100vw - 16px);
      border-radius: 14px;
    }
    .supporting-panel-header {
      padding: 12px;
    }
  }

  @media (max-width: 520px) {
    .toolbar-context select {
      min-width: 0;
    }
    .manage-toolbar .toolbar-context {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
    }
    .manage-toolbar #manageAccount {
      width: 100%;
    }
    .manage-toolbar #manageSource {
      width: auto;
      max-width: 132px;
    }
    .toolbar-meta {
      width: 100%;
      gap: 6px;
    }
    .toolbar-actions {
      display: flex;
      align-items: stretch;
      justify-content: flex-start;
    }
    .toolbar-secondary {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      overflow: visible;
      width: 100%;
      order: 3;
    }
    .toolbar-secondary .action-button,
    .toolbar-secondary .utility-action {
      width: 100%;
      min-width: 0;
      min-height: 40px;
      justify-content: center;
    }
    .action-primary {
      flex: 1 1 190px;
      min-height: 42px;
      justify-content: center;
      order: 1;
    }
    .action-menu {
      order: 2;
      margin-left: 0;
    }
    #chatMcpBtn:not(.hidden) {
      order: 4;
      width: 100%;
      min-height: 40px;
    }
    .action-menu-grid {
      grid-template-columns: 1fr;
    }
    .listener-toolbar {
      padding: 12px !important;
    }
    .listener-actions {
      display: grid;
      grid-template-columns: 1fr;
    }
    .listener-primary-action,
    .listener-secondary-action {
      width: 100%;
      justify-content: center;
    }
    .listener-filter-disclosure > summary {
      min-height: 42px;
    }
    .listener-filter-list,
    .supporting-action-grid {
      grid-template-columns: 1fr;
    }
    .listener-filter-chip {
      width: 100%;
    }
    .tools-panel-hd,
    .advanced-drawer-header {
      padding: 12px;
    }
    .tools-search {
      margin: 10px 12px 0;
    }
  }

  /* Campaign section redesign */
  #panel-phase1 {
    background:
      radial-gradient(circle at 16% 0%, rgba(20,184,166,.10), transparent 30rem),
      radial-gradient(circle at 92% 0%, rgba(59,130,246,.12), transparent 30rem),
      var(--app-bg) !important;
  }
  .campaign-header {
    display: grid;
    grid-template-columns: minmax(240px, 1fr) auto;
    gap: 18px;
    align-items: center;
    padding: 18px 22px;
    border-bottom: 1px solid var(--border-soft);
    background:
      linear-gradient(180deg, rgba(255,255,255,.045), rgba(255,255,255,.014)),
      rgba(12,17,25,.90);
  }
  .campaign-eyebrow {
    color: #7dd3fc;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: .16em;
    text-transform: uppercase;
  }
  .campaign-title {
    margin-top: 4px;
    font-size: 24px;
    line-height: 1.08;
    font-weight: 820;
    color: var(--text-strong);
  }
  .campaign-subtitle {
    margin-top: 7px;
    max-width: 680px;
    color: var(--text-muted);
    font-size: 13px;
    line-height: 1.5;
  }
  .campaign-header-side {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 12px;
    min-width: min(100%, 540px);
  }
  .campaign-nav {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 7px;
  }
  .campaign-controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;
  }
  .campaign-status-pill {
    min-height: 38px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 22px;
    border-bottom: 1px solid var(--border-soft);
    background: rgba(8,12,18,.82);
    font-size: 12px;
    font-weight: 650;
  }
  .campaign-status-pill::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 999px;
    background: currentColor;
    box-shadow: 0 0 0 4px color-mix(in srgb, currentColor 15%, transparent);
  }
  .campaign-scroll {
    padding: 18px;
  }
  .campaign-view {
    max-width: 1500px;
    margin: 0 auto;
    min-width: 0;
  }
  .campaign-view > *,
  .campaign-split > *,
  .campaign-workflow-grid > *,
  .campaign-stack > *,
  .phase1-card {
    min-width: 0;
  }
  .campaign-kpi-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 14px;
  }
  .campaign-kpi-card {
    position: relative;
    min-height: 136px;
    padding: 18px;
    overflow: hidden;
  }
  .campaign-kpi-card::after {
    content: "";
    position: absolute;
    inset: auto -36px -46px auto;
    width: 126px;
    height: 126px;
    border-radius: 50%;
    background: var(--card-glow, rgba(59,130,246,.15));
    filter: blur(4px);
  }
  .campaign-kpi-label {
    position: relative;
    color: var(--text-muted);
    font-size: 11px;
    font-weight: 800;
    letter-spacing: .12em;
    text-transform: uppercase;
  }
  .campaign-kpi-value {
    position: relative;
    margin-top: 14px;
    font-size: 34px;
    line-height: 1;
    font-weight: 830;
    color: var(--text-strong);
  }
  .campaign-kpi-meta {
    position: relative;
    margin-top: 11px;
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.45;
  }
  .campaign-action-strip {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }
  .campaign-action-tile {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    min-height: 72px;
    padding: 14px 16px;
    border: 1px solid var(--border-soft);
    border-radius: 18px;
    background:
      linear-gradient(180deg, rgba(255,255,255,.042), rgba(255,255,255,.015)),
      rgba(18,24,33,.86);
    color: var(--text);
    text-align: left;
  }
  .campaign-action-tile:hover {
    border-color: rgba(96,165,250,.45);
    background:
      linear-gradient(180deg, rgba(59,130,246,.11), rgba(20,184,166,.045)),
      rgba(18,24,33,.95);
    transform: translateY(-1px);
  }
  .campaign-action-title {
    display: block;
    color: var(--text-strong);
    font-size: 13px;
    font-weight: 800;
  }
  .campaign-action-meta {
    display: block;
    margin-top: 3px;
    color: var(--text-muted);
    font-size: 12px;
  }
  .campaign-action-arrow {
    color: #93c5fd;
    font-weight: 900;
  }
  .campaign-insights-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 16px;
  }
  .campaign-insight-body {
    display: grid;
    gap: 10px;
    padding: 16px;
  }
  #phase1QueueStatusBoard.campaign-insight-body {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  #phase1FunnelBoard.campaign-insight-body {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .campaign-status-button,
  .campaign-funnel-button {
    min-height: 76px;
    padding: 13px;
    border: 1px solid var(--border-soft);
    border-radius: 14px;
    background: rgba(255,255,255,.028);
    text-align: left;
  }
  .campaign-status-button:hover,
  .campaign-funnel-button:hover {
    border-color: rgba(96,165,250,.48);
    background: rgba(59,130,246,.08);
    transform: translateY(-1px);
  }
  .campaign-status-button strong,
  .campaign-funnel-button strong {
    display: block;
    margin-top: 3px;
    color: var(--text-strong);
    font-size: 20px;
  }
  .campaign-split {
    display: grid;
    grid-template-columns: minmax(360px, .78fr) minmax(0, 1.22fr);
    gap: 16px;
    align-items: start;
  }
  .campaign-workflow-grid {
    display: grid;
    grid-template-columns: minmax(340px, .82fr) minmax(0, 1.18fr);
    gap: 16px;
    align-items: start;
  }
  .campaign-stack {
    display: grid;
    gap: 16px;
  }
  .campaign-card-title {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .campaign-card-title h3 {
    margin: 0;
  }
  .campaign-card-subtitle {
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.45;
  }
  .campaign-filter-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-left: auto;
  }
  .campaign-filter-bar .phase1-field {
    min-width: 150px;
  }
  .campaign-search {
    min-width: 220px;
  }
  .campaign-result-panel {
    min-height: 36px;
    padding: 10px 12px;
    border: 1px solid var(--border-soft);
    border-radius: 12px;
    background: rgba(255,255,255,.025);
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.5;
  }
  .campaign-table-wrap {
    overflow: auto;
    border-top: 1px solid var(--border-soft);
    width: 100%;
    max-width: 100%;
    overscroll-behavior-x: contain;
  }
  .campaign-table-wrap .phase1-table {
    min-width: 760px;
  }
  .campaign-queue-builder {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  .campaign-form-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }
  .campaign-form-grid.two {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .campaign-form-grid .span-2 {
    grid-column: span 2;
  }
  .campaign-form-grid .span-full {
    grid-column: 1 / -1;
  }
  .campaign-button-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }
  .campaign-danger-zone {
    border-color: rgba(245,158,11,.24) !important;
    background:
      linear-gradient(180deg, rgba(245,158,11,.055), rgba(255,255,255,.012)),
      rgba(18,24,33,.86) !important;
  }
  .campaign-empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 92px;
    padding: 20px;
    border: 1px dashed rgba(148,163,184,.22);
    border-radius: 16px;
    background: rgba(255,255,255,.022);
    color: var(--text-muted);
    text-align: center;
  }
  .campaign-groups-workbench {
    --group-blue: #38bdf8;
    --group-green: #34d399;
    --group-amber: #fbbf24;
    scroll-margin-top: 88px;
  }
  .campaign-groups-workbench:not(.hidden) {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .campaign-groups-workbench:not(.hidden) > * {
    margin-top: 0 !important;
  }
  .campaign-groups-workbench .phase1-card {
    border-radius: 8px !important;
  }
  .campaign-groups-workbench .phase1-card-hd {
    min-height: 0;
    align-items: flex-start;
  }
  .group-workbench-hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 16px;
    align-items: center;
    padding: 18px;
    overflow: hidden;
  }
  .group-eyebrow {
    margin-bottom: 4px;
    color: var(--group-blue);
    font-size: 11px;
    font-weight: 760;
    letter-spacing: .12em;
    text-transform: uppercase;
  }
  .group-title {
    margin: 0;
    color: var(--text-strong);
    font-size: 22px;
    font-weight: 780;
    letter-spacing: 0;
  }
  .group-flow-chips {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    min-width: 0;
  }
  .group-flow-chip {
    min-height: 30px;
    padding: 6px 10px;
    border: 1px solid var(--border-soft);
    border-radius: 999px;
    background: rgba(255,255,255,.035);
    color: var(--text-muted);
    font-size: 11px;
    font-weight: 720;
    white-space: nowrap;
  }
  .group-flow-chip.active {
    border-color: rgba(56,189,248,.44);
    background: rgba(56,189,248,.12);
    color: #bae6fd;
  }
  .group-progress-strip {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }
  .group-progress-strip .phase1-card {
    min-width: 0;
  }
  .groups-setup-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(320px, 410px);
    gap: 16px;
    align-items: start;
  }
  .group-source-body {
    display: grid;
    grid-template-columns: minmax(280px, .95fr) minmax(0, 1.05fr);
    gap: 14px;
  }
  .group-links-panel,
  .group-meta-panel,
  .group-action-panel {
    min-width: 0;
  }
  .group-links-input {
    min-height: 236px;
  }
  .group-meta-panel {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .group-meta-panel .span-full {
    grid-column: 1 / -1;
  }
  .group-command-rail {
    display: grid;
    gap: 12px;
    min-width: 0;
  }
  .group-step-list {
    display: grid;
    gap: 10px;
  }
  .group-step-item {
    display: grid;
    gap: 10px;
    padding: 12px;
    border: 1px solid var(--border-soft);
    border-radius: 8px;
    background: rgba(255,255,255,.024);
  }
  .group-step-head {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    min-width: 0;
  }
  .group-step-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    flex: 0 0 auto;
    border-radius: 999px;
    border: 1px solid rgba(56,189,248,.34);
    background: rgba(56,189,248,.10);
    color: #bae6fd;
    font-size: 12px;
    font-weight: 780;
  }
  .group-step-title {
    color: var(--text-strong);
    font-size: 13px;
    font-weight: 760;
    line-height: 1.25;
  }
  .group-step-copy {
    margin-top: 2px;
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.35;
  }
  .group-step-actions,
  .group-inline-settings {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
  .group-inline-settings .phase1-field {
    width: 112px;
    min-width: 112px;
  }
  .group-toggle {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 34px;
    padding: 6px 9px;
    border: 1px solid var(--border-soft);
    border-radius: 8px;
    background: rgba(255,255,255,.025);
    color: var(--text-muted);
    font-size: 12px;
    line-height: 1.2;
  }
  .group-details-card {
    overflow: hidden;
  }
  .group-details-card > summary {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 16px;
    cursor: pointer;
    list-style: none;
  }
  .group-details-card > summary::-webkit-details-marker {
    display: none;
  }
  .group-details-card[open] > summary {
    border-bottom: 1px solid var(--border-soft);
    background: rgba(255,255,255,.018);
  }
  .group-details-caret {
    flex: 0 0 auto;
    padding: 4px 8px;
    border: 1px solid var(--border-soft);
    border-radius: 999px;
    color: var(--text-muted);
    font-size: 11px;
  }
  .group-details-card[open] .group-details-caret {
    border-color: rgba(52,211,153,.36);
    color: #bbf7d0;
  }
  .group-details-body {
    padding: 14px 16px 16px;
  }
  .group-followup-stack {
    display: grid;
    gap: 14px;
  }
  .group-action-panel {
    display: grid;
    gap: 12px;
    padding: 12px;
    border: 1px solid var(--border-soft);
    border-radius: 8px;
    background: rgba(255,255,255,.022);
  }
  .group-action-panel-hd {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    align-items: baseline;
  }
  .group-action-panel-hd h4 {
    margin: 0;
    color: var(--text-strong);
    font-size: 13px;
    font-weight: 760;
  }
  .group-action-panel-hd span {
    color: var(--text-muted);
    font-size: 11px;
    white-space: nowrap;
  }
  .group-compact-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .group-review-grid {
    display: grid;
    gap: 16px;
  }
  .group-review-hd {
    flex-wrap: wrap;
    justify-content: space-between;
  }
  .group-filter-stack {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    justify-content: flex-end;
    min-width: min(100%, 560px);
    margin-left: auto;
  }
  .group-filter-stack .phase1-field {
    width: auto;
    min-width: 160px;
  }
  .group-filter-stack .campaign-search {
    min-width: 240px;
  }
  .group-table-wrap {
    max-height: 36rem;
  }
  .group-table-wrap.members {
    max-height: 30rem;
  }
  .group-members-tools {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 12px;
    align-items: center;
    padding: 12px 16px;
    border-bottom: 1px solid var(--border-soft);
  }
  .group-gender-tools {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    align-items: center;
  }
  .group-gender-tools .phase1-label {
    margin: 0;
  }
  .group-gender-tools .phase1-field {
    width: 106px;
    min-width: 106px;
  }
  .group-table-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    min-width: 220px;
  }

  @media (max-width: 1280px) {
    .campaign-kpi-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .campaign-action-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .campaign-form-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .group-source-body {
      grid-template-columns: 1fr;
    }
  }
  @media (max-width: 1024px) {
    .campaign-header {
      grid-template-columns: 1fr;
    }
    .campaign-header-side {
      align-items: stretch;
      min-width: 0;
    }
    .campaign-nav,
    .campaign-controls {
      justify-content: flex-start;
    }
    .campaign-insights-grid,
    .campaign-split,
    .campaign-workflow-grid {
      grid-template-columns: 1fr;
    }
    .group-workbench-hero,
    .group-members-tools {
      grid-template-columns: 1fr;
    }
    .group-flow-chips,
    .group-gender-tools,
    .group-filter-stack {
      justify-content: flex-start;
      margin-left: 0;
    }
    .group-command-rail {
      grid-template-columns: 1fr;
    }
    .group-step-card {
      grid-column: auto;
    }
  }
  @media (max-width: 760px) {
    .groups-setup-layout {
      grid-template-columns: 1fr;
    }
  }
  @media (max-width: 640px) {
    .campaign-header {
      padding: 14px;
      gap: 12px;
    }
    .campaign-title { font-size: 20px; }
    .campaign-subtitle { display: none; }
    .campaign-scroll { padding: 12px; }
    .campaign-kpi-grid,
    .campaign-action-strip,
    .campaign-form-grid,
    .campaign-form-grid.two,
    #phase1QueueStatusBoard.campaign-insight-body,
    #phase1FunnelBoard.campaign-insight-body {
      grid-template-columns: 1fr;
    }
    .campaign-form-grid .span-2,
    .campaign-form-grid .span-full {
      grid-column: auto;
    }
    .campaign-filter-bar {
      width: 100%;
      margin-left: 0;
      align-items: stretch;
    }
    .campaign-filter-bar .phase1-field,
    .campaign-search {
      width: 100% !important;
      min-width: 0;
    }
    .campaign-controls .phase1-field,
    .campaign-controls .phase1-btn {
      flex: 1 1 auto;
    }
    .campaign-table-wrap .phase1-table {
      min-width: 680px;
    }
    .group-workbench-hero {
      padding: 14px;
    }
    .group-workbench-hero .campaign-card-subtitle {
      display: none;
    }
    .group-step-card .phase1-card-hd {
      padding-bottom: 8px;
    }
    .group-step-list {
      gap: 8px;
    }
    .group-step-item {
      padding: 10px;
    }
    .campaign-groups-workbench .group-workbench-hero {
      order: 1;
    }
    .campaign-groups-workbench .groups-setup-layout {
      order: 2;
    }
    .campaign-groups-workbench .group-progress-strip {
      order: 3;
    }
    .campaign-groups-workbench .group-review-grid {
      order: 4;
    }
    .campaign-groups-workbench .group-command-rail {
      order: -1;
    }
    .group-flow-chips {
      display: flex;
      flex-wrap: wrap;
      overflow-x: visible;
      padding-bottom: 0;
    }
    .group-flow-chip {
      flex: 0 0 auto;
      padding: 5px 7px;
      font-size: 10px;
      text-align: left;
      white-space: nowrap;
    }
    .group-progress-strip,
    .group-command-rail,
    .group-meta-panel,
    .group-compact-grid {
      grid-template-columns: 1fr;
    }
    .group-filter-stack {
      width: 100%;
      align-items: stretch;
    }
    .group-filter-stack .phase1-field,
    .group-filter-stack .phase1-btn,
    .group-filter-stack .campaign-search,
    .group-step-actions .phase1-btn,
    .group-step-actions .group-toggle,
    .group-inline-settings .group-toggle,
    .group-inline-settings .phase1-btn,
    .group-action-panel .phase1-btn {
      width: 100% !important;
      min-width: 0;
    }
    .group-inline-settings .phase1-field,
    .group-gender-tools .phase1-field {
      width: 100%;
      min-width: 0;
    }
    .group-gender-tools {
      width: 100%;
      align-items: stretch;
    }
    .group-gender-tools .phase1-label {
      width: 100%;
    }
    .group-action-panel-hd {
      display: grid;
      gap: 2px;
    }
    .group-action-panel-hd span {
      white-space: normal;
    }
    .group-table-actions {
      min-width: 180px;
    }
  }

  /* ===== Redesign step 1: unified status components + account context bar ===== */
  .zc-dot {
    --c: var(--status-idle);
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 999px;
    background: var(--c);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 22%, transparent);
    flex-shrink: 0;
  }
  .zc-dot--ok { --c: var(--status-ok); }
  .zc-dot--running { --c: var(--status-running); animation: zcPulse 1.4s ease-in-out infinite; }
  .zc-dot--warn { --c: var(--status-warn); }
  .zc-dot--error { --c: var(--status-error); }
  .zc-dot--idle { --c: var(--status-idle); }
  @keyframes zcPulse { 0%,100% { box-shadow: 0 0 0 2px color-mix(in srgb, var(--c) 36%, transparent); } 50% { box-shadow: 0 0 0 6px color-mix(in srgb, var(--c) 0%, transparent); } }

  .zc-badge {
    --c: var(--status-idle);
    --bg: var(--status-idle-soft);
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 9px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--c);
    background: var(--bg);
    border: 1px solid color-mix(in srgb, var(--c) 32%, transparent);
    white-space: nowrap;
  }
  .zc-badge::before { content: ""; width: 6px; height: 6px; border-radius: 999px; background: var(--c); flex-shrink: 0; }
  .zc-badge--ok { --c: var(--status-ok); --bg: var(--status-ok-soft); }
  .zc-badge--running { --c: var(--status-running); --bg: var(--status-running-soft); }
  .zc-badge--warn { --c: var(--status-warn); --bg: var(--status-warn-soft); }
  .zc-badge--error { --c: var(--status-error); --bg: var(--status-error-soft); }
  .zc-badge--idle { --c: var(--status-idle); --bg: var(--status-idle-soft); }

  .zc-fill--ok { background: var(--status-ok) !important; }
  .zc-fill--running { background: var(--status-running) !important; }
  .zc-fill--warn { background: var(--status-warn) !important; }
  .zc-fill--error { background: var(--status-error) !important; }

  /* Account context bar (header) */
  .header-tools { display: flex; align-items: center; gap: 10px; }
  .acct-menu { position: relative; }
  .acct-menu > summary { list-style: none; cursor: pointer; }
  .acct-menu > summary::-webkit-details-marker { display: none; }
  .acct-chip {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 210px;
    max-width: 320px;
    padding: 5px 10px 5px 6px;
    border: 1px solid var(--border-strong);
    border-radius: 999px;
    background: rgba(255,255,255,.045);
    transition: border-color .15s, background .15s;
  }
  .acct-chip:hover { border-color: var(--primary-hover); background: rgba(255,255,255,.07); }
  .acct-menu[open] > .acct-chip { border-color: var(--primary-hover); box-shadow: var(--focus-ring); }
  .acct-chip--empty { color: var(--text-muted); }
  .acct-chip__avatar {
    position: relative;
    width: 30px;
    height: 30px;
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    color: #fff;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    flex-shrink: 0;
  }
  .acct-chip__avatar--sm { width: 26px; height: 26px; border-radius: 8px; font-size: 11px; }
  .acct-chip__avatar--none { background: var(--surface-elevated); color: var(--text-muted); }
  .acct-chip__dot {
    position: absolute;
    right: -2px;
    bottom: -2px;
    box-shadow: 0 0 0 2px var(--surface);
  }
  .acct-chip__body { display: flex; flex-direction: column; min-width: 0; line-height: 1.25; }
  .acct-chip__name { font-size: 13px; font-weight: 650; color: var(--text-strong); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .acct-chip__meta { font-size: 11px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .acct-chip__caret { margin-left: auto; color: var(--text-subtle); font-size: 10px; flex-shrink: 0; }
  .acct-quota { display: flex; flex-direction: column; gap: 3px; align-items: flex-end; flex-shrink: 0; }
  .acct-quota__bar { width: 54px; height: 5px; border-radius: 999px; background: rgba(255,255,255,.12); overflow: hidden; }
  .acct-quota__fill { display: block; height: 100%; border-radius: 999px; transition: width .3s; }
  .acct-quota__txt { font-size: 10px; color: var(--text-muted); font-variant-numeric: tabular-nums; }
  @media (max-width: 520px) {
    html, body { max-width: 100%; overflow-x: hidden; }
    .app-header { min-width: 0; }
    .header-tools { min-width: 0; max-width: calc(100vw - 118px); gap: 6px; overflow: hidden; }
    .header-tools .acct-menu { display: none; }
    #serverStatus { min-width: 0; max-width: 100%; overflow: hidden; white-space: nowrap; }
    .app-sidebar { overflow-x: hidden; }
    .post-group-item__name { white-space: normal; overflow-wrap: anywhere; }
    .post-group-item__meta { min-width: 0; flex-wrap: wrap; }
  }

  .acct-menu__panel {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    z-index: 60;
    width: 320px;
    max-height: 70vh;
    overflow-y: auto;
    padding: 6px;
    background: var(--surface-raised);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-panel);
  }
  .acct-menu__head { padding: 6px 10px 8px; font-size: 10.5px; text-transform: uppercase; letter-spacing: .08em; color: var(--text-subtle); }
  .acct-menu__empty { padding: 16px 12px; font-size: 12.5px; color: var(--text-muted); text-align: center; }
  .acct-menu__item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    text-align: left;
    background: transparent;
  }
  .acct-menu__item:hover { background: var(--surface-elevated); }
  .acct-menu__item.is-selected { background: var(--primary-soft); }
  .acct-menu__item-body { display: flex; flex-direction: column; min-width: 0; line-height: 1.3; }
  .acct-menu__item-name { font-size: 13px; font-weight: 600; color: var(--text-strong); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .acct-menu__item-meta { font-size: 11px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .acct-menu__check { margin-left: auto; color: var(--primary-hover); font-weight: 700; }

  /* Status legend */
  .status-legend-wrap { position: relative; }
  .status-legend-wrap > summary { list-style: none; cursor: pointer; }
  .status-legend-wrap > summary::-webkit-details-marker { display: none; }
  .status-legend__btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 34px;
    padding: 0 12px;
    border: 1px solid var(--border-soft);
    border-radius: 999px;
    background: rgba(255,255,255,.035);
    color: var(--text-muted);
    font-size: 12px;
  }
  .status-legend__btn:hover { border-color: var(--border-strong); color: var(--text); }
  .status-legend-wrap[open] > .status-legend__btn { border-color: var(--primary-hover); }
  .status-legend__label { margin-left: 2px; }
  .status-legend__panel {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    z-index: 60;
    width: 250px;
    padding: 10px;
    background: var(--surface-raised);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-panel);
  }
  .status-legend__title { padding: 2px 4px 8px; font-size: 10.5px; text-transform: uppercase; letter-spacing: .08em; color: var(--text-subtle); }
  .status-legend__item { display: flex; align-items: center; gap: 9px; padding: 5px 4px; font-size: 12.5px; color: var(--text); }
  .status-legend__item b { color: var(--text-strong); font-weight: 600; }
  .status-legend__item span.sl-desc { color: var(--text-muted); font-size: 11.5px; }

  /* Job monitor KPI strip */
  .job-kpi-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; padding: 4px 0 2px; }
  .job-kpi {
    --c: var(--status-idle);
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px 14px;
    text-align: left;
    border: 1px solid var(--border-soft);
    border-left: 3px solid var(--c);
    border-radius: var(--radius-md);
    background: var(--surface-raised);
    transition: border-color .15s, background .15s, transform .12s;
    cursor: pointer;
  }
  .job-kpi:hover { background: var(--surface-elevated); border-color: color-mix(in srgb, var(--c) 45%, var(--border-soft)); }
  .job-kpi.is-active { box-shadow: var(--focus-ring); border-color: var(--c); }
  .job-kpi--ok { --c: var(--status-ok); }
  .job-kpi--running { --c: var(--status-running); }
  .job-kpi--warn { --c: var(--status-warn); }
  .job-kpi--error { --c: var(--status-error); }
  .job-kpi--idle { --c: var(--status-idle); }
  .job-kpi__label { display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: var(--text-muted); }
  .job-kpi__value { font-size: 26px; font-weight: 750; color: var(--text-strong); line-height: 1.1; font-variant-numeric: tabular-nums; }
  .job-kpi__value.is-zero { color: var(--text-subtle); }
  .job-kpi__meta { font-size: 11px; color: var(--text-subtle); }
  .job-autorefresh { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: var(--text-muted); cursor: pointer; }
  .job-autorefresh input { width: 14px; height: 14px; }

  /* Account identity tags + assignment board (Nhóm & Phân công) */
  .acct-tag {
    --ac: var(--status-idle);
    display: inline-flex;
    align-items: center;
    gap: 5px;
    max-width: 180px;
    padding: 2px 9px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--ac);
    background: color-mix(in srgb, var(--ac) 15%, transparent);
    border: 1px solid color-mix(in srgb, var(--ac) 38%, transparent);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .acct-tag::before { content: ""; width: 7px; height: 7px; border-radius: 2px; background: var(--ac); flex-shrink: 0; }
  .acct-tag--none { --ac: var(--status-warn); }
  .gm-owner-cell { border-left: 3px solid var(--ac, transparent); padding-left: 9px; }

  .assign-board { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 10px; }
  .assign-tile {
    --ac: var(--status-idle);
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 11px 13px;
    text-align: left;
    border: 1px solid var(--border-soft);
    border-top: 3px solid var(--ac);
    border-radius: var(--radius-md);
    background: var(--surface-raised);
    cursor: pointer;
    transition: background .15s, border-color .15s;
  }
  .assign-tile:hover { background: var(--surface-elevated); }
  .assign-tile.is-active { box-shadow: var(--focus-ring); border-color: var(--ac); }
  .assign-tile--warn { --ac: var(--status-warn); }
  .assign-tile__name { display: flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 650; color: var(--text-strong); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .assign-tile__name::before { content: ""; width: 9px; height: 9px; border-radius: 3px; background: var(--ac); flex-shrink: 0; }
  .assign-tile__count { font-size: 22px; font-weight: 750; color: var(--text-strong); line-height: 1.1; font-variant-numeric: tabular-nums; }
  .assign-tile__meta { font-size: 11px; color: var(--text-subtle); }

  /* Đăng bài: group picker */
  .post-group-picker { max-height: 300px; overflow-y: auto; border: 1px solid var(--border-soft); border-radius: var(--radius-md); padding: 6px; display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 4px; background: var(--app-bg-soft); }
  .post-group-item { display: flex; align-items: center; gap: 9px; padding: 7px 9px; border-radius: var(--radius-sm); cursor: pointer; }
  .post-group-item:hover { background: var(--surface-elevated); }
  .post-group-item.is-selected { background: var(--primary-soft); }
  .post-group-item input { width: 15px; height: 15px; flex-shrink: 0; accent-color: var(--primary); }
  .post-group-item__body { min-width: 0; flex: 1; }
  .post-group-item__name { font-size: 12.5px; color: var(--text-strong); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .post-group-item__meta { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--text-subtle); margin-top: 2px; }
  .post-empty { padding: 22px; text-align: center; color: var(--text-muted); font-size: 12.5px; grid-column: 1 / -1; }
  .post-template-panel { display: grid; gap: 10px; padding: 12px; border: 1px solid var(--border-soft); border-radius: var(--radius-md); background: rgba(255,255,255,.024); }
  .post-workbook-block { display: grid; gap: 10px; padding-bottom: 12px; border-bottom: 1px solid var(--border-soft); }
  .post-workbook-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
  .post-workbook-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
  .post-workbook-meta { display: grid; gap: 6px; color: var(--text-muted); font-size: 12px; line-height: 1.45; }
  .post-workbook-warning { color: #fbbf24; }
  .post-workbook-match { color: #86efac; }
  .post-workbook-unmatched { color: #fca5a5; }
  .post-template-toolbar { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 8px; align-items: center; }
  .post-template-preview { white-space: pre-wrap; max-height: 260px; overflow: auto; }
  .template-token-list { display: flex; flex-wrap: wrap; gap: 6px; }
  .template-token { display: inline-flex; align-items: center; max-width: 100%; border: 1px solid var(--border-soft); border-radius: 999px; padding: 3px 8px; font-size: 11px; color: var(--text-muted); background: rgba(255,255,255,.035); }
  @media (max-width: 720px) {
    .post-workbook-head { display: grid; }
    .post-template-toolbar { grid-template-columns: minmax(0, 1fr); }
  }

  /* Quota progress bar with early-warning tone */
  .quota-bar { width: 100%; height: 7px; border-radius: 999px; background: rgba(255,255,255,.10); overflow: hidden; }
  .quota-bar__fill { display: block; height: 100%; border-radius: 999px; transition: width .3s; }
  .quota-card { border: 1px solid var(--border-soft); border-radius: var(--radius-md); background: var(--surface-raised); padding: 12px; }
  .quota-card.is-warn { border-color: color-mix(in srgb, var(--status-warn) 40%, var(--border-soft)); }
  .quota-card.is-error { border-color: color-mix(in srgb, var(--status-error) 45%, var(--border-soft)); }

  @media (max-width: 1100px) { .job-kpi-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 900px) {
    .acct-chip { min-width: 150px; }
    .acct-chip__meta, .acct-quota, .status-legend__label { display: none; }
  }
</style>
</head>
<body class="app-body bg-gray-950 text-gray-100 min-h-screen">

<!-- Header -->
<header class="app-header bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
  <div class="flex items-center gap-3">
    <span class="brand-mark">Z</span>
    <div>
      <div class="brand-title">Bảng điều khiển ZCA</div>
      <div class="brand-subtitle">Quản lý tài khoản, AI và quy trình CRM</div>
    </div>
  </div>
  <div class="header-tools">
    <!-- Account context bar: account đang chọn luôn hiển thị + chuyển nhanh -->
    <details id="acctSwitcher" class="acct-menu">
      <summary class="acct-chip acct-chip--empty" id="acctChip" aria-haspopup="listbox" title="Tài khoản đang thao tác">
        <span class="acct-chip__avatar acct-chip__avatar--none">?</span>
        <span class="acct-chip__body"><span class="acct-chip__name">Đang tải...</span></span>
      </summary>
      <div class="acct-menu__panel">
        <div class="acct-menu__head">Chuyển tài khoản thao tác</div>
        <div id="acctMenuList" class="acct-menu__list"></div>
      </div>
    </details>
    <!-- Chú thích màu trạng thái dùng chung toàn hệ -->
    <details class="status-legend-wrap">
      <summary class="status-legend__btn" title="Chú thích màu trạng thái">
        <span class="zc-dot zc-dot--ok"></span><span class="zc-dot zc-dot--running"></span><span class="zc-dot zc-dot--warn"></span><span class="zc-dot zc-dot--error"></span><span class="zc-dot zc-dot--idle"></span>
        <span class="status-legend__label">Chú thích</span>
      </summary>
      <div class="status-legend__panel">
        <div class="status-legend__title">Ý nghĩa màu trạng thái</div>
        <div class="status-legend__item"><span class="zc-dot zc-dot--ok"></span><b>Xanh lá</b><span class="sl-desc">ổn / online / xong</span></div>
        <div class="status-legend__item"><span class="zc-dot zc-dot--running"></span><b>Xanh dương</b><span class="sl-desc">đang chạy</span></div>
        <div class="status-legend__item"><span class="zc-dot zc-dot--warn"></span><b>Vàng</b><span class="sl-desc">cảnh báo / gần giới hạn</span></div>
        <div class="status-legend__item"><span class="zc-dot zc-dot--error"></span><b>Đỏ</b><span class="sl-desc">lỗi / offline</span></div>
        <div class="status-legend__item"><span class="zc-dot zc-dot--idle"></span><b>Xám</b><span class="sl-desc">chờ / không hoạt động</span></div>
      </div>
    </details>
    <div id="serverStatus" class="flex items-center gap-2 text-sm text-gray-400">
      <span class="w-2 h-2 rounded-full bg-yellow-400 inline-block"></span> Đang kết nối...
    </div>
  </div>
</header>

<div class="app-layout flex h-[calc(100vh-53px)]">

  <!-- Sidebar -->
  <aside class="app-sidebar w-64 bg-gray-900 border-r border-gray-800 flex flex-col shrink-0">

    <!-- Accounts section -->
    <div class="account-rail-header px-4 py-3 border-b border-gray-800 flex items-center justify-between">
      <span class="account-rail-title font-semibold text-sm text-gray-300">Tài khoản</span>
      <button onclick="openLoginModal()"
        class="sidebar-login-action text-xs bg-indigo-600 hover:bg-indigo-500 px-2 py-1 rounded text-white">+ Đăng nhập</button>
    </div>
    <div id="accountList" class="overflow-y-auto p-2 space-y-1 flex-1 min-h-0">
      <p class="text-xs text-gray-500 p-2">Chưa có tài khoản nào.</p>
    </div>

    <!-- Proxy section -->
    <div class="proxy-rail border-t border-gray-800 shrink-0">
      <button onclick="toggleProxyPanel()"
        class="proxy-toggle w-full px-4 py-2.5 flex items-center justify-between text-sm text-gray-400 hover:text-white hover:bg-gray-800">
        <span class="proxy-label font-semibold text-gray-300"><span class="proxy-icon" aria-hidden="true">🌐</span><span class="proxy-text"> Proxy</span></span>
        <span id="proxyToggleIcon" class="text-gray-500 text-xs">▼</span>
      </button>
      <div id="proxyPanel" class="hidden px-3 pb-3 space-y-2">
        <div id="proxyList" class="space-y-1 max-h-40 overflow-y-auto">
          <p class="text-xs text-gray-500 py-1">Chưa có proxy.</p>
        </div>
        <!-- Add proxy form -->
        <div class="space-y-1.5 pt-1 border-t border-gray-800">
          <input id="proxyId" type="text" placeholder="ID (vd: proxy1)"
            class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-indigo-500" />
          <input id="proxyUrl" type="text" placeholder="http://user:pass@host:port"
            class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-indigo-500 mono" />
          <input id="proxyLabel" type="text" placeholder="Tên hiển thị (tùy chọn)"
            class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-indigo-500" />
          <p id="proxyAddError" class="text-xs text-red-400 hidden"></p>
          <button onclick="addProxyItem()"
            class="w-full bg-gray-700 hover:bg-gray-600 text-white text-xs rounded py-1.5">+ Thêm proxy</button>
        </div>
      </div>
    </div>

    <div class="sidebar-refresh p-3 border-t border-gray-800 shrink-0">
      <button onclick="refreshAccounts()" class="w-full text-xs text-gray-400 hover:text-white py-1">↻ Làm mới tài khoản</button>
    </div>
  </aside>

  <!-- Main -->
  <main class="app-main flex-1 flex flex-col overflow-hidden min-w-0">

    <!-- Tabs -->
    <div class="app-tabs flex border-b border-gray-800 bg-gray-900 px-4 shrink-0">
      <button onclick="switchTab('manage')"   id="tab-manage"   class="core-tab tab-active px-4 py-3 text-sm">Tài khoản</button>
      <button onclick="switchTab('ai')"       id="tab-ai"       class="core-tab px-4 py-3 text-sm text-gray-400 hover:text-white">AI</button>
      <button onclick="switchTab('messages')" id="tab-messages" class="core-tab px-4 py-3 text-sm text-gray-400 hover:text-white">Tin nhắn</button>
      <button onclick="switchTab('phase1')"   id="tab-phase1"   class="core-tab px-4 py-3 text-sm text-gray-400 hover:text-white">Chiến dịch</button>
      <button onclick="switchTab('listener')" id="tab-listener" class="core-tab px-4 py-3 text-sm text-gray-400 hover:text-white">Sự kiện</button>
      <button onclick="switchTab('mcp')"      id="tab-mcp"      class="advanced-nav hidden px-4 py-3 text-sm text-gray-400 hover:text-white">MCP</button>
      <button onclick="switchTab('data')"     id="tab-data"     class="advanced-nav hidden px-4 py-3 text-sm text-gray-400 hover:text-white">Dữ liệu</button>
      <button onclick="switchTab('history')"  id="tab-history"  class="advanced-nav hidden px-4 py-3 text-sm text-gray-400 hover:text-white">Lịch sử</button>
    </div>

    <select id="selectedAccount" class="hidden" aria-hidden="true" tabindex="-1">
      <option value="">-- Chọn tài khoản --</option>
    </select>

    <!-- ── AI PROVIDER TAB ── -->
    <div id="panel-ai" class="hidden flex-1 flex-col overflow-y-auto supporting-result-panel">
      <div class="supporting-panel-header shrink-0 border-b border-gray-800 bg-gray-900">
        <div class="supporting-panel-header-main">
          <div class="supporting-panel-kicker">Cấu hình bot</div>
          <div class="supporting-panel-title">AI Provider</div>
          <div class="supporting-panel-subtitle">Chọn nguồn model, quản lý key và theo dõi token/cost cho bot Zalo.</div>
        </div>
        <button onclick="refreshAiPanel()" class="listener-secondary-action ml-auto text-xs px-3 py-1 shrink-0">Làm mới</button>
      </div>

      <div class="p-4 ai-settings-grid">
        <section class="phase1-card">
          <div class="phase1-card-hd">
            <div>
              <h3 class="text-sm font-semibold text-white">Provider mặc định</h3>
              <p class="campaign-card-subtitle">OpenRouter đang là mặc định; có thể đổi sang OpenAI hoặc Ollama khi cần.</p>
            </div>
            <span id="aiKeyState" class="ai-status-pill ml-auto">Đang tải</span>
          </div>
          <div class="phase1-card-bd ai-form-grid">
            <div>
              <label class="phase1-label">Provider</label>
              <select id="aiProvider" onchange="syncAiProviderDefaults()" class="phase1-field">
                <option value="openrouter">OpenRouter</option>
                <option value="openai">OpenAI</option>
                <option value="ollama">Ollama</option>
              </select>
            </div>
            <div>
              <label class="phase1-label">Model</label>
              <input id="aiModel" class="phase1-field mono" placeholder="openai/gpt-oss-120b:free" />
            </div>
            <div class="ai-form-wide">
              <label class="phase1-label">Base URL</label>
              <input id="aiBaseUrl" class="phase1-field mono" placeholder="https://openrouter.ai/api/v1" />
            </div>
            <div class="ai-form-wide">
              <label class="phase1-label">API key</label>
              <input id="aiApiKey" type="password" class="phase1-field mono" placeholder="Để trống nếu không đổi key đang lưu" autocomplete="off" />
            </div>
            <div>
              <label class="phase1-label">HTTP Referer</label>
              <input id="aiReferer" class="phase1-field mono" placeholder="http://localhost:3000" />
            </div>
            <div>
              <label class="phase1-label">App title</label>
              <input id="aiAppTitle" class="phase1-field" placeholder="ZCA-JS Bot" />
            </div>
            <div>
              <label class="phase1-label">Temperature</label>
              <input id="aiTemperature" type="number" step="0.1" min="0" max="2" class="phase1-field" />
            </div>
            <div>
              <label class="phase1-label">Max tokens</label>
              <input id="aiMaxTokens" type="number" min="1" class="phase1-field" placeholder="Không giới hạn" />
            </div>
            <div class="ai-form-wide grid gap-3 md:grid-cols-2">
              <div>
                <label class="phase1-label">OpenRouter order</label>
                <input id="aiOpenRouterOrder" class="phase1-field mono" placeholder="openai, deepinfra/turbo" />
              </div>
              <div>
                <label class="phase1-label">OpenRouter only</label>
                <input id="aiOpenRouterOnly" class="phase1-field mono" placeholder="azure, openai" />
              </div>
              <div>
                <label class="phase1-label">Fallback</label>
                <select id="aiOpenRouterFallback" class="phase1-field">
                  <option value="">Mặc định OpenRouter</option>
                  <option value="true">Cho phép fallback</option>
                  <option value="false">Khóa đúng provider đã chọn</option>
                </select>
              </div>
              <div>
                <label class="phase1-label">Data collection</label>
                <select id="aiOpenRouterDataCollection" class="phase1-field">
                  <option value="">Mặc định</option>
                  <option value="deny">Deny</option>
                  <option value="allow">Allow</option>
                </select>
              </div>
              <label class="text-xs text-gray-400 flex items-center gap-2">
                <input id="aiRequireParameters" type="checkbox" class="accent-indigo-500" />
                Require parameters
              </label>
              <label class="text-xs text-gray-400 flex items-center gap-2">
                <input id="aiZdr" type="checkbox" class="accent-indigo-500" />
                Chỉ dùng ZDR
              </label>
            </div>
            <div class="ai-form-wide flex items-center gap-2 flex-wrap">
              <button onclick="saveAiConfig()" id="aiSaveBtn" class="phase1-btn">Lưu cấu hình</button>
              <button onclick="deleteAiKey()" class="phase1-btn danger">Xóa key provider này</button>
              <span id="aiConfigStatus" class="text-xs text-gray-500"></span>
            </div>
          </div>
        </section>

        <section class="phase1-card">
          <div class="phase1-card-hd">
            <div>
              <h3 class="text-sm font-semibold text-white">Usage</h3>
              <p class="campaign-card-subtitle">Token và cost được ghi cục bộ cho từng lần gọi model.</p>
            </div>
            <button onclick="resetAiUsage()" class="phase1-btn secondary ml-auto">Reset</button>
          </div>
          <div class="phase1-card-bd space-y-4">
            <div id="aiUsageCards" class="ai-usage-grid"></div>
            <div>
              <div class="text-xs text-gray-500 mb-2">OpenRouter key</div>
              <div id="aiRemoteUsage" class="text-xs text-gray-400 border border-gray-800 rounded-xl bg-gray-950 p-3">Chưa tải.</div>
            </div>
            <div>
              <div class="text-xs text-gray-500 mb-2">Provider route</div>
              <div id="aiProviderBreakdown" class="text-xs text-gray-400 space-y-2"></div>
            </div>
          </div>
        </section>

        <section class="phase1-card xl:col-span-2">
          <div class="phase1-card-hd">
            <h3 class="text-sm font-semibold text-white">Usage gần đây</h3>
            <span id="aiUsageMeta" class="text-xs text-gray-500 ml-auto">—</span>
          </div>
          <div class="phase1-card-bd">
            <div id="aiUsageRecent" class="ai-table-wrap"></div>
          </div>
        </section>
      </div>
    </div>

    <!-- ── LISTENER TAB ── -->
    <div id="panel-listener" class="hidden flex-1 flex flex-col overflow-hidden">

      <!-- Toolbar -->
      <div class="listener-toolbar shrink-0 border-b border-gray-800 bg-gray-900 px-4 py-3">
        <div class="listener-toolbar-main">
          <label class="listener-account-field">
            <span>Tài khoản</span>
            <select id="listenerAccount" onchange="syncAccountSelectors(this.value)" class="bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
              <option value="">-- Chọn tài khoản --</option>
            </select>
          </label>

          <div class="listener-actions">
            <button onclick="clearEvents()" class="listener-secondary-action text-xs px-3 py-1">Xóa log</button>
            <button onclick="toggleListener()" id="listenerBtn"
              class="listener-primary-action text-sm px-4 py-1.5 rounded font-semibold bg-emerald-700 hover:bg-emerald-600 text-white">▶ Kết nối</button>
          </div>
        </div>

        <details class="listener-filter-disclosure">
          <summary>
            <span>Loại sự kiện đang theo dõi</span>
            <span id="listenerFilterSummary" class="listener-filter-summary">8/8 đang bật</span>
          </summary>
          <div class="listener-filter-list">
            ${["message","reaction","undo","typing","group_event","friend_event","seen_messages","delivered_messages"].map((e) =>
              `<label class="listener-filter-chip flex items-center gap-1 text-xs bg-gray-800 px-2 py-1 rounded cursor-pointer hover:bg-gray-700">
                <input type="checkbox" class="evt-filter" value="${e}" checked> ${e}
              </label>`
            ).join("")}
          </div>
        </details>
      </div>

      <!-- Status bar -->
      <div id="listenerStatus" class="shrink-0 px-4 py-1.5 text-xs border-b border-gray-800 text-gray-500 bg-gray-950">
        Chưa kết nối.
      </div>

      <!-- Event log -->
      <div id="eventLog" class="flex-1 overflow-y-auto p-3 space-y-1.5 font-mono text-xs bg-gray-950">
        <p class="text-gray-600">// Sự kiện sẽ hiển thị ở đây khi kết nối...</p>
      </div>
    </div>

    <!-- ── ACCOUNT MANAGER TAB ── -->
    <div id="panel-manage" class="flex flex-1 flex-col overflow-hidden">
      <div class="workflow-toolbar manage-toolbar shrink-0 border-b border-gray-800 bg-gray-900 px-4 py-3 flex items-center gap-3 flex-wrap">
        <div class="toolbar-context">
          <select id="manageAccount" onchange="loadAccountManager()"
            class="bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
            <option value="">-- Chọn tài khoản --</option>
          </select>
          <select id="manageSource" onchange="if (manageData) renderManageOverview()"
            class="bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
            <option value="api">Nguồn: API</option>
            <option value="mcp">Nguồn: MCP</option>
          </select>
        </div>
        <div class="toolbar-actions manage-toolbar-actions">
          <button onclick="syncAccountAll()" id="manageAllBtn"
            class="action-button action-primary">Đồng bộ tất cả</button>
          <div class="toolbar-secondary">
            <button onclick="syncAccountStatus()" id="manageStatusBtn"
              class="action-button action-secondary">Kiểm tra trạng thái</button>
            <button onclick="syncAccountFriends()" id="manageFriendsBtn"
              class="action-button action-secondary">Cập nhật bạn bè</button>
            <button onclick="syncAccountGroups()" id="manageGroupsBtn"
              class="action-button action-secondary">Cập nhật nhóm</button>
            <button onclick="startManageQrRelogin()" id="manageQrReloginBtn"
              class="action-button action-secondary">Quét QR lại</button>
          </div>
          <details class="action-menu">
            <summary>Tác vụ khác</summary>
            <div class="action-menu-panel">
              <div class="action-menu-section">
                <span class="action-menu-label">Kết nối & vận hành</span>
                <div class="action-menu-grid">
                  <button onclick="startManageQrRelogin()">Quét QR lại</button>
                  <button onclick="openManageProxyPanel()">Đổi proxy</button>
                  <button onclick="openManageProxyPanel(true)">Thêm proxy</button>
                  <button onclick="toggleManagedBot()" id="manageBotBtn"
                    class="border border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500">Bật bot</button>
                </div>
              </div>
              <div class="action-menu-section">
                <label class="action-menu-label" for="manageExportFormat">Xuất dữ liệu</label>
                <div class="action-menu-grid">
                  <select id="manageExportFormat"
                    class="bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500">
                    <option value="csv">Xuất CSV</option>
                    <option value="json">Xuất JSON</option>
                  </select>
                  <button onclick="exportManageData('friends')">Xuất bạn bè</button>
                  <button onclick="exportManageData('groups')">Xuất nhóm</button>
                </div>
              </div>
            </div>
          </details>
        </div>
      </div>
      <div id="manageStatusBar" class="shrink-0 px-4 py-2 text-xs border-b border-gray-800 text-gray-500 bg-gray-950">
        Chọn tài khoản để xem trạng thái và dữ liệu đồng bộ.
      </div>
      <div class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-950">
        <div class="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div class="px-4 py-3 border-b border-gray-800 flex items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-semibold text-white">Tổng quan tài khoản</h3>
              <p class="text-xs text-gray-500">Hiển thị số lượng bạn bè, nhóm, kết nối MCP và tình trạng tài khoản.</p>
            </div>
            <button onclick="refreshManageAccountsOverview()" class="text-xs px-3 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Làm mới danh sách</button>
          </div>
          <div id="manageAccountsBoard" class="p-4 overflow-x-auto">
            <div class="text-sm text-gray-500">Đang tải danh sách tài khoản...</div>
          </div>
        </div>
        <div id="manageProxyPanel" class="hidden bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="text-sm font-semibold text-white">Proxy cho tài khoản</h3>
              <p id="manageProxyHint" class="text-xs text-gray-500">Chọn tài khoản rồi áp dụng proxy hoặc lưu proxy mới.</p>
            </div>
            <button onclick="closeManageProxyPanel()" class="text-xs text-gray-500 hover:text-white">Đóng</button>
          </div>
          <div class="grid gap-3 lg:grid-cols-2">
            <div class="space-y-2">
              <label class="block text-xs text-gray-400">Proxy đang dùng / chọn sẵn</label>
              <select id="manageProxySelect" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                <option value="">Không dùng proxy</option>
              </select>
              <div class="flex gap-2">
                <button onclick="applyManagedProxy()" class="text-xs px-3 py-2 rounded bg-violet-700 hover:bg-violet-600 text-white font-medium">Áp dụng proxy</button>
                <button onclick="removeManagedProxy()" class="text-xs px-3 py-2 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Bỏ proxy</button>
              </div>
            </div>
            <div class="space-y-2">
              <label class="block text-xs text-gray-400">Thêm proxy mới</label>
              <input id="manageNewProxyId" type="text" placeholder="ID proxy"
                class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
              <input id="manageNewProxyUrl" type="text" placeholder="http://user:pass@host:port"
                class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 mono" />
              <input id="manageNewProxyLabel" type="text" placeholder="Tên hiển thị"
                class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
              <button onclick="saveManagedProxy()" class="text-xs px-3 py-2 rounded border border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500">Lưu proxy mới</button>
            </div>
          </div>
          <p id="manageProxyError" class="hidden text-xs text-red-400"></p>
        </div>
        <div id="manageSummary" class="grid gap-3 md:grid-cols-2 xl:grid-cols-4"></div>
        <div id="manageBotLogsCard"></div>
        <div id="manageProfileCard"></div>
        <div id="manageCredentialsCard"></div>
        <div class="grid gap-4 xl:grid-cols-2">
          <section class="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div class="px-4 py-3 border-b border-gray-800 flex items-center gap-3">
              <div>
                <h3 class="text-sm font-semibold text-white">Bạn bè</h3>
                <p id="manageFriendsMeta" class="text-xs text-gray-500">Chưa có dữ liệu</p>
              </div>
              <input id="manageFriendsSearch" type="text" placeholder="Tìm bạn bè..." oninput="renderManageLists()"
                class="ml-auto bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-xs w-48 focus:outline-none focus:border-indigo-500" />
            </div>
            <div id="manageFriendsList" class="max-h-[32rem] overflow-auto"></div>
          </section>
          <section class="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div class="px-4 py-3 border-b border-gray-800 flex items-center gap-3">
              <div>
                <h3 class="text-sm font-semibold text-white">Nhóm</h3>
                <p id="manageGroupsMeta" class="text-xs text-gray-500">Chưa có dữ liệu</p>
              </div>
              <input id="manageGroupsSearch" type="text" placeholder="Tìm nhóm..." oninput="renderManageLists()"
                class="ml-auto bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-xs w-48 focus:outline-none focus:border-indigo-500" />
            </div>
            <div id="manageGroupsList" class="max-h-[32rem] overflow-auto"></div>
          </section>
        </div>
      </div>
    </div>

    <!-- ── MESSAGES TAB ── -->
    <div id="panel-messages" class="hidden flex-1 flex-col overflow-hidden">
      <div class="chat-inbox-shell">
        <aside class="chat-filter-rail">
          <div class="chat-rail-head">
            <div>
              <div class="chat-rail-title">Inbox</div>
              <div id="chatInboxMeta" class="chat-rail-subtitle">Đang tải hội thoại...</div>
            </div>
            <button onclick="refreshChatInbox()" class="utility-action text-xs px-3 py-1.5">Làm mới</button>
          </div>
          <select id="chatInboxAccountFilter" onchange="setChatInboxFilter('accountId', this.value)" class="chat-field">
            <option value="">Tất cả tài khoản</option>
          </select>
          <div class="chat-segments" role="tablist" aria-label="Trạng thái xử lý">
            <button id="chatInboxStatus-unhandled" role="tab" onclick="setChatInboxFilter('status', 'unhandled')" aria-selected="false">Chưa xử lý</button>
            <button id="chatInboxStatus-handled" role="tab" onclick="setChatInboxFilter('status', 'handled')" aria-selected="false">Đã xử lý</button>
            <button id="chatInboxStatus-all" role="tab" onclick="setChatInboxFilter('status', 'all')" class="active" aria-selected="true">Tất cả</button>
          </div>
          <div class="chat-segments" role="tablist" aria-label="Loại hội thoại">
            <button id="chatInboxType-all" role="tab" onclick="setChatInboxFilter('threadType', '')" class="active" aria-selected="true">Tất cả</button>
            <button id="chatInboxType-user" role="tab" onclick="setChatInboxFilter('threadType', 'user')" aria-selected="false">DM</button>
            <button id="chatInboxType-group" role="tab" onclick="setChatInboxFilter('threadType', 'group')" aria-selected="false">Nhóm</button>
          </div>
          <input id="chatInboxSearch" oninput="debouncedRefreshChatInbox()" class="chat-field" placeholder="Tìm hội thoại, nội dung, ID..." />
          <details class="supporting-disclosure">
            <summary>Đồng bộ dữ liệu</summary>
            <div class="mt-3 grid gap-2">
              <select id="messageAccount" onchange="syncAccountSelectors(this.value); refreshMessages();" class="chat-field">
                <option value="">-- Chọn tài khoản --</option>
              </select>
              <select id="messageSyncMode" onchange="updateMessageSyncForm()" class="chat-field">
                <option value="groups">Tất cả nhóm đã biết</option>
                <option value="thread">Một hội thoại</option>
                <option value="known_threads">Nhóm đã từng lưu</option>
              </select>
              <select id="messageSyncThreadType" class="chat-field">
                <option value="group">Nhóm</option>
                <option value="user">DM</option>
              </select>
              <input id="messageSyncThreadId" class="chat-field mono" placeholder="groupId / userId" />
              <div class="grid grid-cols-2 gap-2">
                <input id="messageSyncLimit" type="number" min="1" max="500" value="50" class="chat-field" />
                <input id="messageSyncMaxThreads" type="number" min="1" max="200" value="25" class="chat-field" />
              </div>
              <div class="grid grid-cols-2 gap-2">
                <button onclick="syncMessages()" id="messageSyncBtn" class="utility-action text-xs px-3 py-2">Đồng bộ</button>
                <button onclick="syncRecentMessages()" id="messageRecentSyncBtn" class="utility-action text-xs px-3 py-2">Hội thoại</button>
              </div>
              <div id="messageStatusBar" class="text-xs text-gray-500">Chọn tài khoản để đồng bộ.</div>
            </div>
          </details>
          <div id="chatListenerAccounts" class="chat-listener-list"></div>
        </aside>

        <section class="chat-conversation-list">
          <div class="chat-list-head">
            <div class="chat-list-title">Hội thoại</div>
            <div class="chat-list-actions">
              <button onclick="resolveChatThreadIdentities()" id="chatResolveThreadNamesBtn" class="utility-action text-xs px-3 py-1.5">Cập nhật tên hội thoại</button>
              <button onclick="syncRecentForSelectedChatAccount()" class="utility-action text-xs px-3 py-1.5">Đồng bộ hội thoại</button>
            </div>
          </div>
          <div id="chatConversationList" class="chat-conversation-items"></div>
        </section>

        <section id="chatConversationWorkspace" class="chat-workspace">
          <div class="chat-empty-workspace">
            <div class="text-lg font-semibold text-white">Chọn một hội thoại</div>
            <div class="text-sm text-gray-500 mt-2">Tin nhắn realtime và dữ liệu đã lưu sẽ hiển thị tại đây.</div>
          </div>
        </section>
      </div>

      <div class="hidden">
        <input id="messageSearch" />
        <input id="messageThreadFilter" />
        <select id="messageTypeFilter"><option value=""></option></select>
        <select id="messageDirectionFilter"><option value=""></option></select>
        <input id="messageIncludeHidden" type="checkbox" />
        <div id="messageStats"></div>
        <div id="messageListMeta"></div>
        <div id="messageList"></div>
        <div id="messageRuns"></div>
      </div>
    </div>

    <div id="panel-phase1" class="hidden flex-1 flex-col overflow-hidden">
      <div class="campaign-header shrink-0">
        <div>
          <div class="campaign-eyebrow">Vận hành tăng trưởng</div>
          <h2 class="campaign-title">Chiến dịch</h2>
          <p class="campaign-subtitle">Thu thập khách, tìm nhóm, xếp hàng tiếp cận và theo dõi hiệu quả chạy trong một màn hình tập trung.</p>
        </div>
        <div class="campaign-header-side">
          <div class="campaign-nav">
          <button id="phase1-sub-dashboard" onclick="switchPhase1View('dashboard')" class="phase1-subtab active">Tổng quan</button>
          <button id="phase1-sub-leads" onclick="switchPhase1View('leads')" class="phase1-subtab">Khách tiềm năng</button>
          <button id="phase1-sub-groups" onclick="switchPhase1View('groups')" class="phase1-subtab">Nhóm</button>
          <button id="phase1-sub-source-groups" onclick="switchPhase1View('source-groups')" class="phase1-subtab">QL nhóm nguồn</button>
          <button id="phase1-sub-invites" onclick="switchPhase1View('invites')" class="phase1-subtab">Kéo nhóm</button>
          <button id="phase1-sub-post" onclick="switchPhase1View('post')" class="phase1-subtab">Đăng bài</button>
          <button id="phase1-sub-queue" onclick="switchPhase1View('queue')" class="phase1-subtab">Hàng đợi</button>
          <button id="phase1-sub-accounts" onclick="switchPhase1View('accounts')" class="phase1-subtab phase1-advanced-subtab hidden">Tài khoản</button>
          <button id="phase1-sub-crm" onclick="switchPhase1View('crm')" class="phase1-subtab phase1-advanced-subtab hidden">Đồng bộ CRM</button>
          </div>
          <div class="campaign-controls">
          <button onclick="refreshPhase1All()" class="phase1-btn secondary">Làm mới</button>
          <select id="phase1AutoRefresh" onchange="setPhase1AutoRefresh()" class="phase1-field w-auto py-1.5">
            <option value="0">Tự làm mới: tắt</option>
            <option value="10000">10s</option>
            <option value="30000">30s</option>
          </select>
          <button onclick="openPhase1Notifications()" class="phase1-btn secondary">Thông báo</button>
          </div>
        </div>
      </div>
      <div id="phase1StatusBar" class="campaign-status-pill text-gray-500">
        Dữ liệu chiến dịch chưa được tải.
      </div>
      <div class="campaign-scroll flex-1 overflow-y-auto bg-gray-950">
        <section id="phase1-view-dashboard" class="campaign-view phase1-view space-y-4">
          <div id="phase1DashboardCards" class="campaign-kpi-grid"></div>
          <div class="campaign-action-strip">
            <button onclick="switchPhase1View('leads')" class="campaign-action-tile">
              <span><span class="campaign-action-title">Nhập khách</span><span class="campaign-action-meta">Nguồn số điện thoại và phân khúc</span></span>
              <span class="campaign-action-arrow">→</span>
            </button>
            <button onclick="switchPhase1View('groups')" class="campaign-action-tile">
              <span><span class="campaign-action-title">Tìm nhóm</span><span class="campaign-action-meta">Link nhóm, chấm điểm và quét thành viên</span></span>
              <span class="campaign-action-arrow">→</span>
            </button>
            <button onclick="switchPhase1View('source-groups')" class="campaign-action-tile">
              <span><span class="campaign-action-title">QL nhóm nguồn</span><span class="campaign-action-meta">Trạng thái, tag quan trọng và mapping nhóm đích</span></span>
              <span class="campaign-action-arrow">→</span>
            </button>
            <button onclick="switchPhase1View('invites')" class="campaign-action-tile">
              <span><span class="campaign-action-title">Kéo nhóm</span><span class="campaign-action-meta">Import nhóm đích/nguồn, duyệt ứng viên và xếp hàng gửi mời</span></span>
              <span class="campaign-action-arrow">→</span>
            </button>
            <button onclick="switchPhase1View('queue')" class="campaign-action-tile">
              <span><span class="campaign-action-title">Tạo chiến dịch</span><span class="campaign-action-meta">Hàng đợi tin nhắn và giới hạn gửi</span></span>
              <span class="campaign-action-arrow">→</span>
            </button>
            <button onclick="switchPhase1View('queue'); document.getElementById('phase1QueueStatusFilter').value='failed'; renderPhase1Queue();" class="campaign-action-tile">
              <span><span class="campaign-action-title">Xem lỗi</span><span class="campaign-action-meta">Thao tác bị chặn, lỗi hoặc bỏ qua</span></span>
              <span class="campaign-action-arrow">→</span>
            </button>
          </div>
          <div class="campaign-insights-grid">
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <div class="campaign-card-title">
                  <div>
                  <h3 class="text-sm font-semibold text-white">Trạng thái hàng đợi</h3>
                    <p class="campaign-card-subtitle">Việc đang chờ, trạng thái chạy và điểm nghẽn.</p>
                  </div>
                </div>
              </div>
              <div id="phase1QueueStatusBoard" class="campaign-insight-body"></div>
            </div>
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <div class="campaign-card-title">
                  <div>
                  <h3 class="text-sm font-semibold text-white">Phễu giai đoạn</h3>
                    <p class="campaign-card-subtitle">Chuyển động của khách trong phễu CRM.</p>
                  </div>
                </div>
              </div>
              <div id="phase1FunnelBoard" class="campaign-insight-body"></div>
            </div>
          </div>
          <div class="phase1-card">
            <div class="phase1-card-hd">
              <div>
                <h3 class="text-sm font-semibold text-white">Thông báo mới</h3>
                <p class="campaign-card-subtitle">Sự kiện mới nhất của chiến dịch và hàng đợi.</p>
              </div>
              <button onclick="refreshPhase1Notifications()" class="phase1-btn secondary ml-auto">Làm mới</button>
            </div>
            <div id="phase1DashboardNotifications" class="max-h-80 overflow-auto"></div>
          </div>
        </section>

        <section id="phase1-view-accounts" class="campaign-view phase1-view hidden space-y-4">
          <div class="phase1-card">
            <div class="phase1-card-hd">
              <h3 class="text-sm font-semibold text-white">Tài khoản</h3>
              <button onclick="refreshPhase1Accounts()" class="phase1-btn secondary ml-auto">Làm mới</button>
            </div>
            <div class="overflow-auto max-h-[34rem]">
              <table class="phase1-table">
                <thead>
                  <tr>
                    <th>Tài khoản</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th>Giới hạn/ngày</th>
                    <th>Cảnh báo rủi ro</th>
                    <th>Phụ trách</th>
                    <th>Lối tắt</th>
                  </tr>
                </thead>
                <tbody id="phase1AccountsTbody"></tbody>
              </table>
            </div>
          </div>

          <div class="grid gap-4 xl:grid-cols-2">
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <h3 class="text-sm font-semibold text-white">Tạo bộ hồ sơ</h3>
              </div>
              <div class="phase1-card-bd grid gap-3 md:grid-cols-2">
                <div>
                  <label class="phase1-label">Chiến dịch</label>
                  <input id="phase1ProfileCampaign" class="phase1-field" placeholder="campaign_id" />
                </div>
                <div>
                  <label class="phase1-label">Phân khúc mục tiêu</label>
                  <input id="phase1ProfileSegment" class="phase1-field" placeholder="segment" />
                </div>
                <div>
                  <label class="phase1-label">Tên hiển thị</label>
                  <input id="phase1ProfileName" class="phase1-field" placeholder="Tên hiển thị" />
                </div>
                <div>
                  <label class="phase1-label">Đường dẫn avatar</label>
                  <input id="phase1ProfileAvatar" class="phase1-field mono" placeholder="./assets/avatar.png" />
                </div>
                <div>
                  <label class="phase1-label">Kịch bản mở đầu / mẫu tin</label>
                  <input id="phase1ProfileScript" class="phase1-field" placeholder="template_id" />
                </div>
                <div>
                  <label class="phase1-label">Giới thiệu ngắn</label>
                  <input id="phase1ProfileBio" class="phase1-field" placeholder="Bio ngắn" />
                </div>
                <div class="md:col-span-2 flex items-center gap-2">
                  <button onclick="createPhase1ProfileSet()" class="phase1-btn">Tạo bộ hồ sơ</button>
                  <span id="phase1ProfileResult" class="text-xs text-gray-500"></span>
                </div>
              </div>
            </div>

            <div class="phase1-card">
              <div class="phase1-card-hd">
                <h3 class="text-sm font-semibold text-white">Áp dụng bộ hồ sơ</h3>
              </div>
              <div class="phase1-card-bd space-y-3">
                <div>
                  <label class="phase1-label">Tài khoản</label>
                  <select id="phase1ApplyAccount" class="phase1-field"></select>
                </div>
                <div>
                  <label class="phase1-label">Bộ hồ sơ</label>
                  <select id="phase1ProfileSetSelect" class="phase1-field"></select>
                </div>
                <button onclick="applyPhase1ProfileSet()" class="phase1-btn">Xếp hàng cập nhật hồ sơ</button>
                <div id="phase1ProfileSetsList" class="text-xs text-gray-500 space-y-2"></div>
              </div>
            </div>
          </div>
        </section>

        <section id="phase1-view-leads" class="campaign-view phase1-view hidden space-y-4">
          <div class="campaign-split">
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <div>
                  <h3 class="text-sm font-semibold text-white">Nhập khách từ số điện thoại</h3>
                  <p class="campaign-card-subtitle">Số điện thoại, nguồn, chiến dịch và phân khúc.</p>
                </div>
              </div>
              <div class="phase1-card-bd space-y-3">
                <textarea id="phase1PhonesText" rows="9" class="phase1-field resize-y mono" placeholder="0901234567&#10;0912345678"></textarea>
                <div class="campaign-form-grid">
                  <div>
                    <label class="phase1-label">Tài khoản dò Zalo</label>
                    <select id="phase1LeadAccount" class="phase1-field"></select>
                  </div>
                  <div>
                    <label class="phase1-label">Nguồn</label>
                    <input id="phase1PhoneSource" class="phase1-field" placeholder="source_phone_may" />
                  </div>
                  <div>
                    <label class="phase1-label">Mã chiến dịch</label>
                    <input id="phase1PhoneCampaign" class="phase1-field" placeholder="campaign_may" />
                  </div>
                  <div>
                    <label class="phase1-label">Phân khúc</label>
                    <input id="phase1PhoneSegment" class="phase1-field" placeholder="mẹ bỉm" />
                  </div>
                </div>
                <div class="campaign-button-row">
                  <button onclick="importPhase1Phones()" class="phase1-btn">Nhập</button>
                  <button onclick="queuePhase1PhoneResolve()" class="phase1-btn secondary">Xếp hàng dò Zalo</button>
                  <button onclick="convertPhase1Phones()" class="phase1-btn secondary">Dò SĐT → Zalo</button>
                  <label class="text-xs text-gray-400 flex items-center gap-2 px-2 py-1 rounded border border-gray-800">
                    <input id="phase1ResolveRunNow" type="checkbox" class="accent-indigo-500" /> Chạy ngay
                  </label>
                </div>
                <div id="phase1PhoneResult" class="campaign-result-panel"></div>
              </div>
            </div>

            <div class="phase1-card">
              <div class="phase1-card-hd flex-wrap">
                <div>
                  <h3 class="text-sm font-semibold text-white">Khách từ số điện thoại</h3>
                  <p class="campaign-card-subtitle">Lọc, tìm kiếm, xuất dữ liệu và cập nhật giai đoạn khách.</p>
                </div>
                <div class="campaign-filter-bar">
                <input id="phase1LeadSearchFilter" oninput="renderPhase1Leads()" class="phase1-field campaign-search py-1.5" placeholder="Tìm SĐT, UID, tên..." />
                <select id="phase1LeadResolvedFilter" onchange="renderPhase1Leads()" class="phase1-field w-auto py-1.5">
                  <option value="all">Tất cả</option>
                  <option value="unresolved">Chưa dò</option>
                  <option value="resolved">Đã dò</option>
                </select>
                <select id="phase1LeadStageFilter" onchange="renderPhase1Leads()" class="phase1-field w-auto py-1.5"></select>
                <input id="phase1LeadSourceFilter" oninput="renderPhase1Leads()" class="phase1-field w-44 py-1.5" placeholder="Lọc theo nguồn" />
                <button onclick="exportPhase1LeadsCsv()" class="phase1-btn secondary">CSV</button>
                </div>
              </div>
              <div class="campaign-table-wrap max-h-[34rem]">
                <table class="phase1-table">
                  <thead>
                    <tr>
                      <th>SĐT</th>
                      <th>Zalo UID</th>
                      <th>Tên</th>
                      <th>Bạn bè</th>
                      <th>Phân khúc</th>
                      <th>Giai đoạn</th>
                      <th>Nguồn</th>
                      <th>Cập nhật</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody id="phase1LeadsTbody"></tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <section id="phase1-view-groups" class="campaign-view phase1-view hidden space-y-4 campaign-groups-workbench">
          <div class="phase1-card group-workbench-hero">
            <div>
              <div class="group-eyebrow">Quy trình nhóm</div>
              <h3 class="group-title">Nhóm nguồn</h3>
              <p class="campaign-card-subtitle max-w-3xl">Tập trung quy trình nhập link, kiểm tra chất lượng, quét thành viên và chuyển sang tiếp cận.</p>
            </div>
            <div class="group-flow-chips" aria-label="Luồng nhóm">
              <span class="group-flow-chip active">01 Nguồn</span>
              <span class="group-flow-chip">02 Kiểm tra</span>
              <span class="group-flow-chip">03 Thành viên</span>
              <span class="group-flow-chip">04 Tiếp cận</span>
            </div>
          </div>

          <div id="phase1GroupProgress" class="group-progress-strip"></div>

          <div class="phase1-card group-review-card">
            <div class="phase1-card-hd group-review-hd">
              <div>
                <h3 class="text-sm font-semibold text-white">Dashboard lời mời nhóm</h3>
                <p class="campaign-card-subtitle">Theo dõi lời mời đã gửi, đang chờ, lỗi quota và tài khoản thực hiện.</p>
              </div>
              <div class="group-filter-stack">
                <select id="phase1InviteStatsAccount" onchange="refreshPhase1GroupInviteStats()" class="phase1-field py-1.5">
                  <option value="">Tài khoản: tất cả</option>
                </select>
                <button onclick="refreshPhase1GroupInviteStats()" class="phase1-btn secondary">Làm mới</button>
              </div>
            </div>
            <div id="phase1GroupInviteStatsCards" class="phase1-card-bd grid gap-3 md:grid-cols-2 xl:grid-cols-4"></div>
            <div id="phase1InviteAccountStats" class="px-4 pb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3"></div>
            <div class="campaign-table-wrap max-h-[24rem]">
              <table class="phase1-table">
                <thead>
                  <tr>
                    <th>Tài khoản</th>
                    <th>Nhóm</th>
                    <th>UID</th>
                    <th>Trạng thái</th>
                    <th>Cập nhật</th>
                    <th>Lỗi</th>
                  </tr>
                </thead>
                <tbody id="phase1InviteRecentTbody"></tbody>
              </table>
            </div>
          </div>

          <div class="groups-setup-layout">
            <div class="phase1-card group-source-card">
              <div class="phase1-card-hd">
                <div>
                  <h3 class="text-sm font-semibold text-white">Nguồn nhóm</h3>
                  <p class="campaign-card-subtitle">Link nhóm, chiến dịch, từ khóa và tín hiệu ưu tiên.</p>
                </div>
              </div>
              <div class="phase1-card-bd group-source-body">
                <div class="group-links-panel">
                  <label class="phase1-label">Link nhóm</label>
                  <textarea id="phase1GroupLinksText" rows="10" class="phase1-field resize-y mono group-links-input" placeholder="https://zalo.me/g/xxxxxx"></textarea>
                </div>
                <div class="group-meta-panel">
                  <div>
                    <label class="phase1-label">Tài khoản kiểm tra/quét</label>
                    <select id="phase1GroupAccount" class="phase1-field"></select>
                  </div>
                  <div>
                    <label class="phase1-label">Mã chiến dịch</label>
                    <input id="phase1GroupCampaign" class="phase1-field" placeholder="campaign_may" />
                  </div>
                  <div>
                    <label class="phase1-label">Nguồn</label>
                    <input id="phase1GroupSource" class="phase1-field" placeholder="source_group_may" />
                  </div>
                  <div>
                    <label class="phase1-label">Từ khóa/ngách</label>
                    <input id="phase1GroupKeywords" class="phase1-field" placeholder="mẹ bỉm, dinh dưỡng" />
                  </div>
                  <div class="span-full">
                    <label class="phase1-label">Tín hiệu nhu cầu</label>
                    <input id="phase1GroupPainText" class="phase1-field" placeholder="đau họng, bé biếng ăn" />
                  </div>
                </div>
              </div>
            </div>

            <div class="group-command-rail">
              <div class="phase1-card group-step-card">
                <div class="phase1-card-hd">
                  <div>
                    <h3 class="text-sm font-semibold text-white">Chạy workflow</h3>
                    <p class="campaign-card-subtitle">Ba thao tác chính của màn Nhóm.</p>
                  </div>
                </div>
                <div class="phase1-card-bd group-step-list">
                  <div class="group-step-item">
                    <div class="group-step-head">
                      <span class="group-step-index">1</span>
                      <div>
                        <div class="group-step-title">Nhập link</div>
                        <div class="group-step-copy">Lưu nhóm vào danh sách ứng viên.</div>
                      </div>
                    </div>
                    <button onclick="importPhase1Groups()" class="phase1-btn">Nhập link nhóm</button>
                  </div>
                  <div class="group-step-item">
                    <div class="group-step-head">
                      <span class="group-step-index">2</span>
                      <div>
                        <div class="group-step-title">Kiểm tra nhóm</div>
                        <div class="group-step-copy">Xếp hàng kiểm tra độ phù hợp.</div>
                      </div>
                    </div>
                    <div class="group-step-actions">
                      <label class="group-toggle">
                        <input id="phase1InspectRunNow" type="checkbox" class="accent-indigo-500" /> Chạy ngay
                      </label>
                      <button onclick="queuePhase1GroupInspect()" class="phase1-btn secondary">Xếp hàng kiểm tra</button>
                    </div>
                  </div>
                  <div class="group-step-item">
                    <div class="group-step-head">
                      <span class="group-step-index">3</span>
                      <div>
                        <div class="group-step-title">Quét thành viên</div>
                        <div class="group-step-copy">Chuyển link nhóm thành danh sách thành viên.</div>
                      </div>
                    </div>
                    <div class="group-inline-settings">
                      <label class="group-toggle">
                        <input id="phase1GroupJoinBeforeScan" type="checkbox" class="accent-indigo-500" /> Vào nhóm trước
                      </label>
                      <input id="phase1GroupMaxMembers" type="number" class="phase1-field py-1.5" value="1000" min="1" placeholder="Tối đa" />
                    </div>
                    <button onclick="convertPhase1GroupLinksToMembers()" class="phase1-btn secondary">Quét và lưu thành viên</button>
                  </div>
                  <div id="phase1GroupResult" class="campaign-result-panel"></div>
                </div>
              </div>

              <details id="phase1GroupScoreDetails" class="phase1-card group-details-card">
                <summary>
                  <div>
                    <h3 class="text-sm font-semibold text-white">Chấm điểm thủ công</h3>
                    <p class="campaign-card-subtitle">Dùng khi cần chỉnh ưu tiên một nhóm cụ thể.</p>
                  </div>
                  <span class="group-details-caret">Mở</span>
                </summary>
                <div class="group-details-body space-y-3">
                  <input id="phase1ScoreGroupId" class="phase1-field mono" placeholder="ID nhóm hoặc link nhóm" />
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="phase1-label">Hoạt động</label>
                      <input id="phase1ScoreActivity" type="number" class="phase1-field" value="0" />
                    </div>
                    <div>
                      <label class="phase1-label">Độ phù hợp quản trị viên</label>
                      <input id="phase1ScoreLeader" type="number" class="phase1-field" value="0" />
                    </div>
                    <div>
                      <label class="phase1-label">Tín hiệu nhu cầu</label>
                      <input id="phase1ScorePain" type="number" class="phase1-field" value="0" />
                    </div>
                    <div>
                      <label class="phase1-label">Điểm trừ trùng lặp</label>
                      <input id="phase1ScoreDuplicate" type="number" class="phase1-field" value="0" />
                    </div>
                  </div>
                  <input id="phase1RecommendedAction" class="phase1-field" placeholder="Hành động đề xuất" />
                  <button onclick="scorePhase1Group()" class="phase1-btn">Chấm điểm nhóm</button>
                </div>
              </details>

              <details id="phase1GroupFollowupDetails" class="phase1-card group-details-card">
                <summary>
                  <div>
                    <h3 class="text-sm font-semibold text-white">Tiếp cận sau quét</h3>
                    <p class="campaign-card-subtitle">Kết bạn hoặc nhắn tin từ nhóm đã quét.</p>
                  </div>
                  <span class="group-details-caret">Mở</span>
                </summary>
                <div class="group-details-body group-followup-stack">
                  <div class="group-action-panel">
                    <div class="group-action-panel-hd">
                      <h4>Gửi kết bạn hàng loạt</h4>
                      <span>Xem thử trước khi chạy</span>
                    </div>
                    <div class="group-compact-grid">
                      <div>
                        <label class="phase1-label">Tài khoản gửi</label>
                        <select id="phase1FriendAccount" class="phase1-field"></select>
                      </div>
                      <div>
                        <label class="phase1-label">Nhóm đã quét</label>
                        <input id="phase1FriendGroupId" class="phase1-field mono" placeholder="4213078906177653637" />
                      </div>
                      <div>
                        <label class="phase1-label">Giới hạn</label>
                        <input id="phase1FriendLimit" type="number" min="1" class="phase1-field" value="5" />
                      </div>
                      <div>
                        <label class="phase1-label">Độ trễ (ms)</label>
                        <input id="phase1FriendDelay" type="number" min="30000" class="phase1-field" value="60000" />
                      </div>
                      <div>
                        <label class="phase1-label">Dao động (ms)</label>
                        <input id="phase1FriendJitter" type="number" min="0" class="phase1-field" value="15000" />
                      </div>
                      <div>
                        <label class="phase1-label">Mã chiến dịch</label>
                        <input id="phase1FriendCampaign" class="phase1-field" placeholder="friend_campaign_may" />
                      </div>
                    </div>
                    <div>
                      <label class="phase1-label">Danh sách UID</label>
                      <textarea id="phase1FriendUids" rows="4" class="phase1-field resize-y mono" placeholder="1234567890&#10;2345678901"></textarea>
                    </div>
                    <div>
                      <label class="phase1-label">Lời nhắn kết bạn</label>
                      <textarea id="phase1FriendMessage" rows="3" class="phase1-field resize-y" placeholder="Xin chào, mình muốn kết bạn với bạn.">Xin chào, mình muốn kết bạn với bạn.</textarea>
                    </div>
                    <div class="campaign-button-row">
                      <button onclick="dryRunPhase1FriendBatch()" class="phase1-btn secondary">Xem thử</button>
                      <button onclick="runPhase1FriendBatch()" class="phase1-btn">Chạy hàng loạt</button>
                    </div>
                    <div id="phase1FriendResult" class="campaign-result-panel whitespace-pre-wrap"></div>
                  </div>

                  <div class="group-action-panel">
                    <div class="group-action-panel-hd">
                      <h4>Mời vào nhóm hiện có</h4>
                      <span>Xem thử trước khi xếp hàng</span>
                    </div>
                    <div class="group-compact-grid">
                      <div>
                        <label class="phase1-label">Tài khoản mời</label>
                        <select id="phase1InviteAccount" class="phase1-field"></select>
                      </div>
                      <div>
                        <label class="phase1-label">ID nhóm đích</label>
                        <input id="phase1InviteTargetGroupId" class="phase1-field mono" placeholder="4213078906177653637" />
                      </div>
                      <div>
                        <label class="phase1-label">ID nhóm nguồn đã quét</label>
                        <input id="phase1InviteSourceGroupId" class="phase1-field mono" placeholder="2698441238118406729" />
                      </div>
                      <div>
                        <label class="phase1-label">Giới hạn</label>
                        <input id="phase1InviteLimit" type="number" min="1" class="phase1-field" value="5" />
                      </div>
                      <div>
                        <label class="phase1-label">Độ trễ (ms)</label>
                        <input id="phase1InviteDelay" type="number" min="30000" class="phase1-field" value="60000" />
                      </div>
                      <div>
                        <label class="phase1-label">Dao động (ms)</label>
                        <input id="phase1InviteJitter" type="number" min="0" class="phase1-field" value="15000" />
                      </div>
                      <div>
                        <label class="phase1-label">Mã chiến dịch</label>
                        <input id="phase1InviteCampaign" class="phase1-field" placeholder="invite_campaign_may" />
                      </div>
                    </div>
                    <div>
                      <label class="phase1-label">Danh sách UID thủ công</label>
                      <textarea id="phase1InviteUids" rows="4" class="phase1-field resize-y mono" placeholder="1234567890&#10;2345678901"></textarea>
                    </div>
                    <div class="campaign-button-row">
                      <button onclick="dryRunPhase1GroupInviteBatch()" class="phase1-btn secondary">Xem thử</button>
                      <button onclick="runPhase1GroupInviteBatch()" class="phase1-btn">Chạy hàng loạt</button>
                    </div>
                    <div id="phase1GroupInviteResult" class="campaign-result-panel whitespace-pre-wrap"></div>
                  </div>

                  <div class="group-action-panel">
                    <div class="group-action-panel-hd">
                      <h4>Gửi tin nhắn hàng loạt</h4>
                      <span>Gửi có giới hạn và độ trễ</span>
                    </div>
                    <div class="group-compact-grid">
                      <div>
                        <label class="phase1-label">Tài khoản gửi</label>
                        <select id="phase1MessageAccount" class="phase1-field"></select>
                      </div>
                      <div>
                        <label class="phase1-label">Nhóm đã quét</label>
                        <input id="phase1MessageGroupId" class="phase1-field mono" placeholder="4213078906177653637" />
                      </div>
                      <div>
                        <label class="phase1-label">Giới hạn</label>
                        <input id="phase1MessageLimit" type="number" min="1" class="phase1-field" value="5" />
                      </div>
                      <div>
                        <label class="phase1-label">Độ trễ (ms)</label>
                        <input id="phase1MessageDelay" type="number" min="10000" class="phase1-field" value="15000" />
                      </div>
                      <div>
                        <label class="phase1-label">Dao động (ms)</label>
                        <input id="phase1MessageJitter" type="number" min="0" class="phase1-field" value="5000" />
                      </div>
                      <div>
                        <label class="phase1-label">Mã chiến dịch</label>
                        <input id="phase1MessageCampaign" class="phase1-field" placeholder="message_campaign_may" />
                      </div>
                    </div>
                    <div>
                      <label class="phase1-label">Danh sách UID</label>
                      <textarea id="phase1MessageUids" rows="4" class="phase1-field resize-y mono" placeholder="1234567890&#10;2345678901"></textarea>
                    </div>
                    <div>
                      <label class="phase1-label">Nội dung tin nhắn</label>
                      <textarea id="phase1MessageText" rows="4" class="phase1-field resize-y" placeholder="Xin chào, mình gửi bạn thông tin sản phẩm."></textarea>
                    </div>
                    <div>
                      <label class="phase1-label">Ảnh đính kèm</label>
                      <textarea id="phase1MessageAttachmentPaths" rows="3" class="phase1-field resize-y mono" placeholder="E:\\Huy\\images\\san-pham.jpg&#10;./test/a.png"></textarea>
                    </div>
                    <div class="campaign-button-row">
                      <button onclick="dryRunPhase1MessageBatch()" class="phase1-btn secondary">Xem thử</button>
                      <button onclick="runPhase1MessageBatch()" class="phase1-btn">Chạy hàng loạt</button>
                    </div>
                    <div id="phase1MessageResult" class="campaign-result-panel whitespace-pre-wrap"></div>
                  </div>
                </div>
              </details>
            </div>
          </div>

          <div class="group-review-grid">
            <div class="phase1-card group-review-card">
              <div class="phase1-card-hd group-review-hd">
                <div>
                  <h3 class="text-sm font-semibold text-white">Nhóm tiềm năng</h3>
                  <p class="campaign-card-subtitle">Rà soát, chấm điểm, quét thành viên hoặc điền nhanh tiếp cận.</p>
                </div>
                <div class="group-filter-stack">
                  <input id="phase1GroupSearchFilter" oninput="renderPhase1Groups()" class="phase1-field campaign-search py-1.5" placeholder="Tìm nhóm..." />
                  <select id="phase1GroupStatusFilter" onchange="renderPhase1Groups()" class="phase1-field py-1.5">
                    <option value="all">Tất cả</option>
                    <option value="new">Mới</option>
                    <option value="inspected">Đã kiểm tra</option>
                    <option value="priority">Ưu tiên</option>
                    <option value="joined">Đã vào nhóm</option>
                    <option value="rejected">Đã loại</option>
                    <option value="error">Lỗi</option>
                  </select>
                  <button onclick="exportPhase1GroupsCsv()" class="phase1-btn secondary">CSV</button>
                </div>
              </div>
              <div class="campaign-table-wrap group-table-wrap">
                <table class="phase1-table">
                  <thead>
                    <tr>
                      <th>Link</th>
                      <th>Group ID</th>
                      <th>Tên</th>
                      <th>Thành viên</th>
                      <th>Điểm</th>
                      <th>Trạng thái</th>
                      <th>Đề xuất</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody id="phase1GroupsTbody"></tbody>
                </table>
              </div>
            </div>

            <div class="phase1-card group-review-card">
              <div class="phase1-card-hd group-review-hd">
                <div>
                  <h3 class="text-sm font-semibold text-white">Thành viên nhóm</h3>
                  <p class="campaign-card-subtitle">Lọc thành viên đã quét trước khi xếp hàng tiếp cận.</p>
                </div>
                <div class="group-filter-stack">
                  <input id="phase1MemberSearchFilter" oninput="renderPhase1GroupMembers()" class="phase1-field campaign-search py-1.5" placeholder="Tìm UID hoặc tên..." />
                  <input id="phase1MemberGroupFilter" oninput="renderPhase1GroupMembers()" class="phase1-field py-1.5 mono" placeholder="Lọc ID nhóm" />
                  <button onclick="refreshPhase1GroupMembers()" class="phase1-btn secondary">Làm mới</button>
                  <button onclick="exportPhase1GroupMembersCsv()" class="phase1-btn secondary">CSV</button>
                  <button onclick="savePhase1GroupMembersCsv()" class="phase1-btn secondary">Lưu CSV</button>
                </div>
              </div>
              <div class="group-members-tools">
                <div id="phase1MembersResult" class="campaign-result-panel"></div>
                <div class="group-gender-tools">
                  <label class="phase1-label">Giới hạn dò giới tính</label>
                  <input id="phase1GenderLimit" type="number" min="1" class="phase1-field py-1.5" value="200" />
                  <button onclick="dryRunPhase1GroupMemberGender()" class="phase1-btn secondary">Dò thử</button>
                  <button onclick="enrichPhase1GroupMemberGender()" class="phase1-btn secondary">Cập nhật</button>
                </div>
              </div>
              <div class="campaign-table-wrap group-table-wrap members">
                <table class="phase1-table">
                  <thead>
                    <tr>
                      <th>Group ID</th>
                      <th>Zalo UID</th>
                      <th>Tên</th>
                      <th>Giới tính</th>
                      <th>Giai đoạn</th>
                      <th>Nguồn</th>
                      <th>Cập nhật</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody id="phase1MembersTbody"></tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <section id="phase1-view-source-groups" class="campaign-view phase1-view hidden space-y-4">
          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Quản lý nhóm nguồn</h3>
                <p class="campaign-card-subtitle">Danh sách nhóm để quét thành viên, phân loại mức quan trọng và mapping sang nhóm đích.</p>
              </div>
              <button onclick="refreshPhase1GroupManager()" class="phase1-btn secondary ml-auto">Làm mới</button>
            </div>
            <div id="phase1GroupManagerStats" class="phase1-card-bd grid gap-3 md:grid-cols-2 xl:grid-cols-4"></div>
          </div>

          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Thêm / sửa nhóm</h3>
                <p class="campaign-card-subtitle">Link Zalo, trạng thái vận hành, tag quan trọng và nhóm đích tương ứng.</p>
              </div>
              <button onclick="resetPhase1GroupManagerForm()" class="phase1-btn secondary ml-auto">Tạo mới</button>
            </div>
            <div class="phase1-card-bd space-y-3">
              <input id="phase1GroupManagerSourceId" type="hidden" />
              <div class="campaign-form-grid">
                <div>
                  <label class="phase1-label">Link nhóm nguồn</label>
                  <input id="phase1GroupManagerLink" type="url" class="phase1-field mono" placeholder="https://zalo.me/g/xxxxxx" />
                </div>
                <div>
                  <label class="phase1-label">Tên nhóm</label>
                  <input id="phase1GroupManagerName" class="phase1-field" placeholder="Tên nhóm nguồn" />
                </div>
                <div>
                  <label class="phase1-label">Mapping nhóm đích</label>
                  <select id="phase1GroupManagerTarget" class="phase1-field"></select>
                </div>
                <div>
                  <label class="phase1-label">Cụm</label>
                  <select id="phase1GroupManagerCluster" class="phase1-field"></select>
                </div>
                <div>
                  <label class="phase1-label">Mức quan trọng</label>
                  <select id="phase1GroupManagerPriority" class="phase1-field"></select>
                </div>
                <div>
                  <label class="phase1-label">Trạng thái nhóm</label>
                  <select id="phase1GroupManagerStatus" class="phase1-field"></select>
                </div>
                <div>
                  <label class="phase1-label">Tag nhóm</label>
                  <input id="phase1GroupManagerTags" class="phase1-field" placeholder="healthy, sale, chủ shop" />
                </div>
                <div>
                  <label class="phase1-label">Tài khoản / nguồn</label>
                  <input id="phase1GroupManagerAccount" class="phase1-field mono" placeholder="account_id hoặc nguồn quét" />
                </div>
                <div>
                  <label class="phase1-label">Thành viên</label>
                  <input id="phase1GroupManagerMemberCount" type="number" min="0" class="phase1-field" placeholder="0" />
                </div>
                <div>
                  <label class="phase1-label">Điểm chuyển đổi</label>
                  <input id="phase1GroupManagerScore" type="number" min="0" step="0.1" class="phase1-field" placeholder="0" />
                </div>
              </div>
              <div class="campaign-button-row">
                <button onclick="savePhase1SourceGroup()" class="phase1-btn">Lưu nhóm</button>
                <button onclick="resetPhase1GroupManagerForm()" class="phase1-btn secondary">Xóa form</button>
                <span id="phase1GroupManagerResult" class="text-xs text-gray-500"></span>
              </div>
            </div>
          </div>

          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Phân công theo tài khoản</h3>
                <p class="campaign-card-subtitle">Mỗi tài khoản phụ trách những nhóm nào — tránh hai tài khoản đụng cùng một nhóm. Bấm để lọc theo tài khoản.</p>
              </div>
            </div>
            <div id="phase1GroupAssignmentBoard" class="assign-board"></div>
          </div>

          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Danh sách nhóm nguồn</h3>
                <p id="phase1GroupManagerMeta" class="campaign-card-subtitle">Chưa tải dữ liệu.</p>
              </div>
              <div class="campaign-filter-bar">
                <input id="phase1GroupManagerSearch" oninput="renderPhase1GroupManager()" class="phase1-field campaign-search py-1.5" placeholder="Tìm tên, link, tag, ID..." />
                <select id="phase1GroupManagerAccountFilter" onchange="renderPhase1GroupManager()" class="phase1-field w-auto py-1.5">
                  <option value="all">Phụ trách: tất cả</option>
                  <option value="__unassigned__">Chưa phân công</option>
                </select>
                <select id="phase1GroupManagerStatusFilter" onchange="renderPhase1GroupManager()" class="phase1-field w-auto py-1.5"></select>
                <select id="phase1GroupManagerPriorityFilter" onchange="renderPhase1GroupManager()" class="phase1-field w-auto py-1.5"></select>
                <select id="phase1GroupManagerClusterFilter" onchange="renderPhase1GroupManager()" class="phase1-field w-auto py-1.5"></select>
                <select id="phase1GroupManagerTargetFilter" onchange="renderPhase1GroupManager()" class="phase1-field w-auto py-1.5">
                  <option value="all">Mapping: tất cả</option>
                  <option value="mapped">Đã map</option>
                  <option value="unmapped">Chưa map</option>
                </select>
              </div>
            </div>
            <div class="campaign-table-wrap max-h-[38rem]">
              <table class="phase1-table">
                <thead>
                  <tr>
                    <th>Nhóm nguồn</th>
                    <th>Phụ trách</th>
                    <th>Ưu tiên / tag</th>
                    <th>Trạng thái</th>
                    <th>Mapping nhóm đích</th>
                    <th>Thành viên / điểm</th>
                    <th>Link</th>
                    <th>Cập nhật</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody id="phase1GroupManagerTbody"></tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="phase1-view-invites" class="campaign-view phase1-view hidden space-y-4">
          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Kéo nhóm</h3>
                <p class="campaign-card-subtitle">Chuẩn bị nhóm đích, nhóm nguồn, sinh ứng viên mời và duyệt trước khi xếp hàng.</p>
              </div>
              <button onclick="refreshPhase1Invites()" class="phase1-btn secondary ml-auto">Làm mới</button>
            </div>
            <div id="phase1InviteStatsCards" class="phase1-card-bd grid gap-3 md:grid-cols-2 xl:grid-cols-4"></div>
          </div>

          <div class="grid gap-4 xl:grid-cols-2">
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <div>
                  <h3 class="text-sm font-semibold text-white">Import nhóm đích</h3>
                  <p class="campaign-card-subtitle">JSON dạng <span class="mono">{ "rows": [...] }</span> hoặc mảng dòng.</p>
                </div>
              </div>
              <div class="phase1-card-bd space-y-3">
                <div class="campaign-form-grid">
                  <div>
                    <label class="phase1-label">ID nhóm đích</label>
                    <input id="phase1InviteTargetFormId" class="phase1-field mono" placeholder="tg_healthy" />
                  </div>
                  <div>
                    <label class="phase1-label">Tên nhóm đích</label>
                    <input id="phase1InviteTargetFormName" class="phase1-field" placeholder="Ăn lành mỗi ngày" />
                  </div>
                  <div>
                    <label class="phase1-label">Cụm</label>
                    <select id="phase1InviteTargetFormCluster" class="phase1-field"></select>
                  </div>
                  <div>
                    <label class="phase1-label">Link nhóm (tùy chọn)</label>
                    <input id="phase1InviteTargetFormLink" class="phase1-field mono" placeholder="https://zalo.me/g/xxxx" />
                  </div>
                </div>
                <label class="text-xs text-gray-400 flex items-center gap-2">
                  <input id="phase1InviteTargetFormLinkEnabled" type="checkbox" class="accent-indigo-500" checked /> Cho phép dùng link mời
                </label>
                <div class="campaign-button-row items-center">
                  <button onclick="phase1InviteAppendTargetRow()" class="phase1-btn secondary">+ Thêm vào danh sách</button>
                  <button onclick="importPhase1InviteTargetGroups()" class="phase1-btn">Import nhóm đích</button>
                  <span id="phase1InviteTargetFormCount" class="text-xs text-gray-500">0 dòng chờ import</span>
                </div>
                <details class="supporting-disclosure">
                  <summary>JSON nâng cao (nhập hàng loạt)</summary>
                  <textarea id="phase1InviteTargetRowsJson" rows="7" class="phase1-field resize-y mono mt-2" placeholder='{"rows":[{"target_group_id":"tg_healthy","target_group_name":"Ăn lành mỗi ngày","target_link":"https://zalo.me/g/xxxx","canonical_cluster":"GR ĂN LÀNH - SỐNG KHỎE","is_link_enabled":true}]}'></textarea>
                </details>
              </div>
            </div>

            <div class="phase1-card">
              <div class="phase1-card-hd">
                <div>
                  <h3 class="text-sm font-semibold text-white">Import nhóm nguồn</h3>
                  <p class="campaign-card-subtitle">Nguồn đã quét thành viên, gắn cụm và nhóm đích khuyến nghị.</p>
                </div>
              </div>
              <div class="phase1-card-bd space-y-3">
                <div class="campaign-form-grid">
                  <div>
                    <label class="phase1-label">ID nhóm nguồn</label>
                    <input id="phase1InviteSourceFormId" class="phase1-field mono" placeholder="4213078906177653637" />
                  </div>
                  <div>
                    <label class="phase1-label">Tên nhóm nguồn</label>
                    <input id="phase1InviteSourceFormName" class="phase1-field" placeholder="Healthy moms" />
                  </div>
                  <div>
                    <label class="phase1-label">Cụm</label>
                    <select id="phase1InviteSourceFormCluster" class="phase1-field"></select>
                  </div>
                  <div>
                    <label class="phase1-label">Map nhóm đích (tùy chọn)</label>
                    <input id="phase1InviteSourceFormTarget" class="phase1-field mono" placeholder="tg_healthy" />
                  </div>
                  <div>
                    <label class="phase1-label">Trạng thái</label>
                    <select id="phase1InviteSourceFormStatus" class="phase1-field"></select>
                  </div>
                </div>
                <div class="campaign-button-row items-center">
                  <button onclick="phase1InviteAppendSourceRow()" class="phase1-btn secondary">+ Thêm vào danh sách</button>
                  <button onclick="importPhase1InviteSourceGroups()" class="phase1-btn">Import nhóm nguồn</button>
                  <span id="phase1InviteSourceFormCount" class="text-xs text-gray-500">0 dòng chờ import</span>
                </div>
                <details class="supporting-disclosure">
                  <summary>JSON nâng cao (nhập hàng loạt)</summary>
                  <textarea id="phase1InviteSourceRowsJson" rows="7" class="phase1-field resize-y mono mt-2" placeholder='[{"source_group_id":"4213078906177653637","source_group_name":"Healthy moms","canonical_cluster":"GR ĂN LÀNH - SỐNG KHỎE","matched_target_group_id":"tg_healthy","status":"active"}]'></textarea>
                </details>
              </div>
            </div>
          </div>

          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Sinh ứng viên mời nhóm</h3>
                <p class="campaign-card-subtitle">Tạo danh sách pending từ thành viên nhóm nguồn và chỉ duyệt khi đã kiểm tra rủi ro.</p>
              </div>
            </div>
            <div class="phase1-card-bd space-y-3">
              <div class="campaign-form-grid">
                <div>
                  <label class="phase1-label">Mã chiến dịch</label>
                  <input id="phase1InviteCampaignId" class="phase1-field" placeholder="invite_pull_june" />
                </div>
                <div>
                  <label class="phase1-label">Giới hạn / nhóm nguồn</label>
                  <input id="phase1InvitePerSourceLimit" type="number" min="1" max="30" class="phase1-field" value="10" />
                </div>
                <div>
                  <label class="phase1-label">Lọc cụm</label>
                  <select id="phase1InviteClusterFilter" onchange="renderPhase1InviteCandidates()" class="phase1-field">
                    <option value="">Cụm: tất cả</option>
                  </select>
                </div>
                <div>
                  <label class="phase1-label">Trạng thái</label>
                  <select id="phase1InviteStatusFilter" onchange="renderPhase1InviteCandidates()" class="phase1-field">
                    <option value="all">Trạng thái: tất cả</option>
                  </select>
                </div>
                <div>
                  <label class="phase1-label">Lọc nhóm nguồn</label>
                  <input id="phase1InviteSourceFilter" oninput="renderPhase1InviteCandidates()" class="phase1-field mono" placeholder="source_group_id / tên" />
                </div>
                <div>
                  <label class="phase1-label">Lọc nhóm đích</label>
                  <input id="phase1InviteTargetFilter" oninput="renderPhase1InviteCandidates()" class="phase1-field mono" placeholder="target_group_id / tên" />
                </div>
              </div>
              <div class="campaign-form-grid two">
                <div>
                  <label class="phase1-label">Exact source_group_id để sinh ứng viên, mỗi dòng một ID</label>
                  <textarea id="phase1InviteGenerateSourceIds" rows="3" class="phase1-field resize-y mono" placeholder="4213078906177653637&#10;..."></textarea>
                </div>
                <div>
                  <label class="phase1-label">Exact target_group_id để sinh ứng viên, mỗi dòng một ID</label>
                  <textarea id="phase1InviteGenerateTargetIds" rows="3" class="phase1-field resize-y mono" placeholder="tg_healthy&#10;..."></textarea>
                </div>
              </div>
              <div>
                <label class="phase1-label">ID tài khoản gửi, mỗi dòng một tài khoản. Bỏ trống để dùng tất cả tài khoản active.</label>
                <textarea id="phase1InviteAccountIds" rows="3" class="phase1-field resize-y mono" placeholder="638758290572055343&#10;..."></textarea>
              </div>
              <div class="campaign-button-row">
                <button onclick="dryRunPhase1InviteCandidates()" class="phase1-btn secondary">Xem thử ứng viên</button>
                <button onclick="generatePhase1InviteCandidates()" class="phase1-btn">Lưu ứng viên pending</button>
                <button onclick="approveSelectedPhase1InviteCandidates()" class="phase1-btn secondary">Duyệt đã chọn</button>
                <button onclick="skipSelectedPhase1InviteCandidates()" class="phase1-btn secondary">Bỏ qua đã chọn</button>
              </div>
              <div id="phase1InviteResult" class="campaign-result-panel whitespace-pre-wrap"></div>
            </div>
          </div>

          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Ứng viên mời nhóm</h3>
                <p class="campaign-card-subtitle">Duyệt, sửa tin nhắn và chuyển các ứng viên approved sang hàng đợi gửi tin.</p>
              </div>
              <div class="campaign-filter-bar">
                <label class="text-xs text-gray-400 flex items-center gap-2">
                  Tải
                  <input id="phase1InviteCandidateLimit" onchange="refreshPhase1Invites()" type="number" min="50" max="2000" class="phase1-field w-24 py-1.5" value="500" />
                </label>
                <input id="phase1InviteEnqueueAccountId" class="phase1-field w-56 py-1.5 mono" placeholder="Tài khoản enqueue: tất cả" />
                <input id="phase1InviteEnqueueLimit" type="number" min="1" max="30" class="phase1-field w-24 py-1.5" value="10" />
                <input id="phase1InviteEnqueueDelay" type="number" min="10000" class="phase1-field w-32 py-1.5" value="15000" />
                <input id="phase1InviteEnqueueJitter" type="number" min="0" class="phase1-field w-32 py-1.5" value="5000" />
                <label class="text-xs text-gray-400 flex items-center gap-2 px-2 py-1 rounded border border-gray-800">
                  <input id="phase1InviteEnqueueRunNow" type="checkbox" class="accent-indigo-500" /> Chạy ngay
                </label>
                <button onclick="enqueueApprovedPhase1InviteCandidates()" class="phase1-btn">Xếp hàng approved</button>
              </div>
            </div>
            <div class="campaign-table-wrap max-h-[34rem]">
              <table class="phase1-table">
                <thead>
                  <tr>
                    <th><span class="sr-only">Chọn</span></th>
                    <th>Trạng thái</th>
                    <th>Người nhận</th>
                    <th>Nguồn</th>
                    <th>Nhóm đích</th>
                    <th>Tài khoản</th>
                    <th>Rủi ro</th>
                    <th>Tin nhắn</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody id="phase1InviteCandidatesTbody"></tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="phase1-view-post" class="campaign-view phase1-view hidden space-y-4">
          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Đăng bài vào nhóm</h3>
                <p class="campaign-card-subtitle">Soạn nội dung + ảnh (tùy chọn), chọn nhóm đích và tài khoản đăng, rồi xếp vào hàng đợi chạy ngay. Hệ thống tự chặn đăng trùng nhóm.</p>
              </div>
              <button onclick="refreshPhase1PostComposer()" class="phase1-btn secondary ml-auto">Làm mới danh sách nhóm</button>
            </div>
            <div class="phase1-card-bd space-y-3">
              <div class="campaign-form-grid">
                <div>
                  <label class="phase1-label">Tài khoản đăng</label>
                  <select id="phase1PostAccount" class="phase1-field"></select>
                  <p class="text-xs text-gray-500 mt-1">Mặc định gợi ý tài khoản phụ trách nhóm đã chọn.</p>
                </div>
                <div>
                  <label class="phase1-label">Mã chiến dịch (tùy chọn)</label>
                  <input id="phase1PostCampaignId" class="phase1-field" placeholder="post_health_june" />
                </div>
                <div>
                  <label class="phase1-label">Lọc nhóm</label>
                  <input id="phase1PostGroupSearch" oninput="renderPhase1PostGroupPicker()" class="phase1-field" placeholder="Tìm tên nhóm / ID..." />
                </div>
              </div>
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="phase1-label" style="margin:0">Chọn nhóm đích</label>
                  <div class="text-xs text-gray-500">
                    <button onclick="selectAllPhase1PostGroups(true)" class="phase1-btn secondary py-1">Chọn tất cả (đang lọc)</button>
                    <button onclick="selectAllPhase1PostGroups(false)" class="phase1-btn secondary py-1">Bỏ chọn</button>
                    <span id="phase1PostGroupCount" class="ml-2">0 nhóm được chọn</span>
                  </div>
                </div>
                <div id="phase1PostGroupPicker" class="post-group-picker"></div>
              </div>
              <div>
                <label class="phase1-label">Nội dung bài đăng</label>
                <textarea id="phase1PostMessage" rows="5" oninput="renderPhase1PostTemplateTokens()" class="phase1-field resize-y" placeholder="Nội dung muốn đăng vào nhóm..."></textarea>
              </div>
              <div class="post-template-panel">
                <div class="post-workbook-block">
                  <div class="post-workbook-head">
                    <div>
                      <label class="phase1-label" style="margin:0">Workbook Zalo</label>
                      <p class="campaign-card-subtitle">Nạp tab Tổng quan GR ZALO, map nhóm sang tab Lich_* và chọn dòng template phù hợp trước khi xếp hàng đăng.</p>
                    </div>
                    <button onclick="loadPhase1PostWorkbook()" class="phase1-btn secondary">Nạp workbook</button>
                  </div>
                  <div class="campaign-form-grid">
                    <div class="span-2">
                      <label class="phase1-label">Link workbook kế hoạch</label>
                      <input id="phase1PostWorkbookUrl" class="phase1-field mono" value="https://docs.google.com/spreadsheets/d/1yyGp3G2qy5IQZly3UxPpgsXixn3VXsbgkb8vrnYMx3s/edit?gid=0#gid=0" />
                    </div>
                    <div>
                      <label class="phase1-label">Nhóm trong Tổng quan</label>
                      <select id="phase1PostWorkbookGroup" onchange="renderPhase1PostWorkbookSchedules()" class="phase1-field"></select>
                    </div>
                    <div>
                      <label class="phase1-label">Dòng lịch/template</label>
                      <select id="phase1PostWorkbookSchedule" onchange="previewPhase1PostWorkbook()" class="phase1-field"></select>
                    </div>
                  </div>
                  <div class="post-workbook-actions">
                    <button onclick="applyPhase1PostWorkbookTemplate()" class="phase1-btn secondary">Áp template vào bài đăng</button>
                    <button onclick="selectPhase1PostWorkbookMatchedGroups()" class="phase1-btn secondary">Chọn group app đã map</button>
                    <button onclick="previewPhase1PostWorkbook()" class="phase1-btn secondary">Preview workbook</button>
                  </div>
                  <div id="phase1PostWorkbookMeta" class="post-workbook-meta">Chưa nạp workbook.</div>
                </div>
                <div class="campaign-form-grid">
                  <div class="span-2">
                    <label class="phase1-label">Link Google Sheet / CSV public</label>
                    <input id="phase1PostSheetUrl" class="phase1-field mono" placeholder="https://docs.google.com/spreadsheets/d/.../edit?gid=..." />
                  </div>
                  <div>
                    <label class="phase1-label">Cột khớp nhóm</label>
                    <input id="phase1PostTemplateMatchColumn" class="phase1-field" value="Nhóm Zalo final" />
                  </div>
                  <div>
                    <label class="phase1-label">Dòng tối đa</label>
                    <input id="phase1PostTemplateRowLimit" type="number" min="1" max="5000" value="1000" class="phase1-field" />
                  </div>
                </div>
                <div class="post-template-toolbar">
                  <div id="phase1PostTemplateMeta" class="text-xs text-gray-500">Chưa nạp dữ liệu placeholder.</div>
                  <button onclick="loadPhase1PostTemplateSheet()" class="phase1-btn secondary">Nạp sheet</button>
                  <button onclick="previewPhase1PostTemplate()" class="phase1-btn secondary">Xem preview</button>
                </div>
                <div id="phase1PostTemplateTokens" class="template-token-list"></div>
                <div>
                  <label class="phase1-label">Dữ liệu placeholder CSV/TSV/JSON</label>
                  <textarea id="phase1PostTemplateRows" rows="5" oninput="handlePhase1PostTemplateRowsInput()" class="phase1-field resize-y mono" placeholder="Nhóm Zalo final,Nhánh vận hành,CTA/chuyển đổi&#10;[N06] - LIÊN MINH...,Liên minh tiêu dùng thông minh,ĐẶT"></textarea>
                </div>
                <div id="phase1PostTemplatePreview" class="campaign-result-panel post-template-preview"></div>
              </div>
              <div>
                <label class="phase1-label">Ảnh đính kèm (đường dẫn trên máy chủ, mỗi dòng 1 file — tùy chọn)</label>
                <textarea id="phase1PostAttachments" rows="3" class="phase1-field resize-y mono" placeholder="E:\\Huy\\images\\bai-dang.jpg&#10;./test/a.png"></textarea>
              </div>
              <div class="campaign-button-row items-center">
                <button onclick="enqueuePhase1GroupPost(false)" class="phase1-btn">Xếp hàng đăng ngay</button>
                <button onclick="enqueuePhase1GroupPost(true)" class="phase1-btn secondary">Chỉ tạo hàng đợi (chờ duyệt)</button>
                <span id="phase1PostResult" class="text-xs text-gray-500"></span>
              </div>
            </div>
          </div>
        </section>

        <section id="phase1-view-queue" class="campaign-view phase1-view hidden space-y-4">
          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Job monitor — hàng đợi thao tác</h3>
                <p class="campaign-card-subtitle">Tổng quan trạng thái job theo thời gian thực. Bấm một ô để lọc nhanh.</p>
              </div>
              <label class="job-autorefresh ml-auto">
                <input id="phase1QueueAutoRefresh" type="checkbox" class="accent-indigo-500" onchange="togglePhase1QueueAutoRefresh()" />
                <span>Tự cập nhật (5s)</span>
                <span id="phase1QueueAutoRefreshDot" class="zc-dot zc-dot--idle"></span>
              </label>
            </div>
            <div id="phase1QueueKpiStrip" class="job-kpi-strip"></div>
          </div>

          <div class="phase1-card">
            <div class="phase1-card-hd">
              <div>
                <h3 class="text-sm font-semibold text-white">Hàng đợi kết bạn</h3>
                <p class="campaign-card-subtitle">Sức chứa mỗi ngày, việc đang chờ và tình trạng gửi.</p>
              </div>
              <button onclick="refreshPhase1FriendStats()" class="phase1-btn secondary ml-auto">Làm mới</button>
            </div>
            <div id="phase1FriendQueueStats" class="phase1-card-bd grid gap-3 md:grid-cols-2 xl:grid-cols-4"></div>
          </div>

          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Hàng đợi chiến dịch tin nhắn</h3>
                <p class="campaign-card-subtitle">Tạo, duyệt và chạy chiến dịch tin nhắn có kiểm soát.</p>
              </div>
              <button onclick="refreshPhase1MessageCampaignStats()" class="phase1-btn secondary ml-auto">Làm mới số liệu</button>
            </div>
            <div class="phase1-card-bd campaign-queue-builder">
              <div class="campaign-form-grid">
                <div>
                      <label class="phase1-label">Mã chiến dịch</label>
                  <input id="phase1CampaignId" class="phase1-field" placeholder="message_campaign_may" />
                </div>
                <div>
                  <label class="phase1-label">Mẫu tin nhắn</label>
                  <input id="phase1CampaignTemplate" class="phase1-field" placeholder="intro_v1" />
                </div>
                <div>
                  <label class="phase1-label">Nhóm đã quét</label>
                  <input id="phase1CampaignGroupId" class="phase1-field mono" placeholder="4213078906177653637" />
                </div>
                <div>
                  <label class="phase1-label">Tổng giới hạn</label>
                  <input id="phase1CampaignLimit" type="number" min="1" class="phase1-field" value="100" />
                </div>
                <div>
                  <label class="phase1-label">Giới hạn/tài khoản</label>
                  <input id="phase1CampaignPerAccount" type="number" min="1" class="phase1-field" value="20" />
                </div>
                <div>
                  <label class="phase1-label">Độ trễ (ms)</label>
                  <input id="phase1CampaignDelay" type="number" min="10000" class="phase1-field" value="15000" />
                </div>
                <div>
                  <label class="phase1-label">Dao động (ms)</label>
                  <input id="phase1CampaignJitter" type="number" min="0" class="phase1-field" value="5000" />
                </div>
                <div>
                  <label class="phase1-label">Số lượt chạy</label>
                  <input id="phase1CampaignRunCount" type="number" min="1" class="phase1-field" value="1" />
                </div>
              </div>
              <div class="campaign-form-grid two">
                <div>
                  <label class="phase1-label">ID tài khoản gửi (bỏ trống = tất cả tài khoản đang hoạt động)</label>
                  <textarea id="phase1CampaignAccountIds" rows="4" class="phase1-field resize-y mono" placeholder="638758290572055343&#10;..."></textarea>
                </div>
                <div>
                    <label class="phase1-label">Danh sách UID (nếu không dùng ID nhóm)</label>
                  <textarea id="phase1CampaignUids" rows="4" class="phase1-field resize-y mono" placeholder="1234567890&#10;2345678901"></textarea>
                </div>
              </div>
              <div class="span-full">
                    <label class="phase1-label">Nội dung tin nhắn</label>
                <textarea id="phase1CampaignMessage" rows="4" class="phase1-field resize-y" placeholder="Xin chào {{salutation}} {{first_name}}, mình gửi {{salutation}} thông tin sản phẩm."></textarea>
                <div class="mt-1 text-xs text-gray-500 mono">{{salutation}} {{gender}} {{gender_code}} {{name}} {{first_name}} {{zalo_uid}} {{cột_sheet}}</div>
              </div>
              <div>
                    <label class="phase1-label">Dữ liệu placeholder theo UID (CSV/TSV/JSON — tùy chọn)</label>
                <textarea id="phase1CampaignTemplateRows" rows="3" class="phase1-field resize-y mono" placeholder="zalo_uid,Tên nhóm,Ghi chú&#10;1234567890,STARLAKE,Ưu tiên deal sáng"></textarea>
              </div>
              <div>
                    <label class="phase1-label">Ảnh đính kèm (đường dẫn trên máy chủ, mỗi dòng 1 file)</label>
                <textarea id="phase1CampaignAttachmentPaths" rows="3" class="phase1-field resize-y mono" placeholder="E:\\Huy\\images\\san-pham.jpg&#10;./test/a.png"></textarea>
              </div>
              <label class="text-xs text-gray-400 flex items-center gap-2">
                <input id="phase1CampaignAutoApprove" type="checkbox" class="accent-indigo-500" checked /> Tự duyệt hàng đợi để có thể chạy lượt tiếp theo
              </label>
              <div class="campaign-button-row">
                <button onclick="dryRunPhase1MessageCampaign()" class="phase1-btn secondary">Xem thử chiến dịch</button>
                <button onclick="createPhase1MessageCampaign()" class="phase1-btn">Tạo hàng đợi</button>
                <button onclick="approvePhase1MessageCampaign()" class="phase1-btn secondary">Duyệt hàng đợi</button>
                <button onclick="runPhase1MessageCampaignNext()" class="phase1-btn">Chạy lượt tiếp theo</button>
                <button onclick="runPhase1MessageCampaignNextForAccount()" class="phase1-btn secondary">Chạy theo tài khoản</button>
              </div>
              <div id="phase1CampaignResult" class="campaign-result-panel whitespace-pre-wrap"></div>
              <div id="phase1CampaignStats" class="grid gap-3 md:grid-cols-2 xl:grid-cols-4"></div>
            </div>
          </div>

          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Hàng đợi thao tác</h3>
                <p class="campaign-card-subtitle">Tìm thao tác, lọc trạng thái chạy và kiểm tra lỗi.</p>
              </div>
              <div class="campaign-filter-bar">
              <input id="phase1QueueSearchFilter" oninput="renderPhase1Queue()" class="phase1-field campaign-search py-1.5" placeholder="Tìm thao tác, mục tiêu, tài khoản..." />
              <input id="phase1QueueCampaignFilter" oninput="renderPhase1Queue()" class="phase1-field w-56 py-1.5" placeholder="Chiến dịch: tất cả" />
              <select id="phase1QueueStatusFilter" onchange="renderPhase1Queue()" class="phase1-field w-auto py-1.5">
                <option value="all">Trạng thái: tất cả</option>
                <option value="queued">Đang chờ</option>
                <option value="approved">Đã duyệt</option>
                <option value="running">Đang chạy</option>
                <option value="success">Thành công</option>
                <option value="failed">Lỗi</option>
                <option value="blocked">Bị chặn</option>
                <option value="skipped">Bỏ qua</option>
              </select>
              <select id="phase1QueueTypeFilter" onchange="renderPhase1Queue()" class="phase1-field w-auto py-1.5"></select>
              <select id="phase1QueueAccountFilter" onchange="renderPhase1Queue()" class="phase1-field w-auto py-1.5"></select>
              <button onclick="runPhase1Next()" class="phase1-btn">Chạy tiếp</button>
              <button onclick="runPhase1NextForAccount()" class="phase1-btn secondary">Chạy tiếp theo tài khoản</button>
              </div>
            </div>
            <div class="campaign-table-wrap max-h-[34rem]">
              <table class="phase1-table">
                <thead>
                  <tr>
                    <th>ID thao tác</th>
                    <th>Loại</th>
                    <th>Chiến dịch</th>
                    <th>Tài khoản</th>
                    <th>Mục tiêu</th>
                    <th>Trạng thái</th>
                    <th>Tạo lúc</th>
                    <th>Cập nhật</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody id="phase1QueueTbody"></tbody>
              </table>
            </div>
          </div>

          <div class="phase1-card phase1-advanced-card hidden">
            <div class="phase1-card-hd">
              <h3 class="text-sm font-semibold text-white">Tạo thao tác trong hàng đợi</h3>
            </div>
            <div class="phase1-card-bd grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <div>
                <label class="phase1-label">Loại</label>
                <select id="phase1NewActionType" class="phase1-field"></select>
              </div>
              <div>
                <label class="phase1-label">Tài khoản</label>
                <select id="phase1NewActionAccount" class="phase1-field"></select>
              </div>
              <div>
                <label class="phase1-label">Loại mục tiêu</label>
                <select id="phase1NewActionTargetType" class="phase1-field"></select>
              </div>
              <div>
                <label class="phase1-label">ID mục tiêu</label>
                <input id="phase1NewActionTargetId" class="phase1-field mono" placeholder="uid / nhóm / SĐT" />
              </div>
              <div>
                <label class="phase1-label">Chiến dịch</label>
                <input id="phase1NewActionCampaign" class="phase1-field" placeholder="campaign_id" />
              </div>
              <div>
                <label class="phase1-label">Mẫu tin</label>
                <input id="phase1NewActionTemplate" class="phase1-field" placeholder="template_id" />
              </div>
              <div class="md:col-span-2 xl:col-span-4">
                <label class="phase1-label">Dữ liệu JSON</label>
                <textarea id="phase1NewActionPayload" rows="5" class="phase1-field resize-y mono" placeholder='{"message":"Xin chào"}'></textarea>
              </div>
              <div class="md:col-span-2 xl:col-span-4 flex items-center gap-2">
                <button onclick="createPhase1Action()" class="phase1-btn">Tạo thao tác chờ</button>
                <span id="phase1ActionResult" class="text-xs text-gray-500"></span>
              </div>
            </div>
          </div>
        </section>

        <section id="phase1-view-crm" class="campaign-view phase1-view hidden space-y-4">
          <div class="grid gap-4 xl:grid-cols-2">
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <h3 class="text-sm font-semibold text-white">Cấu hình ZaloCRM</h3>
                <button onclick="refreshPhase1CrmConfig()" class="phase1-btn secondary ml-auto">Làm mới</button>
              </div>
              <div class="phase1-card-bd">
                <dl id="phase1CrmEnv" class="phase1-kv"></dl>
              </div>
            </div>
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <h3 class="text-sm font-semibold text-white">Cập nhật giai đoạn khách</h3>
              </div>
              <div class="phase1-card-bd space-y-3">
                <div class="grid gap-3 md:grid-cols-2">
                  <div>
                    <label class="phase1-label">SĐT hoặc Zalo UID</label>
                    <input id="phase1StageCustomerId" class="phase1-field mono" placeholder="84901234567 hoặc uid" />
                  </div>
                  <div>
                    <label class="phase1-label">Giai đoạn</label>
                    <select id="phase1StageSelect" class="phase1-field"></select>
                  </div>
                  <div>
                    <label class="phase1-label">Lý do</label>
                    <input id="phase1StageReason" class="phase1-field" placeholder="ghi chú" />
                  </div>
                  <div>
                    <label class="phase1-label">Người thao tác</label>
                    <input id="phase1StageOperator" class="phase1-field" placeholder="tên người thao tác" />
                  </div>
                </div>
                <label class="text-xs text-gray-400 flex items-center gap-2">
                  <input id="phase1StageStrict" type="checkbox" class="accent-indigo-500" /> Chặn nếu không khớp khách
                </label>
                <button onclick="updatePhase1CustomerStage()" class="phase1-btn">Cập nhật giai đoạn</button>
                <div id="phase1StageResult" class="text-xs text-gray-500"></div>
              </div>
            </div>
          </div>

          <div class="grid gap-4 xl:grid-cols-2">
            <div class="phase1-card">
              <div class="phase1-card-hd flex-wrap">
                <h3 class="text-sm font-semibold text-white">Thông báo</h3>
                <button onclick="refreshPhase1Notifications()" class="phase1-btn secondary ml-auto">Làm mới</button>
                <button onclick="sendPhase1TestNotification()" class="phase1-btn secondary">Gửi thông báo thử</button>
              </div>
              <div id="phase1NotificationsList" class="max-h-[36rem] overflow-auto"></div>
            </div>
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <h3 class="text-sm font-semibold text-white">Đồng bộ sự kiện thủ công</h3>
              </div>
              <div class="phase1-card-bd space-y-3">
                <div class="grid gap-3 md:grid-cols-2">
                  <div>
                    <label class="phase1-label">event_id để đồng bộ</label>
                    <input id="phase1SyncEventId" class="phase1-field mono" placeholder="evt_xxx" />
                  </div>
                  <div>
                    <label class="phase1-label">Tài khoản</label>
                    <input id="phase1SyncAccountId" class="phase1-field mono" placeholder="bot1" />
                  </div>
                </div>
                <button onclick="syncPhase1EventToCrm()" class="phase1-btn">Đồng bộ sự kiện sang ZaloCRM</button>
                <div>
                  <label class="phase1-label">JSON sự kiện webhook</label>
                  <textarea id="phase1WebhookJson" rows="8" class="phase1-field resize-y mono" placeholder='{"account_id":"bot1","thread_id":"uid","thread_type":"user","direction":"inbound","message_text":"Xin chào"}'></textarea>
                </div>
                <button onclick="savePhase1WebhookEvent()" class="phase1-btn secondary">Lưu / đồng bộ vào chiến dịch</button>
                <pre id="phase1CrmResult" class="text-xs text-cyan-300 bg-gray-950 border border-gray-800 rounded p-3 overflow-auto max-h-72"></pre>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- ── MCP TAB ── -->
    <div id="panel-mcp" class="hidden flex-1 flex-col overflow-hidden">
      <div class="supporting-panel-header shrink-0 border-b border-gray-800 bg-gray-900">
        <div class="supporting-panel-header-main">
          <div class="supporting-panel-kicker">Nâng cao</div>
          <div class="supporting-panel-title">Phiên MCP</div>
          <div class="supporting-panel-subtitle">Kết nối Zalo MCP theo tài khoản và PayOS MCP toàn cục khi workflow cần tool.</div>
        </div>
        <button onclick="refreshMcpTab()" class="listener-secondary-action ml-auto text-xs px-3 py-1 shrink-0">Làm mới</button>
      </div>
      <div class="flex-1 overflow-y-auto p-4 space-y-6">
        <section>
          <div class="flex items-center gap-3 mb-3">
            <span class="text-sm font-semibold text-white">MCP Zalo</span>
            <span class="text-xs text-gray-500">Kết nối theo từng tài khoản Zalo</span>
          </div>
          <div id="mcpZaloSessionList" class="space-y-3"></div>
        </section>
        <section>
          <div class="flex items-center gap-3 mb-3">
            <span class="text-sm font-semibold text-white">MCP PayOS</span>
            <span class="text-xs text-gray-500">Một kết nối dùng chung cho toàn máy chủ</span>
          </div>
          <div id="mcpPayosSessionList" class="space-y-3"></div>
        </section>
      </div>
    </div>

    <!-- ── DATA TAB ── -->
    <div id="panel-data" class="hidden flex-1 overflow-hidden">
      <div class="supporting-panel-sidebar w-[360px] shrink-0 border-r border-gray-800 bg-gray-900 flex flex-col">
        <div class="supporting-panel-header border-b border-gray-800">
          <div class="supporting-panel-header-main">
            <div class="supporting-panel-kicker">Hỗ trợ kỹ thuật</div>
            <div class="supporting-panel-title">Bộ dữ liệu đã lưu</div>
            <div class="supporting-panel-subtitle">Dùng để kiểm tra, xuất CSV hoặc dọn dữ liệu phụ sau khi chat/chiến dịch tạo kết quả.</div>
          </div>
          <button onclick="refreshDataTab()" class="listener-secondary-action ml-auto text-xs px-3 py-1 shrink-0">↻ Làm mới</button>
        </div>
        <details class="supporting-disclosure">
          <summary>Chọn nhanh bộ dữ liệu</summary>
          <div class="supporting-action-grid">
            <button onclick="loadPhase1DataSet('phoneLeads')" class="supporting-action-btn text-xs px-2 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Khách SĐT</button>
            <button onclick="loadPhase1DataSet('groupCandidates')" class="supporting-action-btn text-xs px-2 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Nhóm</button>
            <button onclick="loadPhase1DataSet('groupMembers')" class="supporting-action-btn text-xs px-2 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Thành viên</button>
            <button onclick="loadPhase1DataSet('actionQueue')" class="supporting-action-btn text-xs px-2 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Hàng đợi</button>
            <button onclick="loadPhase1DataSet('conversationEvents')" class="supporting-action-btn text-xs px-2 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Sự kiện</button>
          </div>
        </details>
        <div id="dataList" class="flex-1 overflow-y-auto p-3 space-y-2">
          <p class="text-xs text-gray-500">Chưa có bộ dữ liệu nào.</p>
        </div>
      </div>
      <div class="flex-1 flex flex-col min-w-0">
        <div class="supporting-panel-header border-b border-gray-800 bg-gray-900">
          <div>
            <div class="supporting-panel-kicker">Xem trước nâng cao</div>
            <div id="dataTitle" class="text-sm font-semibold text-white">Chưa chọn bộ dữ liệu</div>
            <div id="dataMeta" class="text-xs text-gray-500 mt-1">Xuất CSV từ chat hoặc kết quả chiến dịch sẽ xuất hiện ở đây.</div>
          </div>
          <div class="ml-auto flex gap-2">
            <button onclick="downloadActiveDatasetCsv()" id="dataExportBtn" class="hidden supporting-action-btn text-xs px-3 py-1.5 rounded border border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500">Xuất CSV</button>
            <button onclick="deleteActiveDataset()" id="dataDeleteBtn" class="hidden supporting-action-btn supporting-danger text-xs px-3 py-1.5 rounded border border-red-900 text-red-300 hover:text-white hover:border-red-700">Xóa</button>
          </div>
        </div>
        <div id="dataPreviewWrap" class="supporting-result-panel flex-1 overflow-auto bg-gray-950 p-4">
          <div class="advanced-panel-note">Chọn bộ dữ liệu ở danh sách bên trái khi cần kiểm tra hoặc xuất dữ liệu hỗ trợ. Workflow chính vẫn nằm ở Tin nhắn và Chiến dịch.</div>
        </div>
      </div>
    </div>

    <!-- ── HISTORY TAB ── -->
    <div id="panel-history" class="hidden flex-1 overflow-y-auto p-4 supporting-result-panel">
      <div class="max-w-4xl mx-auto space-y-3">
        <div class="advanced-panel-note">
          <div class="supporting-panel-kicker">Nhật ký kỹ thuật</div>
          <div class="text-sm text-gray-200 font-semibold">Lịch sử chỉ phục vụ truy vết request cũ.</div>
          <div class="mt-1">Màn này không phải workflow chính; dùng khi cần kiểm tra payload/độ trễ hoặc phục hồi thao tác kỹ thuật.</div>
        </div>
        <div id="historyList" class="space-y-2">
          <p class="text-xs text-gray-500">Chưa có lịch sử.</p>
        </div>
      </div>
    </div>

  </main>
</div>

<div id="phase1JsonDrawer" class="phase1-drawer" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="phase1DrawerTitle">
  <div class="advanced-drawer-header">
    <div class="min-w-0">
      <div class="advanced-drawer-kicker">Kiểm tra nâng cao</div>
      <div id="phase1DrawerTitle" class="text-sm font-semibold text-white truncate">JSON gốc</div>
      <div id="phase1DrawerMeta" class="text-xs text-gray-500 mt-1 truncate"></div>
    </div>
    <button onclick="closePhase1Drawer()" class="phase1-btn secondary ml-auto">Đóng</button>
  </div>
  <pre id="phase1DrawerBody" class="advanced-code-panel flex-1 overflow-auto p-4 text-xs text-cyan-300 mono"></pre>
</div>

<!-- Login Modal -->
<div id="loginModal" class="fixed inset-0 bg-black/70 flex items-center justify-center z-50 hidden">
  <div class="bg-gray-900 border border-gray-700 rounded-xl w-[500px] max-h-[90vh] overflow-y-auto">
    <div class="flex items-center justify-between px-5 py-4 border-b border-gray-800">
      <span id="loginModalTitle" class="font-semibold">🔑 Đăng nhập</span>
      <button onclick="closeLoginModal()" class="text-gray-400 hover:text-white text-lg">✕</button>
    </div>

    <div class="flex border-b border-gray-800 px-4">
      <button onclick="switchLoginTab('cookie')" id="ltab-cookie" class="tab-active px-4 py-2 text-sm">Cookie</button>
      <button onclick="switchLoginTab('qr')"     id="ltab-qr"     class="px-4 py-2 text-sm text-gray-400 hover:text-white">Mã QR</button>
    </div>

    <!-- Cookie login -->
    <div id="lpanel-cookie" class="p-5 space-y-3">
      <div>
        <label class="text-xs text-gray-400 block mb-1">ID tài khoản <span class="text-gray-500">(vd: bot1)</span></label>
        <input id="li-accountId" type="text" placeholder="bot1"
          class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
      </div>
      <div>
        <label class="text-xs text-gray-400 block mb-1">Dán toàn bộ credentials.json <span class="text-gray-500">(auto-fill)</span></label>
        <textarea id="li-credentialsJson" rows="4" placeholder='{"imei":"...","userAgent":"...","cookie":[...]}'
          oninput="autoFillCredentials()"
          class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm resize-none focus:outline-none focus:border-indigo-500 mono text-yellow-300"></textarea>
      </div>
      <details class="group">
        <summary class="text-xs text-gray-400 cursor-pointer hover:text-white list-none flex items-center gap-1">
          <span class="group-open:rotate-90 inline-block transition-transform">▶</span> Nhập thủ công
        </summary>
        <div class="mt-2 space-y-2">
          <input id="li-imei" type="text" placeholder="IMEI"
            class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
          <input id="li-userAgent" type="text" placeholder="User-Agent"
            class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" />
          <textarea id="li-cookie" rows="5" placeholder='[{"name":"...","value":"...",...}]'
            class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm resize-none focus:outline-none focus:border-indigo-500 mono text-green-300"></textarea>
        </div>
      </details>
      <div>
        <label class="text-xs text-gray-400 block mb-1">Proxy <span class="text-gray-500">(tùy chọn)</span></label>
        <select id="li-proxy"
          class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">Không dùng proxy</option>
        </select>
      </div>
      <p id="loginError" class="text-xs text-red-400 hidden"></p>
      <button onclick="doLogin()" id="loginBtn"
        class="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded py-2 text-sm font-semibold">Đăng nhập</button>
    </div>

    <!-- QR login -->
    <div id="lpanel-qr" class="hidden p-5 space-y-3">
      <p id="qrModeHint" class="text-xs text-gray-400 border border-gray-800 rounded-lg bg-gray-950 px-3 py-2">
        Đăng nhập QR mới sẽ tạo credential mới và lưu theo tài khoản sau khi xác nhận.
      </p>
      <div>
        <label class="text-xs text-gray-400 block mb-1">Proxy <span class="text-gray-500">(tùy chọn)</span></label>
        <select id="li-qr-proxy" onchange="onQRProxyChange()"
          class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">Không dùng proxy</option>
        </select>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <button onclick="startQRLogin()" id="qrBtn"
          class="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded py-2 text-sm font-semibold">Lấy mã QR</button>
        <button onclick="reloadQRLogin()" id="qrReloadBtn" disabled
          class="bg-gray-700 hover:bg-gray-600 disabled:opacity-50 rounded py-2 text-sm font-semibold">Tải lại mã QR</button>
      </div>
      <div id="qrContainer" class="hidden text-center space-y-2">
        <p id="qrStatus" class="text-xs text-gray-400"></p>
        <img id="qrImage" src="" alt="Mã QR" class="mx-auto rounded border border-gray-700 max-w-52" />
      </div>
    </div>
  </div>
</div>

<!-- Tools Panel -->
<div class="tools-overlay" id="toolsOverlay" onclick="closeToolsPanel()"></div>
<div class="tools-panel" id="toolsPanel" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="toolsPanelTitle">
  <div class="tools-panel-hd">
    <div class="tools-panel-title">
      <div class="tools-panel-kicker">Công cụ nâng cao</div>
      <h2 id="toolsPanelTitle">Công cụ MCP</h2>
      <p class="tools-panel-subtitle">Tra cứu tool schema khi cần kiểm tra trợ lý AI; không phải bước bắt buộc của workflow chat.</p>
    </div>
    <span class="tp-count" id="toolsCount">\u2014</span>
    <button class="tools-close" onclick="closeToolsPanel()" aria-label="Đóng công cụ MCP">&times;</button>
  </div>
  <div class="tools-search">
    <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
    <input type="text" id="toolsSearch" placeholder="Tìm theo tên hoặc mô tả công cụ…" oninput="filterTools(this.value)" autocomplete="off">
  </div>
  <div id="toolsList"></div>
</div>

<script>
const API_CATEGORIES = ${JSON.stringify(API_CATEGORIES)};
const ALL_METHODS = API_CATEGORIES.flatMap(c => c.methods);
const METHOD_MOCK_ARGS = ${JSON.stringify(MOCK_ARGS)};
const METHOD_HINTS = ${JSON.stringify(METHOD_HINTS)};

// Methods that can be probed with no args (zero-arg or all-optional)
const PROBEABLE = new Set([
  'fetchAccountInfo', 'getOwnId', 'getCookie', 'getContext',
  'getAllGroups', 'getAllFriends', 'getAliasList', 'getAvatarList',
  'getArchivedChatList', 'getAutoDeleteChat', 'getAutoReplyList',
  'getCloseFriends', 'getFriendOnlines', 'getFriendRecommendations',
  'getHiddenConversations', 'getLabels', 'getMute', 'getPinConversations',
  'getQuickMessageList', 'getSentFriendRequest', 'getSettings',
  'getUnreadMark', 'keepAlive', 'resetHiddenConversPin',
  'getCatalogList', 'getGroupInviteBoxList',
]);

// status: 'unknown' | 'probing' | 'ok' | 'error' | 'args'
const methodStatus = {};
async function loadMethodStatus() {
  try {
    const r = await fetch('/method-status');
    const d = await r.json();
    if (d.ok && d.data) {
      for (const [k, v] of Object.entries(d.data)) {
        if (ALL_METHODS.includes(k)) methodStatus[k] = v;
      }
    }
  } catch {}
  ALL_METHODS.forEach(m => { if (!methodStatus[m]) methodStatus[m] = { status: 'unknown' }; });
  renderMethodList();
}
function saveMethodStatus() {
  const toSave = {};
  for (const [k, v] of Object.entries(methodStatus)) {
    if (ALL_METHODS.includes(k)) toSave[k] = v;
  }
  fetch('/method-status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toSave),
  }).catch(() => {});
}

let currentMethod = null;
let statusFilter = 'all';
let history = [];
let listenerES = null;
let listenerConnected = false;
let qrES = null;
let qrHasImage = false;
let qrScanned = false;
let qrAccountPollTimer = null;
let qrKnownAccountIds = [];
let qrFinishing = false;
let manageData = null;
let manageAccountsOverview = [];
let manageProxyTargetAccountId = '';
let qrReloginAccountId = '';
let manageBotLogsPollTimer = null;
let manageBotLogsRequestSeq = 0;
let messageData = { items: [], total: 0, limit: 100, offset: 0 };
let messageStats = null;
let messageRuns = [];
let messageRefreshTimer = null;
let messageRecentSyncPollTimer = null;
const MESSAGE_RECENT_SYNC_BATCHES = 5;
const CHAT_HISTORY_KEY = 'zca_chat_histories_v1';
const CHAT_SESSION_STORE_KEY = 'zca_chat_session_store_v1';
const CHAT_DATASET_KEY = 'zca_chat_datasets_v1';
const MANAGE_BOT_LOGS_POLL_MS = 3000;

// ── Server status ──────────────────────────────────────────
async function checkStatus() {
  try {
    const r = await fetch('/');
    document.getElementById('serverStatus').innerHTML = r.ok
      ? '<span class="w-2 h-2 rounded-full bg-green-400 inline-block"></span> Online'
      : '<span class="w-2 h-2 rounded-full bg-red-400 inline-block"></span> Offline';
  } catch {
    document.getElementById('serverStatus').innerHTML =
      '<span class="w-2 h-2 rounded-full bg-red-400 inline-block"></span> Offline';
  }
}
checkStatus();
setInterval(checkStatus, 10000);

// ── Tabs ───────────────────────────────────────────────────
const ADVANCED_UI_ENABLED = (() => {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('advanced') === '1' || localStorage.getItem('zca_show_advanced_ui') === '1';
  } catch {
    return false;
  }
})();
const ADVANCED_TABS = new Set(['mcp', 'data', 'history']);
const CORE_TABS = new Set(['listener', 'manage', 'ai', 'messages', 'phase1']);

function getTabClass(tab, active) {
  const roleClass = ADVANCED_TABS.has(tab) ? 'advanced-nav' : 'core-tab';
  const hiddenClass = ADVANCED_TABS.has(tab) && !ADVANCED_UI_ENABLED ? ' hidden' : '';
  return roleClass + hiddenClass + (active
    ? ' tab-active px-4 py-3 text-sm'
    : ' px-4 py-3 text-sm text-gray-400 hover:text-white');
}

function applyFeatureFlags() {
  document.querySelectorAll('.advanced-only, .phase1-advanced-subtab, .phase1-advanced-card').forEach((el) => {
    el.classList.toggle('hidden', !ADVANCED_UI_ENABLED);
  });
  document.querySelectorAll('.advanced-nav').forEach((el) => {
    el.classList.toggle('hidden', !ADVANCED_UI_ENABLED);
  });
  if (!ADVANCED_UI_ENABLED && ['accounts', 'crm'].includes(phase1ActiveView)) {
    switchPhase1View('dashboard');
  }
}

function switchTab(name) {
  if (name === 'api') name = 'manage';
  ['listener','history','manage','ai','messages','phase1','mcp','data'].forEach(t => {
    const panel = document.getElementById('panel-' + t);
    if (!panel) return;
    panel.classList.toggle('hidden', t !== name);
    if (CORE_TABS.has(t) || t === 'mcp' || t === 'data') panel.classList.toggle('flex', t === name);
    const tab = document.getElementById('tab-' + t);
    if (tab) tab.className = getTabClass(t, t === name);
  });
  if (name === 'phase1') initPhase1();
  if (name === 'ai') refreshAiPanel();
  if (name === 'mcp') refreshMcpTab();
  if (name === 'data') refreshDataTab();
  if (name === 'messages') {
    renderChatInboxAccounts();
    renderChatListenerAccounts();
    startChatInboxListeners();
    refreshChatInbox();
  } else {
    stopChatInboxListeners();
  }
  if (name !== 'manage') stopManageBotLogsPolling();
  if (name === 'manage') {
    refreshManageAccountsOverview();
    loadAccountManager();
    startManageBotLogsPolling();
  }
}

// ── AI Provider ────────────────────────────────────────────
const AI_PROVIDER_DEFAULTS = {
  openrouter: { model: 'openai/gpt-oss-120b:free', baseUrl: 'https://openrouter.ai/api/v1' },
  openai: { model: 'gpt-4o-mini', baseUrl: 'https://api.openai.com/v1' },
  ollama: { model: 'deepseek-v4-flash', baseUrl: 'https://ollama.com/api' },
};
let aiConfigCache = null;

function aiSetText(id, text, cls = 'text-gray-500') {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.className = 'text-xs ' + cls;
}

function parseAiList(value) {
  return String(value || '').split(',').map(item => item.trim()).filter(Boolean);
}

function boolFromSelect(value) {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return undefined;
}

function syncAiProviderDefaults() {
  const provider = document.getElementById('aiProvider')?.value || 'openrouter';
  const defaults = AI_PROVIDER_DEFAULTS[provider] || AI_PROVIDER_DEFAULTS.openrouter;
  const model = document.getElementById('aiModel');
  const baseUrl = document.getElementById('aiBaseUrl');
  if (model && !model.value.trim()) model.value = defaults.model;
  if (baseUrl && !baseUrl.value.trim()) baseUrl.value = defaults.baseUrl;
}

function populateAiConfig(config) {
  aiConfigCache = config;
  const provider = config.provider || 'openrouter';
  document.getElementById('aiProvider').value = provider;
  document.getElementById('aiModel').value = config.model || AI_PROVIDER_DEFAULTS[provider]?.model || '';
  document.getElementById('aiBaseUrl').value = config.baseUrl || AI_PROVIDER_DEFAULTS[provider]?.baseUrl || '';
  document.getElementById('aiApiKey').value = '';
  document.getElementById('aiReferer').value = config.referer || '';
  document.getElementById('aiAppTitle').value = config.appTitle || '';
  document.getElementById('aiTemperature').value = config.temperature ?? 0.2;
  document.getElementById('aiMaxTokens').value = config.maxTokens || '';
  document.getElementById('aiOpenRouterOrder').value = (config.openRouter?.order || []).join(', ');
  document.getElementById('aiOpenRouterOnly').value = (config.openRouter?.only || []).join(', ');
  document.getElementById('aiOpenRouterFallback').value =
    typeof config.openRouter?.allowFallbacks === 'boolean' ? String(config.openRouter.allowFallbacks) : '';
  document.getElementById('aiOpenRouterDataCollection').value = config.openRouter?.dataCollection || '';
  document.getElementById('aiRequireParameters').checked = !!config.openRouter?.requireParameters;
  document.getElementById('aiZdr').checked = !!config.openRouter?.zdr;
  const keyText = config.hasKey
    ? ('Key: ' + (config.keyLabel || 'đã lưu') + ' · ' + config.keySource)
    : 'Chưa có key';
  const keyEl = document.getElementById('aiKeyState');
  keyEl.textContent = keyText;
  keyEl.className = 'ai-status-pill ml-auto ' + (config.hasKey ? 'text-emerald-200 border-emerald-900' : 'text-amber-200 border-amber-900');
}

function fmtAiCost(value) {
  const n = Number(value || 0);
  if (!Number.isFinite(n) || n === 0) return '0';
  return n < 0.0001 ? n.toExponential(2) : n.toFixed(6);
}

function renderAiUsage(usage) {
  const cards = [
    ['Hôm nay', fmtNum(usage.today?.requests || 0), (usage.today?.failures || 0) + ' lỗi'],
    ['Token hôm nay', fmtNum(usage.today?.totalTokens || 0), 'Prompt ' + fmtNum(usage.today?.promptTokens || 0)],
    ['Cost hôm nay', fmtAiCost(usage.today?.costCredits), 'credits'],
    ['Tổng token', fmtNum(usage.totals?.totalTokens || 0), fmtAiCost(usage.totals?.costCredits) + ' credits'],
  ];
  document.getElementById('aiUsageCards').innerHTML = cards.map(([label, value, meta]) =>
    '<div class="ai-kpi">' +
      '<div class="ai-kpi-label">' + escHtml(label) + '</div>' +
      '<div class="ai-kpi-value">' + escHtml(value) + '</div>' +
      '<div class="ai-kpi-meta">' + escHtml(meta) + '</div>' +
    '</div>'
  ).join('');

  const breakdown = Object.entries(usage.byProvider || {});
  document.getElementById('aiProviderBreakdown').innerHTML = breakdown.length
    ? breakdown.map(([name, item]) =>
      '<div class="flex items-center justify-between gap-3 rounded-lg border border-gray-800 bg-gray-950 px-3 py-2">' +
        '<span class="mono text-gray-300">' + escHtml(name) + '</span>' +
        '<span>' + fmtNum(item.totalTokens || 0) + ' tokens · ' + fmtAiCost(item.costCredits) + ' credits</span>' +
      '</div>'
    ).join('')
    : '<div class="text-gray-500">Chưa có usage.</div>';

  const recent = Array.isArray(usage.recent) ? usage.recent : [];
  document.getElementById('aiUsageMeta').textContent = recent.length + ' request gần nhất';
  document.getElementById('aiUsageRecent').innerHTML = recent.length
    ? '<table class="phase1-table w-full"><thead><tr>' +
        '<th>Thời gian</th><th>Nguồn</th><th>Provider</th><th>Model</th><th>Token</th><th>Cost</th><th>Trạng thái</th>' +
      '</tr></thead><tbody>' + recent.map(row =>
        '<tr>' +
          '<td>' + escHtml(formatDateTime(row.createdAt)) + '</td>' +
          '<td>' + escHtml(row.source || '') + '</td>' +
          '<td>' + escHtml(row.routedProvider ? row.provider + ':' + row.routedProvider : row.provider) + '</td>' +
          '<td class="mono">' + escHtml(row.model || '') + '</td>' +
          '<td>' + fmtNum(row.totalTokens || 0) + '</td>' +
          '<td>' + fmtAiCost(row.costCredits) + '</td>' +
          '<td class="' + (row.success ? 'text-emerald-300' : 'text-red-300') + '">' + escHtml(row.success ? 'OK' : (row.error || 'Lỗi')) + '</td>' +
        '</tr>'
      ).join('') + '</tbody></table>'
    : '<div class="p-4 text-sm text-gray-500">Chưa có request AI nào.</div>';
}

function renderAiRemoteUsage(payload) {
  const data = payload?.data || payload || {};
  const rows = [
    ['Label', data.label],
    ['Usage', data.usage],
    ['Usage daily', data.usage_daily],
    ['Usage monthly', data.usage_monthly],
    ['Limit remaining', data.limit_remaining],
    ['Limit reset', data.limit_reset],
  ];
  document.getElementById('aiRemoteUsage').innerHTML = rows
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([label, value]) => '<div class="flex justify-between gap-3"><span class="text-gray-500">' + escHtml(label) + '</span><span class="mono">' + escHtml(value) + '</span></div>')
    .join('') || 'OpenRouter không trả về usage cho key này.';
}

async function refreshAiPanel() {
  aiSetText('aiConfigStatus', 'Đang tải cấu hình...', 'text-cyan-400');
  try {
    const [configRes, usageRes] = await Promise.all([
      fetch('/ui/llm/config').then(r => r.json()),
      fetch('/ui/llm/usage?limit=120').then(r => r.json()),
    ]);
    if (!configRes.ok) throw new Error(configRes.error || 'Không tải được cấu hình AI');
    if (!usageRes.ok) throw new Error(usageRes.error || 'Không tải được usage AI');
    populateAiConfig(configRes.data);
    renderAiUsage(usageRes.data);
    aiSetText('aiConfigStatus', 'Sẵn sàng', 'text-gray-500');

    fetch('/ui/llm/openrouter/key')
      .then(r => r.json())
      .then(d => {
        if (d.ok) renderAiRemoteUsage(d.data);
        else document.getElementById('aiRemoteUsage').textContent = d.error || 'Không đọc được OpenRouter key.';
      })
      .catch(e => { document.getElementById('aiRemoteUsage').textContent = e.message; });
  } catch (e) {
    aiSetText('aiConfigStatus', 'Lỗi: ' + e.message, 'text-red-400');
  }
}

async function saveAiConfig() {
  const provider = document.getElementById('aiProvider').value || 'openrouter';
  const apiKey = document.getElementById('aiApiKey').value.trim();
  const maxTokensRaw = document.getElementById('aiMaxTokens').value.trim();
  const payload = {
    provider,
    model: document.getElementById('aiModel').value.trim(),
    baseUrls: { [provider]: document.getElementById('aiBaseUrl').value.trim() },
    apiKey: apiKey || undefined,
    referer: document.getElementById('aiReferer').value.trim(),
    appTitle: document.getElementById('aiAppTitle').value.trim(),
    temperature: Number(document.getElementById('aiTemperature').value || 0.2),
    maxTokens: maxTokensRaw ? Number(maxTokensRaw) : null,
    openRouter: {
      order: parseAiList(document.getElementById('aiOpenRouterOrder').value),
      only: parseAiList(document.getElementById('aiOpenRouterOnly').value),
      allowFallbacks: boolFromSelect(document.getElementById('aiOpenRouterFallback').value),
      dataCollection: document.getElementById('aiOpenRouterDataCollection').value || undefined,
      requireParameters: document.getElementById('aiRequireParameters').checked,
      zdr: document.getElementById('aiZdr').checked,
    },
  };
  aiSetText('aiConfigStatus', 'Đang lưu...', 'text-cyan-400');
  try {
    const r = await fetch('/ui/llm/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const d = await r.json();
    if (!r.ok || !d.ok) throw new Error(d.error || 'Không lưu được cấu hình AI');
    populateAiConfig(d.data);
    await refreshAiPanel();
    aiSetText('aiConfigStatus', 'Đã lưu cấu hình AI.', 'text-emerald-400');
  } catch (e) {
    aiSetText('aiConfigStatus', 'Lưu thất bại: ' + e.message, 'text-red-400');
  }
}

async function deleteAiKey() {
  const provider = document.getElementById('aiProvider').value || 'openrouter';
  if (!confirm('Xóa key đã lưu cho provider ' + provider + '? Key từ env vẫn tiếp tục được dùng nếu có.')) return;
  try {
    const r = await fetch('/ui/llm/key?provider=' + encodeURIComponent(provider), { method: 'DELETE' });
    const d = await r.json();
    if (!r.ok || !d.ok) throw new Error(d.error || 'Không xóa được key');
    populateAiConfig(d.data);
    await refreshAiPanel();
  } catch (e) {
    aiSetText('aiConfigStatus', 'Xóa key thất bại: ' + e.message, 'text-red-400');
  }
}

async function resetAiUsage() {
  if (!confirm('Reset usage AI đã ghi cục bộ?')) return;
  const r = await fetch('/ui/llm/usage/reset', { method: 'POST' });
  const d = await r.json();
  if (d.ok) renderAiUsage(d.data);
}

// ── Accounts ───────────────────────────────────────────────
let chatAccountId = '';
let accountsCache = [];
let chatInboxFilter = { accountId: '', status: 'all', threadType: '', q: '' };
let chatInboxConversations = [];
let chatInboxSelected = null;
let chatInboxMessages = [];
let chatResolvingThreadIdentities = false;
let chatInboxRefreshTimer = null;
const chatInboxListenerSources = {};
const chatInboxListenerStatus = {};
const chatInboxSavedCrmEventIds = {};
const chatInboxCrmSavePromises = {};
const chatSessionsByAccount = {};
const activeChatSessionIds = {};
let activeChatSessionId = '';
let chatHistoryPanelOpen = false;
let dataSets = [];
let activeDataSetId = '';
let phase1Initialized = false;
let phase1ActiveView = 'dashboard';
let phase1AutoRefreshTimer = null;
let phase1Data = {
  dashboard: null,
  accounts: [],
  profileSets: [],
  phoneLeads: [],
  groups: [],
  groupProgress: null,
  groupMembers: [],
  inviteTargetGroups: [],
  inviteSourceGroups: [],
  inviteCandidates: [],
  inviteStats: null,
  inviteEvents: [],
  queue: [],
  queueStats: null,
  friendStats: null,
  groupInviteStats: null,
  messageCampaignStats: null,
  notifications: [],
  crmConfig: null,
};
const phase1ListenerEvents = {};
const PHASE1_STAGES = ['new_lead','engaged','sales_ready','ordered','paid','cskh','repeat','lost'];
const PHASE1_ROLES = ['scan','friend','invite','group_care','inbox_sale','cskh'];
const PHASE1_ACCOUNT_STATUSES = ['warming','active','limited','reported','locked'];
const PHASE1_ACTION_TYPES = ['resolve_phone','inspect_group','join_group','scan_group_member','send_message','send_friend_request','invite_group','post_group','update_profile'];
const PHASE1_TARGET_TYPES = ['phone','user','group','group_link','thread'];
const PHASE1_QUEUE_STATUSES = ['queued','approved','running','success','failed','blocked','skipped'];
const PHASE1_INVITE_CLUSTERS = ['GR SĂN SALE','GR KIẾM TIỀN','GR ĂN LÀNH - SỐNG KHỎE','GR LIÊN MINH / ĐIỂM BÁN / CHỦ SHOP'];
const PHASE1_INVITE_STATUSES = ['pending','approved','skipped','queued','sent','failed','paused'];
const PHASE1_SOURCE_GROUP_STATUSES = ['active','needs_review','paused','rejected'];
const PHASE1_SOURCE_GROUP_PRIORITIES = ['High','Medium','Side pool','Exclude'];
const PHASE1_UI_LABELS = {
  new_lead: 'Khách mới',
  engaged: 'Đã tương tác',
  sales_ready: 'Sẵn sàng bán',
  ordered: 'Đã đặt hàng',
  paid: 'Đã thanh toán',
  cskh: 'CSKH',
  repeat: 'Mua lại',
  lost: 'Mất khách',
  scan: 'Quét dữ liệu',
  friend: 'Kết bạn',
  invite: 'Mời nhóm',
  group_care: 'Chăm sóc nhóm',
  inbox_sale: 'Inbox bán hàng',
  warming: 'Làm ấm',
  active: 'Hoạt động',
  limited: 'Bị giới hạn',
  reported: 'Bị báo cáo',
  locked: 'Bị khóa',
  resolve_phone: 'Dò số điện thoại',
  inspect_group: 'Kiểm tra nhóm',
  join_group: 'Vào nhóm',
  scan_group_member: 'Quét thành viên',
  send_message: 'Gửi tin nhắn',
  send_friend_request: 'Gửi kết bạn',
  invite_group: 'Mời vào nhóm',
  post_group: 'Đăng nhóm',
  update_profile: 'Cập nhật hồ sơ',
  phone: 'Số điện thoại',
  user: 'Người dùng',
  group: 'Nhóm',
  group_link: 'Link nhóm',
  thread: 'Hội thoại',
  queued: 'Đang chờ',
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  running: 'Đang chạy',
  success: 'Thành công',
  sent: 'Đã gửi',
  failed: 'Lỗi',
  blocked: 'Bị chặn',
  skipped: 'Bỏ qua',
  paused: 'Tạm dừng',
  needs_review: 'Cần rà soát',
  not_ready: 'Chưa sẵn sàng',
  mapping_needs_review: 'Mapping cần rà soát',
  missing_target_link: 'Thiếu link nhóm đích',
  uids: 'Danh sách UID',
  phone_leads: 'Khách SĐT',
  group_members: 'Thành viên nhóm',
  group_candidates: 'Nhóm tiềm năng',
  priority: 'Ưu tiên',
  inspected: 'Đã kiểm tra',
  joined: 'Đã vào nhóm',
  rejected: 'Đã loại',
  notification: 'Thông báo',
  error: 'Lỗi',
  unknown: 'Không rõ',
  High: 'Quan trọng cao',
  Medium: 'Quan trọng vừa',
  'Side pool': 'Nguồn phụ',
  Exclude: 'Loại trừ',
};

function getAccountById(accountId) {
  return accountsCache.find(a => a.accountId === accountId) || null;
}

function isAccountActive(account) {
  return !account || account.active !== false;
}

function getActiveAccounts() {
  return accountsCache.filter((account) => isAccountActive(account));
}

function getAccountPrimaryLabel(account) {
  return account.displayName || account.ownId || account.accountId;
}

function getAccountSecondaryLabel(account) {
  return account.displayName && account.ownId ? account.ownId : '';
}

function getAccountOptionLabel(account) {
  const label = getAccountPrimaryLabel(account);
  const suffix = account.displayName && account.ownId ? ' (' + account.ownId + ')' : '';
  return label + suffix + (isAccountActive(account) ? '' : ' - cần quét QR lại');
}

function getAccountStatusText(account) {
  if (!account) return 'Không rõ trạng thái';
  if (!isAccountActive(account)) return account.hasStoredCredentials ? 'Offline - đã lưu IMEI/client' : 'Offline';
  return account.hasStoredCredentials ? 'Online - đã lưu IMEI/client' : 'Online';
}

function chatThreadKey(item) {
  if (!item) return '';
  return [item.account_id || item.accountId || '', item.thread_type || item.threadType || '', item.thread_id || item.threadId || ''].join(':');
}

function chatIsActive() {
  return !document.getElementById('panel-messages')?.classList.contains('hidden');
}

function chatThreadLooksLikeOpaqueId(value) {
  const text = String(value || '').trim();
  return /^\\d{8,}$/.test(text);
}

function chatHumanThreadLabel(value, threadId) {
  const text = String(value || '').trim();
  const id = String(threadId || '').trim();
  if (!text) return '';
  if (id && text === id) return '';
  if (chatThreadLooksLikeOpaqueId(text)) return '';
  return text;
}

function chatThreadLabel(item) {
  const threadId = item?.thread_id || item?.threadId || '';
  const label = chatHumanThreadLabel(item?.thread_label, threadId) ||
    chatHumanThreadLabel(item?.latest_message?.sender_name, threadId);
  if (label) return label;
  const id = String(threadId || '').trim();
  if (chatThreadLooksLikeOpaqueId(id)) return 'Chưa rõ tên · UID ' + id;
  return id || 'Không rõ hội thoại';
}

function chatAvatarUrl(value) {
  const url = String(value || '').trim();
  if (!url) return '';
  return url.startsWith('//') ? 'https:' + url : url;
}

function chatInitials(label) {
  const text = String(label || '').trim();
  if (!text) return '?';
  const parts = text.split(/\\s+/).filter(Boolean);
  const raw = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : text.slice(0, 2);
  return raw.toLocaleUpperCase('vi-VN');
}

function chatAvatarHtml(label, avatar, sizeClass) {
  const url = chatAvatarUrl(avatar);
  const fallbackClass = url ? 'chat-avatar-fallback hidden' : 'chat-avatar-fallback';
  return '<span class="chat-avatar ' + escHtml(sizeClass || '') + '" aria-hidden="true">' +
    (url ? '<img src="' + escHtml(url) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.classList.add(&quot;hidden&quot;); this.nextElementSibling.classList.remove(&quot;hidden&quot;);" />' : '') +
    '<span class="' + fallbackClass + '">' + escHtml(chatInitials(label)) + '</span>' +
  '</span>';
}

function chatParseAttachmentParams(attachment) {
  if (!attachment || typeof attachment !== 'object') return {};
  const params = attachment.params;
  if (!params) return {};
  if (typeof params === 'object') return params;
  try { return JSON.parse(String(params)); } catch { return {}; }
}

function chatFileExt(value) {
  const text = String(value || '').split('?')[0].split('#')[0];
  const match = text.match(/\\.([a-z0-9]+)$/i);
  return match ? match[1].toLowerCase() : '';
}

function chatAttachmentUrl(value) {
  const url = String(value || '').trim();
  if (!url) return '';
  return url.startsWith('//') ? 'https:' + url : url;
}

function chatFormatBytes(value) {
  const bytes = Number(value || 0);
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size = size / 1024;
    unit += 1;
  }
  return (unit === 0 ? size.toFixed(0) : size.toFixed(size >= 10 ? 1 : 2)) + ' ' + units[unit];
}

function chatAttachmentInfo(attachment, message) {
  const params = chatParseAttachmentParams(attachment);
  const href = chatAttachmentUrl(attachment?.href || attachment?.url || attachment?.fileUrl || params.hd || params.url || params.fileUrl);
  const thumb = chatAttachmentUrl(attachment?.thumb || attachment?.thumbUrl || attachment?.thumbnailUrl || href);
  const title = String(attachment?.title || attachment?.fileName || params.fileName || params.name || '').trim();
  const ext = String(params.fileExt || params.extention || chatFileExt(title) || chatFileExt(href)).toLowerCase();
  const mime = String(attachment?.type || params.mimeType || '').toLowerCase();
  const messageType = String(message?.message_type || message?.content_kind || '').toLowerCase();
  const isImage = mime.startsWith('image/') || ['jpg','jpeg','png','webp','gif'].includes(ext) || messageType.includes('photo');
  const isVideo = mime.startsWith('video/') || ['mp4','mov','webm'].includes(ext) || messageType.includes('video');
  const fileSize = params.fileSize || params.totalSize || attachment?.totalSize || attachment?.size;
  return {
    href,
    thumb,
    title: title || (isImage ? 'Ảnh' : isVideo ? 'Video' : 'Tệp đính kèm'),
    ext: ext || (isImage ? 'image' : isVideo ? 'video' : 'file'),
    isImage,
    isVideo,
    sizeText: chatFormatBytes(fileSize),
  };
}

function renderChatAttachments(message) {
  const attachments = Array.isArray(message?.attachments) ? message.attachments : [];
  if (!attachments.length) return '';
  return '<div class="chat-attachment-list">' + attachments.map((attachment) => {
    const info = chatAttachmentInfo(attachment, message);
    if (info.isImage && (info.thumb || info.href)) {
      return '<a class="chat-image-attachment" href="' + escHtml(info.href || info.thumb) + '" target="_blank" rel="noreferrer" title="' + escHtml(info.title) + '">' +
        '<img src="' + escHtml(info.thumb || info.href) + '" alt="' + escHtml(info.title) + '" loading="lazy" referrerpolicy="no-referrer" />' +
      '</a>';
    }
    if (info.isVideo && info.href) {
      return '<video class="chat-video-attachment" controls preload="metadata" src="' + escHtml(info.href) + '"></video>';
    }
    const disabled = info.href ? '' : ' aria-disabled="true"';
    const link = info.href
      ? '<a class="chat-file-link" href="' + escHtml(info.href) + '" target="_blank" rel="noreferrer" download>Mở</a>'
      : '<span class="chat-file-link text-gray-500">Chưa có link</span>';
    return '<div class="chat-file-attachment"' + disabled + '>' +
      '<span class="chat-file-mark">' + escHtml((info.ext || 'file').slice(0, 5).toUpperCase()) + '</span>' +
      '<span class="chat-file-main">' +
        '<span class="chat-file-name">' + escHtml(info.title) + '</span>' +
        '<span class="chat-file-meta">' + escHtml([info.sizeText, info.href ? 'Có thể mở/tải xuống' : 'Chỉ có tên file'].filter(Boolean).join(' · ')) + '</span>' +
      '</span>' +
      link +
    '</div>';
  }).join('') + '</div>';
}

function renderChatAttachmentPreview() {
  const input = document.getElementById('chatInboxAttachmentInput');
  const preview = document.getElementById('chatInboxAttachmentPreview');
  if (!preview || !input) return;
  const files = Array.from(input.files || []);
  preview.innerHTML = files.map((file) =>
    '<span class="chat-attachment-chip"><strong>' + escHtml(chatFileExt(file.name).toUpperCase() || 'FILE') + '</strong><span>' +
    escHtml(file.name) + '</span><small>' + escHtml(chatFormatBytes(file.size)) + '</small></span>'
  ).join('');
}

function clearChatInboxAttachments() {
  const input = document.getElementById('chatInboxAttachmentInput');
  if (input) input.value = '';
  renderChatAttachmentPreview();
}

function renderChatInboxAccounts() {
  const select = document.getElementById('chatInboxAccountFilter');
  if (!select) return;
  const current = chatInboxFilter.accountId || select.value || '';
  select.innerHTML = '<option value="">Tất cả tài khoản</option>' + accountsCache.map((account) => {
    return '<option value="' + escHtml(account.accountId) + '">' + escHtml(getAccountOptionLabel(account)) + '</option>';
  }).join('');
  select.value = accountsCache.some((account) => account.accountId === current) ? current : '';
  chatInboxFilter.accountId = select.value;
}

function renderChatListenerAccounts() {
  const el = document.getElementById('chatListenerAccounts');
  if (!el) return;
  if (!accountsCache.length) {
    el.innerHTML = '<div class="chat-listener-card">Chưa có tài khoản để bật realtime.</div>';
    return;
  }
  el.innerHTML = accountsCache.map((account) => {
    const status = isAccountActive(account)
      ? chatInboxListenerStatus[account.accountId] || (chatInboxListenerSources[account.accountId] ? 'connecting' : 'idle')
      : 'offline - quét QR lại';
    const label = getAccountPrimaryLabel(account);
    return '<div class="chat-listener-card">' +
      '<div class="font-medium text-gray-200 truncate">' + escHtml(label) + '</div>' +
      '<div class="text-xs text-gray-500 truncate">' + escHtml(account.accountId) + '</div>' +
      '<div class="text-xs ' + (isAccountActive(account) ? 'text-cyan-300' : 'text-red-300') + ' mt-1">Listener: ' + escHtml(status) + '</div>' +
    '</div>';
  }).join('');
}

async function chatJsonRequest(url, options) {
  const r = await fetch(url, options);
  const d = await r.json();
  if (!r.ok || d.ok === false) throw new Error(d.error || ('HTTP ' + r.status));
  return d.data;
}

function updateChatThreadIdentityButton() {
  const btn = document.getElementById('chatResolveThreadNamesBtn');
  if (!btn) return;
  btn.disabled = chatResolvingThreadIdentities || !chatInboxConversations.length;
  btn.textContent = chatResolvingThreadIdentities ? 'Đang cập nhật...' : 'Cập nhật tên hội thoại';
}

function buildChatThreadIdentityTargets() {
  const byAccount = {};
  const seen = new Set();
  for (const item of chatInboxConversations) {
    const accountId = item?.account_id || item?.accountId || '';
    const threadId = item?.thread_id || item?.threadId || '';
    const threadType = item?.thread_type || item?.threadType || '';
    if (!accountId || !threadId || (threadType !== 'user' && threadType !== 'group')) continue;
    const key = accountId + ':' + threadType + ':' + threadId;
    if (seen.has(key)) continue;
    seen.add(key);
    if (!byAccount[accountId]) byAccount[accountId] = [];
    byAccount[accountId].push({ threadId, threadType });
  }
  return byAccount;
}

async function resolveChatThreadIdentities() {
  if (chatResolvingThreadIdentities) return;
  const targetsByAccount = buildChatThreadIdentityTargets();
  const entries = Object.entries(targetsByAccount);
  if (!entries.length) {
    setRecentSyncUiStatus('Không có hội thoại để cập nhật tên.', 'text-gray-500');
    return;
  }

  chatResolvingThreadIdentities = true;
  updateChatThreadIdentityButton();
  setRecentSyncUiStatus('Đang cập nhật tên Zalo/nhóm cho hội thoại đang hiển thị...', 'text-cyan-400');

  let requested = 0;
  let resolved = 0;
  let failed = 0;
  let skipped = 0;
  const errors = [];
  const selected = chatInboxSelected ? { ...chatInboxSelected } : null;

  try {
    for (const [accountId, threads] of entries) {
      requested += threads.length;
      const account = getAccountById(accountId);
      if (account && !isAccountActive(account)) {
        skipped += threads.length;
        errors.push(accountId + ': tài khoản offline');
        continue;
      }
      try {
        const data = await chatJsonRequest('/messages/' + encodeURIComponent(accountId) + '/thread-identities/resolve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ threads }),
        });
        resolved += Array.isArray(data?.resolved) ? data.resolved.length : 0;
        const accountFailures = Array.isArray(data?.failed) ? data.failed : [];
        failed += accountFailures.length;
        accountFailures.slice(0, 3).forEach((failure) => {
          errors.push(accountId + ' ' + (failure.threadType || '') + ':' + (failure.threadId || '') + ' - ' + (failure.error || 'không rõ lỗi'));
        });
      } catch (e) {
        failed += threads.length;
        errors.push(accountId + ': ' + e.message);
      }
    }

    await refreshChatInbox();
    if (selected?.account_id && selected?.thread_type && selected?.thread_id) {
      await selectChatConversation(selected.account_id, selected.thread_type, selected.thread_id);
    }

    const parts = ['đã xử lý ' + messageNum(requested) + ' hội thoại'];
    if (resolved) parts.push('cập nhật ' + messageNum(resolved) + ' tên');
    if (failed) parts.push('lỗi ' + messageNum(failed));
    if (skipped) parts.push('bỏ qua offline ' + messageNum(skipped));
    setRecentSyncUiStatus(
      'Cập nhật tên hội thoại: ' + parts.join(', ') + '.',
      resolved ? 'text-emerald-400' : failed || skipped ? 'text-amber-300' : 'text-gray-500',
    );
    if (errors.length) console.warn('Thread identity resolve issues:', errors);
  } finally {
    chatResolvingThreadIdentities = false;
    updateChatThreadIdentityButton();
  }
}

function setRecentSyncUiStatus(message, cls) {
  const meta = document.getElementById('chatInboxMeta');
  if (meta) meta.textContent = message;
  const status = document.getElementById('messageStatusBar');
  if (status) {
    status.textContent = message;
    status.className = 'text-xs ' + (cls || 'text-gray-500');
  }
}

function getChatInboxSyncAccountIds() {
  const selectedAccountId = chatInboxSelected?.account_id || chatInboxFilter.accountId || '';
  if (selectedAccountId) return [selectedAccountId];
  return getActiveAccounts().map((account) => account.accountId).filter(Boolean);
}

async function enqueueRecentMessageSync(accountId, maxBatches) {
  const r = await fetch('/messages/' + encodeURIComponent(accountId) + '/sync/recent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ maxBatches, background: true }),
  });
  const d = await r.json();
  if (!r.ok || !d.ok) throw new Error(d.error || d.data?.run?.errors?.[0]?.message || 'Không enqueue được đồng bộ hội thoại');
  return d.data;
}

async function enqueueRecentMessageSyncForAccounts(accountIds, label) {
  const uniqueAccountIds = Array.from(new Set(accountIds.filter(Boolean)));
  if (!uniqueAccountIds.length) {
    setRecentSyncUiStatus('Không có tài khoản active để đồng bộ hội thoại.', 'text-red-400');
    return;
  }

  setRecentSyncUiStatus('Đang đưa ' + messageNum(uniqueAccountIds.length) + ' tài khoản vào hàng đợi...', 'text-cyan-400');
  let accepted = 0;
  let existing = 0;
  const errors = [];
  for (const accountId of uniqueAccountIds) {
    try {
      const data = await enqueueRecentMessageSync(accountId, MESSAGE_RECENT_SYNC_BATCHES);
      if (data?.accepted === false) existing += 1;
      else accepted += 1;
    } catch (e) {
      errors.push(accountId + ': ' + e.message);
    }
  }

  const okParts = [];
  if (accepted) okParts.push('mới ' + messageNum(accepted));
  if (existing) okParts.push('đã có trong queue ' + messageNum(existing));
  const suffix = label ? ' (' + label + ')' : '';
  if (errors.length) {
    setRecentSyncUiStatus(
      'Đã enqueue ' + (okParts.join(', ') || '0') + suffix + '; lỗi ' + messageNum(errors.length) + ' tài khoản.',
      accepted || existing ? 'text-amber-300' : 'text-red-400',
    );
    console.warn('Recent sync enqueue errors:', errors);
  } else {
    setRecentSyncUiStatus('Đã đưa vào hàng đợi: ' + (okParts.join(', ') || '0') + suffix + '.', 'text-emerald-400');
  }

  startRecentSyncQueuePolling();
}

async function refreshRecentSyncQueueStatus() {
  try {
    const data = await chatJsonRequest('/messages/sync/recent/queue');
    const running = Number(data?.runningCount || 0);
    const queued = Number(data?.queuedCount || 0);
    const pending = Number(data?.pendingCount || 0);
    if (pending > 0) {
      setRecentSyncUiStatus(
        'Đồng bộ nền: đang chạy ' + messageNum(running) + ', đang chờ ' + messageNum(queued) +
          ', tối đa song song ' + messageNum(data?.maxConcurrent || 0) + '.',
        'text-cyan-400',
      );
      return;
    }

    if (messageRecentSyncPollTimer) {
      clearInterval(messageRecentSyncPollTimer);
      messageRecentSyncPollTimer = null;
    }
    setRecentSyncUiStatus('Đồng bộ nền đã xong. Đang tải lại inbox...', 'text-emerald-400');
    await refreshChatInbox();
    if (getMessageAccountId()) await refreshMessages();
  } catch (e) {
    setRecentSyncUiStatus('Không đọc được trạng thái queue: ' + e.message, 'text-red-400');
  }
}

function startRecentSyncQueuePolling() {
  if (!messageRecentSyncPollTimer) {
    messageRecentSyncPollTimer = setInterval(refreshRecentSyncQueueStatus, 3000);
  }
  refreshRecentSyncQueueStatus();
}

async function refreshChatInbox() {
  const meta = document.getElementById('chatInboxMeta');
  const list = document.getElementById('chatConversationList');
  if (!list) return;
  if (meta) meta.textContent = 'Đang tải hội thoại...';
  try {
    chatInboxFilter.q = (document.getElementById('chatInboxSearch')?.value || '').trim();
    const params = new URLSearchParams();
    if (chatInboxFilter.accountId) params.set('accountId', chatInboxFilter.accountId);
    if (chatInboxFilter.status) params.set('status', chatInboxFilter.status);
    if (chatInboxFilter.threadType) params.set('threadType', chatInboxFilter.threadType);
    if (chatInboxFilter.q) params.set('q', chatInboxFilter.q);
    params.set('limit', '50');
    const data = await chatJsonRequest('/messages/inbox/conversations?' + params.toString());
    chatInboxConversations = Array.isArray(data?.items) ? data.items : [];
    renderChatConversationList();
    if (meta) {
      const total = Number(data?.total || chatInboxConversations.length);
      meta.textContent = total.toLocaleString('vi-VN') + ' hội thoại';
    }
  } catch (e) {
    if (meta) meta.textContent = 'Tải inbox lỗi: ' + e.message;
    if (!chatInboxConversations.length) {
      list.innerHTML = '<div class="p-5 text-sm text-red-400">Không tải được inbox: ' + escHtml(e.message) + '</div>';
    }
  }
}

function renderChatConversationList() {
  const list = document.getElementById('chatConversationList');
  if (!list) return;
  updateChatThreadIdentityButton();
  if (!chatInboxConversations.length) {
    list.innerHTML = '<div class="p-5 text-sm text-gray-500">Chưa có hội thoại phù hợp.</div>';
    bindChatConversationRows();
    return;
  }
  const selectedKey = chatThreadKey(chatInboxSelected);
  list.innerHTML = chatInboxConversations.map((item) => {
    const account = getAccountById(item.account_id);
    const accountLabel = account ? getAccountPrimaryLabel(account) : item.account_id;
    const key = chatThreadKey(item);
    const active = key && key === selectedKey ? ' active' : '';
    const title = chatThreadLabel(item);
    const avatar = item.thread_avatar || item.latest_message?.sender_avatar;
    const preview = item.latest_message?.message_text || item.latest_message?.message_type || 'Không có nội dung xem trước';
    const unhandledCount = Number(item.unhandled_count || 0);
    const isUnhandled = unhandledCount > 0;
    const rowState = isUnhandled ? ' unhandled' : ' handled';
    const handledLabel = isUnhandled ? 'Chưa xử lý' : 'Đã xử lý';
    const unreadCount = unhandledCount > 99 ? '99+' : String(unhandledCount);
    return '<button class="chat-conversation-row' + rowState + active + '" data-account-id="' + escHtml(item.account_id) +
      '" data-thread-type="' + escHtml(item.thread_type) + '" data-thread-id="' + escHtml(item.thread_id) + '">' +
      '<div class="chat-row-main">' +
        chatAvatarHtml(title, avatar, 'sm') +
        '<div class="chat-row-body">' +
          '<div class="chat-row-top">' +
            '<div class="chat-row-title">' + escHtml(title) + '</div>' +
            '<div class="chat-row-side">' +
              '<span class="chat-row-time">' + escHtml(formatDateTime(item.latest_message_at)) + '</span>' +
              (isUnhandled ? '<span class="chat-unread-pill">' + escHtml(unreadCount) + '</span>' : '') +
            '</div>' +
          '</div>' +
          '<div class="chat-row-top mt-1">' +
            '<span class="chat-badge">' + escHtml(item.thread_type === 'group' ? 'Nhóm' : 'DM') + '</span>' +
            '<span class="chat-badge chat-state-badge ' + (isUnhandled ? 'unhandled' : 'handled') + '">' +
              escHtml(handledLabel) + '</span>' +
            '<span class="acct-tag" style="--ac:' + zcAccountColor(item.account_id) + '" title="Tài khoản: ' + escHtml(accountLabel) + '">' + escHtml(accountLabel) + '</span>' +
          '</div>' +
          '<div class="chat-row-preview">' + escHtml(preview) + '</div>' +
        '</div>' +
      '</div>' +
    '</button>';
  }).join('');
  bindChatConversationRows();
}

function bindChatConversationRows() {
  const list = document.getElementById('chatConversationList');
  if (!list || list.dataset.bound === '1') return;
  list.addEventListener('click', (event) => {
    const row = event.target.closest('.chat-conversation-row');
    if (!row || !list.contains(row)) return;
    const { accountId, threadType, threadId } = row.dataset;
    if (!accountId || !threadType || !threadId) return;
    selectChatConversation(accountId, threadType, threadId);
  });
  list.dataset.bound = '1';
}

async function selectChatConversation(accountId, threadType, threadId) {
  const selected = { account_id: accountId, thread_type: threadType, thread_id: threadId };
  chatInboxSelected = selected;
  renderChatConversationList();
  const workspace = document.getElementById('chatConversationWorkspace');
  if (workspace) workspace.innerHTML = '<div class="chat-empty-workspace"><div class="text-sm text-gray-400">Đang tải hội thoại...</div></div>';
  try {
    const url = '/messages/' + encodeURIComponent(accountId) + '/thread/' + encodeURIComponent(threadType) + '/' +
      encodeURIComponent(threadId) + '?limit=100';
    const data = await chatJsonRequest(url);
    chatInboxMessages = Array.isArray(data?.items) ? data.items : [];
    chatInboxSelected = { ...selected, state: data?.state || null };
    renderChatWorkspace(data || {});
  } catch (e) {
    if (workspace) {
      workspace.innerHTML = '<div class="chat-empty-workspace"><div class="text-sm text-red-400">Tải hội thoại lỗi: ' +
        escHtml(e.message) + '</div></div>';
    }
  }
}

function renderChatWorkspace(state) {
  const workspace = document.getElementById('chatConversationWorkspace');
  if (!workspace || !chatInboxSelected) return;
  const account = getAccountById(chatInboxSelected.account_id);
  const summary = chatInboxConversations.find((item) => chatThreadKey(item) === chatThreadKey(chatInboxSelected));
  const handled = !!(state?.state?.handled || chatInboxSelected.state?.handled || summary?.handled);
  const title = chatThreadLabel(summary || chatInboxSelected);
  const avatar = summary?.thread_avatar || summary?.latest_message?.sender_avatar;
  workspace.innerHTML = '<div class="chat-workspace-head">' +
      '<div class="min-w-0 flex items-center gap-3">' +
        chatAvatarHtml(title, avatar, 'lg') +
        '<div class="min-w-0">' +
          '<div class="text-base font-semibold text-white truncate">' + escHtml(title) + '</div>' +
          '<div class="text-xs text-gray-500 truncate">' + escHtml(account ? getAccountPrimaryLabel(account) : chatInboxSelected.account_id) +
            ' · ' + escHtml(chatInboxSelected.thread_type === 'group' ? 'Nhóm' : 'DM') +
            ' · ' + escHtml(chatInboxSelected.thread_id) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="flex gap-2 flex-wrap justify-end">' +
        '<button onclick="toggleChatConversationHandled()" class="utility-action text-xs px-3 py-1.5">' +
          escHtml(handled ? 'Đánh dấu chưa xử lý' : 'Đánh dấu đã xử lý') + '</button>' +
        '<button onclick="saveSelectedChatToCrm()" class="utility-action text-xs px-3 py-1.5">Lưu CRM</button>' +
      '</div>' +
    '</div>' +
    '<div id="chatInboxStatusText" class="px-4 py-2 text-xs text-gray-500 border-b border-gray-800">Sẵn sàng.</div>' +
    '<div id="chatMessageTimeline" class="chat-message-list"></div>' +
    '<div class="chat-composer">' +
      '<textarea id="chatInboxComposer" rows="3" placeholder="Nhập phản hồi..."></textarea>' +
      '<input id="chatInboxAttachmentInput" class="chat-file-input" type="file" multiple onchange="renderChatAttachmentPreview()" />' +
      '<div id="chatInboxAttachmentPreview" class="chat-attachment-preview"></div>' +
      '<div class="chat-attachment-picker">' +
        '<div class="flex items-center gap-2 flex-wrap">' +
          '<label for="chatInboxAttachmentInput" class="utility-action text-xs px-3 py-1.5 cursor-pointer">Đính kèm</label>' +
          '<button onclick="clearChatInboxAttachments()" class="utility-action text-xs px-3 py-1.5">Bỏ file</button>' +
        '</div>' +
        '<button id="chatInboxSendBtn" onclick="sendChatInboxReply()" class="action-button action-primary text-xs px-3 py-1.5">Gửi</button>' +
      '</div>' +
    '</div>';
  renderChatMessageTimeline();
}

function syncChatInboxStatusTabs() {
  document.querySelectorAll('[id^="chatInboxStatus-"]').forEach((el) => {
    const active = el.id === 'chatInboxStatus-' + chatInboxFilter.status;
    el.classList.toggle('active', active);
    el.setAttribute('aria-selected', active ? 'true' : 'false');
  });
}

function setChatInboxFilter(key, value) {
  chatInboxFilter[key] = value;
  if (key === 'status') {
    syncChatInboxStatusTabs();
  }
  if (key === 'threadType') {
    const idValue = value || 'all';
    document.querySelectorAll('[id^="chatInboxType-"]').forEach((el) => {
      const active = el.id === 'chatInboxType-' + idValue;
      el.classList.toggle('active', active);
      el.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }
  if (key === 'accountId') renderChatInboxAccounts();
  refreshChatInbox();
}

function debouncedRefreshChatInbox() {
  chatInboxFilter.q = (document.getElementById('chatInboxSearch')?.value || '').trim();
  clearTimeout(chatInboxRefreshTimer);
  chatInboxRefreshTimer = setTimeout(refreshChatInbox, 250);
}

function renderChatMessageTimeline() {
  const timeline = document.getElementById('chatMessageTimeline');
  if (!timeline) return;
  const items = chatInboxMessages.slice().sort((left, right) => {
    const leftTime = left.timestamp || Date.parse(left.sent_at || left.synced_at || '') || 0;
    const rightTime = right.timestamp || Date.parse(right.sent_at || right.synced_at || '') || 0;
    return leftTime - rightTime;
  });
  if (!items.length) {
    timeline.innerHTML = '<div class="text-sm text-gray-500 p-4">Chưa có tin nhắn trong hội thoại này.</div>';
    return;
  }
  timeline.innerHTML = items.map((msg) => {
    const direction = msg.direction === 'outbound' ? 'outbound' : 'inbound';
    const sender = msg.sender_name || (direction === 'outbound' ? 'Bạn' : msg.sender_id || 'Khách');
    const avatar = msg.sender_avatar;
    const attachmentsHtml = renderChatAttachments(msg);
    const firstAttachment = Array.isArray(msg.attachments) ? msg.attachments[0] : null;
    const firstInfo = firstAttachment ? chatAttachmentInfo(firstAttachment, msg) : null;
    const rawText = msg.message_text || '';
    const textLooksLikeAttachmentUrl = firstInfo?.href && rawText && chatAttachmentUrl(rawText) === firstInfo.href;
    const text = textLooksLikeAttachmentUrl ? '' : rawText;
    return '<div class="chat-message-entry ' + direction + '">' +
      chatAvatarHtml(sender, avatar, 'sm') +
      '<div class="chat-message-bubble ' + direction + '">' +
        '<div class="text-xs text-gray-400 mb-1">' + escHtml(sender) + ' · ' + escHtml(formatDateTime(msg.sent_at || msg.synced_at)) + '</div>' +
        (text ? '<div class="text-sm whitespace-pre-wrap">' + escHtml(text) + '</div>' : '') +
        attachmentsHtml +
        (!text && !attachmentsHtml ? '<div class="text-sm text-gray-500">[' + escHtml(msg.message_type || 'Không có nội dung text') + ']</div>' : '') +
      '</div>' +
    '</div>';
  }).join('');
  timeline.scrollTop = timeline.scrollHeight;
}

function setChatWorkspaceStatus(message, cls) {
  const el = document.getElementById('chatInboxStatusText');
  if (!el) return;
  el.textContent = message;
  el.className = 'px-4 py-2 text-xs border-b border-gray-800 ' + (cls || 'text-gray-500');
}

async function toggleChatConversationHandled() {
  if (!chatInboxSelected) return;
  const current = !!chatInboxSelected.state?.handled;
  const nextHandled = !current;
  setChatWorkspaceStatus('Đang cập nhật trạng thái...', 'text-cyan-400');
  try {
    const url = '/messages/' + encodeURIComponent(chatInboxSelected.account_id) + '/thread/' +
      encodeURIComponent(chatInboxSelected.thread_type) + '/' + encodeURIComponent(chatInboxSelected.thread_id);
    await chatJsonRequest(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handled: nextHandled }),
    });
    if (nextHandled && chatInboxFilter.status === 'unhandled') {
      chatInboxFilter.status = 'all';
      syncChatInboxStatusTabs();
    }
    await refreshChatInbox();
    await selectChatConversation(chatInboxSelected.account_id, chatInboxSelected.thread_type, chatInboxSelected.thread_id);
  } catch (e) {
    setChatWorkspaceStatus('Cập nhật trạng thái lỗi: ' + e.message, 'text-red-400');
  }
}

async function sendChatInboxReply() {
  if (!chatInboxSelected) return;
  const composer = document.getElementById('chatInboxComposer');
  const fileInput = document.getElementById('chatInboxAttachmentInput');
  const sendBtn = document.getElementById('chatInboxSendBtn');
  const text = (composer?.value || '').trim();
  const files = Array.from(fileInput?.files || []);
  if (!text && !files.length) return;
  setChatWorkspaceStatus(files.length ? 'Đang gửi file đính kèm...' : 'Đang gửi phản hồi...', 'text-cyan-400');
  if (sendBtn) sendBtn.disabled = true;
  try {
    const url = '/messages/' + encodeURIComponent(chatInboxSelected.account_id) + '/thread/' +
      encodeURIComponent(chatInboxSelected.thread_type) + '/' + encodeURIComponent(chatInboxSelected.thread_id) + '/send';
    if (files.length) {
      const form = new FormData();
      form.append('text', text);
      files.forEach((file) => form.append('attachments', file, file.name));
      await chatJsonRequest(url, { method: 'POST', body: form });
    } else {
      await chatJsonRequest(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
    }
    if (composer) composer.value = '';
    clearChatInboxAttachments();
    await refreshChatInbox();
    await selectChatConversation(chatInboxSelected.account_id, chatInboxSelected.thread_type, chatInboxSelected.thread_id);
  } catch (e) {
    setChatWorkspaceStatus('Gửi lỗi: ' + e.message, 'text-red-400');
  } finally {
    if (sendBtn) sendBtn.disabled = false;
  }
}

async function syncRecentForSelectedChatAccount() {
  const accountIds = getChatInboxSyncAccountIds().filter((accountId) => {
    const account = getAccountById(accountId);
    return account && isAccountActive(account);
  });
  const label = accountIds.length === 1 ? accountIds[0] : 'tất cả tài khoản active';
  await enqueueRecentMessageSyncForAccounts(accountIds, label);
}

async function saveSelectedChatToCrm() {
  if (!chatInboxSelected) return;
  const latest = chatInboxMessages.slice().sort((left, right) => {
    const leftTime = left.timestamp || Date.parse(left.sent_at || left.synced_at || '') || 0;
    const rightTime = right.timestamp || Date.parse(right.sent_at || right.synced_at || '') || 0;
    return rightTime - leftTime;
  })[0];
  if (!latest) {
    setChatWorkspaceStatus('Chưa có tin nhắn để lưu CRM.', 'text-red-400');
    return;
  }
  const savedEventKey = [
    latest.message_id || '',
    latest.account_id || chatInboxSelected.account_id || '',
    latest.thread_type || chatInboxSelected.thread_type || '',
    latest.thread_id || chatInboxSelected.thread_id || '',
    latest.timestamp || latest.sent_at || latest.synced_at || '',
  ].join('|');
  if (chatInboxCrmSavePromises[savedEventKey]) {
    setChatWorkspaceStatus('Đang lưu CRM, vui lòng chờ...', 'text-cyan-400');
    try {
      await chatInboxCrmSavePromises[savedEventKey];
    } catch (e) {
      setChatWorkspaceStatus('Lưu CRM lỗi: ' + e.message, 'text-red-400');
    }
    return;
  }
  setChatWorkspaceStatus('Đang lưu sự kiện và đồng bộ CRM...', 'text-cyan-400');
  let event = {};
  let localSaved = false;
  const savePromise = (async () => {
    const cachedEventId = savedEventKey ? chatInboxSavedCrmEventIds[savedEventKey] : '';
    if (cachedEventId) {
      event = { event_id: cachedEventId, account_id: latest.account_id };
      localSaved = true;
    } else {
      const saved = await phase1Post('/webhooks/zalo-event', {
        account_id: latest.account_id || chatInboxSelected.account_id,
        event_name: 'message',
        thread_id: latest.thread_id || chatInboxSelected.thread_id,
        thread_type: latest.thread_type || chatInboxSelected.thread_type,
        sender_id: latest.sender_id,
        sender_name: latest.sender_name,
        message_text: latest.message_text,
        message_type: latest.message_type,
        message_id: latest.message_id,
        sent_at: latest.sent_at,
        raw: latest.raw,
      });
      event = saved?.event || {};
      localSaved = true;
      if (savedEventKey && event.event_id) chatInboxSavedCrmEventIds[savedEventKey] = event.event_id;
    }
    const syncResponse = await fetch('/phase1/zalo-crm/sync-conversation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_id: event.event_id,
        account_id: event.account_id || latest.account_id || chatInboxSelected.account_id,
      }),
    });
    const syncData = await syncResponse.json().catch(() => ({}));
    if (!syncResponse.ok || syncData.ok === false) {
      const message = syncData.error || syncData.message || ('HTTP ' + syncResponse.status);
      if (syncResponse.status === 424 || String(message).includes('ZALOCRM_BASE_URL not configured')) {
        setChatWorkspaceStatus('Đã lưu nội bộ; CRM chưa cấu hình.', 'text-amber-400');
      } else {
        setChatWorkspaceStatus('Đã lưu nội bộ; đồng bộ CRM ngoài lỗi: ' + message, 'text-red-400');
      }
      return;
    }
    setChatWorkspaceStatus('Đã lưu hội thoại vào CRM.', 'text-emerald-400');
  })();
  chatInboxCrmSavePromises[savedEventKey] = savePromise;
  try {
    await savePromise;
  } catch (e) {
    setChatWorkspaceStatus((localSaved ? 'Đã lưu nội bộ; đồng bộ CRM ngoài lỗi: ' : 'Lưu CRM lỗi: ') + e.message, 'text-red-400');
  } finally {
    delete chatInboxCrmSavePromises[savedEventKey];
  }
}

function parseChatInboxEventData(raw) {
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return raw; }
}

function startChatInboxListeners() {
  if (!chatIsActive()) return;
  accountsCache.forEach((account) => {
    if (!account?.accountId || chatInboxListenerSources[account.accountId]) return;
    if (!isAccountActive(account)) {
      chatInboxListenerStatus[account.accountId] = 'offline';
      return;
    }
    chatInboxListenerStatus[account.accountId] = 'connecting';
    renderChatListenerAccounts();
    const source = new EventSource('/api/' + encodeURIComponent(account.accountId) + '/listen');
    chatInboxListenerSources[account.accountId] = source;
    source.onopen = () => {
      chatInboxListenerStatus[account.accountId] = 'online';
      renderChatListenerAccounts();
    };
    source.onerror = () => {
      chatInboxListenerStatus[account.accountId] = 'error';
      renderChatListenerAccounts();
    };
    ['ready', 'ping', 'message', 'old_messages', 'group_event', 'friend_event'].forEach((eventName) => {
      source.addEventListener(eventName, (event) => {
        parseChatInboxEventData(event.data);
        if (eventName === 'message' || eventName === 'old_messages' || eventName === 'group_event' || eventName === 'friend_event') {
          chatInboxListenerStatus[account.accountId] = 'online · ' + eventName;
          renderChatListenerAccounts();
          refreshChatInbox();
          if (chatInboxSelected?.account_id === account.accountId) {
            selectChatConversation(chatInboxSelected.account_id, chatInboxSelected.thread_type, chatInboxSelected.thread_id);
          }
        }
      });
    });
  });
  Object.keys(chatInboxListenerSources).forEach((accountId) => {
    if (accountsCache.some((account) => account.accountId === accountId && isAccountActive(account))) return;
    chatInboxListenerSources[accountId].close();
    delete chatInboxListenerSources[accountId];
    delete chatInboxListenerStatus[accountId];
  });
}

function stopChatInboxListeners() {
  Object.keys(chatInboxListenerSources).forEach((accountId) => {
    try {
      chatInboxListenerSources[accountId].close();
    } catch {}
    delete chatInboxListenerSources[accountId];
  });
  Object.keys(chatInboxListenerStatus).forEach((accountId) => {
    delete chatInboxListenerStatus[accountId];
  });
}

function renderSidebarAccountSelection() {
  const selectedId = document.getElementById('selectedAccount')?.value || '';
  document.querySelectorAll('#accountList [data-account-id]').forEach((el) => {
    const isSelected = !!selectedId && el.getAttribute('data-account-id') === selectedId;
    el.classList.toggle('selected-account-card', isSelected);
    el.setAttribute('aria-current', isSelected ? 'true' : 'false');
  });
}

function syncAccountSelectors(accountId) {
  ['selectedAccount', 'listenerAccount', 'manageAccount', 'messageAccount', 'phase1ApplyAccount', 'phase1LeadAccount', 'phase1GroupAccount', 'phase1FriendAccount', 'phase1InviteAccount', 'phase1MessageAccount', 'phase1NewActionAccount', 'phase1QueueAccountFilter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = accountId || '';
  });
  renderSidebarAccountSelection();
  renderAccountContextBar();
  setChatAccount(accountId || '');
  renderManageAccountsBoard();
  renderPhase1Queue();
}

// ── Account context bar (header) ──────────────────────────────────────────────
function zcAccountQuota(accountId) {
  if (!accountId) return null;
  const list = (phase1Data && Array.isArray(phase1Data.accounts)) ? phase1Data.accounts : [];
  const acc = list.find((item) => phase1AccountId(item) === accountId);
  if (!acc || !acc.daily_limit) return null;
  const sent = Number(acc.sent_today || 0);
  const limit = Number(acc.daily_limit || 0);
  const remaining = acc.remaining_today != null ? Number(acc.remaining_today) : Math.max(0, limit - sent);
  const percent = limit ? Math.min(100, Math.round((sent / limit) * 100)) : 0;
  const tone = percent >= 100 ? 'error' : percent >= 80 ? 'warn' : 'ok';
  return { sent, limit, remaining, percent, tone };
}

function selectAccountFromBar(id) {
  selectAccount(id);
  const sw = document.getElementById('acctSwitcher');
  if (sw) sw.open = false;
}

function renderAccountContextBar() {
  const chip = document.getElementById('acctChip');
  const menu = document.getElementById('acctMenuList');
  if (!chip || !menu) return;
  const selectedId = document.getElementById('selectedAccount')?.value || '';
  const account = selectedId ? getAccountById(selectedId) : null;

  if (!account) {
    chip.classList.add('acct-chip--empty');
    if (!accountsCache.length) {
      chip.innerHTML =
        '<span class="acct-chip__avatar acct-chip__avatar--none">+</span>' +
        '<span class="acct-chip__body"><span class="acct-chip__name">Chưa có tài khoản</span>' +
        '<span class="acct-chip__meta">Đăng nhập để bắt đầu</span></span>' +
        '<span class="acct-chip__caret">▾</span>';
    } else {
      chip.innerHTML =
        '<span class="acct-chip__avatar acct-chip__avatar--none">?</span>' +
        '<span class="acct-chip__body"><span class="acct-chip__name">Chọn tài khoản</span>' +
        '<span class="acct-chip__meta">' + accountsCache.length + ' tài khoản khả dụng</span></span>' +
        '<span class="acct-chip__caret">▾</span>';
    }
  } else {
    chip.classList.remove('acct-chip--empty');
    const active = isAccountActive(account);
    const primary = getAccountPrimaryLabel(account);
    const secondary = getAccountSecondaryLabel(account) || (active ? 'Online' : 'Offline');
    const initials = chatInitials(primary);
    const q = zcAccountQuota(selectedId);
    let quotaHtml = '';
    if (q) {
      quotaHtml =
        '<span class="acct-quota" title="Hôm nay đã gửi ' + q.sent + '/' + q.limit + ', còn lại ' + q.remaining + '">' +
        '<span class="acct-quota__bar"><span class="acct-quota__fill zc-fill--' + q.tone + '" style="width:' + q.percent + '%"></span></span>' +
        '<span class="acct-quota__txt">' + q.sent + '/' + q.limit + '</span></span>';
    }
    chip.innerHTML =
      '<span class="acct-chip__avatar">' + escHtml(initials) +
        '<span class="zc-dot ' + (active ? 'zc-dot--ok' : 'zc-dot--idle') + ' acct-chip__dot"></span></span>' +
      '<span class="acct-chip__body"><span class="acct-chip__name">' + escHtml(primary) + '</span>' +
        '<span class="acct-chip__meta">' + escHtml(secondary) + '</span></span>' +
      quotaHtml +
      '<span class="acct-chip__caret">▾</span>';
  }

  if (!accountsCache.length) {
    menu.innerHTML = '<div class="acct-menu__empty">Chưa có tài khoản. Bấm “+ Đăng nhập” ở thanh bên trái.</div>';
    return;
  }
  menu.innerHTML = accountsCache.map((a) => {
    const active = isAccountActive(a);
    const primary = getAccountPrimaryLabel(a);
    const secondary = getAccountSecondaryLabel(a);
    const isSel = a.accountId === selectedId;
    return '<button type="button" class="acct-menu__item' + (isSel ? ' is-selected' : '') +
      '" onclick="selectAccountFromBar(&quot;' + escHtml(a.accountId) + '&quot;)">' +
      '<span class="acct-chip__avatar acct-chip__avatar--sm">' + escHtml(chatInitials(primary)) +
        '<span class="zc-dot ' + (active ? 'zc-dot--ok' : 'zc-dot--idle') + ' acct-chip__dot"></span></span>' +
      '<span class="acct-menu__item-body"><span class="acct-menu__item-name">' + escHtml(primary) + '</span>' +
        (secondary ? '<span class="acct-menu__item-meta mono">' + escHtml(secondary) + '</span>' : '') +
      '</span>' +
      (isSel ? '<span class="acct-menu__check">✓</span>' : '') +
      '</button>';
  }).join('');
}

function cloneChatMessages(messages) {
  return Array.isArray(messages) ? messages.map((msg) => ({ role: msg.role, content: msg.content })) : [];
}

function makeChatSessionTitle(messages, fallbackIso = new Date().toISOString()) {
  const firstUserMessage = messages.find((msg) => msg.role === 'user' && typeof msg.content === 'string' && msg.content.trim());
  if (firstUserMessage) {
    const title = firstUserMessage.content.trim().replace(/\\s+/g, ' ');
    return title.length > 48 ? title.slice(0, 48) + '…' : title;
  }
  try {
    return 'Chat ' + new Date(fallbackIso).toLocaleString('vi-VN');
  } catch {
    return 'Chat mới';
  }
}

function createChatSession(messages = []) {
  const now = new Date().toISOString();
  const cloned = cloneChatMessages(messages);
  return {
    id: 'chat_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    title: makeChatSessionTitle(cloned, now),
    createdAt: now,
    updatedAt: now,
    messages: cloned,
  };
}

function normalizeChatSession(raw) {
  const messages = cloneChatMessages(raw?.messages).filter((msg) =>
    msg &&
    (msg.role === 'user' || msg.role === 'assistant') &&
    typeof msg.content === 'string'
  );
  const createdAt = typeof raw?.createdAt === 'string' ? raw.createdAt : new Date().toISOString();
  const updatedAt = typeof raw?.updatedAt === 'string' ? raw.updatedAt : createdAt;
  return {
    id: typeof raw?.id === 'string' ? raw.id : createChatSession().id,
    title: typeof raw?.title === 'string' && raw.title.trim() ? raw.title : makeChatSessionTitle(messages, createdAt),
    createdAt,
    updatedAt,
    messages,
  };
}

function getChatSessions(accountId, create = false) {
  if (!accountId) return [];
  if (!Array.isArray(chatSessionsByAccount[accountId]) && create) {
    chatSessionsByAccount[accountId] = [];
  }
  return chatSessionsByAccount[accountId] || [];
}

function saveChatSessionStore() {
  try {
    localStorage.setItem(CHAT_SESSION_STORE_KEY, JSON.stringify({
      sessionsByAccount: chatSessionsByAccount,
      activeChatSessionIds,
    }));
  } catch {}
}

function restoreChatHistories() {
  try {
    const saved = localStorage.getItem(CHAT_SESSION_STORE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const storedSessions = parsed?.sessionsByAccount;
      const storedActiveIds = parsed?.activeChatSessionIds;
      if (storedSessions && typeof storedSessions === 'object') {
        for (const [accountId, sessions] of Object.entries(storedSessions)) {
          if (typeof accountId !== 'string') continue;
          chatSessionsByAccount[accountId] = Array.isArray(sessions)
            ? sessions.map((session) => normalizeChatSession(session))
            : [];
        }
      }
      if (storedActiveIds && typeof storedActiveIds === 'object') {
        for (const [accountId, sessionId] of Object.entries(storedActiveIds)) {
          if (typeof accountId === 'string' && typeof sessionId === 'string') {
            activeChatSessionIds[accountId] = sessionId;
          }
        }
      }
      return;
    }

    const legacy = localStorage.getItem(CHAT_HISTORY_KEY);
    if (!legacy) return;
    const parsed = JSON.parse(legacy);
    if (!parsed || typeof parsed !== 'object') return;
    for (const [accountId, messages] of Object.entries(parsed)) {
      if (typeof accountId !== 'string') continue;
      const session = createChatSession(cloneChatMessages(messages).filter((msg) =>
        msg &&
        (msg.role === 'user' || msg.role === 'assistant') &&
        typeof msg.content === 'string'
      ));
      chatSessionsByAccount[accountId] = session.messages.length ? [session] : [];
      if (session.messages.length) activeChatSessionIds[accountId] = session.id;
    }
    saveChatSessionStore();
  } catch {}
}

function getChatSessionById(accountId, sessionId) {
  return getChatSessions(accountId).find((session) => session.id === sessionId) || null;
}

function ensureActiveChatSession(accountId) {
  if (!accountId) return null;
  const sessions = getChatSessions(accountId, true);
  const preferredId = activeChatSessionIds[accountId];
  let session = preferredId ? getChatSessionById(accountId, preferredId) : null;
  if (!session && sessions.length) {
    session = sessions.slice().sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))[0];
  }
  if (!session) {
    session = createChatSession();
    sessions.unshift(session);
  }
  activeChatSessionIds[accountId] = session.id;
  activeChatSessionId = session.id;
  saveChatSessionStore();
  return session;
}

function persistActiveChatSession() {
  if (!chatAccountId) return;
  const session = ensureActiveChatSession(chatAccountId);
  if (!session) return;
  session.messages = cloneChatMessages(chatHistory);
  session.updatedAt = new Date().toISOString();
  session.title = makeChatSessionTitle(session.messages, session.createdAt);
  activeChatSessionIds[chatAccountId] = session.id;
  activeChatSessionId = session.id;
  saveChatSessionStore();
  renderChatSessionList();
}

function setChatAccount(accountId) {
  chatAccountId = accountId;
  const session = accountId ? ensureActiveChatSession(accountId) : null;
  activeChatSessionId = session?.id || '';
  chatHistory = session ? cloneChatMessages(session.messages || []) : [];
  renderChatMessages();
  updateChatAccountDisplay();
  renderChatSessionList();
  if (document.getElementById('toolsPanel')?.classList.contains('open')) {
    toolsData = [];
    fetchTools();
  }
}

function saveDataSets() {
  try { localStorage.setItem(CHAT_DATASET_KEY, JSON.stringify(dataSets)); } catch {}
}

function restoreDataSets() {
  try {
    const saved = localStorage.getItem(CHAT_DATASET_KEY);
    if (!saved) return;
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return;
    dataSets = parsed.filter((item) =>
      item &&
      typeof item.id === 'string' &&
      typeof item.type === 'string' &&
      typeof item.title === 'string' &&
      Array.isArray(item.columns) &&
      Array.isArray(item.rows)
    );
    if (dataSets.length && !activeDataSetId) activeDataSetId = dataSets[0].id;
  } catch {}
}

async function refreshAccounts() {
  const r = await fetch('/accounts');
  const d = await r.json();
  accountsCache = Array.isArray(d.data) ? d.data : [];
  const list  = document.getElementById('accountList');
  const sels  = [document.getElementById('selectedAccount'),
                 document.getElementById('listenerAccount'),
                 document.getElementById('manageAccount'),
                 document.getElementById('messageAccount'),
                 document.getElementById('phase1ApplyAccount'),
                 document.getElementById('phase1LeadAccount'),
                 document.getElementById('phase1GroupAccount'),
                 document.getElementById('phase1NewActionAccount'),
                 document.getElementById('phase1QueueAccountFilter')];

  sels.filter(Boolean).forEach(sel => {
    const cur = sel.value;
    sel.innerHTML = '<option value="">-- Chọn tài khoản --</option>' + accountsCache.map((a) =>
      '<option value="' + escHtml(a.accountId) + '"' + (a.accountId === cur ? ' selected' : '') + '>' +
        escHtml(getAccountOptionLabel(a)) + '</option>'
    ).join('');
  });

  if (accountsCache.length === 1) {
    const autoId = accountsCache[0].accountId;
    syncAccountSelectors(autoId);
  }

  const preferredAccount = getActiveAccounts()[0] || accountsCache[0];
  if (!accountsCache.length) {
    setChatAccount('');
  } else if (!chatAccountId || !accountsCache.some(a => a.accountId === chatAccountId)) {
    setChatAccount(preferredAccount.accountId);
  } else {
    updateChatAccountDisplay();
  }
  renderHistory();
  if (manageData) renderManageOverview();
  renderManageAccountsBoard();
  renderPhase1AccountOptions();
  if (!document.getElementById('panel-messages')?.classList.contains('hidden')) {
    renderChatInboxAccounts();
    renderChatListenerAccounts();
    refreshChatInbox();
  }

  if (!accountsCache.length) {
    list.innerHTML = '<p class="text-xs text-gray-500 p-2">Chưa có tài khoản nào.</p>';
    return;
  }
  const selectedSidebarAccountId = document.getElementById('selectedAccount')?.value || '';
  list.innerHTML = accountsCache.map(a => {
    const active = isAccountActive(a);
    const accountId = escHtml(a.accountId);
    const primary = escHtml(getAccountPrimaryLabel(a));
    const secondary = getAccountSecondaryLabel(a);
    const statusText = getAccountStatusText(a);
    return \`
    <div data-account-id="\${accountId}" aria-current="\${selectedSidebarAccountId === a.accountId ? 'true' : 'false'}"
         class="account-card \${active ? '' : 'offline-account-card '}\${selectedSidebarAccountId === a.accountId ? 'selected-account-card ' : ''}flex items-center justify-between p-2 rounded hover:bg-gray-800 cursor-pointer group"
         onclick="selectAccount('\${accountId}')">
      <div class="min-w-0">
        <p class="text-sm font-medium text-white truncate">\${primary}</p>
        \${secondary ? \`<p class="text-xs text-gray-500 truncate">\${escHtml(secondary)}</p>\` : ''}
        <p class="account-status-line">
          <span class="account-status-dot \${active ? '' : 'offline'}"></span>
          <span class="account-status-text truncate">\${escHtml(statusText)}</span>
        </p>
        \${a.proxyUrl ? \`<p class="account-proxy-line text-xs text-indigo-400 truncate mono">\${escHtml(a.proxyUrl)}</p>\` : ''}
      </div>
      <div class="ml-2 flex shrink-0 items-center gap-2">
        \${active ? '' : \`<button onclick="event.stopPropagation();openManageQrRelogin('\${accountId}')" class="account-relogin-button">Quét QR</button>\`}
        <button onclick="event.stopPropagation();deleteAccount('\${accountId}')"
          class="text-xs text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 shrink-0">Xóa</button>
      </div>
    </div>
  \`;
  }).join('');
  renderSidebarAccountSelection();
  renderAccountContextBar();

  if (!document.getElementById('panel-manage')?.classList.contains('hidden')) {
    refreshManageAccountsOverview();
  }
}

function selectAccount(id) {
  syncAccountSelectors(id);
}

async function deleteAccount(id) {
  if (!confirm('Xóa tài khoản ' + id + '?')) return;
  await fetch('/accounts/' + id, { method: 'DELETE' });
  await refreshAccounts();
  await refreshManageAccountsOverview();
  if (manageData?.session?.accountId === id) {
    manageData = null;
    renderManageOverview();
  }
}

// ── Account Manager ───────────────────────────────────────
// ── Message Management ───────────────────────────────────────────────────────
function getMessageAccountId() {
  return document.getElementById('messageAccount')?.value || document.getElementById('selectedAccount')?.value || '';
}

function setMessageStatus(message, cls = 'text-gray-500') {
  const el = document.getElementById('messageStatusBar');
  if (!el) return;
  el.textContent = message;
  el.className = 'text-xs ' + cls;
}

function messageNum(value) {
  return Number(value || 0).toLocaleString('vi-VN');
}

function messageBadge(label, cls = 'border-gray-700 text-gray-300 bg-gray-950') {
  return '<span class="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] ' + cls + '">' +
    escHtml(label) + '</span>';
}

function messageTypeLabel(type) {
  return type === 'group' ? 'Nhóm' : 'DM';
}

function messageDirectionLabel(direction) {
  return direction === 'outbound' ? 'Đi' : 'Đến';
}

function messageRunStatusBadge(status) {
  // Dùng chung hệ badge 5 màu với toàn console.
  const map = {
    success: ['Thành công', 'ok'],
    partial: ['Một phần', 'warn'],
    failed: ['Lỗi', 'error'],
    running: ['Đang chạy', 'running'],
  };
  const item = map[status] || [status || 'Không rõ', 'idle'];
  return '<span class="zc-badge zc-badge--' + item[1] + '">' + escHtml(item[0]) + '</span>';
}

function messageStatCard(label, value, hint = '') {
  return '<div class="rounded-xl border border-gray-800 bg-gray-900 p-4">' +
    '<div class="text-[11px] uppercase tracking-[0.12em] text-gray-500">' + escHtml(label) + '</div>' +
    '<div class="mt-2 text-xl font-semibold text-white">' + escHtml(value) + '</div>' +
    '<div class="mt-1 text-xs text-gray-500">' + escHtml(hint || '') + '</div>' +
  '</div>';
}

function renderMessageStats() {
  const el = document.getElementById('messageStats');
  if (!el) return;

  if (!messageStats) {
    el.innerHTML = [
      ['Tin hiển thị', '—', ''],
      ['Hội thoại', '—', ''],
      ['Tin đến', '—', ''],
      ['Tin đi', '—', ''],
      ['Đồng bộ gần nhất', '—', ''],
    ].map(([label, value, hint]) => messageStatCard(label, value, hint)).join('');
    return;
  }

  el.innerHTML = [
    ['Tin hiển thị', messageNum(messageStats.visible), messageStats.hidden ? (messageNum(messageStats.hidden) + ' đã ẩn') : 'Không có tin ẩn'],
    ['Hội thoại', messageNum(messageStats.threads), messageNum(messageStats.groups) + ' nhóm · ' + messageNum(messageStats.users) + ' DM'],
    ['Tin đến', messageNum(messageStats.inbound), 'Khách hoặc thành viên gửi vào'],
    ['Tin đi', messageNum(messageStats.outbound), 'Tài khoản đã gửi'],
    ['Đồng bộ gần nhất', formatDateTime(messageStats.lastSyncedAt), messageStats.lastRun ? ('Run: ' + messageStats.lastRun.status) : 'Chưa có run'],
  ].map(([label, value, hint]) => messageStatCard(label, value, hint)).join('');
}

function renderMessageList() {
  const el = document.getElementById('messageList');
  const meta = document.getElementById('messageListMeta');
  if (!el) return;

  const items = Array.isArray(messageData.items) ? messageData.items : [];
  if (meta) {
    meta.textContent = 'Hiển thị ' + messageNum(items.length) + ' / ' + messageNum(messageData.total) + ' tin phù hợp.';
  }

  if (!getMessageAccountId()) {
    el.innerHTML = '<div class="p-8 text-sm text-gray-500">Chọn tài khoản để xem tin nhắn đã đồng bộ.</div>';
    return;
  }

  if (!items.length) {
    el.innerHTML = '<div class="p-8 text-sm text-gray-500">' +
      'Chưa có tin nhắn phù hợp. Hãy chạy đồng bộ nhóm hoặc bật listener để lưu tin nhắn mới.' +
    '</div>';
    return;
  }

  el.innerHTML = items.map((message) => {
    const isOutbound = message.direction === 'outbound';
    const body = message.message_text || '[' + (message.message_type || message.content_kind || 'nội dung không phải text') + ']';
    const tags = Array.isArray(message.tags) && message.tags.length
      ? '<div class="mt-2 flex flex-wrap gap-1">' + message.tags.map((tag) => messageBadge(tag)).join('') + '</div>'
      : '';
    const note = message.note
      ? '<div class="mt-2 rounded-lg border border-amber-900/60 bg-amber-950/20 px-3 py-2 text-xs text-amber-200">' + escHtml(message.note) + '</div>'
      : '';

    return '<article class="p-4 hover:bg-gray-800/35 transition-colors ' + (message.hidden ? 'opacity-60' : '') + '">' +
      '<div class="flex items-start gap-3">' +
        '<div class="mt-1 h-9 w-9 shrink-0 rounded-full border ' +
          (isOutbound ? 'border-indigo-800 bg-indigo-950/50 text-indigo-200' : 'border-emerald-800 bg-emerald-950/40 text-emerald-200') +
          ' flex items-center justify-center text-xs font-semibold">' + (isOutbound ? 'Đi' : 'Đến') + '</div>' +
        '<div class="min-w-0 flex-1">' +
          '<div class="flex items-center gap-2 flex-wrap">' +
            '<span class="text-sm font-semibold text-white">' + escHtml(message.sender_name || message.sender_id || 'Không rõ người gửi') + '</span>' +
            messageBadge(messageTypeLabel(message.thread_type), message.thread_type === 'group'
              ? 'border-cyan-900 text-cyan-300 bg-cyan-950/30'
              : 'border-violet-900 text-violet-300 bg-violet-950/30') +
            messageBadge(messageDirectionLabel(message.direction), isOutbound
              ? 'border-indigo-900 text-indigo-300 bg-indigo-950/30'
              : 'border-emerald-900 text-emerald-300 bg-emerald-950/30') +
            (message.pinned ? messageBadge('Đã ghim', 'border-amber-900 text-amber-300 bg-amber-950/30') : '') +
            (message.hidden ? messageBadge('Đã ẩn', 'border-gray-700 text-gray-400 bg-gray-950') : '') +
          '</div>' +
          '<div class="mt-1 text-xs text-gray-500 mono truncate">Thread ' + escHtml(message.thread_id || '') +
            (message.msg_id ? ' · msg ' + escHtml(message.msg_id) : '') + '</div>' +
          '<p class="mt-2 text-sm leading-relaxed text-gray-200 whitespace-pre-wrap">' + escHtml(body) + '</p>' +
          tags + note +
          '<div class="mt-3 flex items-center gap-2 flex-wrap text-xs">' +
            '<span class="text-gray-500">' + escHtml(formatDateTime(message.sent_at || message.synced_at)) + '</span>' +
            '<button onclick="toggleMessagePinned(&quot;' + escHtml(message.message_id) + '&quot;)" class="text-gray-400 hover:text-white border border-gray-800 rounded px-2 py-1">' + (message.pinned ? 'Bỏ ghim' : 'Ghim') + '</button>' +
            '<button onclick="editMessageNote(&quot;' + escHtml(message.message_id) + '&quot;)" class="text-gray-400 hover:text-white border border-gray-800 rounded px-2 py-1">Ghi chú</button>' +
            '<button onclick="copyMessageThread(&quot;' + escHtml(message.thread_id) + '&quot;)" class="text-gray-400 hover:text-white border border-gray-800 rounded px-2 py-1">Lọc thread</button>' +
            '<button onclick="hideMessage(&quot;' + escHtml(message.message_id) + '&quot;)" class="text-red-300 hover:text-white border border-red-900 rounded px-2 py-1">Ẩn</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }).join('');
}

function renderMessageRuns() {
  const el = document.getElementById('messageRuns');
  if (!el) return;
  if (!getMessageAccountId()) {
    el.innerHTML = '<div class="p-4 text-xs text-gray-500">Chọn tài khoản để xem lịch sử đồng bộ.</div>';
    return;
  }
  if (!messageRuns.length) {
    el.innerHTML = '<div class="p-4 text-xs text-gray-500">Chưa có lần đồng bộ nào.</div>';
    return;
  }

  el.innerHTML = messageRuns.map((run) => {
    const isRecent = run.mode === 'recent';
    const recentCounts = run.recent_counts || {};
    const recentTotal = (recentCounts.msgs || 0) + (recentCounts.groupMsgs || 0) + (recentCounts.pageMsgs || 0);
    const errors = Array.isArray(run.errors) && run.errors.length
      ? '<div class="mt-2 space-y-1">' + run.errors.slice(0, 3).map((err) =>
          '<div class="text-xs text-red-300">' + escHtml((err.thread_id ? err.thread_id + ': ' : '') + err.message) + '</div>'
        ).join('') + '</div>'
      : '';
    const metricOneLabel = isRecent ? 'API trả' : 'Quét';
    const metricOneValue = isRecent ? recentTotal : run.scanned_threads;
    const metricThreeLabel = isRecent ? 'Clear' : 'Trùng';
    const metricThreeValue = isRecent ? (recentCounts.clearUnreads || 0) : run.duplicates;
    return '<div class="p-4">' +
      '<div class="flex items-start justify-between gap-3">' +
        '<div class="min-w-0">' +
          '<div class="text-sm font-semibold text-white">' + escHtml(run.mode || 'sync') + '</div>' +
          '<div class="text-xs text-gray-500 mt-1">' + escHtml(formatDateTime(run.started_at)) + '</div>' +
        '</div>' +
        messageRunStatusBadge(run.status) +
      '</div>' +
      '<div class="mt-3 grid grid-cols-3 gap-2 text-xs">' +
        '<div class="rounded-lg bg-gray-950 border border-gray-800 px-2 py-1.5"><div class="text-gray-500">' + metricOneLabel + '</div><div class="text-white">' + messageNum(metricOneValue) + '</div></div>' +
        '<div class="rounded-lg bg-gray-950 border border-gray-800 px-2 py-1.5"><div class="text-gray-500">Mới</div><div class="text-emerald-300">' + messageNum(run.inserted) + '</div></div>' +
        '<div class="rounded-lg bg-gray-950 border border-gray-800 px-2 py-1.5"><div class="text-gray-500">' + metricThreeLabel + '</div><div class="text-gray-300">' + messageNum(metricThreeValue) + '</div></div>' +
      '</div>' +
      errors +
    '</div>';
  }).join('');
}

function updateMessageSyncForm() {
  const mode = document.getElementById('messageSyncMode')?.value || 'groups';
  const threadId = document.getElementById('messageSyncThreadId');
  const threadType = document.getElementById('messageSyncThreadType');
  if (threadId) threadId.disabled = mode !== 'thread';
  if (threadType) threadType.disabled = mode !== 'thread';
}

function buildMessageQuery() {
  const params = new URLSearchParams();
  const search = document.getElementById('messageSearch')?.value.trim();
  const threadId = document.getElementById('messageThreadFilter')?.value.trim();
  const threadType = document.getElementById('messageTypeFilter')?.value;
  const direction = document.getElementById('messageDirectionFilter')?.value;
  if (search) params.set('q', search);
  if (threadId) params.set('threadId', threadId);
  if (threadType) params.set('threadType', threadType);
  if (direction) params.set('direction', direction);
  if (document.getElementById('messageIncludeHidden')?.checked) params.set('includeHidden', 'true');
  params.set('limit', '100');
  return params.toString();
}

async function refreshMessageRuns() {
  const accountId = getMessageAccountId();
  if (!accountId) {
    messageRuns = [];
    renderMessageRuns();
    return;
  }
  try {
    const r = await fetch('/messages/' + encodeURIComponent(accountId) + '/sync-runs?limit=30');
    const d = await r.json();
    messageRuns = d.ok && Array.isArray(d.data) ? d.data : [];
  } catch {
    messageRuns = [];
  }
  renderMessageRuns();
}

async function refreshMessages() {
  const accountId = getMessageAccountId();
  updateMessageSyncForm();
  if (!accountId) {
    messageStats = null;
    messageData = { items: [], total: 0, limit: 100, offset: 0 };
    messageRuns = [];
    renderMessageStats();
    renderMessageList();
    renderMessageRuns();
    setMessageStatus('Chọn tài khoản để xem và đồng bộ tin nhắn.');
    return;
  }

  setMessageStatus('Đang tải tin nhắn...', 'text-cyan-400');
  try {
    const query = buildMessageQuery();
    const [statsRes, listRes, runsRes] = await Promise.all([
      fetch('/messages/' + encodeURIComponent(accountId) + '/stats'),
      fetch('/messages/' + encodeURIComponent(accountId) + (query ? '?' + query : '')),
      fetch('/messages/' + encodeURIComponent(accountId) + '/sync-runs?limit=30'),
    ]);
    const [statsJson, listJson, runsJson] = await Promise.all([statsRes.json(), listRes.json(), runsRes.json()]);
    if (!listRes.ok || !listJson.ok) throw new Error(listJson.error || 'Không tải được tin nhắn');
    messageStats = statsJson.ok ? statsJson.data : null;
    messageData = listJson.data || { items: [], total: 0, limit: 100, offset: 0 };
    messageRuns = runsJson.ok && Array.isArray(runsJson.data) ? runsJson.data : [];
    renderMessageStats();
    renderMessageList();
    renderMessageRuns();
    setMessageStatus('Đã tải ' + messageNum(messageData.total) + ' tin nhắn phù hợp.', 'text-emerald-400');
  } catch (e) {
    renderMessageStats();
    renderMessageList();
    setMessageStatus('Tải tin nhắn lỗi: ' + e.message, 'text-red-400');
  }
}

function debouncedRefreshMessages() {
  clearTimeout(messageRefreshTimer);
  messageRefreshTimer = setTimeout(refreshMessages, 250);
}

async function syncMessages() {
  const accountId = getMessageAccountId();
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }

  const mode = document.getElementById('messageSyncMode')?.value || 'groups';
  const body = {
    mode,
    threadId: document.getElementById('messageSyncThreadId')?.value.trim() || undefined,
    threadType: document.getElementById('messageSyncThreadType')?.value || 'group',
    limitPerThread: Number(document.getElementById('messageSyncLimit')?.value || 50),
    maxThreads: Number(document.getElementById('messageSyncMaxThreads')?.value || 25),
  };
  if (mode === 'thread' && !body.threadId) {
    alert('Nhập Thread ID trước khi đồng bộ một hội thoại.');
    return;
  }

  const btn = document.getElementById('messageSyncBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Đang đồng bộ...'; }
  setMessageStatus('Đang đồng bộ tin nhắn. Tác vụ nhiều nhóm có thể mất một lúc...', 'text-cyan-400');
  try {
    const r = await fetch('/messages/' + encodeURIComponent(accountId) + '/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const d = await r.json();
    if (!r.ok || !d.ok) throw new Error(d.error || d.data?.run?.errors?.[0]?.message || 'Đồng bộ thất bại');
    const run = d.data?.run || {};
    setMessageStatus('Đồng bộ xong: mới ' + messageNum(run.inserted) + ', cập nhật ' +
      messageNum(run.updated) + ', trùng ' + messageNum(run.duplicates) + '.', 'text-emerald-400');
  } catch (e) {
    setMessageStatus('Đồng bộ lỗi: ' + e.message, 'text-red-400');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Đồng bộ'; }
    await refreshMessages();
  }
}

async function syncRecentMessages() {
  const accountId = getMessageAccountId();
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }
  if (!isAccountActive(getAccountById(accountId))) {
    setMessageStatus('Tài khoản đang offline. Quét QR lại trước khi đồng bộ hội thoại.', 'text-red-400');
    return;
  }

  const btn = document.getElementById('messageRecentSyncBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Đang đưa vào queue...'; }
  setMessageStatus('Đang đưa đồng bộ hội thoại vào hàng đợi nền...', 'text-cyan-400');

  try {
    await enqueueRecentMessageSyncForAccounts([accountId], accountId);
  } catch (e) {
    setMessageStatus('Enqueue đồng bộ hội thoại lỗi: ' + e.message, 'text-red-400');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Hội thoại'; }
  }
}

function findRenderedMessage(messageId) {
  return (messageData.items || []).find((message) => message.message_id === messageId) || null;
}

async function patchMessage(messageId, patch) {
  const accountId = getMessageAccountId();
  if (!accountId) return;
  const r = await fetch('/messages/' + encodeURIComponent(accountId) + '/' + encodeURIComponent(messageId), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  const d = await r.json();
  if (!r.ok || !d.ok) throw new Error(d.error || 'Không cập nhật được tin nhắn');
  await refreshMessages();
}

async function toggleMessagePinned(messageId) {
  const message = findRenderedMessage(messageId);
  if (!message) return;
  try {
    await patchMessage(messageId, { pinned: !message.pinned });
  } catch (e) {
    setMessageStatus('Cập nhật ghim lỗi: ' + e.message, 'text-red-400');
  }
}

async function editMessageNote(messageId) {
  const message = findRenderedMessage(messageId);
  if (!message) return;
  const note = prompt('Ghi chú cho tin nhắn này:', message.note || '');
  if (note === null) return;
  try {
    await patchMessage(messageId, { note: note.trim() || undefined });
  } catch (e) {
    setMessageStatus('Lưu ghi chú lỗi: ' + e.message, 'text-red-400');
  }
}

async function hideMessage(messageId) {
  const accountId = getMessageAccountId();
  if (!accountId) return;
  if (!confirm('Ẩn tin nhắn này khỏi danh sách chính?')) return;
  try {
    const r = await fetch('/messages/' + encodeURIComponent(accountId) + '/' + encodeURIComponent(messageId), {
      method: 'DELETE',
    });
    const d = await r.json();
    if (!r.ok || !d.ok) throw new Error(d.error || 'Không ẩn được tin nhắn');
    await refreshMessages();
  } catch (e) {
    setMessageStatus('Ẩn tin nhắn lỗi: ' + e.message, 'text-red-400');
  }
}

function copyMessageThread(threadId) {
  const input = document.getElementById('messageThreadFilter');
  if (input) input.value = threadId || '';
  refreshMessages();
}

function formatDateTime(iso) {
  if (!iso) return 'Chưa có';
  try { return new Date(iso).toLocaleString('vi-VN'); } catch { return iso; }
}

function getCookieCount(cookie) {
  if (Array.isArray(cookie)) return cookie.length;
  if (cookie && Array.isArray(cookie.cookies)) return cookie.cookies.length;
  return 0;
}

async function copyElementValue(id, label = 'Nội dung') {
  const el = document.getElementById(id);
  if (!el) return;
  const value = 'value' in el ? el.value : (el.textContent || '');
  try {
    await navigator.clipboard.writeText(value || '');
    setManageStatusBar('Đã sao chép ' + label + '.', 'text-emerald-400');
  } catch {
    setManageStatusBar('Không thể sao chép ' + label + '.', 'text-red-400');
  }
}

function setManageStatusBar(msg, cls = 'text-gray-500') {
  const el = document.getElementById('manageStatusBar');
  el.textContent = msg;
  el.className = 'shrink-0 px-4 py-2 text-xs border-b border-gray-800 bg-gray-950 ' + cls;
}

function setManageButtonsDisabled(disabled) {
  ['manageStatusBtn', 'manageFriendsBtn', 'manageGroupsBtn', 'manageAllBtn', 'manageBotBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.disabled = disabled;
  });
}

function setManageLiveActionsEnabled(enabled) {
  ['manageStatusBtn', 'manageFriendsBtn', 'manageGroupsBtn', 'manageAllBtn', 'manageBotBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.disabled = !enabled;
  });
}

async function refreshManageAccountsOverview() {
  try {
    const r = await fetch('/ui/accounts/manage');
    const d = await r.json();
    manageAccountsOverview = d.ok ? (d.data?.accounts || []) : [];
    renderManageAccountsBoard();
    seedManageProxySelect(d.ok ? (d.data?.proxies || []) : []);
  } catch {
    manageAccountsOverview = [];
    renderManageAccountsBoard();
  }
}

function renderManageAccountsBoard() {
  const el = document.getElementById('manageAccountsBoard');
  if (!el) return;

  if (!manageAccountsOverview.length) {
    el.innerHTML = '<div class="text-sm text-gray-500">Chưa có tài khoản nào. Đăng nhập bằng cookie hoặc quét QR để bắt đầu.</div>';
    return;
  }

  el.innerHTML = '<div class="flex gap-3 min-w-max">' + manageAccountsOverview.map((item) => {
    const isSelected = document.getElementById('manageAccount')?.value === item.accountId;
    const active = isAccountActive(item);
    const condition = !active
      ? { label: 'Cần QR lại', cls: 'text-red-300 border-red-900 bg-red-950/30' }
      : item.accountCondition?.ok === true
      ? { label: 'Ổn định', cls: 'text-emerald-300 border-emerald-900 bg-emerald-950/30' }
      : item.accountCondition?.message === 'Chưa kiểm tra'
        ? { label: 'Chưa kiểm tra', cls: 'text-gray-300 border-gray-800 bg-gray-950/40' }
        : { label: 'Cần kiểm tra', cls: 'text-red-300 border-red-900 bg-red-950/30' };
    const zaloMcp = item.connectionStatus?.zaloToolCount > 0
      ? { label: 'Zalo MCP ' + item.connectionStatus.zaloToolCount, cls: 'text-cyan-300 border-cyan-900 bg-cyan-950/30' }
      : { label: 'Zalo MCP 0', cls: 'text-gray-400 border-gray-800 bg-gray-950/40' };
    const payosMcp = item.connectionStatus?.payos
      ? { label: 'PayOS MCP ' + (item.connectionStatus.payosToolCount || 0), cls: 'text-emerald-300 border-emerald-900 bg-emerald-950/30' }
      : { label: 'PayOS MCP 0', cls: 'text-gray-400 border-gray-800 bg-gray-950/40' };
    const connection = active ? 'Zalo hoạt động' : 'Chưa đăng nhập - quét QR lại để khôi phục';
    const bot = item.bot?.running
      ? ('Bot đang chạy • ' + (item.bot.processedMessages || 0) + ' phản hồi')
      : active ? 'Bot đang tắt' : 'Bot tạm dừng khi tài khoản offline';

    return \`
      <div class="w-[320px] shrink-0 rounded-xl border \${isSelected ? 'border-indigo-600 bg-indigo-950/20' : active ? 'border-gray-800 bg-gray-900' : 'border-red-900/60 bg-red-950/10'} p-4">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="text-base font-semibold text-white truncate">\${escHtml(item.displayName || item.ownId || item.accountId)}</div>
            <div class="text-xs text-gray-500 mono truncate mt-1">\${escHtml(item.ownId || item.accountId)}</div>
            <div class="text-xs text-indigo-300 truncate mt-1">\${escHtml(item.proxyUrl || 'Không dùng proxy')}</div>
            <div class="text-xs text-gray-500 truncate mt-1 mono">\${escHtml(item.ip || 'IP chưa rõ')}</div>
            <div class="mt-2 text-[11px] \${active ? 'text-emerald-300' : 'text-red-300'}">\${escHtml(active ? 'Online' : 'Offline - vẫn giữ IMEI/client đã lưu')}</div>
          </div>
          <span class="shrink-0 rounded-full border px-2 py-1 text-[11px] \${condition.cls}">\${condition.label}</span>
        </div>
        <div class="grid grid-cols-2 gap-2 mt-4">
          <div class="rounded-lg border border-gray-800 bg-gray-950 px-3 py-2">
            <div class="text-[11px] uppercase tracking-[0.1em] text-gray-500">Bạn bè</div>
            <div class="text-lg font-semibold text-indigo-300 mt-1">\${item.friendsTotal ?? 0}</div>
          </div>
          <div class="rounded-lg border border-gray-800 bg-gray-950 px-3 py-2">
            <div class="text-[11px] uppercase tracking-[0.1em] text-gray-500">Nhóm</div>
            <div class="text-lg font-semibold text-amber-300 mt-1">\${item.groupsTotal ?? 0}</div>
          </div>
        </div>
        <div class="mt-3 text-xs text-gray-400">\${escHtml(connection)}</div>
        <div class="mt-2 flex flex-wrap gap-2">
          <span class="rounded-full border px-2 py-1 text-[11px] \${zaloMcp.cls}">\${escHtml(zaloMcp.label)}</span>
          <span class="rounded-full border px-2 py-1 text-[11px] \${payosMcp.cls}">\${escHtml(payosMcp.label)}</span>
        </div>
        <div class="mt-1 text-xs \${item.bot?.running ? 'text-emerald-300' : 'text-gray-500'}">\${escHtml(item.bot?.lastError ? ('Bot lỗi: ' + item.bot.lastError) : bot)}</div>
        <div class="mt-1 text-xs text-gray-500">\${escHtml(item.accountCondition?.message || 'Chưa kiểm tra')} • \${escHtml(formatDateTime(item.accountCondition?.checkedAt || item.loginAt))}</div>
        <div class="mt-4 flex flex-wrap gap-2">
          <button onclick="focusManageAccount('\${escHtml(item.accountId)}')" class="text-xs px-3 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Xem</button>
          <button onclick="openManageQrRelogin('\${escHtml(item.accountId)}')" class="text-xs px-3 py-1.5 rounded border border-sky-700 text-sky-300 hover:text-white hover:border-sky-500">Quét QR lại</button>
          <button onclick="openManageProxyPanel(false, '\${escHtml(item.accountId)}')" class="text-xs px-3 py-1.5 rounded border border-violet-700 text-violet-300 hover:text-white hover:border-violet-500 disabled:opacity-50 disabled:cursor-not-allowed" \${active ? '' : 'disabled'}>Đổi proxy</button>
          <button onclick="toggleManagedBot('\${escHtml(item.accountId)}', \${item.bot?.running ? 'false' : 'true'})" class="text-xs px-3 py-1.5 rounded border disabled:opacity-50 disabled:cursor-not-allowed \${item.bot?.running ? 'border-red-700 text-red-300 hover:text-white hover:border-red-500' : 'border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500'}" \${active ? '' : 'disabled'}>\${item.bot?.running ? 'Dừng bot' : 'Bật bot'}</button>
        </div>
      </div>
    \`;
  }).join('') + '</div>';
}

function focusManageAccount(accountId) {
  syncAccountSelectors(accountId);
  loadAccountManager();
  renderManageAccountsBoard();
}

async function toggleManagedBot(accountId = '', forceStart = undefined) {
  const targetAccountId = accountId || document.getElementById('manageAccount').value;
  if (!targetAccountId) { alert('Chọn tài khoản trước.'); return; }
  const targetAccount = getAccountById(targetAccountId) || manageAccountsOverview.find(item => item.accountId === targetAccountId);
  if (!isAccountActive(targetAccount)) {
    setManageStatusBar('Tài khoản đang offline. Quét QR lại trước khi bật bot.', 'text-red-400');
    return;
  }

  const currentBot = (accountId && manageData?.session?.accountId !== targetAccountId)
    ? manageAccountsOverview.find(item => item.accountId === targetAccountId)?.bot
    : manageData?.bot;
  const shouldStart = forceStart === undefined ? !currentBot?.running : !!forceStart;

  setManageStatusBar((shouldStart ? 'Đang bật' : 'Đang dừng') + ' bot cho ' + targetAccountId + '...', 'text-cyan-400');
  try {
    const r = await fetch('/ui/accounts/manage/' + encodeURIComponent(targetAccountId) + '/bot/' + (shouldStart ? 'start' : 'stop'), {
      method: 'POST',
    });
    const d = await r.json();
    if (!r.ok || !d.ok) throw new Error(d.error || 'Không cập nhật được bot');
    await refreshAccounts();
    await refreshManageAccountsOverview();
    if (document.getElementById('manageAccount').value === targetAccountId) {
      await loadAccountManager();
    }
    setManageStatusBar((shouldStart ? 'Đã bật' : 'Đã dừng') + ' bot cho ' + targetAccountId + '.', 'text-emerald-400');
  } catch (e) {
    setManageStatusBar('Cập nhật bot thất bại: ' + e.message, 'text-red-400');
  }
}

async function clearManageBotLogs() {
  const accountId = manageData?.session?.accountId || document.getElementById('manageAccount').value;
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }

  try {
    const r = await fetch('/ui/accounts/manage/' + encodeURIComponent(accountId) + '/bot/logs', {
      method: 'DELETE',
    });
    const d = await r.json();
    if (!r.ok || !d.ok) throw new Error(d.error || 'Không xóa được log bot');
    if (manageData) manageData.botLogs = [];
    renderManageOverview();
    setManageStatusBar('Đã xóa log bot cho ' + accountId + '.', 'text-emerald-400');
  } catch (e) {
    setManageStatusBar('Xóa log bot thất bại: ' + e.message, 'text-red-400');
  }
}

function seedManageProxySelect(proxies) {
  const select = document.getElementById('manageProxySelect');
  if (!select) return;
  const current = select.value;
  select.innerHTML = '<option value="">Không dùng proxy</option>' + proxies.map((p) =>
    \`<option value="\${p.url}">\${escHtml(p.label)} (\${escHtml(p.url)})</option>\`
  ).join('');
  select.value = current;
}

function openManageProxyPanel(resetNew = false, accountId = '') {
  const targetAccountId = accountId || document.getElementById('manageAccount').value;
  if (!targetAccountId) { alert('Chọn tài khoản trước.'); return; }
  if (!isAccountActive(getAccountById(targetAccountId))) {
    setManageStatusBar('Tài khoản đang offline. Dùng Quét QR lại và chọn proxy trong modal QR.', 'text-red-400');
    openManageQrRelogin(targetAccountId);
    return;
  }

  manageProxyTargetAccountId = targetAccountId;
  syncAccountSelectors(targetAccountId);
  document.getElementById('manageProxyPanel').classList.remove('hidden');
  document.getElementById('manageProxyHint').textContent = 'Đang cấu hình proxy cho ' + (getAccountPrimaryLabel(getAccountById(targetAccountId) || { accountId: targetAccountId }));
  const select = document.getElementById('manageProxySelect');
  const account = getAccountById(targetAccountId);
  if (select) select.value = account?.proxyUrl || '';
  if (resetNew) {
    document.getElementById('manageNewProxyId').value = '';
    document.getElementById('manageNewProxyUrl').value = '';
    document.getElementById('manageNewProxyLabel').value = '';
  }
  document.getElementById('manageProxyError').classList.add('hidden');
}

function closeManageProxyPanel() {
  document.getElementById('manageProxyPanel').classList.add('hidden');
  manageProxyTargetAccountId = '';
}

async function saveManagedProxy() {
  const id = document.getElementById('manageNewProxyId').value.trim();
  const url = document.getElementById('manageNewProxyUrl').value.trim();
  const label = document.getElementById('manageNewProxyLabel').value.trim();
  const errEl = document.getElementById('manageProxyError');
  errEl.classList.add('hidden');

  if (!id || !url) {
    errEl.textContent = 'ID và URL proxy là bắt buộc.';
    errEl.classList.remove('hidden');
    return;
  }

  const r = await fetch('/proxies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, url, label: label || id }),
  });
  const d = await r.json();
  if (!d.ok) {
    errEl.textContent = typeof d.error === 'string' ? d.error : JSON.stringify(d.error);
    errEl.classList.remove('hidden');
    return;
  }

  document.getElementById('manageNewProxyId').value = '';
  document.getElementById('manageNewProxyUrl').value = '';
  document.getElementById('manageNewProxyLabel').value = '';
  await refreshProxies();
  await refreshManageAccountsOverview();
  document.getElementById('manageProxySelect').value = d.data.url;
}

async function applyManagedProxy(proxyUrl = undefined) {
  const accountId = manageProxyTargetAccountId || document.getElementById('manageAccount').value;
  const errEl = document.getElementById('manageProxyError');
  errEl.classList.add('hidden');
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }

  const nextProxyUrl = proxyUrl !== undefined ? proxyUrl : (document.getElementById('manageProxySelect').value || undefined);
  setManageStatusBar('Đang cập nhật proxy cho ' + accountId + '...', 'text-cyan-400');

  try {
    const r = await fetch('/ui/accounts/manage/' + encodeURIComponent(accountId) + '/proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ proxyUrl: nextProxyUrl }),
    });
    const d = await r.json();
    if (!r.ok || !d.ok) throw new Error(d.error || 'Đổi proxy thất bại');
    await refreshAccounts();
    await refreshManageAccountsOverview();
    syncAccountSelectors(accountId);
    await loadAccountManager();
    setManageStatusBar('Đã cập nhật proxy cho ' + accountId + '.', 'text-emerald-400');
  } catch (e) {
    errEl.textContent = e.message;
    errEl.classList.remove('hidden');
    setManageStatusBar('Đổi proxy thất bại: ' + e.message, 'text-red-400');
  }
}

function removeManagedProxy() {
  applyManagedProxy('');
}

function startManageQrRelogin() {
  const accountId = document.getElementById('manageAccount').value;
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }
  openManageQrRelogin(accountId);
}

function openManageQrRelogin(accountId) {
  qrReloginAccountId = accountId;
  syncAccountSelectors(accountId);
  openLoginModal({ mode: 'qr-relogin', accountId });
  switchLoginTab('qr');
  document.getElementById('qrContainer').classList.add('hidden');
  document.getElementById('qrStatus').textContent = '';
  document.getElementById('qrImage').src = '';
}

function renderManageBotLogsCard() {
  const botLogsEl = document.getElementById('manageBotLogsCard');
  if (!botLogsEl) return;

  const botLogs = Array.isArray(manageData?.botLogs) ? manageData.botLogs : [];
  botLogsEl.innerHTML = \`
    <div class="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div class="px-4 py-3 border-b border-gray-800 flex items-center gap-3">
        <div>
          <h3 class="text-sm font-semibold text-white">Nhật ký bot</h3>
          <p class="text-xs text-gray-500">Log runtime của bot theo từng tài khoản để quan sát và debug.</p>
        </div>
        <div class="ml-auto flex items-center gap-2">
          <span class="text-xs text-gray-500">\${botLogs.length} dòng</span>
          <button onclick="clearManageBotLogs()" class="text-xs px-3 py-1.5 rounded border border-red-900 text-red-300 hover:text-white hover:border-red-700">Xóa log</button>
        </div>
      </div>
      <div class="max-h-[28rem] overflow-auto divide-y divide-gray-800">
        \${botLogs.length
          ? botLogs.map((log) => {
              const levelCls = log.level === 'error'
                ? 'text-red-300 border-red-900 bg-red-950/30'
                : log.level === 'warn'
                  ? 'text-amber-300 border-amber-900 bg-amber-950/30'
                  : 'text-cyan-300 border-cyan-900 bg-cyan-950/30';
              const meta = log.meta ? JSON.stringify(log.meta, null, 2) : '';
              const location = log.threadId ? ('Luồng: ' + log.threadId + (log.threadType === 1 ? ' • nhóm' : log.threadType === 0 ? ' • người dùng' : '')) : '';
              return \`
                <div class="px-4 py-3">
                  <div class="flex items-start gap-3">
                    <span class="shrink-0 rounded-full border px-2 py-1 text-[11px] \${levelCls}">\${escHtml((log.level || 'info').toUpperCase())}</span>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-sm font-medium text-white">\${escHtml(log.event || 'sự kiện')}</span>
                        <span class="text-xs text-gray-500">\${escHtml(formatDateTime(log.createdAt))}</span>
                      </div>
                      <div class="text-sm text-gray-300 mt-1 whitespace-pre-wrap break-words">\${escHtml(log.message || '')}</div>
                      \${location ? '<div class="text-xs text-gray-500 mt-1 mono">' + escHtml(location) + '</div>' : ''}
                      \${meta ? '<pre class="mt-2 text-xs text-blue-300 bg-gray-950 border border-gray-800 rounded p-2 overflow-auto">' + escHtml(meta) + '</pre>' : ''}
                    </div>
                  </div>
                </div>
              \`;
            }).join('')
          : '<div class="px-4 py-6 text-sm text-gray-500">Chưa có log bot cho tài khoản này.</div>'}
      </div>
    </div>
  \`;
}

function stopManageBotLogsPolling() {
  if (manageBotLogsPollTimer) {
    clearInterval(manageBotLogsPollTimer);
    manageBotLogsPollTimer = null;
  }
}

function startManageBotLogsPolling() {
  stopManageBotLogsPolling();
  manageBotLogsPollTimer = setInterval(refreshManageBotLogs, MANAGE_BOT_LOGS_POLL_MS);
}

async function refreshManageBotLogs() {
  const managePanel = document.getElementById('panel-manage');
  const accountSelect = document.getElementById('manageAccount');
  const accountId = accountSelect?.value;
  if (!managePanel || managePanel.classList.contains('hidden') || !accountId) return;
  if (manageData?.session?.active === false) return;
  if (manageData?.session?.accountId && manageData.session.accountId !== accountId) return;

  const requestSeq = ++manageBotLogsRequestSeq;
  try {
    const r = await fetch('/ui/accounts/manage/' + encodeURIComponent(accountId) + '/bot/logs');
    const d = await r.json();
    if (requestSeq !== manageBotLogsRequestSeq) return;
    if (!r.ok || !d.ok || !manageData || manageData?.session?.accountId !== accountId) return;

    manageData.botLogs = Array.isArray(d.data?.botLogs) ? d.data.botLogs : [];
    if (d.data?.bot) manageData.bot = d.data.bot;
    renderManageBotLogsCard();
  } catch {
    // ignore background polling failures
  }
}

function renderManageOverview() {
  const summaryEl = document.getElementById('manageSummary');
  const botLogsEl = document.getElementById('manageBotLogsCard');
  const profileEl = document.getElementById('manageProfileCard');
  const credentialsEl = document.getElementById('manageCredentialsCard');
  const friendsEl = document.getElementById('manageFriendsList');
  const groupsEl = document.getElementById('manageGroupsList');
  const friendsMeta = document.getElementById('manageFriendsMeta');
  const groupsMeta = document.getElementById('manageGroupsMeta');
  const botBtn = document.getElementById('manageBotBtn');

  if (!manageData) {
    summaryEl.innerHTML = '<div class="bg-gray-900 border border-dashed border-gray-800 rounded-xl p-4 text-sm text-gray-500 md:col-span-2 xl:col-span-4">Chọn tài khoản để xem dữ liệu quản lý.</div>';
    botLogsEl.innerHTML = '';
    profileEl.innerHTML = '';
    credentialsEl.innerHTML = '';
    friendsEl.innerHTML = '<div class="p-4 text-sm text-gray-500">Chưa có dữ liệu bạn bè.</div>';
    groupsEl.innerHTML = '<div class="p-4 text-sm text-gray-500">Chưa có dữ liệu nhóm.</div>';
    friendsMeta.textContent = 'Chưa có dữ liệu';
    groupsMeta.textContent = 'Chưa có dữ liệu';
    if (botBtn) {
      botBtn.textContent = 'Bật bot';
      botBtn.className = 'text-xs px-3 py-1.5 rounded border border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500';
    }
    setManageLiveActionsEnabled(false);
    renderManageAccountsBoard();
    return;
  }

  const session = manageData.session || {};
  const active = isAccountActive(session);
  const snapshot = manageData.snapshot || {};
  const credentials = manageData.credentials || {};
  const lastStatus = snapshot.lastStatus;
  const mcp = manageData.mcp || { connected: false, toolCount: 0, zaloToolCount: 0, payosConnected: false, payosToolCount: 0 };
  const bot = manageData.bot || null;
  const botLogs = Array.isArray(manageData.botLogs) ? manageData.botLogs : [];
  const profile = snapshot.profile;
  const friends = snapshot.friends;
  const groups = snapshot.groups;
  const cookieText = JSON.stringify(credentials.cookie || [], null, 2);
  const cookieCount = getCookieCount(credentials.cookie);
  const currentIp = credentials.ip || session.ip || 'Chưa xác định';
  const selectedAccountLabel = profile?.displayName || profile?.zaloName || session.displayName || session.ownId || session.accountId || '—';
  const connectionLabel = active ? 'Zalo' : 'Cần quét QR';
  const connectionMeta = active
    ? 'Zalo listener và bot chạy độc lập với từng MCP connector.'
    : 'Đang giữ IMEI/client cũ theo tài khoản này để đăng nhập lại không bị trôi thiết bị.';
  const zaloMcpLabel = (mcp.zaloToolCount || 0) > 0 ? 'Đã kết nối' : 'Chưa kết nối';
  const zaloMcpMeta = (mcp.zaloToolCount || 0) > 0
    ? ('Có ' + mcp.zaloToolCount + ' công cụ Zalo khả dụng cho tài khoản này')
    : 'Chưa mở Zalo MCP cho tài khoản này';
  const payosMcpLabel = mcp.payosConnected ? 'Đã kết nối' : 'Chưa kết nối';
  const payosMcpMeta = mcp.payosConnected
    ? ('Có ' + (mcp.payosToolCount || 0) + ' công cụ PayOS dùng chung toàn máy chủ')
    : 'PayOS MCP toàn cục chưa sẵn sàng';
  const botLabel = bot?.running ? 'Đang chạy' : 'Đã tắt';
  const botMeta = !active
    ? 'Bot chỉ chạy sau khi tài khoản được quét QR lại'
    : bot?.running
    ? ('Đã trả lời ' + (bot.processedMessages || 0) + ' tin • ' + (bot.lastReplyAt ? formatDateTime(bot.lastReplyAt) : 'Chưa trả lời'))
    : 'Bật bot để tự động trả lời tin nhắn mới';
  const offlineBanner = active ? '' : \`
    <div class="mt-4 rounded-xl border border-red-900/70 bg-red-950/30 px-4 py-3">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="text-sm font-semibold text-red-200">Tài khoản đang offline</div>
          <div class="text-xs text-red-100/80 mt-1">Credential vẫn còn lưu theo accountId này. Bấm quét QR để đăng nhập lại bằng IMEI/client cũ.</div>
        </div>
        <button onclick="openManageQrRelogin('\${escHtml(session.accountId || snapshot.accountId || '')}')"
          class="text-xs px-3 py-2 rounded border border-sky-700 text-sky-200 hover:text-white hover:border-sky-500">Quét QR lại</button>
      </div>
    </div>
  \`;

  if (botBtn) {
    botBtn.textContent = bot?.running ? 'Dừng bot' : 'Bật bot';
    botBtn.className = bot?.running
      ? 'text-xs px-3 py-1.5 rounded border border-red-700 text-red-300 hover:text-white hover:border-red-500'
      : 'text-xs px-3 py-1.5 rounded border border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500';
  }
  setManageLiveActionsEnabled(active);

  summaryEl.innerHTML = [
    {
      title: 'Tài khoản',
      value: selectedAccountLabel,
      meta: 'UID: ' + (profile?.userId || snapshot.ownId || session.ownId || '—'),
      cls: 'text-white',
    },
    {
      title: 'Kết nối',
      value: connectionLabel,
      meta: connectionMeta,
      cls: 'text-cyan-300',
    },
    {
      title: 'Zalo MCP',
      value: zaloMcpLabel,
      meta: zaloMcpMeta,
      cls: (mcp.zaloToolCount || 0) > 0 ? 'text-cyan-300' : 'text-gray-300',
    },
    {
      title: 'PayOS MCP',
      value: payosMcpLabel,
      meta: payosMcpMeta,
      cls: mcp.payosConnected ? 'text-emerald-300' : 'text-gray-300',
    },
    {
      title: 'Bot',
      value: botLabel,
      meta: bot?.lastError ? ('Lỗi: ' + bot.lastError) : botMeta,
      cls: bot?.running ? 'text-emerald-400' : 'text-gray-300',
    },
    {
      title: 'Bạn bè',
      value: friends?.total ?? '—',
      meta: friends ? 'Lần cuối: ' + formatDateTime(friends.syncedAt) : 'Chưa cập nhật',
      cls: 'text-indigo-300',
    },
    {
      title: 'Nhóm',
      value: groups?.total ?? '—',
      meta: groups ? 'Lần cuối: ' + formatDateTime(groups.syncedAt) : 'Chưa cập nhật',
      cls: 'text-amber-300',
    },
    {
      title: 'Tình trạng',
      value: lastStatus ? (lastStatus.ok ? 'Sẵn sàng' : 'Lỗi') : 'Chưa kiểm tra',
      meta: lastStatus ? (lastStatus.message + ' • ' + formatDateTime(lastStatus.checkedAt)) : 'Bấm "Kiểm tra trạng thái"',
      cls: lastStatus ? (lastStatus.ok ? 'text-emerald-400' : 'text-red-400') : 'text-gray-400',
    },
  ].map(card => \`
    <div class="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <div class="text-xs uppercase tracking-[0.12em] text-gray-500 mb-2">\${card.title}</div>
      <div class="text-2xl font-semibold \${card.cls}">\${card.value}</div>
      <div class="text-xs text-gray-500 mt-2">\${card.meta}</div>
    </div>
  \`).join('');
  renderManageBotLogsCard();

  profileEl.innerHTML = \`
    <div class="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <div class="flex items-start gap-4">
        <div class="w-16 h-16 rounded-2xl bg-gray-800 border border-gray-700 overflow-hidden shrink-0">
          \${profile?.avatar ? \`<img src="\${escHtml(profile.avatar)}" alt="" class="w-full h-full object-cover" />\` : '<div class="w-full h-full flex items-center justify-center text-gray-600 text-xl">👤</div>'}
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2 flex-wrap">
            <h3 class="text-lg font-semibold text-white">\${escHtml(profile?.displayName || profile?.zaloName || session.displayName || session.ownId || session.accountId || 'Chưa có tên')}</h3>
            <span class="text-[11px] px-2 py-1 rounded-full border border-gray-700 text-gray-400">UID: \${escHtml(profile?.userId || snapshot.ownId || session.ownId || '—')}</span>
          </div>
          <p class="text-sm text-gray-400 mt-1">\${escHtml(profile?.status || 'Chưa lấy được trạng thái hồ sơ')}</p>
          <div class="mt-3 grid gap-2 md:grid-cols-4">
            <div class="bg-gray-950 border border-gray-800 rounded-lg px-3 py-2">
              <div class="text-[11px] uppercase tracking-[0.1em] text-gray-500">Tên Zalo</div>
              <div class="text-sm text-gray-200 mt-1 truncate">\${escHtml(profile?.zaloName || profile?.displayName || session.displayName || '—')}</div>
            </div>
            <div class="bg-gray-950 border border-gray-800 rounded-lg px-3 py-2">
              <div class="text-[11px] uppercase tracking-[0.1em] text-gray-500">Proxy</div>
              <div class="text-sm text-gray-200 mt-1 truncate">\${escHtml(credentials.proxyUrl || session.proxyUrl || snapshot.proxyUrl || 'Không dùng proxy')}</div>
            </div>
            <div class="bg-gray-950 border border-gray-800 rounded-lg px-3 py-2">
              <div class="text-[11px] uppercase tracking-[0.1em] text-gray-500">IP Public</div>
              <div class="text-sm text-gray-200 mt-1 truncate mono">\${escHtml(currentIp)}</div>
            </div>
            <div class="bg-gray-950 border border-gray-800 rounded-lg px-3 py-2">
              <div class="text-[11px] uppercase tracking-[0.1em] text-gray-500">Đăng nhập lúc</div>
              <div class="text-sm text-gray-200 mt-1 truncate">\${escHtml(formatDateTime(session.loginAt || snapshot.loginAt))}</div>
            </div>
          </div>
        </div>
      </div>
      \${offlineBanner}
      \${lastStatus?.ok === false ? \`<div class="mt-4 text-sm text-red-300 bg-red-950/40 border border-red-900 rounded-lg px-3 py-2">\${escHtml(lastStatus.message)}</div>\` : ''}
    </div>
  \`;

  credentialsEl.innerHTML = \`
    <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <h3 class="text-sm font-semibold text-white">Credentials & Network</h3>
          <p class="text-xs text-gray-500">IMEI, client/User-Agent, cookie, IP public và proxy được lưu riêng theo từng accountId.</p>
        </div>
        <div class="flex items-center gap-2 flex-wrap justify-end">
          <button onclick="openManageQrRelogin('\${escHtml(session.accountId || snapshot.accountId || '')}')"
            class="text-xs px-3 py-1.5 rounded border border-sky-700 text-sky-300 hover:text-white hover:border-sky-500">Quét QR bằng IMEI này</button>
          <div class="text-xs text-gray-500">Cookie: \${cookieCount} mục</div>
        </div>
      </div>
      <div class="grid gap-3 lg:grid-cols-2">
        <div class="space-y-2">
          <label class="block text-[11px] uppercase tracking-[0.1em] text-gray-500">IMEI</label>
          <div class="flex gap-2">
            <input id="manageImeiField" type="text" readonly value="\${escHtml(credentials.imei || '')}"
              class="flex-1 bg-gray-950 border border-gray-800 rounded px-3 py-2 text-sm text-gray-200 mono" />
            <button onclick="copyElementValue('manageImeiField', 'IMEI')" class="text-xs px-3 py-2 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Copy</button>
          </div>
        </div>
        <div class="space-y-2">
          <label class="block text-[11px] uppercase tracking-[0.1em] text-gray-500">IP Public</label>
          <div class="flex gap-2">
            <input id="manageIpField" type="text" readonly value="\${escHtml(currentIp === 'Chưa xác định' ? '' : currentIp)}"
              class="flex-1 bg-gray-950 border border-gray-800 rounded px-3 py-2 text-sm text-gray-200 mono" />
            <button onclick="copyElementValue('manageIpField', 'IP')" class="text-xs px-3 py-2 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Copy</button>
          </div>
        </div>
        <div class="space-y-2">
          <label class="block text-[11px] uppercase tracking-[0.1em] text-gray-500">Proxy</label>
          <div class="flex gap-2">
            <input id="manageProxyField" type="text" readonly value="\${escHtml(credentials.proxyUrl || session.proxyUrl || snapshot.proxyUrl || '')}"
              class="flex-1 bg-gray-950 border border-gray-800 rounded px-3 py-2 text-sm text-gray-200 mono" />
            <button onclick="copyElementValue('manageProxyField', 'proxy')" class="text-xs px-3 py-2 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Copy</button>
          </div>
        </div>
        <div class="space-y-2">
          <label class="block text-[11px] uppercase tracking-[0.1em] text-gray-500">User Agent</label>
          <div class="flex gap-2">
            <input id="manageUserAgentField" type="text" readonly value="\${escHtml(credentials.userAgent || '')}"
              class="flex-1 bg-gray-950 border border-gray-800 rounded px-3 py-2 text-sm text-gray-200" />
            <button onclick="copyElementValue('manageUserAgentField', 'user agent')" class="text-xs px-3 py-2 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Copy</button>
          </div>
        </div>
      </div>
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-3">
          <label class="block text-[11px] uppercase tracking-[0.1em] text-gray-500">Cookie JSON</label>
          <button onclick="copyElementValue('manageCookieField', 'cookie')" class="text-xs px-3 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Copy cookie</button>
        </div>
        <textarea id="manageCookieField" readonly rows="8"
          class="w-full bg-gray-950 border border-gray-800 rounded px-3 py-2 text-sm text-green-300 mono resize-y">\${escHtml(cookieText)}</textarea>
      </div>
    </div>
  \`;

  friendsMeta.textContent = friends ? friends.total + ' bạn bè • ' + friends.source.toUpperCase() + ' • ' + formatDateTime(friends.syncedAt) : 'Chưa có dữ liệu';
  groupsMeta.textContent = groups ? groups.total + ' nhóm • ' + groups.source.toUpperCase() + ' • ' + formatDateTime(groups.syncedAt) : 'Chưa có dữ liệu';
  renderManageLists();
}

function renderManageLists() {
  const friendsEl = document.getElementById('manageFriendsList');
  const groupsEl = document.getElementById('manageGroupsList');
  if (!manageData) {
    friendsEl.innerHTML = '<div class="p-4 text-sm text-gray-500">Chưa có dữ liệu bạn bè.</div>';
    groupsEl.innerHTML = '<div class="p-4 text-sm text-gray-500">Chưa có dữ liệu nhóm.</div>';
    return;
  }

  const friendsQuery = document.getElementById('manageFriendsSearch').value.trim().toLowerCase();
  const groupsQuery = document.getElementById('manageGroupsSearch').value.trim().toLowerCase();
  const friends = (manageData.snapshot?.friends?.items || []).filter(item => {
    const text = [item.displayName, item.zaloName, item.username, item.userId].filter(Boolean).join(' ').toLowerCase();
    return !friendsQuery || text.includes(friendsQuery);
  });
  const groups = (manageData.snapshot?.groups?.items || []).filter(item => {
    const text = [item.name, item.groupId].filter(Boolean).join(' ').toLowerCase();
    return !groupsQuery || text.includes(groupsQuery);
  });

  friendsEl.innerHTML = friends.length ? \`
    <table class="w-full text-sm">
      <thead class="bg-gray-950 sticky top-0">
        <tr class="text-left text-gray-500">
          <th class="px-4 py-3 font-medium">Tên</th>
          <th class="px-4 py-3 font-medium">User ID</th>
          <th class="px-4 py-3 font-medium">Username</th>
          <th class="px-4 py-3 font-medium text-right">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        \${friends.map(item => \`
          <tr class="border-t border-gray-800">
            <td class="px-4 py-3 text-gray-200">\${escHtml(item.displayName || item.zaloName || 'Không tên')}</td>
            <td class="px-4 py-3 text-gray-400 mono">\${escHtml(item.userId || '—')}</td>
            <td class="px-4 py-3 text-gray-500">\${escHtml(item.username || '—')}</td>
            <td class="px-4 py-3 text-right">
              <button
                data-friend-id="\${escHtml(item.userId || '')}"
                data-label="\${escHtml(item.displayName || item.zaloName || item.username || item.userId || 'Không tên')}"
                onclick="removeManagedFriend(this.dataset.friendId, this.dataset.label)"
                class="inline-flex items-center rounded-lg border border-red-900/70 bg-red-950/40 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-950/70 disabled:opacity-50"
                \${item.userId ? '' : 'disabled'}
              >Loại bỏ</button>
            </td>
          </tr>
        \`).join('')}
      </tbody>
    </table>
  \` : '<div class="p-4 text-sm text-gray-500">Không có bạn bè phù hợp.</div>';

  groupsEl.innerHTML = groups.length ? \`
    <table class="w-full text-sm">
      <thead class="bg-gray-950 sticky top-0">
        <tr class="text-left text-gray-500">
          <th class="px-4 py-3 font-medium">Tên nhóm</th>
          <th class="px-4 py-3 font-medium">Group ID</th>
          <th class="px-4 py-3 font-medium">Thành viên</th>
        </tr>
      </thead>
      <tbody>
        \${groups.map(item => \`
          <tr class="border-t border-gray-800">
            <td class="px-4 py-3 text-gray-200">\${escHtml(item.name || 'Không tên')}</td>
            <td class="px-4 py-3 text-gray-400 mono">\${escHtml(item.groupId || '—')}</td>
            <td class="px-4 py-3 text-gray-500">\${item.totalMember ?? '—'}</td>
          </tr>
        \`).join('')}
      </tbody>
    </table>
  \` : '<div class="p-4 text-sm text-gray-500">Không có nhóm phù hợp.</div>';
}

async function loadAccountManager() {
  const accountId = document.getElementById('manageAccount').value;
  if (!accountId) {
    manageData = null;
    setManageStatusBar('Chọn tài khoản để xem trạng thái và dữ liệu đồng bộ.', 'text-gray-500');
    renderManageOverview();
    renderManageAccountsBoard();
    return;
  }

  setManageStatusBar('Đang tải dữ liệu quản lý...', 'text-cyan-400');
  try {
    const r = await fetch('/ui/accounts/manage/' + encodeURIComponent(accountId));
    const d = await r.json();
    if (!d.ok) throw new Error(d.error || 'Không tải được dữ liệu');
    manageData = d.data;
    const active = isAccountActive(manageData.session);
    setManageStatusBar(
      active
        ? 'Đã tải thông tin tài khoản ' + getAccountPrimaryLabel(getAccountById(accountId) || { accountId })
        : 'Tài khoản đang offline. Có thể quét QR lại bằng IMEI/client đã lưu.',
      active ? 'text-emerald-400' : 'text-red-300',
    );
    renderManageOverview();
    renderManageAccountsBoard();
  } catch (e) {
    manageData = null;
    setManageStatusBar('Lỗi tải quản lý tài khoản: ' + e.message, 'text-red-400');
    renderManageOverview();
    renderManageAccountsBoard();
  }
}

async function syncAccountManager(targets) {
  const accountId = document.getElementById('manageAccount').value;
  const source = document.getElementById('manageSource').value;
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }
  if (!isAccountActive(getAccountById(accountId))) {
    setManageStatusBar('Tài khoản đang offline. Quét QR lại trước khi đồng bộ.', 'text-red-400');
    return;
  }

  setManageButtonsDisabled(true);
  setManageStatusBar('Đang đồng bộ ' + targets.join(', ') + ' qua ' + source.toUpperCase() + '...', 'text-cyan-400');
  try {
    const r = await fetch('/ui/accounts/manage/' + encodeURIComponent(accountId) + '/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source, targets }),
    });
    const d = await r.json();
    if (!r.ok || !d.ok) {
      if (d.data) {
        manageData = {
          ...(manageData || {}),
          snapshot: d.data,
        };
        renderManageOverview();
      }
      throw new Error(d.error || 'Đồng bộ thất bại');
    }
    await refreshAccounts();
    syncAccountSelectors(accountId);
    await loadAccountManager();
    setManageStatusBar('Đồng bộ thành công qua ' + source.toUpperCase() + '.', 'text-emerald-400');
  } catch (e) {
    setManageStatusBar('Đồng bộ thất bại: ' + e.message, 'text-red-400');
  } finally {
    setManageButtonsDisabled(false);
  }
}

function syncAccountStatus() { syncAccountManager(['status']); }
function syncAccountFriends() { syncAccountManager(['friends']); }
function syncAccountGroups() { syncAccountManager(['groups']); }
function syncAccountAll() { syncAccountManager(['status', 'friends', 'groups']); }

async function removeManagedFriend(friendId, label) {
  const accountId = document.getElementById('manageAccount').value;
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }
  if (!friendId) { alert('Không tìm thấy userId của tài khoản cần loại bỏ.'); return; }
  if (!confirm('Loại bỏ "' + label + '" khỏi danh sách bạn bè của tài khoản ' + accountId + '?')) return;

  setManageStatusBar('Đang loại bỏ ' + label + '...', 'text-cyan-400');
  try {
    const r = await fetch('/ui/accounts/manage/' + encodeURIComponent(accountId) + '/friends/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ friendId }),
    });
    const d = await r.json();
    if (!r.ok || !d.ok) throw new Error(d.error || 'Loại bỏ thất bại');
    await refreshAccounts();
    syncAccountSelectors(accountId);
    await loadAccountManager();
    setManageStatusBar('Đã loại bỏ ' + label + ' khỏi danh sách bạn bè.', 'text-emerald-400');
  } catch (e) {
    setManageStatusBar('Loại bỏ thất bại: ' + e.message, 'text-red-400');
  }
}

function exportManageData(target) {
  const accountId = document.getElementById('manageAccount').value;
  const format = document.getElementById('manageExportFormat').value;
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }

  const expectedData = target === 'friends' ? manageData?.snapshot?.friends : manageData?.snapshot?.groups;
  if (!expectedData) {
    alert(target === 'friends' ? 'Chưa có dữ liệu bạn bè. Hãy bấm "Cập nhật bạn bè" trước.' : 'Chưa có dữ liệu nhóm. Hãy bấm "Cập nhật nhóm" trước.');
    return;
  }

  window.location.href = '/ui/accounts/manage/' + encodeURIComponent(accountId) + '/export?target=' + encodeURIComponent(target) + '&format=' + encodeURIComponent(format);
}

// ── Method list ────────────────────────────────────────────
const STATUS_ICON = { unknown:'⬜', probing:'⏳', ok:'✅', error:'❌', args:'⚠️' };
const STATUS_COLOR = { unknown:'text-gray-500', probing:'text-yellow-400', ok:'text-green-400', error:'text-red-400', args:'text-yellow-500' };

function renderMethodList() {
  const searchEl = document.getElementById('methodSearch');
  const el = document.getElementById('methodList');
  if (!searchEl || !el) return;
  const q = searchEl.value.toLowerCase();
  const counts = { all:0, ok:0, error:0, args:0, unknown:0 };

  ALL_METHODS.forEach(m => {
    const s = methodStatus[m]?.status || 'unknown';
    counts.all++;
    if (s === 'ok') counts.ok++;
    else if (s === 'error') counts.error++;
    else if (s === 'args') counts.args++;
    else counts.unknown++;
  });

  ['all','ok','error','args'].forEach(k => {
    const cnt = k === 'all' ? counts.all : (k === 'args' ? counts.args + counts.unknown : counts[k]);
    const el = document.getElementById('cnt-' + k);
    if (el) el.textContent = cnt > 0 ? cnt : '';
  });

  let html = '';
  for (const cat of API_CATEGORIES) {
    const rows = cat.methods
      .filter(m => {
        if (q && !m.toLowerCase().includes(q)) return false;
        const s = methodStatus[m]?.status || 'unknown';
        if (statusFilter === 'all') return true;
        if (statusFilter === 'ok')    return s === 'ok';
        if (statusFilter === 'error') return s === 'error';
        if (statusFilter === 'args')  return s === 'args' || s === 'unknown';
        return true;
      });
    if (!rows.length) continue;
    html += \`<div class="cat-header">\${cat.label}</div>\`;
    for (const m of rows) {
      const st = methodStatus[m]?.status || 'unknown';
      const icon = STATUS_ICON[st];
      const color = STATUS_COLOR[st];
      const tip = st === 'error' ? (methodStatus[m]?.error || '') : '';
      const sel = m === currentMethod ? ' selected' : '';
      html += \`<div class="method-row\${sel}" onclick="selectMethod('\${m}')" title="\${escHtml(tip)}">
        <span class="text-xs w-5 text-center \${color}">\${icon}</span>
        <span class="text-xs mono \${sel ? 'text-white font-semibold' : 'text-gray-300'}">\${m}</span>
      </div>\`;
    }
  }
  el.innerHTML = html || '<p class="text-xs text-gray-500 p-3">Không tìm thấy API.</p>';
}

function selectMethod(name) {
  if (!document.getElementById('argsInput')) return;
  currentMethod = name;
  const st = methodStatus[name] || { status: 'unknown' };
  document.getElementById('selectedMethodBar').classList.remove('hidden');
  document.getElementById('smStatus').textContent = STATUS_ICON[st.status] || '⬜';
  document.getElementById('smName').textContent = name;
  document.getElementById('smBadge').textContent = st.status === 'error' ? (st.error || '').substring(0, 40) : '';

  const argsEl = document.getElementById('argsInput');
  if (METHOD_MOCK_ARGS[name] !== undefined) {
    argsEl.value = JSON.stringify(METHOD_MOCK_ARGS[name], null, 2);
  } else if (PROBEABLE.has(name)) {
    argsEl.value = '';
  }

  const hintEl = document.getElementById('methodHint');
  const hint = METHOD_HINTS[name] || '';
  if (hint) { hintEl.textContent = hint; hintEl.classList.remove('hidden'); }
  else { hintEl.classList.add('hidden'); }

  renderMethodList();
}

function filterMethods() { renderMethodList(); }

function setStatusFilter(f) {
  statusFilter = f;
  document.querySelectorAll('.sf-btn').forEach(b => b.classList.remove('sf-active'));
  document.getElementById('sf-' + f).classList.add('sf-active');
  renderMethodList();
}

function clearArgs() {
  const argsInput = document.getElementById('argsInput');
  if (argsInput) argsInput.value = '';
}

// ── Probe ──────────────────────────────────────────────────
let probing = false;

async function probeAll() {
  const accountId = document.getElementById('selectedAccount').value;
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }
  if (probing) return;
  probing = true;

  const btn = document.getElementById('probeBtn');
  btn.disabled = true;
  btn.textContent = '⏳ Đang kiểm tra...';

  const candidates = ALL_METHODS.filter(m => PROBEABLE.has(m));

  for (const method of candidates) {
    methodStatus[method] = { status: 'probing' };
    renderMethodList();

    try {
      const r = await fetch(\`/api/\${accountId}/\${method}\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      const d = await r.json();
      methodStatus[method] = d.ok
        ? { status: 'ok' }
        : { status: 'error', error: typeof d.error === 'string' ? d.error : JSON.stringify(d.error) };
    } catch (e) {
      methodStatus[method] = { status: 'error', error: String(e) };
    }
    renderMethodList();
  }

  saveMethodStatus();
  probing = false;
  btn.disabled = false;
  btn.textContent = '🔍 Kiểm tra';
  setStatusFilter('all');
}

// ── Send API request ───────────────────────────────────────
async function sendRequest() {
  if (!document.getElementById('sendBtn')) return;
  const accountId = document.getElementById('selectedAccount').value;
  const method    = currentMethod;
  const argsRaw   = document.getElementById('argsInput').value.trim();
  const errEl     = document.getElementById('argsError');
  const output    = document.getElementById('responseOutput');
  const statusEl  = document.getElementById('responseStatus');
  const timeEl    = document.getElementById('responseTime');

  errEl.classList.add('hidden');
  if (!accountId) { showArgError('Chọn tài khoản trước.'); return; }
  if (!method)    { showArgError('Chọn API trước.'); return; }

  let body = {};
  if (argsRaw && argsRaw !== '[]') {
    try {
      const p = JSON.parse(argsRaw);
      body = { args: Array.isArray(p) ? p : [p] };
    } catch(e) {
      showArgError('JSON không hợp lệ: ' + e.message); return;
    }
  }

  const btn = document.getElementById('sendBtn');
  btn.disabled = true;
  document.getElementById('sendBtnText').textContent = '⏳ Đang gửi...';
  output.textContent = '// Đang gửi...';
  statusEl.className = 'text-xs hidden';
  timeEl.textContent = '';

  const t0 = Date.now();
  try {
    const r = await fetch(\`/api/\${accountId}/\${method}\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const ms = Date.now() - t0;
    const data = await r.json();
    output.textContent = JSON.stringify(data, null, 2);
    output.className = 'flex-1 overflow-y-auto p-4 text-sm leading-relaxed ' + (data.ok ? 'text-green-300' : 'text-red-300');
    statusEl.textContent = r.status + ' ' + (data.ok ? 'OK' : 'Lỗi');
    statusEl.className = 'text-xs ' + (data.ok ? 'text-green-400' : 'text-red-400');
    timeEl.textContent = ms + 'ms';
    const newStatus = data.ok ? 'ok' : 'error';
    if (methodStatus[method]?.status !== newStatus) {
      methodStatus[method] = data.ok ? { status: 'ok' } : { status: 'error', error: typeof data.error === 'string' ? data.error : '' };
      saveMethodStatus();
      renderMethodList();
    }
    addHistory({ accountId, method, body, response: data, status: r.status, ms });
  } catch(e) {
    output.textContent = 'Lỗi kết nối: ' + e.message;
    output.className = 'flex-1 overflow-y-auto p-4 text-sm text-red-400 leading-relaxed';
  } finally {
    btn.disabled = false;
    document.getElementById('sendBtnText').textContent = '▶ Gửi';
  }
}

function showArgError(msg) {
  const e = document.getElementById('argsError');
  if (!e) return;
  e.textContent = msg; e.classList.remove('hidden');
}

function copyResponse() {
  const output = document.getElementById('responseOutput');
  if (output) navigator.clipboard.writeText(output.textContent);
}

// ── History ────────────────────────────────────────────────
const HISTORY_KEY = 'zca_history';
function restoreHistory() {
  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    if (saved) history = JSON.parse(saved);
  } catch {}
}
function saveHistory() {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch {}
}
restoreHistory();

function addHistory(entry) {
  history.unshift(entry);
  if (history.length > 50) history.pop();
  saveHistory();
  renderHistory();
}

function renderHistory() {
  const el = document.getElementById('historyList');
  if (!el) return;
  if (!history.length) {
    el.innerHTML = '<p class="text-xs text-gray-500">Chưa có lịch sử kỹ thuật. Đây là vùng hỗ trợ, không phải workflow chính.</p>';
    return;
  }
  el.innerHTML = '<div class="advanced-panel-note mb-3">Lịch sử request là dữ liệu hỗ trợ kỹ thuật, chỉ dùng khi cần truy vết payload hoặc độ trễ.</div>' + history.map((h, i) => \`
    <div class="bg-gray-900/70 border border-gray-800 rounded-lg p-3">
      <div class="flex items-center justify-between">
        <span class="text-sm mono \${h.response.ok?'text-green-400':'text-red-400'}">\${h.method}</span>
        <span class="text-xs text-gray-500">\${escHtml(getAccountPrimaryLabel(getAccountById(h.accountId) || { accountId: h.accountId }))} · \${h.ms}ms · hỗ trợ</span>
      </div>
      <p class="text-xs text-gray-500 mt-1 truncate">\${JSON.stringify(h.body).substring(0,80)}</p>
    </div>
  \`).join('');
}

function loadHistory(i) {
  const h = history[i];
  if (!document.getElementById('argsInput')) return;
  syncAccountSelectors(h.accountId);
  selectMethod(h.method);
  document.getElementById('argsInput').value = h.body.args ? JSON.stringify(h.body.args, null, 2) : '';
  switchTab('api');
}

// ── Listener ───────────────────────────────────────────────
const EVENT_COLORS = {
  message: 'text-blue-300', reaction: 'text-yellow-300', undo: 'text-red-300',
  typing: 'text-gray-400', group_event: 'text-purple-300', friend_event: 'text-green-300',
  seen_messages: 'text-gray-400', delivered_messages: 'text-gray-400',
  connected: 'text-emerald-400', disconnected: 'text-orange-400',
  error: 'text-red-400', ping: 'text-gray-700', ready: 'text-emerald-400',
};

function updateListenerFilterSummary() {
  const filters = [...document.querySelectorAll('.evt-filter')];
  const checked = filters.filter((item) => item.checked).length;
  const summary = document.getElementById('listenerFilterSummary');
  if (summary) summary.textContent = checked + '/' + filters.length + ' đang bật';
}

function initListenerFilterDisclosure() {
  document.querySelectorAll('.evt-filter').forEach((item) => {
    item.addEventListener('change', updateListenerFilterSummary);
  });
  updateListenerFilterSummary();
}

function getActiveFilters() {
  return new Set([...document.querySelectorAll('.evt-filter:checked')].map(c => c.value));
}

function appendEvent(event, data) {
  const filters = getActiveFilters();
  if (!filters.has(event) && !['connected','disconnected','error','ready','ping'].includes(event)) return;
  if (event === 'ping') return;

  const log = document.getElementById('eventLog');
  const color = EVENT_COLORS[event] || 'text-gray-300';
  const time = new Date().toLocaleTimeString('vi-VN');
  const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  const cacheId = 'listener_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  phase1ListenerEvents[cacheId] = { event, data };
  const canSave = !['connected','disconnected','error','ready','ping'].includes(event);
  const actions = canSave
    ? '<div class="mt-2 flex gap-2">' +
        '<button onclick="saveListenerEventToPhase1(&quot;' + escHtml(cacheId) + '&quot;)" class="text-xs px-2 py-1 rounded border border-gray-700 text-gray-300 hover:text-white">Lưu / đồng bộ chiến dịch</button>' +
        '<button onclick="syncListenerEventToCrm(&quot;' + escHtml(cacheId) + '&quot;)" class="text-xs px-2 py-1 rounded border border-indigo-800 text-indigo-300 hover:text-white">Đồng bộ ZaloCRM</button>' +
      '</div>'
    : '';

  const div = document.createElement('div');
  div.className = 'bg-gray-900 rounded p-2 border border-gray-800';
  div.innerHTML = \`
    <div class="flex items-center gap-2 mb-1">
      <span class="text-xs font-bold \${color}">\${event}</span>
      <span class="text-xs text-gray-600">\${time}</span>
    </div>
    <pre class="text-xs \${color} overflow-x-auto">\${escHtml(text.substring(0, 2000))}\${text.length>2000?'\\n…':''}</pre>
    \${actions}
  \`;
  log.prepend(div);

  // cap at 100 events
  while (log.children.length > 100) log.removeChild(log.lastChild);
}

function escHtml(s) {
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── Phase 1 UI ────────────────────────────────────────────
function setPhase1Status(msg, cls = 'text-gray-500') {
  const el = document.getElementById('phase1StatusBar');
  if (!el) return;
  el.textContent = msg;
  el.className = 'campaign-status-pill ' + cls;
}

function phase1Label(value, fallback = '—') {
  return value === undefined || value === null || value === '' ? fallback : String(value);
}

function phase1UiLabel(value, fallback = '—') {
  const key = phase1Label(value, fallback);
  return PHASE1_UI_LABELS[key] || key;
}

function phase1Num(value) {
  const n = Number(value || 0);
  return Number.isFinite(n) ? n.toLocaleString('vi-VN') : '0';
}

function phase1ClampPercent(value) {
  const n = Number(value || 0);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function phase1ProgressBar(percent, tone = 'bg-emerald-500') {
  const value = phase1ClampPercent(percent);
  return '<div class="phase1-progress"><span class="' + escHtml(tone) + '" style="width:' + value + '%"></span></div>';
}

function phase1Short(value, max = 26) {
  const text = phase1Label(value, '');
  return text.length > max ? text.slice(0, max - 1) + '…' : text;
}

function phase1SafeZaloGroupHref(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  try {
    const url = new URL(text);
    const protocol = url.protocol.toLowerCase();
    if (protocol !== 'http:' && protocol !== 'https:') return '';
    if (url.hostname.toLowerCase() !== 'zalo.me') return '';
    if (url.username || url.password || url.search || url.hash) return '';
    if (!new RegExp('^/g/[A-Za-z0-9_-]+/?$').test(url.pathname)) return '';
    return url.href;
  } catch {
    return '';
  }
}

function phase1EmptyRow(cols, text) {
  return '<tr><td colspan="' + cols + '" class="px-4 py-6"><div class="campaign-empty-state text-sm">' + escHtml(text) + '</div></td></tr>';
}

function phase1Badge(text, cls = 'text-gray-300 border-gray-700 bg-gray-950') {
  return '<span class="phase1-badge ' + cls + '">' + escHtml(text) + '</span>';
}

// Quy ước màu trạng thái thống nhất toàn hệ: ok=xanh lá, running=xanh dương,
// warn=vàng, error=đỏ, idle=xám. Khớp với chú thích trong header.
function phase1StatusTone(status) {
  const s = phase1Label(status, 'unknown');
  return {
    active: 'ok', success: 'ok', sent: 'ok', priority: 'ok', joined: 'ok', inspected: 'ok',
    running: 'running', warming: 'running',
    limited: 'warn', pending: 'warn', needs_review: 'warn', mapping_needs_review: 'warn', missing_target_link: 'warn', not_ready: 'warn',
    failed: 'error', error: 'error', blocked: 'error', reported: 'error', locked: 'error',
    queued: 'idle', approved: 'idle', skipped: 'idle', paused: 'idle', rejected: 'idle', unknown: 'idle',
  }[s] || 'idle';
}

function phase1StatusBadge(status) {
  const s = phase1Label(status, 'unknown');
  return '<span class="zc-badge zc-badge--' + phase1StatusTone(s) + '">' + escHtml(phase1UiLabel(s)) + '</span>';
}

function phase1GenderBadge(gender) {
  const s = String(gender || 'unknown');
  const label = s === 'male' ? 'nam' : s === 'female' ? 'nữ' : 'unknown';
  const cls = s === 'male'
    ? 'text-cyan-300 border-cyan-900 bg-cyan-950/30'
    : s === 'female'
      ? 'text-pink-300 border-pink-900 bg-pink-950/30'
      : 'text-gray-400 border-gray-800 bg-gray-950/50';
  return phase1Badge(label, cls);
}

function phase1AccountId(account) {
  return account?.account_id || account?.accountId || '';
}

function phase1AccountLabel(accountId) {
  const account = phase1Data.accounts.find((item) => phase1AccountId(item) === accountId) || getAccountById(accountId);
  if (!account) return accountId || '—';
  return account.display_name || account.displayName || account.own_id || account.ownId || accountId;
}

function phase1SelectOptions(values, selected, blankLabel = '') {
  const first = blankLabel ? '<option value="">' + escHtml(blankLabel) + '</option>' : '';
  return first + values.map((value) =>
    '<option value="' + escHtml(value) + '"' + (value === selected ? ' selected' : '') + '>' + escHtml(phase1UiLabel(value)) + '</option>'
  ).join('');
}

function phase1ParseLines(text) {
  return String(text || '')
    .split(/[\\n,;\\t ]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function phase1ParseCsvKeywords(text) {
  return String(text || '')
    .split(/[\\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function phase1JsonBody(id, fallback = {}) {
  const raw = document.getElementById(id)?.value.trim();
  if (!raw) return fallback;
  return JSON.parse(raw);
}

async function phase1Request(path, options = {}) {
  const r = await fetch('/phase1' + path, options);
  const d = await r.json();
  if (!r.ok || d.ok === false) {
    throw new Error(d.error || ('HTTP ' + r.status));
  }
  return d.data;
}

function phase1Post(path, body, method = 'POST') {
  return phase1Request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
}

function initPhase1() {
  seedPhase1StaticSelects();
  renderPhase1AccountOptions();
  if (!phase1Initialized) {
    phase1Initialized = true;
    refreshPhase1All();
  }
}

function seedPhase1StaticSelects() {
  const stageFilter = document.getElementById('phase1LeadStageFilter');
  if (stageFilter && !stageFilter.dataset.seeded) {
    stageFilter.innerHTML = phase1SelectOptions(PHASE1_STAGES, '', 'Giai đoạn: tất cả');
    stageFilter.dataset.seeded = '1';
  }
  const stageSelect = document.getElementById('phase1StageSelect');
  if (stageSelect && !stageSelect.dataset.seeded) {
    stageSelect.innerHTML = phase1SelectOptions(PHASE1_STAGES, 'engaged');
    stageSelect.dataset.seeded = '1';
  }
  const actionType = document.getElementById('phase1NewActionType');
  if (actionType && !actionType.dataset.seeded) {
    actionType.innerHTML = phase1SelectOptions(PHASE1_ACTION_TYPES, 'send_message');
    actionType.dataset.seeded = '1';
  }
  const targetType = document.getElementById('phase1NewActionTargetType');
  if (targetType && !targetType.dataset.seeded) {
    targetType.innerHTML = phase1SelectOptions(PHASE1_TARGET_TYPES, 'user');
    targetType.dataset.seeded = '1';
  }
  const queueType = document.getElementById('phase1QueueTypeFilter');
  if (queueType && !queueType.dataset.seeded) {
    queueType.innerHTML = phase1SelectOptions(PHASE1_ACTION_TYPES, '', 'Loại: tất cả');
    queueType.dataset.seeded = '1';
  }
  const inviteCluster = document.getElementById('phase1InviteClusterFilter');
  if (inviteCluster && !inviteCluster.dataset.seeded) {
    inviteCluster.innerHTML = phase1SelectOptions(PHASE1_INVITE_CLUSTERS, '', 'Cụm: tất cả');
    inviteCluster.dataset.seeded = '1';
  }
  const inviteStatus = document.getElementById('phase1InviteStatusFilter');
  if (inviteStatus && !inviteStatus.dataset.seeded) {
    inviteStatus.innerHTML = '<option value="all">Trạng thái: tất cả</option>' + phase1SelectOptions(PHASE1_INVITE_STATUSES, '');
    inviteStatus.dataset.seeded = '1';
  }
  const sourceGroupClusterFilter = document.getElementById('phase1GroupManagerClusterFilter');
  if (sourceGroupClusterFilter && !sourceGroupClusterFilter.dataset.seeded) {
    sourceGroupClusterFilter.innerHTML = phase1SelectOptions(PHASE1_INVITE_CLUSTERS, '', 'Cụm: tất cả');
    sourceGroupClusterFilter.dataset.seeded = '1';
  }
  const sourceGroupStatusFilter = document.getElementById('phase1GroupManagerStatusFilter');
  if (sourceGroupStatusFilter && !sourceGroupStatusFilter.dataset.seeded) {
    sourceGroupStatusFilter.innerHTML = '<option value="all">Trạng thái: tất cả</option>' + phase1SelectOptions(PHASE1_SOURCE_GROUP_STATUSES, '');
    sourceGroupStatusFilter.dataset.seeded = '1';
  }
  const sourceGroupPriorityFilter = document.getElementById('phase1GroupManagerPriorityFilter');
  if (sourceGroupPriorityFilter && !sourceGroupPriorityFilter.dataset.seeded) {
    sourceGroupPriorityFilter.innerHTML = '<option value="all">Mức: tất cả</option>' + phase1SelectOptions(PHASE1_SOURCE_GROUP_PRIORITIES, '');
    sourceGroupPriorityFilter.dataset.seeded = '1';
  }
  const sourceGroupCluster = document.getElementById('phase1GroupManagerCluster');
  if (sourceGroupCluster && !sourceGroupCluster.dataset.seeded) {
    sourceGroupCluster.innerHTML = phase1SelectOptions(PHASE1_INVITE_CLUSTERS, '', '-- Chọn cụm --');
    sourceGroupCluster.dataset.seeded = '1';
  }
  const sourceGroupStatus = document.getElementById('phase1GroupManagerStatus');
  if (sourceGroupStatus && !sourceGroupStatus.dataset.seeded) {
    sourceGroupStatus.innerHTML = phase1SelectOptions(PHASE1_SOURCE_GROUP_STATUSES, 'needs_review');
    sourceGroupStatus.dataset.seeded = '1';
  }
  const sourceGroupPriority = document.getElementById('phase1GroupManagerPriority');
  if (sourceGroupPriority && !sourceGroupPriority.dataset.seeded) {
    sourceGroupPriority.innerHTML = phase1SelectOptions(PHASE1_SOURCE_GROUP_PRIORITIES, 'Medium');
    sourceGroupPriority.dataset.seeded = '1';
  }
  const payload = document.getElementById('phase1NewActionPayload');
  if (payload && !payload.value.trim()) payload.value = '{\\n  "message": "Xin chào"\\n}';
}

function renderPhase1AccountOptions() {
  const byId = new Map();
  accountsCache.forEach((account) => byId.set(account.accountId, {
    id: account.accountId,
    label: getAccountPrimaryLabel(account) + (getAccountSecondaryLabel(account) ? ' (' + getAccountSecondaryLabel(account) + ')' : ''),
  }));
  phase1Data.accounts.forEach((account) => {
    const id = phase1AccountId(account);
    if (!id) return;
    byId.set(id, {
      id,
      label: phase1AccountLabel(id) + (account.own_id ? ' (' + account.own_id + ')' : ''),
    });
  });
  const accounts = Array.from(byId.values()).sort((a, b) => a.id.localeCompare(b.id));
  const regular = '<option value="">-- Chọn tài khoản --</option>' + accounts.map((item) =>
    '<option value="' + escHtml(item.id) + '">' + escHtml(item.label || item.id) + '</option>'
  ).join('');
  const filter = '<option value="">Tài khoản: tất cả</option>' + accounts.map((item) =>
    '<option value="' + escHtml(item.id) + '">' + escHtml(item.label || item.id) + '</option>'
  ).join('');

  ['phase1ApplyAccount','phase1LeadAccount','phase1GroupAccount','phase1FriendAccount','phase1InviteAccount','phase1MessageAccount','phase1NewActionAccount'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const cur = el.value;
    el.innerHTML = regular;
    if (accounts.some((item) => item.id === cur)) el.value = cur;
  });
  const queueAccount = document.getElementById('phase1QueueAccountFilter');
  if (queueAccount) {
    const cur = queueAccount.value;
    queueAccount.innerHTML = filter;
    if (accounts.some((item) => item.id === cur)) queueAccount.value = cur;
  }
  const inviteStatsAccount = document.getElementById('phase1InviteStatsAccount');
  if (inviteStatsAccount) {
    const cur = inviteStatsAccount.value;
    inviteStatsAccount.innerHTML = filter;
    if (accounts.some((item) => item.id === cur)) inviteStatsAccount.value = cur;
  }
}

function switchPhase1View(name) {
  phase1ActiveView = name;
  ['dashboard','accounts','leads','groups','source-groups','invites','post','queue','crm'].forEach((view) => {
    const panel = document.getElementById('phase1-view-' + view);
    const btn = document.getElementById('phase1-sub-' + view);
    if (panel) panel.classList.toggle('hidden', view !== name);
    if (btn) btn.classList.toggle('active', view === name);
  });
  if (name === 'accounts') refreshPhase1Accounts();
  if (name === 'leads') refreshPhase1Leads();
  if (name === 'groups') refreshPhase1Groups();
  if (name === 'source-groups') refreshPhase1GroupManager();
  if (name === 'invites') refreshPhase1Invites();
  if (name === 'post') refreshPhase1PostComposer();
  if (name === 'queue') refreshPhase1Queue();
  if (name === 'crm') {
    refreshPhase1Notifications();
    refreshPhase1CrmConfig();
  }
}

function setPhase1AutoRefresh() {
  if (phase1AutoRefreshTimer) {
    clearInterval(phase1AutoRefreshTimer);
    phase1AutoRefreshTimer = null;
  }
  const ms = Number(document.getElementById('phase1AutoRefresh')?.value || 0);
  if (ms > 0) phase1AutoRefreshTimer = setInterval(refreshPhase1All, ms);
}

async function refreshPhase1All() {
  seedPhase1StaticSelects();
  setPhase1Status('Đang tải dữ liệu chiến dịch...', 'text-cyan-400');
  const jobs = [
    ['dashboard', phase1Request('/dashboard')],
    ['accounts', phase1Request('/accounts')],
    ['profileSets', phase1Request('/profile-sets')],
    ['phoneLeads', phase1Request('/phone-leads')],
    ['groups', phase1Request('/group-candidates')],
    ['groupProgress', phase1Request('/group-candidates/progress')],
    ['groupMembers', phase1Request('/group-members')],
    ['inviteTargetGroups', phase1Request('/invite-target-groups')],
    ['inviteSourceGroups', phase1Request('/invite-source-groups')],
    ['inviteCandidates', phase1Request(phase1InviteCandidatesPath())],
    ['inviteStats', phase1Request('/invite-candidates/stats')],
    ['inviteEvents', phase1Request('/invite-events?limit=100')],
    ['queue', phase1Request('/action-queue')],
    ['queueStats', phase1Request('/action-queue/stats')],
    ['friendStats', phase1Request('/friend-requests/stats')],
    ['groupInviteStats', phase1Request('/group-invites/stats')],
    ['messageCampaignStats', phase1Request('/message-campaigns')],
    ['notifications', phase1Request('/notifications')],
    ['crmConfig', phase1Request('/zalo-crm/config')],
  ];
  const results = await Promise.allSettled(jobs.map((job) => job[1]));
  let failed = 0;
  results.forEach((result, index) => {
    const key = jobs[index][0];
    if (result.status === 'fulfilled') phase1Data[key] = result.value;
    else failed++;
  });
  renderPhase1AccountOptions();
  renderPhase1Dashboard();
  renderPhase1Accounts();
  renderPhase1ProfileSets();
  renderPhase1Leads();
  renderPhase1Groups();
  renderPhase1GroupProgress();
  renderPhase1GroupInviteDashboard();
  renderPhase1GroupMembers();
  renderPhase1GroupManager();
  renderPhase1InviteStats();
  renderPhase1InviteCandidates();
  renderPhase1Queue();
  renderPhase1FriendQueueStats();
  renderPhase1MessageCampaignStats();
  renderPhase1Notifications();
  renderPhase1CrmConfig();
  setPhase1Status(failed ? ('Dữ liệu chiến dịch đã tải, ' + failed + ' yêu cầu lỗi.') : ('Dữ liệu chiến dịch cập nhật lúc ' + new Date().toLocaleTimeString('vi-VN')), failed ? 'text-amber-400' : 'text-emerald-400');
}

function renderPhase1Dashboard() {
  const d = phase1Data.dashboard || {};
  const accounts = d.accounts || {};
  const statuses = accounts.by_status || {};
  const phone = d.phone_leads || {};
  const groups = d.group_candidates || {};
  const queue = d.action_queue || {};
  const friend = d.friend_requests || {};
  const inbox = d.inbox || {};
  const inviteStats = phase1Data.inviteStats || {};
  const inviteByStatus = inviteStats.by_status || {};
  const cards = [
    {
      title: 'Tổng tài khoản',
      value: phase1Num(accounts.total),
      meta: 'Hoạt động ' + phase1Num(statuses.active) + ' · giới hạn ' + phase1Num(statuses.limited) + ' · bị báo cáo ' + phase1Num(statuses.reported) + ' · bị khóa ' + phase1Num(statuses.locked),
      cls: 'text-white',
      glow: 'rgba(96,165,250,.18)',
    },
    {
      title: 'Khách từ SĐT',
      value: phase1Num(phone.total),
      meta: 'Đã dò ' + phase1Num(phone.resolved),
      cls: 'text-cyan-300',
      glow: 'rgba(34,211,238,.16)',
    },
    {
      title: 'Nhóm tiềm năng',
      value: phase1Num(groups.total),
      meta: 'Ưu tiên ' + phase1Num(groups.priority) + ' · thành viên đã quét ' + phase1Num(groups.scanned_members),
      cls: 'text-emerald-300',
      glow: 'rgba(52,211,153,.16)',
    },
    {
      title: 'Lượt kết bạn',
      value: phase1Num(friend.total),
      meta: 'Đang chờ ' + phase1Num(friend.pending) + ' / đã gửi hôm nay ' + phase1Num(friend.today?.sent),
      cls: 'text-amber-300',
      glow: 'rgba(251,191,36,.16)',
    },
    {
      title: 'Kéo nhóm',
      value: phase1Num(inviteStats.total),
      meta: 'Chờ duyệt ' + phase1Num(inviteByStatus.pending) + ' · approved ' + phase1Num(inviteByStatus.approved) + ' · queued ' + phase1Num(inviteByStatus.queued),
      cls: 'text-violet-300',
      glow: 'rgba(167,139,250,.16)',
    },
    {
      title: 'Inbox / SLA',
      value: phase1Num(inbox.new_notifications),
      meta: 'Quá hạn SLA ' + phase1Num(inbox.sla_overdue) + ' · tin đến ' + phase1Num(inbox.inbound_total),
      cls: inbox.sla_overdue ? 'text-red-300' : 'text-indigo-300',
      glow: inbox.sla_overdue ? 'rgba(244,63,94,.16)' : 'rgba(129,140,248,.16)',
    },
  ];
  const cardsEl = document.getElementById('phase1DashboardCards');
  if (cardsEl) {
    cardsEl.innerHTML = cards.map((card) =>
      '<div class="phase1-card campaign-kpi-card" style="--card-glow:' + escHtml(card.glow) + '">' +
        '<div class="campaign-kpi-label">' + escHtml(card.title) + '</div>' +
        '<div class="campaign-kpi-value ' + card.cls + '">' + escHtml(card.value) + '</div>' +
        '<div class="campaign-kpi-meta">' + escHtml(card.meta) + '</div>' +
      '</div>'
    ).join('');
  }

  const queueStatus = queue.by_status || {};
  const queueEl = document.getElementById('phase1QueueStatusBoard');
  if (queueEl) {
    const totalQueue = PHASE1_QUEUE_STATUSES.reduce((sum, status) => sum + Number(queueStatus[status] || 0), 0);
    queueEl.innerHTML = PHASE1_QUEUE_STATUSES.map((status) =>
      '<button onclick="switchPhase1View(&quot;queue&quot;); document.getElementById(&quot;phase1QueueStatusFilter&quot;).value=&quot;' + escHtml(status) + '&quot;; renderPhase1Queue();" class="campaign-status-button">' +
        '<span class="text-xs text-gray-500">' + escHtml(phase1UiLabel(status)) + '</span>' +
        '<strong>' + phase1Num(queueStatus[status]) + '</strong>' +
        '<div class="mt-2">' + phase1ProgressBar(totalQueue ? (Number(queueStatus[status] || 0) / totalQueue * 100) : 0) + '</div>' +
      '</button>'
    ).join('');
  }

  const funnel = d.stage_funnel || {};
  const funnelEl = document.getElementById('phase1FunnelBoard');
  if (funnelEl) {
    const totalFunnel = PHASE1_STAGES.reduce((sum, stage) => sum + Number(funnel[stage] || 0), 0);
    funnelEl.innerHTML = PHASE1_STAGES.map((stage) =>
      '<button onclick="switchPhase1View(&quot;leads&quot;); document.getElementById(&quot;phase1LeadStageFilter&quot;).value=&quot;' + escHtml(stage) + '&quot;; renderPhase1Leads();" class="campaign-funnel-button">' +
        '<span class="text-xs text-gray-500">' + escHtml(phase1UiLabel(stage)) + '</span>' +
        '<strong>' + phase1Num(funnel[stage]) + '</strong>' +
        '<div class="mt-2">' + phase1ProgressBar(totalFunnel ? (Number(funnel[stage] || 0) / totalFunnel * 100) : 0, 'bg-cyan-500') + '</div>' +
      '</button>'
    ).join('');
  }
  renderPhase1NotificationList('phase1DashboardNotifications', 8);
}

async function refreshPhase1Accounts() {
  try {
    const data = await phase1Request('/accounts');
    phase1Data.accounts = Array.isArray(data) ? data : [];
    phase1Data.profileSets = await phase1Request('/profile-sets');
    renderPhase1AccountOptions();
    renderPhase1Accounts();
    renderPhase1ProfileSets();
    renderAccountContextBar();
  } catch (e) {
    setPhase1Status('Tải tài khoản lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1Accounts() {
  const tbody = document.getElementById('phase1AccountsTbody');
  if (!tbody) return;
  const accounts = Array.isArray(phase1Data.accounts) ? phase1Data.accounts : [];
  if (!accounts.length) {
    tbody.innerHTML = phase1EmptyRow(7, 'Chưa có tài khoản chiến dịch. Đăng nhập tài khoản hoặc làm mới danh sách.');
    return;
  }
  tbody.innerHTML = accounts.map((account) => {
    const id = phase1AccountId(account);
    const limits = account.daily_limits || {};
    const daily = Object.keys(limits).length
      ? Object.keys(limits).map((key) => key + ': ' + limits[key]).join(' · ')
      : '—';
    return '<tr>' +
      '<td class="min-w-[220px]"><div class="font-medium text-white">' + escHtml(phase1AccountLabel(id)) + '</div><div class="text-xs text-gray-500 mono mt-1">' + escHtml(id) + '</div><div class="text-xs text-gray-600 mono mt-1">' + escHtml(account.own_id || '') + '</div></td>' +
      '<td><select data-account-id="' + escHtml(id) + '" onchange="updatePhase1AccountRole(this)" class="phase1-field min-w-[150px] py-1.5">' + phase1SelectOptions(PHASE1_ROLES, account.role || 'scan') + '</select></td>' +
      '<td><select data-account-id="' + escHtml(id) + '" onchange="updatePhase1AccountStatus(this)" class="phase1-field min-w-[150px] py-1.5">' + phase1SelectOptions(PHASE1_ACCOUNT_STATUSES, account.status || 'active') + '</select></td>' +
      '<td class="text-xs text-gray-400 max-w-xs">' + escHtml(daily) + '</td>' +
      '<td>' + ((account.risk_flags || []).length ? (account.risk_flags || []).map((item) => phase1Badge(item, 'text-amber-300 border-amber-900 bg-amber-950/30')).join(' ') : '<span class="text-xs text-gray-600">—</span>') + '</td>' +
      '<td class="text-gray-400">' + escHtml(account.owner || '—') + '</td>' +
      '<td><button onclick="focusPhase1ManageAccount(&quot;' + escHtml(id) + '&quot;)" class="phase1-btn secondary">Quản lý TK</button></td>' +
    '</tr>';
  }).join('');
}

async function updatePhase1AccountRole(select) {
  const accountId = select.dataset.accountId;
  if (!accountId) return;
  try {
    await phase1Post('/accounts/' + encodeURIComponent(accountId) + '/role', { role: select.value }, 'PATCH');
    setPhase1Status('Đã cập nhật vai trò cho ' + accountId + '.', 'text-emerald-400');
    await refreshPhase1Accounts();
  } catch (e) {
    setPhase1Status('Cập nhật vai trò lỗi: ' + e.message, 'text-red-400');
  }
}

async function updatePhase1AccountStatus(select) {
  const accountId = select.dataset.accountId;
  if (!accountId) return;
  try {
    await phase1Post('/accounts/' + encodeURIComponent(accountId) + '/status', { status: select.value }, 'PATCH');
    setPhase1Status('Đã cập nhật trạng thái cho ' + accountId + '.', 'text-emerald-400');
    await refreshPhase1Accounts();
    await refreshPhase1DashboardOnly();
  } catch (e) {
    setPhase1Status('Cập nhật trạng thái lỗi: ' + e.message, 'text-red-400');
  }
}

function focusPhase1ManageAccount(accountId) {
  switchTab('manage');
  syncAccountSelectors(accountId);
  loadAccountManager();
}

async function createPhase1ProfileSet() {
  const body = {
    campaign_id: document.getElementById('phase1ProfileCampaign').value.trim() || undefined,
    avatar_path: document.getElementById('phase1ProfileAvatar').value.trim() || undefined,
    display_name: document.getElementById('phase1ProfileName').value.trim() || undefined,
    bio: document.getElementById('phase1ProfileBio').value.trim() || undefined,
    target_segment: document.getElementById('phase1ProfileSegment').value.trim() || undefined,
    opening_script_id: document.getElementById('phase1ProfileScript').value.trim() || undefined,
  };
  try {
    const data = await phase1Post('/profile-sets', body);
    document.getElementById('phase1ProfileResult').textContent = 'Đã tạo ' + data.profile_set_id;
    phase1Data.profileSets = await phase1Request('/profile-sets');
    renderPhase1ProfileSets();
  } catch (e) {
    document.getElementById('phase1ProfileResult').textContent = 'Lỗi: ' + e.message;
  }
}

function renderPhase1ProfileSets() {
  const select = document.getElementById('phase1ProfileSetSelect');
  const list = document.getElementById('phase1ProfileSetsList');
  const sets = Array.isArray(phase1Data.profileSets) ? phase1Data.profileSets : [];
  if (select) {
    const cur = select.value;
    select.innerHTML = '<option value="">-- Chọn bộ hồ sơ --</option>' + sets.map((item) =>
      '<option value="' + escHtml(item.profile_set_id) + '">' + escHtml((item.display_name || item.profile_set_id) + (item.campaign_id ? ' · ' + item.campaign_id : '')) + '</option>'
    ).join('');
    if (sets.some((item) => item.profile_set_id === cur)) select.value = cur;
  }
  if (list) {
    list.innerHTML = sets.length ? sets.slice(0, 8).map((item) =>
      '<div class="rounded-lg border border-gray-800 bg-gray-950 px-3 py-2">' +
        '<div class="text-white">' + escHtml(item.display_name || item.profile_set_id) + '</div>' +
        '<div class="text-gray-500 mono mt-1">' + escHtml(item.profile_set_id) + '</div>' +
      '</div>'
    ).join('') : '<div class="text-gray-500">Chưa có bộ hồ sơ.</div>';
  }
}

async function applyPhase1ProfileSet() {
  const accountId = document.getElementById('phase1ApplyAccount').value;
  const profileSetId = document.getElementById('phase1ProfileSetSelect').value;
  if (!accountId || !profileSetId) {
    alert('Chọn tài khoản và bộ hồ sơ.');
    return;
  }
  try {
    const data = await phase1Post('/accounts/' + encodeURIComponent(accountId) + '/apply-profile-set', { profile_set_id: profileSetId });
    setPhase1Status('Đã xếp hàng cập nhật hồ sơ: ' + data.action.action_id, 'text-emerald-400');
    await refreshPhase1Queue();
  } catch (e) {
    setPhase1Status('Áp dụng bộ hồ sơ lỗi: ' + e.message, 'text-red-400');
  }
}

async function refreshPhase1DashboardOnly() {
  try {
    phase1Data.dashboard = await phase1Request('/dashboard');
    phase1Data.groupProgress = phase1Data.dashboard?.group_candidates?.progress || phase1Data.groupProgress;
    phase1Data.friendStats = phase1Data.dashboard?.friend_requests || phase1Data.friendStats;
    phase1Data.groupInviteStats = phase1Data.dashboard?.group_invites || phase1Data.groupInviteStats;
    renderPhase1Dashboard();
    renderPhase1GroupProgress();
    renderPhase1GroupInviteDashboard();
    renderPhase1FriendQueueStats();
  } catch {}
}

async function refreshPhase1Leads() {
  try {
    phase1Data.phoneLeads = await phase1Request('/phone-leads');
    renderPhase1Leads();
  } catch (e) {
    setPhase1Status('Tải khách SĐT lỗi: ' + e.message, 'text-red-400');
  }
}

async function importPhase1Phones() {
  const body = {
    text: document.getElementById('phase1PhonesText').value,
    source_id: document.getElementById('phase1PhoneSource').value.trim() || undefined,
    campaign_id: document.getElementById('phase1PhoneCampaign').value.trim() || undefined,
    segment: document.getElementById('phase1PhoneSegment').value.trim() || undefined,
  };
  try {
    const data = await phase1Post('/phone-leads/import', body);
    document.getElementById('phase1PhoneResult').textContent = 'Đã nhập ' + phase1Num(data.imported) + ' số.';
    phase1Data.phoneLeads = data.phone_leads || await phase1Request('/phone-leads');
    renderPhase1Leads();
    await refreshPhase1DashboardOnly();
  } catch (e) {
    document.getElementById('phase1PhoneResult').textContent = 'Lỗi: ' + e.message;
  }
}

async function queuePhase1PhoneResolve() {
  const accountId = document.getElementById('phase1LeadAccount').value || document.getElementById('selectedAccount').value;
  if (!accountId) {
    alert('Chọn tài khoản để dò Zalo.');
    return;
  }
  const phones = phase1ParseLines(document.getElementById('phase1PhonesText').value);
  const body = {
    account_id: accountId,
    phones,
    campaign_id: document.getElementById('phase1PhoneCampaign').value.trim() || undefined,
    run: document.getElementById('phase1ResolveRunNow').checked,
  };
  try {
    const data = await phase1Post('/phone-leads/resolve', body);
    document.getElementById('phase1PhoneResult').textContent = 'Đã xếp hàng ' + phase1Num(data.enqueued) + ' thao tác dò Zalo.';
    await refreshPhase1Queue();
    await refreshPhase1Leads();
    await refreshPhase1DashboardOnly();
  } catch (e) {
    document.getElementById('phase1PhoneResult').textContent = 'Lỗi: ' + e.message;
  }
}

async function convertPhase1Phones() {
  const accountId = document.getElementById('phase1LeadAccount').value || document.getElementById('selectedAccount').value;
  if (!accountId) {
    alert('Chọn tài khoản để dò SĐT.');
    return;
  }
  const body = {
    account_id: accountId,
    text: document.getElementById('phase1PhonesText').value,
    source_id: document.getElementById('phase1PhoneSource').value.trim() || undefined,
    campaign_id: document.getElementById('phase1PhoneCampaign').value.trim() || undefined,
    segment: document.getElementById('phase1PhoneSegment').value.trim() || undefined,
  };
  try {
    document.getElementById('phase1PhoneResult').textContent = 'Đang dò SĐT sang Zalo...';
    const data = await phase1Post('/phone-leads/convert', body);
    phase1Data.phoneLeads = data.phone_leads || await phase1Request('/phone-leads');
    renderPhase1Leads();
    await refreshPhase1Queue();
    await refreshPhase1DashboardOnly();
    const resolved = (phase1Data.phoneLeads || []).filter((lead) => lead.zalo_uid).length;
    document.getElementById('phase1PhoneResult').textContent = 'Đã dò ' + phase1Num(data.imported) + ' SĐT, hiện có ' + phase1Num(resolved) + ' Zalo.';
  } catch (e) {
    document.getElementById('phase1PhoneResult').textContent = 'Dò SĐT lỗi: ' + e.message;
  }
}

function renderPhase1Leads() {
  const tbody = document.getElementById('phase1LeadsTbody');
  if (!tbody) return;
  const resolvedFilter = document.getElementById('phase1LeadResolvedFilter')?.value || 'all';
  const stageFilter = document.getElementById('phase1LeadStageFilter')?.value || '';
  const sourceFilter = (document.getElementById('phase1LeadSourceFilter')?.value || '').trim().toLowerCase();
  const searchFilter = (document.getElementById('phase1LeadSearchFilter')?.value || '').trim().toLowerCase();
  let rows = Array.isArray(phase1Data.phoneLeads) ? phase1Data.phoneLeads.slice() : [];
  rows = rows.filter((lead) => {
    if (resolvedFilter === 'resolved' && !lead.zalo_uid) return false;
    if (resolvedFilter === 'unresolved' && lead.zalo_uid) return false;
    if (stageFilter && lead.stage !== stageFilter) return false;
    if (sourceFilter && !String(lead.source_id || '').toLowerCase().includes(sourceFilter)) return false;
    if (searchFilter) {
      const haystack = [
        lead.phone,
        lead.zalo_uid,
        lead.profile_name,
        lead.friend_status,
        lead.segment,
        lead.stage,
        lead.source_id,
        lead.campaign_id,
      ].map((value) => String(value || '').toLowerCase()).join(' ');
      if (!haystack.includes(searchFilter)) return false;
    }
    return true;
  }).sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
  if (!rows.length) {
    tbody.innerHTML = phase1EmptyRow(9, 'Không có khách SĐT phù hợp.');
    return;
  }
  tbody.innerHTML = rows.slice(0, 1000).map((lead) =>
    '<tr>' +
      '<td class="mono text-cyan-300">' + escHtml(lead.phone || '—') + '</td>' +
      '<td class="mono text-gray-400">' + escHtml(lead.zalo_uid || '—') + '</td>' +
      '<td>' + escHtml(lead.profile_name || '—') + '</td>' +
      '<td>' + escHtml(lead.friend_status || '—') + '</td>' +
      '<td>' + escHtml(lead.segment || '—') + '</td>' +
      '<td><button onclick="prefillPhase1Stage(&quot;' + escHtml(lead.zalo_uid || lead.phone || '') + '&quot;, &quot;' + escHtml(lead.stage || 'new_lead') + '&quot;)" class="hover:underline">' + phase1StatusBadge(lead.stage || 'new_lead') + '</button></td>' +
      '<td class="text-gray-500">' + escHtml(lead.source_id || '—') + '</td>' +
      '<td class="text-gray-500 whitespace-nowrap">' + escHtml(formatDateTime(lead.updated_at)) + '</td>' +
      '<td><button onclick="prefillPhase1Stage(&quot;' + escHtml(lead.zalo_uid || lead.phone || '') + '&quot;, &quot;' + escHtml(lead.stage || 'new_lead') + '&quot;)" class="phase1-btn secondary">Cập nhật giai đoạn</button></td>' +
    '</tr>'
  ).join('');
}

async function refreshPhase1Groups() {
  try {
    phase1Data.groups = await phase1Request('/group-candidates');
    phase1Data.groupProgress = await phase1Request('/group-candidates/progress');
    phase1Data.groupMembers = await phase1Request('/group-members');
    phase1Data.groupInviteStats = await phase1Request(phase1GroupInviteStatsPath());
    renderPhase1Groups();
    renderPhase1GroupProgress();
    renderPhase1GroupInviteDashboard();
    renderPhase1GroupMembers();
  } catch (e) {
    setPhase1Status('Tải nhóm tiềm năng lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1GroupProgress() {
  const el = document.getElementById('phase1GroupProgress');
  if (!el) return;
  const progress = phase1Data.groupProgress || phase1Data.dashboard?.group_candidates?.progress || {};
  const total = Number(progress.total_groups || 0);
  if (!total && !Number(progress.scanned_members || 0)) {
    el.innerHTML = '<div class="phase1-card p-4 md:col-span-3 text-sm text-gray-500">Chưa có tiến độ quét nhóm.</div>';
    return;
  }
  const inspectPercent = phase1ClampPercent(progress.inspect_percent);
  const scanPercent = phase1ClampPercent(progress.scan_percent);
  el.innerHTML =
    '<div class="phase1-card p-4">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Kiểm tra link</div>' +
      '<div class="mt-2 text-2xl font-semibold text-cyan-300">' + phase1Num(progress.inspected_groups) + '/' + phase1Num(progress.total_groups) + '</div>' +
      '<div class="mt-3">' + phase1ProgressBar(inspectPercent, 'bg-cyan-500') + '</div>' +
      '<div class="mt-2 text-xs text-gray-500">' + inspectPercent + '% đã kiểm tra</div>' +
    '</div>' +
    '<div class="phase1-card p-4">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Nhóm đã quét</div>' +
      '<div class="mt-2 text-2xl font-semibold text-emerald-300">' + phase1Num(progress.scanned_groups) + '/' + phase1Num(progress.total_groups) + '</div>' +
      '<div class="mt-3">' + phase1ProgressBar(scanPercent, 'bg-emerald-500') + '</div>' +
      '<div class="mt-2 text-xs text-gray-500">' + phase1Num(progress.scanned_members) + ' thành viên đã lưu</div>' +
    '</div>' +
    '<div class="phase1-card p-4">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Thao tác quét</div>' +
      '<div class="mt-2 text-2xl font-semibold text-white">' + phase1Num(progress.pending_actions) + '</div>' +
      '<div class="mt-2 text-xs text-gray-500">Đang chờ / đang chạy ' + phase1Num(progress.running_actions) + ' / đã vào ' + phase1Num(progress.joined_groups) + '</div>' +
    '</div>';
}

function phase1GroupInviteStatsPath() {
  const accountId = document.getElementById('phase1InviteStatsAccount')?.value || '';
  return '/group-invites/stats?limit=100' + (accountId ? ('&account_id=' + encodeURIComponent(accountId)) : '');
}

async function refreshPhase1GroupInviteStats() {
  try {
    phase1Data.groupInviteStats = await phase1Request(phase1GroupInviteStatsPath());
    renderPhase1GroupInviteDashboard();
    setPhase1Status('Đã cập nhật dashboard lời mời nhóm.', 'text-emerald-400');
  } catch (e) {
    setPhase1Status('Tải dashboard lời mời nhóm lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1GroupInviteDashboard() {
  const cardsEl = document.getElementById('phase1GroupInviteStatsCards');
  const accountsEl = document.getElementById('phase1InviteAccountStats');
  const tbody = document.getElementById('phase1InviteRecentTbody');
  if (!cardsEl || !accountsEl || !tbody) return;
  const stats = phase1Data.groupInviteStats || phase1Data.dashboard?.group_invites || {};
  const accounts = Array.isArray(stats.accounts) ? stats.accounts : [];
  const recent = Array.isArray(stats.recent) ? stats.recent : [];
  if (!stats.total && !accounts.length) {
    cardsEl.innerHTML = '<div class="text-sm text-gray-500 md:col-span-2 xl:col-span-4">Chưa có dữ liệu lời mời nhóm.</div>';
    accountsEl.innerHTML = '';
    tbody.innerHTML = phase1EmptyRow(6, 'Chưa có lời mời nhóm nào.');
    return;
  }

  cardsEl.innerHTML =
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Đang chờ</div>' +
      '<div class="mt-2 text-2xl font-semibold text-white">' + phase1Num(stats.pending) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Đã xếp hàng + đã duyệt</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Đang chạy</div>' +
      '<div class="mt-2 text-2xl font-semibold text-cyan-300">' + phase1Num(stats.running) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Mời tuần tự theo delay</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Đã mời hôm nay</div>' +
      '<div class="mt-2 text-2xl font-semibold text-emerald-300">' + phase1Num(stats.today?.sent) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Tổng thành công ' + phase1Num(stats.success) + '</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Lỗi quota / giới hạn</div>' +
      '<div class="mt-2 text-2xl font-semibold text-red-300">' + phase1Num(stats.quota_errors) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Lỗi/bị chặn ' + phase1Num(stats.failed) + '</div>' +
    '</div>';

  accountsEl.innerHTML = accounts.slice(0, 9).map((account) => {
    const usedPercent = account.daily_limit ? Math.round((Number(account.sent_today || 0) / Number(account.daily_limit || 1)) * 100) : 0;
    const lastError = account.last_error ? String(account.last_error) : '';
    return '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="flex items-start gap-2">' +
        '<div class="min-w-0 flex-1">' +
          '<div class="truncate text-sm font-medium text-white">' + escHtml(account.display_name || phase1AccountLabel(account.account_id) || account.account_id || 'tài khoản') + '</div>' +
          '<div class="mono truncate text-xs text-gray-600">' + escHtml(account.account_id || '') + '</div>' +
        '</div>' +
        phase1StatusBadge(account.status || 'unknown') +
      '</div>' +
      '<div class="mt-3">' + phase1ProgressBar(usedPercent, account.quota_errors ? 'bg-red-500' : 'bg-sky-500') + '</div>' +
      '<div class="mt-2 text-xs text-gray-500">Hôm nay ' + phase1Num(account.sent_today) + '/' + phase1Num(account.daily_limit) + ' / còn lại ' + phase1Num(account.remaining_today) + '</div>' +
      '<div class="mt-1 text-xs text-gray-600">Chờ ' + phase1Num(Number(account.queued || 0) + Number(account.approved || 0)) + ' / chạy ' + phase1Num(account.running) + ' / thành công ' + phase1Num(account.success) + ' / lỗi ' + phase1Num(account.failed) + '</div>' +
      (lastError ? '<div class="mt-2 truncate text-xs text-red-300" title="' + escHtml(lastError) + '">Lỗi gần nhất: ' + escHtml(lastError) + '</div>' : '') +
      (account.last_action_at ? '<div class="mt-1 text-xs text-gray-600">Cập nhật ' + escHtml(formatDateTime(account.last_action_at)) + '</div>' : '') +
    '</div>';
  }).join('');

  if (!accountsEl.innerHTML) {
    accountsEl.innerHTML = '<div class="text-sm text-gray-500 md:col-span-2 xl:col-span-3">Chưa có tài khoản phù hợp bộ lọc.</div>';
  }
  if (!recent.length) {
    tbody.innerHTML = phase1EmptyRow(6, 'Chưa có lời mời nhóm nào cho bộ lọc hiện tại.');
    return;
  }
  tbody.innerHTML = recent.map((item) => {
    const errorText = item.error || item.reason || (item.quota_like_error ? 'Có dấu hiệu quota/limit' : '—');
    const groupText = Array.isArray(item.target_group_ids) && item.target_group_ids.length ? item.target_group_ids.join(', ') : '—';
    return '<tr>' +
      '<td class="min-w-[180px]"><div class="truncate text-white">' + escHtml(item.display_name || phase1AccountLabel(item.account_id) || item.account_id || '—') + '</div><div class="mono truncate text-xs text-gray-600">' + escHtml(item.account_id || '—') + '</div></td>' +
      '<td class="mono text-gray-400">' + escHtml(groupText) + (item.source_group_id ? '<div class="mt-1 text-xs text-gray-600">Nguồn ' + escHtml(item.source_group_id) + '</div>' : '') + '</td>' +
      '<td class="mono text-cyan-300">' + escHtml(item.target_uid || '—') + '</td>' +
      '<td>' + phase1StatusBadge(item.status || 'queued') + '</td>' +
      '<td class="text-gray-500 whitespace-nowrap">' + escHtml(formatDateTime(item.executed_at || item.started_at || item.updated_at || item.created_at)) + '</td>' +
      '<td class="max-w-xs truncate ' + (item.quota_like_error ? 'text-red-300' : 'text-gray-500') + '" title="' + escHtml(errorText) + '">' + escHtml(errorText) + '</td>' +
    '</tr>';
  }).join('');
}

async function importPhase1Groups() {
  const body = {
    text: document.getElementById('phase1GroupLinksText').value,
    source_id: document.getElementById('phase1GroupSource').value.trim() || undefined,
    campaign_id: document.getElementById('phase1GroupCampaign').value.trim() || undefined,
    keywords: phase1ParseCsvKeywords(document.getElementById('phase1GroupKeywords').value),
    pain_signals: phase1ParseCsvKeywords(document.getElementById('phase1GroupPainText').value),
  };
  try {
    const data = await phase1Post('/group-candidates/import', body);
    document.getElementById('phase1GroupResult').textContent = 'Đã nhập ' + phase1Num(data.imported) + ' nhóm.';
    phase1Data.groups = data.group_candidates || await phase1Request('/group-candidates');
    phase1Data.groupProgress = await phase1Request('/group-candidates/progress');
    renderPhase1Groups();
    renderPhase1GroupProgress();
    await refreshPhase1DashboardOnly();
  } catch (e) {
    document.getElementById('phase1GroupResult').textContent = 'Lỗi: ' + e.message;
  }
}

async function queuePhase1GroupInspect() {
  const accountId = document.getElementById('phase1GroupAccount').value || document.getElementById('selectedAccount').value;
  if (!accountId) {
    alert('Chọn tài khoản để kiểm tra nhóm.');
    return;
  }
  const body = {
    account_id: accountId,
    links: phase1ParseLines(document.getElementById('phase1GroupLinksText').value),
    campaign_id: document.getElementById('phase1GroupCampaign').value.trim() || undefined,
    run: document.getElementById('phase1InspectRunNow').checked,
  };
  try {
    const data = await phase1Post('/group-candidates/inspect', body);
    document.getElementById('phase1GroupResult').textContent = 'Đã xếp hàng ' + phase1Num(data.enqueued) + ' thao tác kiểm tra.';
    await refreshPhase1Queue();
    await refreshPhase1Groups();
    await refreshPhase1DashboardOnly();
  } catch (e) {
    document.getElementById('phase1GroupResult').textContent = 'Lỗi: ' + e.message;
  }
}

async function convertPhase1GroupLinksToMembers() {
  const accountId = document.getElementById('phase1GroupAccount').value || document.getElementById('selectedAccount').value;
  if (!accountId) {
    alert('Chọn tài khoản để chuyển link nhóm.');
    return;
  }
  const body = {
    account_id: accountId,
    text: document.getElementById('phase1GroupLinksText').value,
    source_id: document.getElementById('phase1GroupSource').value.trim() || undefined,
    campaign_id: document.getElementById('phase1GroupCampaign').value.trim() || undefined,
    keywords: phase1ParseCsvKeywords(document.getElementById('phase1GroupKeywords').value),
    pain_signals: phase1ParseCsvKeywords(document.getElementById('phase1GroupPainText').value),
    max_members: Number(document.getElementById('phase1GroupMaxMembers')?.value || 1000),
    join_before_scan: !!document.getElementById('phase1GroupJoinBeforeScan')?.checked,
  };
  try {
    document.getElementById('phase1GroupResult').textContent = 'Đang kiểm tra link và quét thành viên...';
    const data = await phase1Post('/group-candidates/convert-members', body);
    phase1Data.groups = await phase1Request('/group-candidates');
    phase1Data.groupProgress = await phase1Request('/group-candidates/progress');
    phase1Data.groupMembers = data.group_members || await phase1Request('/group-members');
    renderPhase1Groups();
    renderPhase1GroupProgress();
    renderPhase1GroupMembers();
    await refreshPhase1Queue();
    await refreshPhase1DashboardOnly();
    const groupIds = Array.from(new Set((phase1Data.groupMembers || []).map((member) => member.group_id).filter(Boolean)));
    if (groupIds.length === 1) document.getElementById('phase1MemberGroupFilter').value = groupIds[0];
    document.getElementById('phase1GroupResult').textContent = 'Đã chuyển ' + phase1Num(data.imported) + ' nhóm, lấy được ' + phase1Num((data.group_members || []).length) + ' thành viên.';
    await savePhase1GroupMembersCsv();
  } catch (e) {
    document.getElementById('phase1GroupResult').textContent = 'Chuyển link nhóm lỗi: ' + e.message;
  }
}

function renderPhase1Groups() {
  const tbody = document.getElementById('phase1GroupsTbody');
  if (!tbody) return;
  const statusFilter = document.getElementById('phase1GroupStatusFilter')?.value || 'all';
  const searchFilter = (document.getElementById('phase1GroupSearchFilter')?.value || '').trim().toLowerCase();
  let rows = Array.isArray(phase1Data.groups) ? phase1Data.groups.slice() : [];
  if (statusFilter !== 'all') rows = rows.filter((group) => group.status === statusFilter);
  if (searchFilter) {
    rows = rows.filter((group) => [
      group.group_link,
      group.group_id,
      group.name,
      group.status,
      group.recommended_action,
      group.source_id,
      group.campaign_id,
    ].map((value) => String(value || '').toLowerCase()).join(' ').includes(searchFilter));
  }
  rows.sort((a, b) => Number(b.score || 0) - Number(a.score || 0) || String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
  if (!rows.length) {
    tbody.innerHTML = phase1EmptyRow(8, 'Không có nhóm tiềm năng phù hợp.');
    return;
  }
  tbody.innerHTML = rows.slice(0, 1000).map((group) => {
    const identifier = group.group_id || group.group_link || '';
    return '<tr>' +
      '<td class="min-w-[220px]"><div class="text-cyan-300 truncate max-w-xs">' + escHtml(group.group_link || '—') + '</div><button onclick="openPhase1Drawer(&quot;JSON nhóm&quot;, &quot;' + escHtml(identifier) + '&quot;, phase1FindGroup(&quot;' + escHtml(identifier) + '&quot;))" class="text-xs text-gray-500 hover:text-white mt-1">JSON gốc</button></td>' +
      '<td class="mono text-gray-400">' + escHtml(group.group_id || '—') + '</td>' +
      '<td>' + escHtml(group.name || '—') + '</td>' +
      '<td>' + phase1Num(group.member_count) + '</td>' +
      '<td class="font-semibold text-white">' + phase1Num(group.score) + '</td>' +
      '<td>' + phase1StatusBadge(group.status || 'new') + '</td>' +
      '<td class="max-w-xs text-gray-400">' + escHtml(group.recommended_action || '—') + '</td>' +
      '<td><div class="group-table-actions">' +
        '<button onclick="prefillPhase1GroupScore(&quot;' + escHtml(identifier) + '&quot;)" class="phase1-btn secondary">Chấm điểm</button>' +
        '<button onclick="scanPhase1GroupMembers(&quot;' + escHtml(identifier) + '&quot;)" class="phase1-btn secondary">Quét thành viên</button>' +
        (group.group_id ? '<button onclick="prefillPhase1FriendBatchGroup(&quot;' + escHtml(group.group_id) + '&quot;)" class="phase1-btn secondary">Kết bạn</button>' : '') +
        (group.group_id ? '<button onclick="prefillPhase1InviteBatchGroup(&quot;' + escHtml(group.group_id) + '&quot;)" class="phase1-btn secondary">Nguồn mời</button>' : '') +
        (group.group_id ? '<button onclick="prefillPhase1MessageBatchGroup(&quot;' + escHtml(group.group_id) + '&quot;)" class="phase1-btn secondary">Nhắn tin</button>' : '') +
      '</div></td>' +
    '</tr>';
  }).join('');
}

function phase1FindGroup(identifier) {
  return (phase1Data.groups || []).find((group) =>
    group.group_id === identifier || group.group_link === identifier
  ) || null;
}

function openPhase1GroupDisclosure(id) {
  const details = document.getElementById(id);
  if (!details) return;
  details.open = true;
  setTimeout(() => details.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 0);
}

function prefillPhase1GroupScore(identifier) {
  document.getElementById('phase1ScoreGroupId').value = identifier || '';
  openPhase1GroupDisclosure('phase1GroupScoreDetails');
  switchPhase1View('groups');
}

function prefillPhase1FriendBatchGroup(groupId) {
  const input = document.getElementById('phase1FriendGroupId');
  if (input) input.value = groupId || '';
  const memberFilter = document.getElementById('phase1MemberGroupFilter');
  if (memberFilter && groupId) memberFilter.value = groupId;
  const account = document.getElementById('phase1FriendAccount');
  const groupAccount = document.getElementById('phase1GroupAccount');
  const selectedAccount = document.getElementById('selectedAccount');
  if (account && !account.value) account.value = groupAccount?.value || selectedAccount?.value || '';
  const result = document.getElementById('phase1FriendResult');
  if (result) result.textContent = 'Đã chọn ID nhóm ' + groupId + '. Bấm Xem thử để kiểm tra danh sách trước khi gửi.';
  openPhase1GroupDisclosure('phase1GroupFollowupDetails');
}

function prefillPhase1FriendBatchUid(uid) {
  const textarea = document.getElementById('phase1FriendUids');
  if (!textarea || !uid) return;
  const values = new Set(phase1ParseLines(textarea.value));
  values.add(uid);
  textarea.value = Array.from(values).join('\\n');
  const result = document.getElementById('phase1FriendResult');
  if (result) result.textContent = 'Đã thêm UID ' + uid + ' vào danh sách gửi.';
  openPhase1GroupDisclosure('phase1GroupFollowupDetails');
}

function prefillPhase1InviteBatchGroup(groupId) {
  const input = document.getElementById('phase1InviteSourceGroupId');
  if (input) input.value = groupId || '';
  const memberFilter = document.getElementById('phase1MemberGroupFilter');
  if (memberFilter && groupId) memberFilter.value = groupId;
  const account = document.getElementById('phase1InviteAccount');
  const groupAccount = document.getElementById('phase1GroupAccount');
  const selectedAccount = document.getElementById('selectedAccount');
  if (account && !account.value) account.value = groupAccount?.value || selectedAccount?.value || '';
  const result = document.getElementById('phase1GroupInviteResult');
  if (result) result.textContent = 'Đã chọn nhóm nguồn ' + groupId + '. Nhập ID nhóm đích rồi bấm Xem thử trước khi mời.';
  openPhase1GroupDisclosure('phase1GroupFollowupDetails');
}

function prefillPhase1InviteBatchUid(uid) {
  const textarea = document.getElementById('phase1InviteUids');
  if (!textarea || !uid) return;
  const values = new Set(parsePhase1InviteManualUids(textarea.value));
  values.add(uid);
  textarea.value = Array.from(values).join('\\n');
  const result = document.getElementById('phase1GroupInviteResult');
  if (result) result.textContent = 'Đã thêm UID ' + uid + ' vào danh sách mời vào nhóm.';
  openPhase1GroupDisclosure('phase1GroupFollowupDetails');
}

function parsePhase1InviteManualUids(text) {
  return String(text || '')
    .split(/[\\n,;\\t ]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildPhase1InviteGroupUids(sourceMembers, sourceGroupId, manualText) {
  const selectedSourceGroupId = String(sourceGroupId || '').trim();
  const seen = new Set();
  const uids = [];
  function add(uid) {
    const value = String(uid || '').trim();
    if (!value || seen.has(value)) return;
    seen.add(value);
    uids.push(value);
  }
  if (selectedSourceGroupId) {
    (sourceMembers || []).forEach((member) => {
      if (String(member.group_id || '') === selectedSourceGroupId) add(member.zalo_uid);
    });
  }
  parsePhase1InviteManualUids(manualText).forEach(add);
  return uids;
}

function prefillPhase1MessageBatchGroup(groupId) {
  const input = document.getElementById('phase1MessageGroupId');
  if (input) input.value = groupId || '';
  const memberFilter = document.getElementById('phase1MemberGroupFilter');
  if (memberFilter && groupId) memberFilter.value = groupId;
  const account = document.getElementById('phase1MessageAccount');
  const groupAccount = document.getElementById('phase1GroupAccount');
  const selectedAccount = document.getElementById('selectedAccount');
  if (account && !account.value) account.value = groupAccount?.value || selectedAccount?.value || '';
  const result = document.getElementById('phase1MessageResult');
  if (result) result.textContent = 'Đã chọn ID nhóm ' + groupId + '. Bấm Xem thử để kiểm tra danh sách trước khi gửi tin.';
  openPhase1GroupDisclosure('phase1GroupFollowupDetails');
}

function prefillPhase1MessageBatchUid(uid) {
  const textarea = document.getElementById('phase1MessageUids');
  if (!textarea || !uid) return;
  const values = new Set(phase1ParseLines(textarea.value));
  values.add(uid);
  textarea.value = Array.from(values).join('\\n');
  const result = document.getElementById('phase1MessageResult');
  if (result) result.textContent = 'Đã thêm UID ' + uid + ' vào danh sách gửi tin.';
  openPhase1GroupDisclosure('phase1GroupFollowupDetails');
}

async function scorePhase1Group() {
  const identifier = document.getElementById('phase1ScoreGroupId').value.trim();
  if (!identifier) {
    alert('Nhập ID nhóm hoặc link nhóm.');
    return;
  }
  const body = {
    activity_score: Number(document.getElementById('phase1ScoreActivity').value || 0),
    leader_score: Number(document.getElementById('phase1ScoreLeader').value || 0),
    pain_score: Number(document.getElementById('phase1ScorePain').value || 0),
    duplicate_penalty: Number(document.getElementById('phase1ScoreDuplicate').value || 0),
    recommended_action: document.getElementById('phase1RecommendedAction').value.trim() || undefined,
  };
  try {
    const data = await phase1Post('/group-candidates/' + encodeURIComponent(identifier) + '/score', body);
    document.getElementById('phase1GroupResult').textContent = 'Điểm nhóm ' + (data.group_id || data.group_link) + ': ' + data.score;
    await refreshPhase1Groups();
    await refreshPhase1DashboardOnly();
  } catch (e) {
    document.getElementById('phase1GroupResult').textContent = 'Chấm điểm lỗi: ' + e.message;
  }
}

async function scanPhase1GroupMembers(identifier) {
  const accountId = document.getElementById('phase1GroupAccount').value || document.getElementById('selectedAccount').value;
  if (!accountId) {
    alert('Chọn tài khoản để quét.');
    return;
  }
  try {
    const data = await phase1Post('/group-candidates/' + encodeURIComponent(identifier) + '/scan-members', {
      account_id: accountId,
      campaign_id: document.getElementById('phase1GroupCampaign').value.trim() || undefined,
      max_members: Number(document.getElementById('phase1GroupMaxMembers')?.value || 1000),
      join_before_scan: !!document.getElementById('phase1GroupJoinBeforeScan')?.checked,
      run: true,
    });
    setPhase1Status('Đã xếp hàng quét thành viên: ' + data.action.action_id, 'text-emerald-400');
    if (data.executed?.status === 'success') {
      setPhase1Status('Đã quét thành viên: ' + phase1Num(data.executed.result?.scanned) + '/' + phase1Num(data.executed.result?.total_candidates), 'text-emerald-400');
    }
    await refreshPhase1Queue();
    await refreshPhase1Groups();
  } catch (e) {
    setPhase1Status('Xếp hàng quét thành viên lỗi: ' + e.message, 'text-red-400');
  }
}

function buildPhase1FriendBatchBody(run) {
  const accountId = document.getElementById('phase1FriendAccount').value || document.getElementById('phase1GroupAccount').value || document.getElementById('selectedAccount').value;
  if (!accountId) throw new Error('Chọn tài khoản gửi kết bạn.');
  const groupId = document.getElementById('phase1FriendGroupId').value.trim();
  const uids = phase1ParseLines(document.getElementById('phase1FriendUids').value);
  if (!groupId && !uids.length) throw new Error('Nhập ID nhóm đã quét hoặc danh sách UID.');
  return {
    account_id: accountId,
    group_id: groupId || undefined,
    uids: uids.length ? uids : undefined,
    limit: Number(document.getElementById('phase1FriendLimit').value || 5),
    delay_ms: Number(document.getElementById('phase1FriendDelay').value || 60000),
    jitter_ms: Number(document.getElementById('phase1FriendJitter').value || 15000),
    campaign_id: document.getElementById('phase1FriendCampaign').value.trim() || undefined,
    message: document.getElementById('phase1FriendMessage').value.trim() || 'Xin chào, mình muốn kết bạn với bạn.',
    dry_run: !run,
    run: !!run,
  };
}

function renderPhase1FriendBatchResult(data, dryRun) {
  const el = document.getElementById('phase1FriendResult');
  if (!el) return;
  const rate = data.rate_limit || {};
  const lines = [
    dryRun ? 'Xem thử OK, chưa gửi lời mời.' : 'Đã tạo danh sách kết bạn hàng loạt.',
    'Nguồn: ' + phase1UiLabel(data.source || 'uids') + (data.group_id ? (' / ID nhóm=' + data.group_id) : ''),
    'Yêu cầu: ' + phase1Num(data.requested) + ', đã chọn/xếp hàng: ' + phase1Num(data.selected ?? data.enqueued),
    'Độ trễ: ' + phase1Num(rate.delay_ms) + 'ms, dao động: ' + phase1Num(rate.jitter_ms) + 'ms, còn hôm nay: ' + phase1Num(rate.remaining_today),
  ];
  if (Array.isArray(data.uids) && data.uids.length) {
    lines.push('UID xem trước: ' + data.uids.slice(0, 10).join(', ') + (data.uids.length > 10 ? ', ...' : ''));
  }
  if (Array.isArray(data.executed) && data.executed.length) {
    const success = data.executed.filter((item) => item.status === 'success').length;
    lines.push('Đã chạy: ' + phase1Num(data.executed.length) + ', thành công: ' + phase1Num(success));
  } else if (Array.isArray(data.actions) && data.actions.length) {
    lines.push('Thao tác đã duyệt: ' + data.actions.slice(0, 5).map((item) => item.action_id).join(', ') + (data.actions.length > 5 ? ', ...' : ''));
  }
  el.textContent = lines.join('\\n');
}

async function dryRunPhase1FriendBatch() {
  try {
    const data = await phase1Post('/friend-requests/batch', buildPhase1FriendBatchBody(false));
    renderPhase1FriendBatchResult(data, true);
    setPhase1Status('Xem thử danh sách kết bạn OK.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1FriendResult').textContent = 'Xem thử lỗi: ' + e.message;
    setPhase1Status('Xem thử danh sách kết bạn lỗi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1FriendBatch() {
  try {
    const body = buildPhase1FriendBatchBody(true);
    const delayMs = Math.max(Number(body.delay_ms || 0), 30000);
    const limit = Number(body.limit || 0);
    const minutes = limit > 1 ? Math.ceil(((limit - 1) * delayMs) / 60000) : 0;
    if (!confirm('Gửi lời mời kết bạn thật cho tối đa ' + limit + ' UID? Thời gian ước tính tối thiểu ' + minutes + ' phút.')) return;
    document.getElementById('phase1FriendResult').textContent = 'Đang gửi kết bạn hàng loạt...';
    const data = await phase1Post('/friend-requests/batch', body);
    renderPhase1FriendBatchResult(data, false);
    await refreshPhase1Queue();
    setPhase1Status('Đã gửi kết bạn hàng loạt.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1FriendResult').textContent = 'Gửi hàng loạt lỗi: ' + e.message;
    setPhase1Status('Gửi kết bạn hàng loạt lỗi: ' + e.message, 'text-red-400');
  }
}

function buildPhase1GroupInviteBody(run) {
  const accountId = document.getElementById('phase1InviteAccount').value || document.getElementById('phase1GroupAccount').value || document.getElementById('selectedAccount').value;
  if (!accountId) throw new Error('Chọn tài khoản mời.');
  const targetGroupId = document.getElementById('phase1InviteTargetGroupId').value.trim();
  if (!targetGroupId) throw new Error('Nhập ID nhóm đích.');
  const sourceGroupId = document.getElementById('phase1InviteSourceGroupId').value.trim();
  const manualUids = parsePhase1InviteManualUids(document.getElementById('phase1InviteUids').value);
  const previewUids = buildPhase1InviteGroupUids(phase1Data.groupMembers || [], sourceGroupId, document.getElementById('phase1InviteUids').value);
  if (!sourceGroupId && !previewUids.length) throw new Error('Nhập UID hoặc chọn nhóm nguồn đã quét.');
  return {
    account_id: accountId,
    target_group_id: targetGroupId,
    source_group_id: sourceGroupId || undefined,
    uids: manualUids.length ? manualUids : undefined,
    limit: Number(document.getElementById('phase1InviteLimit').value || 5),
    delay_ms: Number(document.getElementById('phase1InviteDelay').value || 60000),
    jitter_ms: Number(document.getElementById('phase1InviteJitter').value || 15000),
    campaign_id: document.getElementById('phase1InviteCampaign').value.trim() || undefined,
    dry_run: !run,
    run: !!run,
  };
}

function renderPhase1GroupInviteResult(data, dryRun) {
  const el = document.getElementById('phase1GroupInviteResult');
  if (!el) return;
  const rate = data.rate_limit || {};
  const lines = [
    dryRun ? 'Xem thử OK, chưa mời vào nhóm.' : 'Đã tạo danh sách mời vào nhóm.',
    'Nguồn: ' + phase1UiLabel(data.source || 'uids') + (data.source_group_id ? (' / nhóm nguồn=' + data.source_group_id) : ''),
    'Nhóm đích: ' + (data.target_group_id || '—'),
    'Yêu cầu: ' + phase1Num(data.requested) + ', đã chọn/xếp hàng: ' + phase1Num(data.selected ?? data.enqueued),
    'Độ trễ: ' + phase1Num(rate.delay_ms) + 'ms, dao động: ' + phase1Num(rate.jitter_ms) + 'ms, còn hôm nay: ' + phase1Num(rate.remaining_today),
  ];
  if (Array.isArray(data.uids) && data.uids.length) {
    lines.push('UID xem trước: ' + data.uids.slice(0, 10).join(', ') + (data.uids.length > 10 ? ', ...' : ''));
  }
  if (Array.isArray(data.executed) && data.executed.length) {
    const success = data.executed.filter((item) => item.status === 'success').length;
    const quota = data.executed.filter((item) => item.quota_like_error).length;
    lines.push('Đã chạy: ' + phase1Num(data.executed.length) + ', thành công: ' + phase1Num(success) + ', lỗi quota: ' + phase1Num(quota));
  } else if (Array.isArray(data.actions) && data.actions.length) {
    lines.push('Thao tác đã duyệt: ' + data.actions.slice(0, 5).map((item) => item.action_id).join(', ') + (data.actions.length > 5 ? ', ...' : ''));
  }
  el.textContent = lines.join('\\n');
}

async function dryRunPhase1GroupInviteBatch() {
  try {
    const data = await phase1Post('/group-invites/batch', buildPhase1GroupInviteBody(false));
    renderPhase1GroupInviteResult(data, true);
    setPhase1Status('Xem thử danh sách mời vào nhóm OK.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1GroupInviteResult').textContent = 'Xem thử lỗi: ' + e.message;
    setPhase1Status('Xem thử danh sách mời vào nhóm lỗi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1GroupInviteBatch() {
  try {
    const body = buildPhase1GroupInviteBody(true);
    const delayMs = Math.max(Number(body.delay_ms || 0), 30000);
    const limit = Number(body.limit || 0);
    const minutes = limit > 1 ? Math.ceil(((limit - 1) * delayMs) / 60000) : 0;
    if (!confirm('Mời thật tối đa ' + limit + ' UID vào nhóm ' + body.target_group_id + '? Thời gian ước tính tối thiểu ' + minutes + ' phút. Nếu Zalo báo quota, batch sẽ tự dừng.')) return;
    document.getElementById('phase1GroupInviteResult').textContent = 'Đang mời vào nhóm theo lô...';
    const data = await phase1Post('/group-invites/batch', body);
    renderPhase1GroupInviteResult(data, false);
    await refreshPhase1Queue();
    await refreshPhase1GroupInviteStats();
    setPhase1Status('Đã xử lý batch mời vào nhóm.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1GroupInviteResult').textContent = 'Mời vào nhóm lỗi: ' + e.message;
    setPhase1Status('Mời vào nhóm lỗi: ' + e.message, 'text-red-400');
  }
}

function phase1InviteSetResult(text) {
  const el = document.getElementById('phase1InviteResult');
  if (el) el.textContent = text;
}

function phase1InviteRowsFromJson(id) {
  const raw = document.getElementById(id)?.value.trim();
  if (!raw) throw new Error('Nhập JSON rows trước.');
  const parsed = JSON.parse(raw);
  const rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.rows) ? parsed.rows : [];
  if (!rows.length) throw new Error('JSON phải là mảng hoặc object có rows.');
  return rows;
}

function phase1FindInviteCandidate(candidateId) {
  return (phase1Data.inviteCandidates || []).find((candidate) => candidate.candidate_id === candidateId) || null;
}

function phase1SelectedInviteCandidateIds() {
  return Array.from(document.querySelectorAll('.phase1-invite-candidate-check:checked'))
    .map((item) => item.dataset.candidateId)
    .filter(Boolean);
}

function phase1InviteCandidateLimit() {
  const n = Number(document.getElementById('phase1InviteCandidateLimit')?.value || 500);
  if (!Number.isFinite(n)) return 500;
  return Math.max(50, Math.min(2000, Math.floor(n)));
}

function phase1GroupManagerSetResult(text, cls = 'text-gray-500') {
  const el = document.getElementById('phase1GroupManagerResult');
  if (!el) return;
  el.textContent = text;
  el.className = 'text-xs ' + cls;
}

function phase1SourceGroupTags(group) {
  if (Array.isArray(group?.matched_keywords)) return group.matched_keywords.filter(Boolean);
  return phase1ParseCsvKeywords(group?.matched_keywords || group?.tags || '');
}

function phase1SourceGroupPriorityBadge(priority) {
  const value = phase1Label(priority, 'Medium');
  const cls = {
    High: 'text-emerald-300 border-emerald-900 bg-emerald-950/30',
    Medium: 'text-amber-300 border-amber-900 bg-amber-950/30',
    'Side pool': 'text-cyan-300 border-cyan-900 bg-cyan-950/30',
    Exclude: 'text-red-300 border-red-900 bg-red-950/30',
  }[value] || 'text-gray-300 border-gray-700 bg-gray-950';
  return phase1Badge(phase1UiLabel(value), cls);
}

function phase1GroupManagerIsInternalValue(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .includes('cdtet');
}

function phase1GroupManagerIsInternalTarget(target) {
  return !!target && [
    target.target_group_id,
    target.target_group_name,
    target.target_link,
    target.owner_account,
  ].some((value) => phase1GroupManagerIsInternalValue(value));
}

function phase1GroupManagerPublicTargetId(group) {
  const targetId = group?.matched_target_group_id || '';
  if (!targetId) return '';
  const target = (phase1Data.inviteTargetGroups || []).find((item) => item.target_group_id === targetId);
  return target && phase1GroupManagerIsInternalTarget(target) ? '' : targetId;
}

function phase1GroupManagerTarget(group) {
  const targetId = phase1GroupManagerPublicTargetId(group);
  if (!targetId) return null;
  return (phase1Data.inviteTargetGroups || []).find((target) => target.target_group_id === targetId) || null;
}

function phase1GroupManagerTargetLabel(targetId) {
  const target = (phase1Data.inviteTargetGroups || []).find((item) => item.target_group_id === targetId);
  if (phase1GroupManagerIsInternalTarget(target)) return 'Nhóm nội bộ bị chặn';
  if (!target) return targetId || 'Chưa map';
  return target.target_group_name || target.target_group_id || targetId;
}

function phase1GroupManagerTargetOptions(selectedId = '') {
  const targets = (Array.isArray(phase1Data.inviteTargetGroups) ? phase1Data.inviteTargetGroups.slice() : [])
    .filter((target) => !phase1GroupManagerIsInternalTarget(target));
  targets.sort((a, b) => String(a.canonical_cluster || '').localeCompare(String(b.canonical_cluster || ''))
    || String(a.target_group_name || '').localeCompare(String(b.target_group_name || '')));
  const selectedTarget = (phase1Data.inviteTargetGroups || []).find((target) => target.target_group_id === selectedId);
  const safeSelectedId = phase1GroupManagerIsInternalTarget(selectedTarget) ? '' : selectedId;
  let html = '<option value="">-- Chưa map nhóm đích --</option>';
  if (safeSelectedId && !targets.some((target) => target.target_group_id === safeSelectedId)) {
    html += '<option value="' + escHtml(safeSelectedId) + '" selected>' + escHtml(safeSelectedId + ' (không còn trong danh sách đích)') + '</option>';
  }
  html += targets.map((target) => {
    const id = target.target_group_id || '';
    const label = (target.target_group_name || id) + (target.canonical_cluster ? (' · ' + target.canonical_cluster) : '');
    return '<option value="' + escHtml(id) + '"' + (id === safeSelectedId ? ' selected' : '') + '>' + escHtml(label) + '</option>';
  }).join('');
  return html;
}

function seedPhase1GroupManagerTargetSelect(selectedId) {
  const select = document.getElementById('phase1GroupManagerTarget');
  if (!select) return;
  const current = selectedId !== undefined ? selectedId : select.value;
  select.innerHTML = phase1GroupManagerTargetOptions(current || '');
  select.value = current || '';
}

function resetPhase1GroupManagerForm() {
  const values = {
    phase1GroupManagerSourceId: '',
    phase1GroupManagerLink: '',
    phase1GroupManagerName: '',
    phase1GroupManagerCluster: '',
    phase1GroupManagerPriority: 'Medium',
    phase1GroupManagerStatus: 'needs_review',
    phase1GroupManagerTags: '',
    phase1GroupManagerAccount: '',
    phase1GroupManagerMemberCount: '',
    phase1GroupManagerScore: '',
  };
  Object.entries(values).forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.value = value;
  });
  seedPhase1GroupManagerTargetSelect('');
  phase1GroupManagerSetResult('Sẵn sàng thêm nhóm nguồn.', 'text-gray-500');
}

function buildPhase1GroupManagerBody() {
  const sourceId = document.getElementById('phase1GroupManagerSourceId')?.value.trim();
  const link = document.getElementById('phase1GroupManagerLink')?.value.trim();
  const memberCountRaw = document.getElementById('phase1GroupManagerMemberCount')?.value.trim();
  const scoreRaw = document.getElementById('phase1GroupManagerScore')?.value.trim();
  return {
    source_group_id: sourceId || undefined,
    source_link: link || undefined,
    source_group_name: document.getElementById('phase1GroupManagerName')?.value.trim() || undefined,
    matched_target_group_id: document.getElementById('phase1GroupManagerTarget')?.value || '',
    canonical_cluster: document.getElementById('phase1GroupManagerCluster')?.value || undefined,
    priority: document.getElementById('phase1GroupManagerPriority')?.value || 'Medium',
    status: document.getElementById('phase1GroupManagerStatus')?.value || 'needs_review',
    tags: phase1ParseCsvKeywords(document.getElementById('phase1GroupManagerTags')?.value || ''),
    source_account: document.getElementById('phase1GroupManagerAccount')?.value.trim() || undefined,
    member_count: memberCountRaw ? Number(memberCountRaw) : undefined,
    conversion_score: scoreRaw ? Number(scoreRaw) : undefined,
  };
}

async function savePhase1SourceGroup() {
  try {
    const sourceId = document.getElementById('phase1GroupManagerSourceId')?.value.trim();
    const body = buildPhase1GroupManagerBody();
    if (!sourceId && !body.source_link) throw new Error('Nhập link nhóm nguồn.');
    phase1GroupManagerSetResult('Đang lưu nhóm nguồn...', 'text-cyan-400');
    const data = sourceId
      ? await phase1Post('/invite-source-groups/' + encodeURIComponent(sourceId), body, 'PATCH')
      : await phase1Post('/invite-source-groups', body);
    phase1Data.inviteSourceGroups = Array.isArray(data.groups) ? data.groups : phase1Data.inviteSourceGroups;
    renderPhase1GroupManager();
    renderPhase1InviteStats();
    renderPhase1Dashboard();
    if (data.group?.source_group_id) editPhase1SourceGroup(data.group.source_group_id, false);
    phase1GroupManagerSetResult('Đã lưu nhóm nguồn ' + phase1Label(data.group?.source_group_id) + '.', 'text-emerald-400');
    setPhase1Status('Đã cập nhật nhóm nguồn kéo nhóm.', 'text-emerald-400');
  } catch (e) {
    phase1GroupManagerSetResult('Lỗi: ' + e.message, 'text-red-400');
    setPhase1Status('Lưu nhóm nguồn lỗi: ' + e.message, 'text-red-400');
  }
}

function editPhase1SourceGroup(sourceGroupId, focus = true) {
  const group = (phase1Data.inviteSourceGroups || []).find((item) => item.source_group_id === sourceGroupId);
  if (!group) {
    phase1GroupManagerSetResult('Không tìm thấy nhóm nguồn ' + sourceGroupId + '.', 'text-red-400');
    return;
  }
  const values = {
    phase1GroupManagerSourceId: group.source_group_id || '',
    phase1GroupManagerLink: group.source_link || '',
    phase1GroupManagerName: group.source_group_name || '',
    phase1GroupManagerCluster: group.canonical_cluster || '',
    phase1GroupManagerPriority: group.priority || 'Medium',
    phase1GroupManagerStatus: group.status || 'needs_review',
    phase1GroupManagerTags: phase1SourceGroupTags(group).join(', '),
    phase1GroupManagerAccount: group.source_account || '',
    phase1GroupManagerMemberCount: group.member_count ?? '',
    phase1GroupManagerScore: group.conversion_score ?? '',
  };
  Object.entries(values).forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.value = value;
  });
  seedPhase1GroupManagerTargetSelect(group.matched_target_group_id || '');
  phase1GroupManagerSetResult('Đang sửa nhóm nguồn ' + phase1Label(group.source_group_name || group.source_group_id) + '.', 'text-cyan-400');
  if (focus) document.getElementById('phase1GroupManagerLink')?.focus();
}

async function quickUpdatePhase1SourceGroup(sourceGroupId, patch) {
  if (!sourceGroupId) return;
  try {
    const data = await phase1Post('/invite-source-groups/' + encodeURIComponent(sourceGroupId), patch, 'PATCH');
    phase1Data.inviteSourceGroups = Array.isArray(data.groups) ? data.groups : phase1Data.inviteSourceGroups;
    renderPhase1GroupManager();
    renderPhase1InviteStats();
    renderPhase1Dashboard();
    setPhase1Status('Đã cập nhật nhóm nguồn ' + sourceGroupId + '.', 'text-emerald-400');
  } catch (e) {
    setPhase1Status('Cập nhật nhóm nguồn lỗi: ' + e.message, 'text-red-400');
    await refreshPhase1GroupManager();
  }
}

async function deletePhase1SourceGroup(sourceGroupId) {
  const group = (phase1Data.inviteSourceGroups || []).find((item) => item.source_group_id === sourceGroupId);
  const label = group?.source_group_name || sourceGroupId;
  if (!confirm('Xóa nhóm nguồn "' + label + '" khỏi danh sách quản lý?')) return;
  try {
    const data = await phase1Request('/invite-source-groups/' + encodeURIComponent(sourceGroupId), { method: 'DELETE' });
    phase1Data.inviteSourceGroups = Array.isArray(data.groups) ? data.groups : phase1Data.inviteSourceGroups.filter((item) => item.source_group_id !== sourceGroupId);
    if (document.getElementById('phase1GroupManagerSourceId')?.value === sourceGroupId) resetPhase1GroupManagerForm();
    renderPhase1GroupManager();
    renderPhase1InviteStats();
    renderPhase1Dashboard();
    setPhase1Status('Đã xóa nhóm nguồn ' + sourceGroupId + '.', 'text-emerald-400');
  } catch (e) {
    setPhase1Status('Xóa nhóm nguồn lỗi: ' + e.message, 'text-red-400');
  }
}

function phase1GroupManagerFilteredRows() {
  const search = (document.getElementById('phase1GroupManagerSearch')?.value || '').trim().toLowerCase();
  const status = document.getElementById('phase1GroupManagerStatusFilter')?.value || 'all';
  const priority = document.getElementById('phase1GroupManagerPriorityFilter')?.value || 'all';
  const cluster = document.getElementById('phase1GroupManagerClusterFilter')?.value || '';
  const targetFilter = document.getElementById('phase1GroupManagerTargetFilter')?.value || 'all';
  const accountFilter = document.getElementById('phase1GroupManagerAccountFilter')?.value || 'all';
  const priorityRank = { High: 0, Medium: 1, 'Side pool': 2, Exclude: 3 };
  const statusRank = { active: 0, needs_review: 1, paused: 2, rejected: 3 };
  let rows = Array.isArray(phase1Data.inviteSourceGroups) ? phase1Data.inviteSourceGroups.slice() : [];
  rows = rows.filter((group) => {
    const publicTargetId = phase1GroupManagerPublicTargetId(group);
    const owner = phase1SourceGroupOwner(group);
    if (accountFilter === '__unassigned__' && owner) return false;
    if (accountFilter !== 'all' && accountFilter !== '__unassigned__' && owner !== accountFilter) return false;
    if (status !== 'all' && group.status !== status) return false;
    if (priority !== 'all' && group.priority !== priority) return false;
    if (cluster && group.canonical_cluster !== cluster) return false;
    if (targetFilter === 'mapped' && !publicTargetId) return false;
    if (targetFilter === 'unmapped' && publicTargetId) return false;
    if (search) {
      const target = phase1GroupManagerTarget(group);
      const haystack = [
        group.source_group_id,
        group.source_group_name,
        group.source_link,
        group.source_account,
        group.classification,
        group.priority,
        group.status,
        group.canonical_cluster,
        group.recommended_target_group,
        publicTargetId,
        target?.target_group_name,
        phase1SourceGroupTags(group).join(' '),
      ].map((value) => String(value || '').toLowerCase()).join(' ');
      if (!haystack.includes(search)) return false;
    }
    return true;
  });
  rows.sort((a, b) => (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9)
    || (statusRank[a.status] ?? 9) - (statusRank[b.status] ?? 9)
    || String(a.source_group_name || a.source_group_id || '').localeCompare(String(b.source_group_name || b.source_group_id || '')));
  return rows;
}

function renderPhase1GroupManagerStats(rows) {
  const el = document.getElementById('phase1GroupManagerStats');
  if (!el) return;
  const groups = Array.isArray(phase1Data.inviteSourceGroups) ? phase1Data.inviteSourceGroups : [];
  const filtered = Array.isArray(rows) ? rows : phase1GroupManagerFilteredRows();
  const active = groups.filter((group) => group.status === 'active').length;
  const high = groups.filter((group) => group.priority === 'High').length;
  const mapped = groups.filter((group) => !!phase1GroupManagerPublicTargetId(group)).length;
  const needsReview = groups.filter((group) => group.status === 'needs_review').length;
  const cards = [
    { title: 'Tổng nhóm nguồn', value: groups.length, meta: 'Đang hiển thị ' + phase1Num(filtered.length), cls: 'text-white' },
    { title: 'Đang active', value: active, meta: 'Cần rà soát ' + phase1Num(needsReview), cls: 'text-emerald-300' },
    { title: 'Quan trọng cao', value: high, meta: 'Nguồn cần ưu tiên quét trước', cls: 'text-amber-300' },
    { title: 'Đã mapping', value: mapped, meta: 'Chưa map ' + phase1Num(groups.length - mapped), cls: 'text-indigo-300' },
  ];
  el.innerHTML = cards.map((card) =>
    '<div class="rounded-lg border border-gray-800 bg-gray-950/70 p-4">' +
      '<div class="campaign-kpi-label">' + escHtml(card.title) + '</div>' +
      '<div class="campaign-kpi-value ' + card.cls + '">' + phase1Num(card.value) + '</div>' +
      '<div class="campaign-kpi-meta">' + escHtml(card.meta) + '</div>' +
    '</div>'
  ).join('');
}

// Mỗi tài khoản một màu nhận diện ổn định (không trùng nghĩa với màu trạng thái).
const ZC_ACCOUNT_PALETTE = ['#60a5fa', '#f472b6', '#a78bfa', '#34d399', '#fbbf24', '#22d3ee', '#fb923c', '#c084fc', '#2dd4bf', '#f87171'];
function zcAccountColor(accountId) {
  const id = String(accountId || '');
  if (!id) return 'var(--status-idle)';
  let hash = 0;
  for (let i = 0; i < id.length; i++) { hash = (hash * 31 + id.charCodeAt(i)) >>> 0; }
  return ZC_ACCOUNT_PALETTE[hash % ZC_ACCOUNT_PALETTE.length];
}

function phase1SourceGroupOwner(group) {
  return String(group?.source_account || '').trim();
}

function phase1AccountTag(accountId) {
  const id = String(accountId || '').trim();
  if (!id) return '<span class="acct-tag acct-tag--none">Chưa phân công</span>';
  return '<span class="acct-tag" style="--ac:' + zcAccountColor(id) + '" title="' + escHtml(phase1AccountLabel(id)) + '">' + escHtml(phase1AccountLabel(id)) + '</span>';
}

function phase1GroupOwnerOptions() {
  const ids = new Set();
  accountsCache.forEach((a) => ids.add(a.accountId));
  (phase1Data.accounts || []).forEach((a) => { const id = phase1AccountId(a); if (id) ids.add(id); });
  (phase1Data.inviteSourceGroups || []).forEach((g) => { const id = phase1SourceGroupOwner(g); if (id) ids.add(id); });
  return Array.from(ids).filter(Boolean);
}

function phase1AccountAssignSelect(sourceGroupId, owner) {
  const current = String(owner || '');
  const options = ['<option value="">— Chưa phân công —</option>'].concat(
    phase1GroupOwnerOptions().map((id) =>
      '<option value="' + escHtml(id) + '"' + (id === current ? ' selected' : '') + '>' + escHtml(phase1AccountLabel(id)) + '</option>')
  );
  if (current && !phase1GroupOwnerOptions().includes(current)) {
    options.push('<option value="' + escHtml(current) + '" selected>' + escHtml(current) + '</option>');
  }
  return '<select onchange="quickUpdatePhase1SourceGroup(&quot;' + escHtml(sourceGroupId) + '&quot;, { source_account: this.value })" class="phase1-field min-w-[150px] py-1.5 mt-2">' + options.join('') + '</select>';
}

function seedPhase1GroupManagerAccountFilter() {
  const sel = document.getElementById('phase1GroupManagerAccountFilter');
  if (!sel) return;
  const current = sel.value || 'all';
  const owners = phase1GroupOwnerOptions();
  sel.innerHTML = '<option value="all">Phụ trách: tất cả</option><option value="__unassigned__">Chưa phân công</option>' +
    owners.map((id) => '<option value="' + escHtml(id) + '">' + escHtml(phase1AccountLabel(id)) + '</option>').join('');
  sel.value = (current === 'all' || current === '__unassigned__' || owners.includes(current)) ? current : 'all';
}

// Bảng phân công: mỗi tài khoản phụ trách bao nhiêu nhóm + ô "chưa phân công".
function renderPhase1GroupAssignmentBoard() {
  const el = document.getElementById('phase1GroupAssignmentBoard');
  if (!el) return;
  const groups = Array.isArray(phase1Data.inviteSourceGroups) ? phase1Data.inviteSourceGroups : [];
  if (!groups.length) {
    el.innerHTML = '<div class="campaign-empty-state text-sm">Chưa có nhóm nguồn. Thêm nhóm hoặc import để bắt đầu phân công.</div>';
    return;
  }
  const byOwner = {};
  let unassigned = 0;
  groups.forEach((g) => {
    const owner = phase1SourceGroupOwner(g);
    if (!owner) { unassigned++; return; }
    if (!byOwner[owner]) byOwner[owner] = { total: 0, active: 0 };
    byOwner[owner].total++;
    if (g.status === 'active') byOwner[owner].active++;
  });
  const activeFilter = document.getElementById('phase1GroupManagerAccountFilter')?.value || 'all';
  const tiles = Object.keys(byOwner)
    .sort((a, b) => byOwner[b].total - byOwner[a].total)
    .map((owner) => {
      const isActive = activeFilter === owner;
      return '<button type="button" class="assign-tile' + (isActive ? ' is-active' : '') +
        '" style="--ac:' + zcAccountColor(owner) + '" onclick="filterPhase1GroupsByOwner(&quot;' + escHtml(owner) + '&quot;)">' +
        '<span class="assign-tile__name">' + escHtml(phase1AccountLabel(owner)) + '</span>' +
        '<span class="assign-tile__count">' + phase1Num(byOwner[owner].total) + '</span>' +
        '<span class="assign-tile__meta">' + phase1Num(byOwner[owner].active) + ' active · phụ trách nhóm</span>' +
      '</button>';
    });
  if (unassigned > 0) {
    const isActive = activeFilter === '__unassigned__';
    tiles.push('<button type="button" class="assign-tile assign-tile--warn' + (isActive ? ' is-active' : '') +
      '" onclick="filterPhase1GroupsByOwner(&quot;__unassigned__&quot;)">' +
      '<span class="assign-tile__name">Chưa phân công</span>' +
      '<span class="assign-tile__count">' + phase1Num(unassigned) + '</span>' +
      '<span class="assign-tile__meta">Cần gán tài khoản để tránh bỏ sót / trùng</span>' +
    '</button>');
  }
  el.innerHTML = tiles.join('');
}

function filterPhase1GroupsByOwner(owner) {
  const sel = document.getElementById('phase1GroupManagerAccountFilter');
  if (!sel) return;
  sel.value = (sel.value === owner) ? 'all' : owner;
  renderPhase1GroupManager();
}

function renderPhase1GroupManager() {
  seedPhase1StaticSelects();
  seedPhase1GroupManagerTargetSelect();
  seedPhase1GroupManagerAccountFilter();
  renderPhase1GroupAssignmentBoard();
  const tbody = document.getElementById('phase1GroupManagerTbody');
  const meta = document.getElementById('phase1GroupManagerMeta');
  if (!tbody) return;
  const rows = phase1GroupManagerFilteredRows();
  renderPhase1GroupManagerStats(rows);
  if (meta) {
    meta.textContent = 'Hiển thị ' + phase1Num(rows.length) + ' / ' + phase1Num((phase1Data.inviteSourceGroups || []).length) + ' nhóm nguồn.';
  }
  if (!rows.length) {
    tbody.innerHTML = phase1EmptyRow(9, 'Chưa có nhóm nguồn phù hợp bộ lọc.');
    return;
  }
  tbody.innerHTML = rows.slice(0, 1000).map((group) => {
    const id = group.source_group_id || '';
    const owner = phase1SourceGroupOwner(group);
    const tags = phase1SourceGroupTags(group);
    const tagsHtml = tags.length
      ? tags.slice(0, 5).map((tag) => phase1Badge(tag, 'text-cyan-300 border-cyan-900 bg-cyan-950/30')).join(' ')
      : '<span class="text-xs text-gray-600">Chưa tag</span>';
    const target = phase1GroupManagerTarget(group);
    const targetId = phase1GroupManagerPublicTargetId(group);
    const safeLink = phase1SafeZaloGroupHref(group.source_link);
    const linkHtml = safeLink
      ? '<a href="' + escHtml(safeLink) + '" target="_blank" rel="noopener noreferrer" class="text-cyan-300 hover:underline">Mở link</a>'
      : '<span class="text-amber-300">' + escHtml(group.source_link ? 'Link không an toàn' : 'Thiếu link') + '</span>';
    return '<tr>' +
      '<td class="min-w-[220px]"><div class="font-medium text-white max-w-xs truncate">' + escHtml(group.source_group_name || 'Chưa đặt tên') + '</div><div class="text-xs text-gray-600 mono mt-1">' + escHtml(id) + '</div><div class="text-xs text-gray-500 mt-1">' + escHtml(group.canonical_cluster || 'Chưa phân cụm') + '</div></td>' +
      '<td class="min-w-[180px]"><div class="gm-owner-cell" style="--ac:' + (owner ? zcAccountColor(owner) : 'transparent') + '">' + phase1AccountTag(owner) + phase1AccountAssignSelect(id, owner) + '</div></td>' +
      '<td class="min-w-[190px]"><select onchange="quickUpdatePhase1SourceGroup(&quot;' + escHtml(id) + '&quot;, { priority: this.value })" class="phase1-field min-w-[150px] py-1.5">' + phase1SelectOptions(PHASE1_SOURCE_GROUP_PRIORITIES, group.priority || 'Medium') + '</select><div class="mt-2 flex flex-wrap gap-1">' + phase1SourceGroupPriorityBadge(group.priority || 'Medium') + tagsHtml + '</div></td>' +
      '<td><select onchange="quickUpdatePhase1SourceGroup(&quot;' + escHtml(id) + '&quot;, { status: this.value })" class="phase1-field min-w-[150px] py-1.5">' + phase1SelectOptions(PHASE1_SOURCE_GROUP_STATUSES, group.status || 'needs_review') + '</select><div class="mt-2">' + phase1StatusBadge(group.status || 'needs_review') + '</div></td>' +
      '<td class="min-w-[260px]"><select onchange="quickUpdatePhase1SourceGroup(&quot;' + escHtml(id) + '&quot;, { matched_target_group_id: this.value })" class="phase1-field min-w-[240px] py-1.5">' + phase1GroupManagerTargetOptions(targetId) + '</select><div class="mt-2 text-xs text-gray-500 max-w-xs truncate">' + escHtml(target ? (target.target_group_name || target.target_group_id) : phase1GroupManagerTargetLabel(targetId)) + '</div></td>' +
      '<td class="text-gray-400 whitespace-nowrap"><div>' + phase1Num(group.member_count) + ' thành viên</div><div class="text-xs text-gray-600">Điểm ' + escHtml(phase1Label(group.conversion_score, '—')) + '</div></td>' +
      '<td class="min-w-[170px] text-sm">' + linkHtml + '<div class="mt-1 text-xs text-gray-600 mono max-w-[220px] truncate">' + escHtml(group.source_link || '') + '</div></td>' +
      '<td class="text-gray-500 whitespace-nowrap">' + escHtml(formatDateTime(group.updated_at || group.created_at)) + '</td>' +
      '<td><div class="campaign-button-row whitespace-nowrap">' +
        '<button onclick="editPhase1SourceGroup(&quot;' + escHtml(id) + '&quot;)" class="phase1-btn secondary">Sửa</button>' +
        (group.status === 'active'
          ? '<button onclick="quickUpdatePhase1SourceGroup(&quot;' + escHtml(id) + '&quot;, { status: &quot;paused&quot; })" class="phase1-btn secondary">Tạm dừng</button>'
          : '<button onclick="quickUpdatePhase1SourceGroup(&quot;' + escHtml(id) + '&quot;, { status: &quot;active&quot; })" class="phase1-btn secondary">Active</button>') +
        '<button onclick="quickUpdatePhase1SourceGroup(&quot;' + escHtml(id) + '&quot;, { status: &quot;rejected&quot; })" class="phase1-btn secondary">Loại</button>' +
        '<button onclick="deletePhase1SourceGroup(&quot;' + escHtml(id) + '&quot;)" class="phase1-btn secondary">Xóa</button>' +
      '</div></td>' +
    '</tr>';
  }).join('');
}

async function refreshPhase1GroupManager() {
  seedPhase1StaticSelects();
  try {
    setPhase1Status('Đang tải danh sách nhóm nguồn...', 'text-cyan-400');
    const [targets, sources] = await Promise.all([
      phase1Request('/invite-target-groups'),
      phase1Request('/invite-source-groups'),
    ]);
    phase1Data.inviteTargetGroups = Array.isArray(targets) ? targets : [];
    phase1Data.inviteSourceGroups = Array.isArray(sources) ? sources : [];
    renderPhase1GroupManager();
    renderPhase1InviteStats();
    renderPhase1Dashboard();
    setPhase1Status('Danh sách nhóm nguồn cập nhật lúc ' + new Date().toLocaleTimeString('vi-VN'), 'text-emerald-400');
  } catch (e) {
    setPhase1Status('Tải danh sách nhóm nguồn lỗi: ' + e.message, 'text-red-400');
    phase1GroupManagerSetResult('Tải dữ liệu lỗi: ' + e.message, 'text-red-400');
  }
}

function phase1InviteCandidatesPath() {
  const params = new URLSearchParams();
  params.set('limit', String(phase1InviteCandidateLimit()));
  const status = document.getElementById('phase1InviteStatusFilter')?.value || 'all';
  const campaignId = document.getElementById('phase1InviteCampaignId')?.value.trim();
  const sourceIds = phase1ParseLines(document.getElementById('phase1InviteGenerateSourceIds')?.value || '');
  const targetIds = phase1ParseLines(document.getElementById('phase1InviteGenerateTargetIds')?.value || '');
  if (status && status !== 'all') params.set('status', status);
  if (campaignId) params.set('campaign_id', campaignId);
  if (sourceIds.length === 1) params.set('source_group_id', sourceIds[0]);
  if (targetIds.length === 1) params.set('target_group_id', targetIds[0]);
  return '/invite-candidates?' + params.toString();
}

function phase1InviteCanApprove(candidate) {
  return candidate?.approval_status === 'pending' || candidate?.approval_status === 'paused';
}

function phase1InviteCanSkip(candidate) {
  return !!candidate && ['pending','approved','queued','paused'].includes(candidate.approval_status);
}

function phase1InviteCanSelect(candidate) {
  return phase1InviteCanApprove(candidate) || phase1InviteCanSkip(candidate);
}

function phase1InviteCanEdit(candidate) {
  return !!candidate && !candidate.action_id && !['sent','skipped','queued'].includes(candidate.approval_status);
}

function phase1InviteRenderActionResult(data, action) {
  const skipped = Array.isArray(data?.skipped) ? data.skipped.length : 0;
  const executed = Array.isArray(data?.executed) ? data.executed.length : 0;
  const actions = Array.isArray(data?.actions) ? data.actions.length : 0;
  const candidates = Array.isArray(data?.candidates) ? data.candidates.length : 0;
  const lines = [
    action,
    data?.requested !== undefined ? ('Yêu cầu: ' + phase1Num(data.requested)) : '',
    data?.generated !== undefined ? ('Đã sinh: ' + phase1Num(data.generated)) : '',
    data?.enqueued !== undefined ? ('Đã xếp hàng: ' + phase1Num(data.enqueued)) : '',
    actions ? ('Action: ' + phase1Num(actions)) : '',
    candidates ? ('Ứng viên: ' + phase1Num(candidates)) : '',
    skipped ? ('Bỏ qua: ' + phase1Num(skipped)) : '',
    executed ? ('Đã chạy ngay: ' + phase1Num(executed)) : '',
  ].filter(Boolean);
  const skippedByReason = data?.skipped && !Array.isArray(data.skipped) ? data.skipped : null;
  if (skippedByReason) {
    lines.push('Skipped: ' + Object.entries(skippedByReason).map(([key, value]) => key + '=' + phase1Num(value)).join(', '));
  }
  phase1InviteSetResult(lines.join('\\n'));
}

async function refreshPhase1Invites() {
  seedPhase1StaticSelects();
  phase1SeedInviteImportForms();
  try {
    setPhase1Status('Đang tải dữ liệu kéo nhóm...', 'text-cyan-400');
    const [targets, sources, candidates, stats, events] = await Promise.all([
      phase1Request('/invite-target-groups'),
      phase1Request('/invite-source-groups'),
      phase1Request(phase1InviteCandidatesPath()),
      phase1Request('/invite-candidates/stats'),
      phase1Request('/invite-events?limit=100'),
    ]);
    phase1Data.inviteTargetGroups = Array.isArray(targets) ? targets : [];
    phase1Data.inviteSourceGroups = Array.isArray(sources) ? sources : [];
    phase1Data.inviteCandidates = Array.isArray(candidates) ? candidates : [];
    phase1Data.inviteStats = stats || null;
    phase1Data.inviteEvents = Array.isArray(events) ? events : [];
    renderPhase1GroupManager();
    renderPhase1InviteStats();
    renderPhase1InviteCandidates();
    renderPhase1Dashboard();
    setPhase1Status('Dữ liệu kéo nhóm cập nhật lúc ' + new Date().toLocaleTimeString('vi-VN'), 'text-emerald-400');
  } catch (e) {
    setPhase1Status('Tải dữ liệu kéo nhóm lỗi: ' + e.message, 'text-red-400');
    phase1InviteSetResult('Tải dữ liệu kéo nhóm lỗi: ' + e.message);
  }
}

// Form-hóa import (thay vì bắt operator gõ JSON tay). Form append vào textarea
// JSON sẵn có nên endpoint/luồng import giữ nguyên.
function phase1InviteImportCount(textareaId) {
  try {
    const raw = document.getElementById(textareaId)?.value.trim();
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    const rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.rows) ? parsed.rows : [];
    return rows.length;
  } catch { return -1; }
}

function phase1InviteUpdateImportCount(textareaId, countElId) {
  const el = document.getElementById(countElId);
  if (!el) return;
  const n = phase1InviteImportCount(textareaId);
  el.textContent = n < 0 ? 'JSON lỗi cú pháp' : (phase1Num(n) + ' dòng chờ import');
  el.className = 'text-xs ' + (n < 0 ? 'text-red-400' : 'text-gray-500');
}

function phase1InviteAppendRow(textareaId, row, countElId) {
  const ta = document.getElementById(textareaId);
  if (!ta) return;
  let rows = [];
  const raw = ta.value.trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.rows) ? parsed.rows : [];
    } catch {
      if (!confirm('JSON hiện tại lỗi cú pháp. Ghi đè bằng dòng mới?')) return;
      rows = [];
    }
  }
  rows.push(row);
  ta.value = JSON.stringify({ rows }, null, 2);
  phase1InviteUpdateImportCount(textareaId, countElId);
}

function phase1SeedInviteImportForms() {
  const tc = document.getElementById('phase1InviteTargetFormCluster');
  if (tc && !tc.dataset.seeded) { tc.innerHTML = phase1SelectOptions(PHASE1_INVITE_CLUSTERS, '', 'Chọn cụm'); tc.dataset.seeded = '1'; }
  const sc = document.getElementById('phase1InviteSourceFormCluster');
  if (sc && !sc.dataset.seeded) { sc.innerHTML = phase1SelectOptions(PHASE1_INVITE_CLUSTERS, '', 'Chọn cụm'); sc.dataset.seeded = '1'; }
  const ss = document.getElementById('phase1InviteSourceFormStatus');
  if (ss && !ss.dataset.seeded) { ss.innerHTML = phase1SelectOptions(PHASE1_SOURCE_GROUP_STATUSES, 'active'); ss.dataset.seeded = '1'; }
  phase1InviteUpdateImportCount('phase1InviteTargetRowsJson', 'phase1InviteTargetFormCount');
  phase1InviteUpdateImportCount('phase1InviteSourceRowsJson', 'phase1InviteSourceFormCount');
}

function phase1InviteAppendTargetRow() {
  const id = document.getElementById('phase1InviteTargetFormId')?.value.trim();
  const name = document.getElementById('phase1InviteTargetFormName')?.value.trim();
  if (!id || !name) { alert('Nhập ID và tên nhóm đích.'); return; }
  phase1InviteAppendRow('phase1InviteTargetRowsJson', {
    target_group_id: id,
    target_group_name: name,
    canonical_cluster: document.getElementById('phase1InviteTargetFormCluster')?.value || undefined,
    target_link: document.getElementById('phase1InviteTargetFormLink')?.value.trim() || undefined,
    is_link_enabled: document.getElementById('phase1InviteTargetFormLinkEnabled')?.checked !== false,
  }, 'phase1InviteTargetFormCount');
  ['phase1InviteTargetFormId', 'phase1InviteTargetFormName', 'phase1InviteTargetFormLink'].forEach((fid) => { const el = document.getElementById(fid); if (el) el.value = ''; });
  document.getElementById('phase1InviteTargetFormId')?.focus();
}

function phase1InviteAppendSourceRow() {
  const id = document.getElementById('phase1InviteSourceFormId')?.value.trim();
  const name = document.getElementById('phase1InviteSourceFormName')?.value.trim();
  if (!id || !name) { alert('Nhập ID và tên nhóm nguồn.'); return; }
  phase1InviteAppendRow('phase1InviteSourceRowsJson', {
    source_group_id: id,
    source_group_name: name,
    canonical_cluster: document.getElementById('phase1InviteSourceFormCluster')?.value || undefined,
    matched_target_group_id: document.getElementById('phase1InviteSourceFormTarget')?.value.trim() || undefined,
    status: document.getElementById('phase1InviteSourceFormStatus')?.value || 'active',
  }, 'phase1InviteSourceFormCount');
  ['phase1InviteSourceFormId', 'phase1InviteSourceFormName', 'phase1InviteSourceFormTarget'].forEach((fid) => { const el = document.getElementById(fid); if (el) el.value = ''; });
  document.getElementById('phase1InviteSourceFormId')?.focus();
}

async function importPhase1InviteTargetGroups() {
  try {
    const rows = phase1InviteRowsFromJson('phase1InviteTargetRowsJson');
    const data = await phase1Post('/invite-target-groups/import', { rows });
    phase1Data.inviteTargetGroups = data.groups || await phase1Request('/invite-target-groups');
    renderPhase1GroupManager();
    renderPhase1InviteStats();
    phase1InviteSetResult('Đã import ' + phase1Num(data.imported) + ' nhóm đích · ready ' + phase1Num(data.ready) + ' · chưa sẵn sàng ' + phase1Num(data.not_ready) + '.');
    setPhase1Status('Import nhóm đích kéo nhóm OK.', 'text-emerald-400');
  } catch (e) {
    phase1InviteSetResult('Import nhóm đích lỗi: ' + e.message);
    setPhase1Status('Import nhóm đích lỗi: ' + e.message, 'text-red-400');
  }
}

async function importPhase1InviteSourceGroups() {
  try {
    const rows = phase1InviteRowsFromJson('phase1InviteSourceRowsJson');
    const data = await phase1Post('/invite-source-groups/import', { rows });
    phase1Data.inviteSourceGroups = data.groups || await phase1Request('/invite-source-groups');
    renderPhase1GroupManager();
    renderPhase1InviteStats();
    phase1InviteSetResult('Đã import ' + phase1Num(data.imported) + ' nhóm nguồn · matched ' + phase1Num(data.matched) + ' · cần rà soát ' + phase1Num(data.needs_review) + '.');
    setPhase1Status('Import nhóm nguồn kéo nhóm OK.', 'text-emerald-400');
  } catch (e) {
    phase1InviteSetResult('Import nhóm nguồn lỗi: ' + e.message);
    setPhase1Status('Import nhóm nguồn lỗi: ' + e.message, 'text-red-400');
  }
}

function buildPhase1InviteGenerateBody(dryRun) {
  const campaignId = document.getElementById('phase1InviteCampaignId')?.value.trim();
  if (!campaignId) throw new Error('Nhập mã chiến dịch kéo nhóm.');
  const accountIds = phase1ParseLines(document.getElementById('phase1InviteAccountIds')?.value || '');
  let sourceGroupIds = phase1ParseLines(document.getElementById('phase1InviteGenerateSourceIds')?.value || '');
  let targetGroupIds = phase1ParseLines(document.getElementById('phase1InviteGenerateTargetIds')?.value || '');
  const cluster = document.getElementById('phase1InviteClusterFilter')?.value || '';
  if (cluster && !sourceGroupIds.length && !targetGroupIds.length) {
    sourceGroupIds = (phase1Data.inviteSourceGroups || [])
      .filter((group) => group.canonical_cluster === cluster)
      .map((group) => group.source_group_id)
      .filter(Boolean);
    targetGroupIds = (phase1Data.inviteTargetGroups || [])
      .filter((group) => group.canonical_cluster === cluster)
      .map((group) => group.target_group_id)
      .filter(Boolean);
    if (!sourceGroupIds.length || !targetGroupIds.length) {
      throw new Error('Không có đủ nhóm nguồn/đích khớp cụm "' + cluster + '". Import dữ liệu hoặc nhập exact ID.');
    }
  }
  return {
    campaign_id: campaignId,
    account_ids: accountIds.length ? accountIds : undefined,
    source_group_ids: sourceGroupIds.length ? sourceGroupIds : undefined,
    target_group_ids: targetGroupIds.length ? targetGroupIds : undefined,
    per_source_limit: Number(document.getElementById('phase1InvitePerSourceLimit')?.value || 10),
    dry_run: !!dryRun,
  };
}

async function dryRunPhase1InviteCandidates() {
  try {
    const data = await phase1Post('/invite-candidates/generate', buildPhase1InviteGenerateBody(true));
    phase1InviteRenderActionResult(data, 'Xem thử ứng viên OK, chưa lưu.');
    setPhase1Status('Xem thử ứng viên kéo nhóm OK.', 'text-emerald-400');
  } catch (e) {
    phase1InviteSetResult('Xem thử ứng viên lỗi: ' + e.message);
    setPhase1Status('Xem thử ứng viên kéo nhóm lỗi: ' + e.message, 'text-red-400');
  }
}

async function generatePhase1InviteCandidates() {
  try {
    const body = buildPhase1InviteGenerateBody(false);
    const data = await phase1Post('/invite-candidates/generate', body);
    phase1InviteRenderActionResult(data, 'Đã lưu ứng viên kéo nhóm.');
    await refreshPhase1Invites();
  } catch (e) {
    phase1InviteSetResult('Lưu ứng viên lỗi: ' + e.message);
    setPhase1Status('Lưu ứng viên kéo nhóm lỗi: ' + e.message, 'text-red-400');
  }
}

async function approvePhase1InviteCandidate(candidateId, overrideRisk = false, refreshAfter = true) {
  try {
    const candidate = phase1FindInviteCandidate(candidateId);
    const body = { override_risk: !!overrideRisk };
    if (candidate?.sending_account_id) body.sending_account_id = candidate.sending_account_id;
    const updated = await phase1Post('/invite-candidates/' + encodeURIComponent(candidateId) + '/approve', body);
    phase1InviteSetResult('Đã duyệt ứng viên ' + updated.candidate_id + '.');
    if (refreshAfter) await refreshPhase1Invites();
    return updated;
  } catch (e) {
    const candidate = phase1FindInviteCandidate(candidateId);
    const riskText = (candidate?.risk_flags || []).join(', ') || 'blocking risk';
    if (!overrideRisk && /blocking risk/i.test(e.message) && confirm('Ứng viên có rủi ro chặn duyệt: ' + riskText + '. Vẫn override để duyệt?')) {
      return approvePhase1InviteCandidate(candidateId, true, refreshAfter);
    }
    phase1InviteSetResult('Duyệt ứng viên lỗi: ' + e.message);
    setPhase1Status('Duyệt ứng viên kéo nhóm lỗi: ' + e.message, 'text-red-400');
    throw e;
  }
}

async function skipPhase1InviteCandidate(candidateId, reason, refreshAfter = true) {
  const skipReason = reason === undefined
    ? prompt('Lý do bỏ qua ứng viên?', 'Operator skipped invite candidate')
    : reason;
  if (skipReason === null) return null;
  try {
    const updated = await phase1Post('/invite-candidates/' + encodeURIComponent(candidateId) + '/skip', {
      reason: skipReason || 'Operator skipped invite candidate',
    });
    phase1InviteSetResult('Đã bỏ qua ứng viên ' + updated.candidate_id + '.');
    if (refreshAfter) await refreshPhase1Invites();
    return updated;
  } catch (e) {
    phase1InviteSetResult('Bỏ qua ứng viên lỗi: ' + e.message);
    setPhase1Status('Bỏ qua ứng viên kéo nhóm lỗi: ' + e.message, 'text-red-400');
    throw e;
  }
}

async function editPhase1InviteCandidateMessage(candidateId) {
  const candidate = phase1FindInviteCandidate(candidateId);
  const message = prompt('Sửa nội dung tin nhắn mời nhóm:', candidate?.message_text || '');
  if (message === null) return;
  try {
    const updated = await phase1Post('/invite-candidates/' + encodeURIComponent(candidateId) + '/message', { message });
    phase1InviteSetResult('Đã cập nhật tin nhắn cho ứng viên ' + updated.candidate_id + '.');
    await refreshPhase1Invites();
  } catch (e) {
    phase1InviteSetResult('Sửa tin nhắn lỗi: ' + e.message);
    setPhase1Status('Sửa tin nhắn kéo nhóm lỗi: ' + e.message, 'text-red-400');
  }
}

async function approveSelectedPhase1InviteCandidates() {
  const ids = phase1SelectedInviteCandidateIds();
  if (!ids.length) {
    phase1InviteSetResult('Chọn ít nhất một ứng viên để duyệt.');
    return;
  }
  if (!confirm('Duyệt ' + ids.length + ' ứng viên kéo nhóm đã chọn?')) return;
  let approved = 0;
  const failures = [];
  for (const id of ids) {
    const candidate = phase1FindInviteCandidate(id);
    if (!phase1InviteCanApprove(candidate)) {
      failures.push(id + ': trạng thái không thể duyệt (' + phase1Label(candidate?.approval_status, 'missing') + ')');
      continue;
    }
    try {
      await approvePhase1InviteCandidate(id, false, false);
      approved += 1;
    } catch (e) {
      failures.push(id + ': ' + e.message);
    }
  }
  await refreshPhase1Invites();
  const lines = ['Đã duyệt ' + phase1Num(approved) + '/' + phase1Num(ids.length) + ' ứng viên đã chọn.'];
  if (failures.length) lines.push('Lỗi ' + phase1Num(failures.length) + ': ' + failures.slice(0, 5).join(' | ') + (failures.length > 5 ? ' | ...' : ''));
  phase1InviteSetResult(lines.join('\\n'));
}

async function skipSelectedPhase1InviteCandidates() {
  const ids = phase1SelectedInviteCandidateIds();
  if (!ids.length) {
    phase1InviteSetResult('Chọn ít nhất một ứng viên để bỏ qua.');
    return;
  }
  const reason = prompt('Lý do bỏ qua ' + ids.length + ' ứng viên?', 'Operator skipped selected invite candidates');
  if (reason === null) return;
  let skipped = 0;
  const failures = [];
  for (const id of ids) {
    const candidate = phase1FindInviteCandidate(id);
    if (!phase1InviteCanSkip(candidate)) {
      failures.push(id + ': trạng thái không thể bỏ qua (' + phase1Label(candidate?.approval_status, 'missing') + ')');
      continue;
    }
    try {
      await skipPhase1InviteCandidate(id, reason, false);
      skipped += 1;
    } catch (e) {
      failures.push(id + ': ' + e.message);
    }
  }
  await refreshPhase1Invites();
  const lines = ['Đã bỏ qua ' + phase1Num(skipped) + '/' + phase1Num(ids.length) + ' ứng viên đã chọn.'];
  if (failures.length) lines.push('Lỗi ' + phase1Num(failures.length) + ': ' + failures.slice(0, 5).join(' | ') + (failures.length > 5 ? ' | ...' : ''));
  phase1InviteSetResult(lines.join('\\n'));
}

async function enqueueApprovedPhase1InviteCandidates() {
  const accountId = document.getElementById('phase1InviteEnqueueAccountId')?.value.trim();
  const limit = Number(document.getElementById('phase1InviteEnqueueLimit')?.value || 10);
  const delayMs = Number(document.getElementById('phase1InviteEnqueueDelay')?.value || 15000);
  const jitterMs = Number(document.getElementById('phase1InviteEnqueueJitter')?.value || 5000);
  const run = !!document.getElementById('phase1InviteEnqueueRunNow')?.checked;
  const campaignId = document.getElementById('phase1InviteCampaignId')?.value.trim();
  const body = {
    campaign_id: campaignId || undefined,
    account_id: accountId || undefined,
    limit,
    delay_ms: delayMs,
    jitter_ms: jitterMs,
    run,
  };
  const message = 'Xếp hàng tối đa ' + limit + ' ứng viên approved'
    + (campaignId ? (' cho chiến dịch ' + campaignId) : '')
    + '? Delay ' + delayMs + 'ms, jitter ' + jitterMs + 'ms, chạy ngay: ' + (run ? 'có' : 'không') + '.';
  if (!confirm(message)) return;
  try {
    const data = await phase1Post('/invite-candidates/enqueue-approved', body);
    phase1InviteRenderActionResult(data, 'Đã xếp hàng ứng viên approved.');
    await refreshPhase1Queue();
    await refreshPhase1Invites();
  } catch (e) {
    phase1InviteSetResult('Xếp hàng approved lỗi: ' + e.message);
    setPhase1Status('Xếp hàng approved kéo nhóm lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1InviteCandidates() {
  const tbody = document.getElementById('phase1InviteCandidatesTbody');
  if (!tbody) return;
  const clusterFilter = document.getElementById('phase1InviteClusterFilter')?.value || '';
  const statusFilter = document.getElementById('phase1InviteStatusFilter')?.value || 'all';
  const sourceFilter = (document.getElementById('phase1InviteSourceFilter')?.value || '').trim().toLowerCase();
  const targetFilter = (document.getElementById('phase1InviteTargetFilter')?.value || '').trim().toLowerCase();
  let rows = Array.isArray(phase1Data.inviteCandidates) ? phase1Data.inviteCandidates.slice() : [];
  rows = rows.filter((candidate) => {
    if (clusterFilter && candidate.template_key !== clusterFilter) return false;
    if (statusFilter !== 'all' && candidate.approval_status !== statusFilter) return false;
    if (sourceFilter) {
      const sourceHaystack = [
        candidate.source_group_id,
        candidate.source_group_name,
      ].map((value) => String(value || '').toLowerCase()).join(' ');
      if (!sourceHaystack.includes(sourceFilter)) return false;
    }
    if (targetFilter) {
      const targetHaystack = [
        candidate.target_group_id,
        candidate.target_group_name,
        candidate.target_link,
      ].map((value) => String(value || '').toLowerCase()).join(' ');
      if (!targetHaystack.includes(targetFilter)) return false;
    }
    return true;
  }).sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
  if (!rows.length) {
    tbody.innerHTML = phase1EmptyRow(9, 'Chưa có ứng viên kéo nhóm phù hợp.');
    return;
  }
  tbody.innerHTML = rows.slice(0, phase1InviteCandidateLimit()).map((candidate) => {
    const id = candidate.candidate_id || '';
    const canApprove = phase1InviteCanApprove(candidate);
    const canSkip = phase1InviteCanSkip(candidate);
    const canEdit = phase1InviteCanEdit(candidate);
    const canSelect = phase1InviteCanSelect(candidate);
    const safeTargetHref = phase1SafeZaloGroupHref(candidate.target_link);
    const targetLinkHtml = safeTargetHref
      ? '<a href="' + escHtml(safeTargetHref) + '" target="_blank" rel="noopener noreferrer" class="text-xs text-cyan-300 hover:underline">Mở link</a>'
      : '<div class="text-xs text-amber-300">' + escHtml(candidate.target_link ? 'Link không an toàn' : 'Thiếu link') + '</div>';
    const risks = Array.isArray(candidate.risk_flags) && candidate.risk_flags.length
      ? candidate.risk_flags.map((flag) => phase1Badge(phase1UiLabel(flag), 'text-amber-300 border-amber-900 bg-amber-950/30')).join(' ')
      : phase1Badge('OK', 'text-emerald-300 border-emerald-900 bg-emerald-950/30');
    return '<tr>' +
      '<td>' + (canSelect ? '<input type="checkbox" class="phase1-invite-candidate-check accent-indigo-500" data-candidate-id="' + escHtml(id) + '" />' : '<span class="text-xs text-gray-700">—</span>') + '</td>' +
      '<td>' + phase1StatusBadge(candidate.approval_status || 'pending') + (candidate.action_id ? '<div class="mt-1 text-xs text-gray-600 mono">' + escHtml(candidate.action_id) + '</div>' : '') + '</td>' +
      '<td><div class="font-medium text-gray-200">' + escHtml(candidate.recipient_display_name || '—') + '</div><div class="text-xs text-cyan-300 mono">' + escHtml(candidate.recipient_id || '—') + '</div></td>' +
      '<td><div class="text-gray-300 max-w-[180px] truncate">' + escHtml(candidate.source_group_name || '—') + '</div><div class="text-xs text-gray-600 mono">' + escHtml(candidate.source_group_id || '—') + '</div></td>' +
      '<td><div class="text-gray-300 max-w-[220px] truncate">' + escHtml(candidate.target_group_name || '—') + '</div><div class="text-xs text-gray-600 mono">' + escHtml(candidate.target_group_id || '—') + '</div>' +
        targetLinkHtml + '</td>' +
      '<td><div class="gm-owner-cell" style="--ac:' + (candidate.sending_account_id ? zcAccountColor(candidate.sending_account_id) : 'transparent') + '">' + phase1AccountTag(candidate.sending_account_id) + '<div class="text-xs text-gray-600 mono mt-1">' + escHtml(candidate.sending_account_id || 'unassigned') + '</div></div></td>' +
      '<td><div class="flex gap-1 flex-wrap min-w-[140px]">' + risks + '</div></td>' +
      '<td><div class="text-gray-300 max-w-[280px] line-clamp-3">' + escHtml(candidate.message_text || '—') + '</div><div class="mt-1 text-xs text-gray-600">' + escHtml(candidate.template_key || '') + '</div></td>' +
      '<td><div class="campaign-button-row whitespace-nowrap">' +
        (canApprove ? '<button onclick="approvePhase1InviteCandidate(&quot;' + escHtml(id) + '&quot;)" class="phase1-btn secondary">Duyệt</button>' : '') +
        (canSkip ? '<button onclick="skipPhase1InviteCandidate(&quot;' + escHtml(id) + '&quot;)" class="phase1-btn secondary">Bỏ qua</button>' : '') +
        (canEdit ? '<button onclick="editPhase1InviteCandidateMessage(&quot;' + escHtml(id) + '&quot;)" class="phase1-btn secondary">Sửa tin</button>' : '') +
      '</div></td>' +
    '</tr>';
  }).join('');
}

function renderPhase1InviteStats() {
  const el = document.getElementById('phase1InviteStatsCards');
  if (!el) return;
  const stats = phase1Data.inviteStats || {};
  const byStatus = stats.by_status || {};
  const byCluster = stats.by_cluster || {};
  const topCluster = Object.entries(byCluster).sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0))[0];
  const targetReady = (phase1Data.inviteTargetGroups || []).filter((group) => group.traffic_status === 'ready').length;
  const sourceActive = (phase1Data.inviteSourceGroups || []).filter((group) => group.status === 'active').length;
  const cards = [
    {
      title: 'Ứng viên',
      value: phase1Num(stats.total),
      meta: 'Sinh hôm nay ' + phase1Num(stats.generated_today),
      cls: 'text-white',
      glow: 'rgba(96,165,250,.18)',
    },
    {
      title: 'Chờ duyệt',
      value: phase1Num(byStatus.pending),
      meta: 'Approved ' + phase1Num(byStatus.approved) + ' · skipped ' + phase1Num(byStatus.skipped),
      cls: 'text-amber-300',
      glow: 'rgba(251,191,36,.16)',
    },
    {
      title: 'Đã xếp hàng',
      value: phase1Num(byStatus.queued),
      meta: 'Queued hôm nay ' + phase1Num(stats.queued_today) + ' · sent hôm nay ' + phase1Num(stats.sent_today),
      cls: 'text-indigo-300',
      glow: 'rgba(129,140,248,.16)',
    },
    {
      title: 'Nguồn / đích',
      value: phase1Num(sourceActive) + ' / ' + phase1Num(targetReady),
      meta: 'Top cụm ' + (topCluster ? (topCluster[0] + ' ' + phase1Num(topCluster[1])) : '—'),
      cls: 'text-emerald-300',
      glow: 'rgba(52,211,153,.16)',
    },
  ];
  el.innerHTML = cards.map((card) =>
    '<div class="rounded-lg border border-gray-800 bg-gray-950/70 p-4 shadow-sm" style="box-shadow:0 16px 40px ' + escHtml(card.glow) + '">' +
      '<div class="campaign-kpi-label">' + escHtml(card.title) + '</div>' +
      '<div class="campaign-kpi-value ' + card.cls + '">' + escHtml(card.value) + '</div>' +
      '<div class="campaign-kpi-meta">' + escHtml(card.meta) + '</div>' +
    '</div>'
  ).join('');
}

function buildPhase1MessageBatchBody(run) {
  const accountId = document.getElementById('phase1MessageAccount').value || document.getElementById('phase1GroupAccount').value || document.getElementById('selectedAccount').value;
  if (!accountId) throw new Error('Chọn tài khoản gửi tin nhắn.');
  const groupId = document.getElementById('phase1MessageGroupId').value.trim();
  const uids = phase1ParseLines(document.getElementById('phase1MessageUids').value);
  const message = document.getElementById('phase1MessageText').value.trim();
  const attachmentPaths = phase1ParseLines(document.getElementById('phase1MessageAttachmentPaths')?.value || '');
  if (!groupId && !uids.length) throw new Error('Nhập ID nhóm đã quét hoặc danh sách UID.');
  if (!message) throw new Error('Nhập nội dung tin nhắn.');
  return {
    account_id: accountId,
    group_id: groupId || undefined,
    uids: uids.length ? uids : undefined,
    limit: Number(document.getElementById('phase1MessageLimit').value || 5),
    delay_ms: Number(document.getElementById('phase1MessageDelay').value || 15000),
    jitter_ms: Number(document.getElementById('phase1MessageJitter').value || 5000),
    campaign_id: document.getElementById('phase1MessageCampaign').value.trim() || undefined,
    message,
    attachment_paths: attachmentPaths.length ? attachmentPaths : undefined,
    dry_run: !run,
    run: !!run,
  };
}

function renderPhase1MessageBatchResult(data, dryRun) {
  const el = document.getElementById('phase1MessageResult');
  if (!el) return;
  const rate = data.rate_limit || {};
  const lines = [
    dryRun ? 'Xem thử OK, chưa gửi tin nhắn.' : 'Đã tạo danh sách gửi tin nhắn hàng loạt.',
    'Nguồn: ' + phase1UiLabel(data.source || 'uids') + (data.group_id ? (' / ID nhóm=' + data.group_id) : ''),
    'Yêu cầu: ' + phase1Num(data.requested) + ', đã chọn/xếp hàng: ' + phase1Num(data.selected ?? data.enqueued),
    'Độ trễ: ' + phase1Num(rate.delay_ms) + 'ms, dao động: ' + phase1Num(rate.jitter_ms) + 'ms, còn hôm nay: ' + phase1Num(rate.remaining_today),
  ];
  if (rate.max_same_content_per_day !== undefined) {
    lines.push('Giới hạn nội dung trùng: ' + phase1Num(rate.max_same_content_per_day) + '/ngày');
  }
  if (Array.isArray(data.attachments) && data.attachments.length) {
    lines.push('Đính kèm: ' + data.attachments.slice(0, 5).join(', ') + (data.attachments.length > 5 ? ', ...' : ''));
  }
  if (Array.isArray(data.uids) && data.uids.length) {
    lines.push('UID xem trước: ' + data.uids.slice(0, 10).join(', ') + (data.uids.length > 10 ? ', ...' : ''));
  }
  if (Array.isArray(data.executed) && data.executed.length) {
    const success = data.executed.filter((item) => item.status === 'success').length;
    lines.push('Đã chạy: ' + phase1Num(data.executed.length) + ', thành công: ' + phase1Num(success));
  } else if (Array.isArray(data.actions) && data.actions.length) {
    lines.push('Thao tác đã duyệt: ' + data.actions.slice(0, 5).map((item) => item.action_id).join(', ') + (data.actions.length > 5 ? ', ...' : ''));
  }
  el.textContent = lines.join('\\n');
}

async function dryRunPhase1MessageBatch() {
  try {
    const data = await phase1Post('/messages/batch', buildPhase1MessageBatchBody(false));
    renderPhase1MessageBatchResult(data, true);
    setPhase1Status('Xem thử danh sách gửi tin nhắn OK.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1MessageResult').textContent = 'Xem thử lỗi: ' + e.message;
    setPhase1Status('Xem thử danh sách gửi tin nhắn lỗi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1MessageBatch() {
  try {
    const body = buildPhase1MessageBatchBody(true);
    const delayMs = Math.max(Number(body.delay_ms || 0), 10000);
    const limit = Number(body.limit || 0);
    const attachmentCount = Array.isArray(body.attachment_paths) ? body.attachment_paths.length : 0;
    const minutes = limit > 1 ? Math.ceil(((limit - 1) * delayMs) / 60000) : 0;
    if (!confirm('Gửi tin nhắn thật cho tối đa ' + limit + ' UID' + (attachmentCount ? (' kèm ' + attachmentCount + ' ảnh') : '') + '? Thời gian ước tính tối thiểu ' + minutes + ' phút.')) return;
    document.getElementById('phase1MessageResult').textContent = 'Đang gửi tin nhắn hàng loạt...';
    const data = await phase1Post('/messages/batch', body);
    renderPhase1MessageBatchResult(data, false);
    await refreshPhase1Queue();
    setPhase1Status('Đã gửi tin nhắn hàng loạt.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1MessageResult').textContent = 'Gửi hàng loạt lỗi: ' + e.message;
    setPhase1Status('Gửi tin nhắn hàng loạt lỗi: ' + e.message, 'text-red-400');
  }
}

async function refreshPhase1GroupMembers() {
  try {
    const groupId = document.getElementById('phase1MemberGroupFilter')?.value.trim();
    phase1Data.groupMembers = await phase1Request('/group-members' + (groupId ? ('?group_id=' + encodeURIComponent(groupId)) : ''));
    renderPhase1GroupMembers();
    document.getElementById('phase1MembersResult').textContent = 'Đã tải ' + phase1Num(phase1Data.groupMembers.length) + ' thành viên.';
  } catch (e) {
    document.getElementById('phase1MembersResult').textContent = 'Tải thành viên lỗi: ' + e.message;
  }
}

function buildPhase1GenderEnrichBody(dryRun) {
  const accountId = document.getElementById('phase1GroupAccount')?.value || document.getElementById('phase1MessageAccount')?.value;
  if (!accountId) throw new Error('Chọn tài khoản để gọi getUserInfo.');
  return {
    account_id: accountId,
    group_id: document.getElementById('phase1MemberGroupFilter')?.value.trim() || undefined,
    limit: Number(document.getElementById('phase1GenderLimit')?.value || 200),
    dry_run: !!dryRun,
  };
}

function renderPhase1GenderEnrichResult(data, dryRun) {
  const el = document.getElementById('phase1MembersResult');
  if (!el) return;
  const lines = [
    dryRun ? 'Dò giới tính thử OK, chưa gọi getUserInfo.' : 'Cập nhật giới tính xong.',
    'Yêu cầu: ' + phase1Num(data.requested) + ', đã chọn: ' + phase1Num(data.selected),
    data.known_gender !== undefined ? ('Đã có giới tính: ' + phase1Num(data.known_gender)) : ('Hồ sơ đã tải: ' + phase1Num(data.fetched_profiles)),
  ];
  if (data.updated !== undefined) lines.push('Đã cập nhật: ' + phase1Num(data.updated) + ', đã bổ sung: ' + phase1Num(data.enriched_gender) + ', chưa rõ: ' + phase1Num(data.unknown_gender));
  if (Array.isArray(data.failed) && data.failed.length) lines.push('Nhóm lỗi: ' + phase1Num(data.failed.length));
  if (Array.isArray(data.variables)) lines.push('Biến mẫu: ' + data.variables.join(' '));
  el.textContent = lines.join('\\n');
}

async function dryRunPhase1GroupMemberGender() {
  try {
    const data = await phase1Post('/group-members/enrich-gender', buildPhase1GenderEnrichBody(true));
    renderPhase1GenderEnrichResult(data, true);
    setPhase1Status('Dò giới tính thử OK.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1MembersResult').textContent = 'Dò giới tính thử lỗi: ' + e.message;
    setPhase1Status('Dò giới tính thử lỗi: ' + e.message, 'text-red-400');
  }
}

async function enrichPhase1GroupMemberGender() {
  try {
    const body = buildPhase1GenderEnrichBody(false);
    const data = await phase1Post('/group-members/enrich-gender', body);
    await refreshPhase1GroupMembers();
    renderPhase1GenderEnrichResult(data, false);
    setPhase1Status('Đã cập nhật giới tính.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1MembersResult').textContent = 'Cập nhật giới tính lỗi: ' + e.message;
    setPhase1Status('Cập nhật giới tính lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1GroupMembers() {
  const tbody = document.getElementById('phase1MembersTbody');
  if (!tbody) return;
  const groupFilter = (document.getElementById('phase1MemberGroupFilter')?.value || '').trim().toLowerCase();
  const searchFilter = (document.getElementById('phase1MemberSearchFilter')?.value || '').trim().toLowerCase();
  let rows = Array.isArray(phase1Data.groupMembers) ? phase1Data.groupMembers.slice() : [];
  if (groupFilter) rows = rows.filter((member) => String(member.group_id || '').toLowerCase().includes(groupFilter));
  if (searchFilter) {
    rows = rows.filter((member) => [
      member.zalo_uid,
      member.name,
      member.gender,
      member.stage,
      member.source_id,
      member.group_id,
      member.campaign_id,
    ].map((value) => String(value || '').toLowerCase()).join(' ').includes(searchFilter));
  }
  rows.sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
  const result = document.getElementById('phase1MembersResult');
  if (result) result.textContent = 'Hiển thị ' + phase1Num(rows.length) + ' thành viên' + (groupFilter ? (' cho bộ lọc nhóm "' + groupFilter + '"') : '') + (searchFilter ? (' · tìm "' + searchFilter + '"') : '') + '.';
  if (!rows.length) {
    tbody.innerHTML = phase1EmptyRow(8, 'Chưa có thành viên đã quét.');
    return;
  }
  tbody.innerHTML = rows.slice(0, 2000).map((member) =>
    '<tr>' +
      '<td class="mono text-gray-400">' + escHtml(member.group_id || '—') + '</td>' +
      '<td class="mono text-cyan-300">' + escHtml(member.zalo_uid || '—') + '</td>' +
      '<td>' + escHtml(member.name || '—') + '</td>' +
      '<td>' + phase1GenderBadge(member.gender) + '</td>' +
      '<td><button onclick="prefillPhase1Stage(&quot;' + escHtml(member.zalo_uid || '') + '&quot;, &quot;' + escHtml(member.stage || 'new_lead') + '&quot;)" class="hover:underline">' + phase1StatusBadge(member.stage || 'new_lead') + '</button></td>' +
      '<td class="text-gray-500">' + escHtml(member.source_id || '—') + '</td>' +
      '<td class="text-gray-500 whitespace-nowrap">' + escHtml(formatDateTime(member.updated_at)) + '</td>' +
      '<td><div class="group-table-actions">' +
        '<button onclick="prefillPhase1MessageBatchUid(&quot;' + escHtml(member.zalo_uid || '') + '&quot;)" class="phase1-btn secondary">Nhắn UID</button>' +
        '<button onclick="prefillPhase1FriendBatchUid(&quot;' + escHtml(member.zalo_uid || '') + '&quot;)" class="phase1-btn secondary">Kết bạn UID</button>' +
        '<button onclick="prefillPhase1InviteBatchUid(&quot;' + escHtml(member.zalo_uid || '') + '&quot;)" class="phase1-btn secondary">Mời nhóm</button>' +
      '</div></td>' +
    '</tr>'
  ).join('');
}

async function refreshPhase1FriendStats() {
  try {
    phase1Data.friendStats = await phase1Request('/friend-requests/stats');
    renderPhase1FriendQueueStats();
  } catch (e) {
    setPhase1Status('Tải thống kê kết bạn lỗi: ' + e.message, 'text-red-400');
  }
}

// Quota early-warning: ok < 80% < warn < 100% <= error (chạm/vượt trần).
function phase1QuotaTone(sent, limit) {
  const l = Number(limit || 0);
  if (!l) return 'idle';
  const pct = (Number(sent || 0) / l) * 100;
  return pct >= 100 ? 'error' : pct >= 80 ? 'warn' : 'ok';
}
function phase1QuotaBar(sent, limit) {
  const l = Number(limit || 0);
  const pct = l ? Math.min(100, Math.round((Number(sent || 0) / l) * 100)) : 0;
  const tone = phase1QuotaTone(sent, limit);
  return '<div class="quota-bar"><span class="quota-bar__fill zc-fill--' + (tone === 'idle' ? 'ok' : tone) + '" style="width:' + pct + '%"></span></div>';
}
function phase1QuotaWarnBadge(sent, limit) {
  const tone = phase1QuotaTone(sent, limit);
  if (tone === 'error') return '<span class="zc-badge zc-badge--error">Chạm trần</span>';
  if (tone === 'warn') return '<span class="zc-badge zc-badge--warn">Gần giới hạn</span>';
  return '';
}

function renderPhase1FriendQueueStats() {
  const el = document.getElementById('phase1FriendQueueStats');
  if (!el) return;
  const stats = phase1Data.friendStats || phase1Data.dashboard?.friend_requests || {};
  const accounts = Array.isArray(stats.accounts) ? stats.accounts : [];
  if (!stats.total && !accounts.length) {
    el.innerHTML = '<div class="text-sm text-gray-500 md:col-span-2 xl:col-span-4">Chưa có thao tác kết bạn nào.</div>';
    return;
  }
  const accountRows = accounts.map((account) => {
    const tone = phase1QuotaTone(account.sent_today, account.daily_limit);
    const cardCls = tone === 'error' ? ' is-error' : tone === 'warn' ? ' is-warn' : '';
    const warnBadge = phase1QuotaWarnBadge(account.sent_today, account.daily_limit);
    return '<div class="quota-card' + cardCls + '">' +
      '<div class="flex items-center gap-2">' +
        '<div class="min-w-0 flex-1">' +
          '<div class="truncate text-sm font-medium text-white">' + escHtml(account.display_name || account.account_id || 'tài khoản') + '</div>' +
          '<div class="mono truncate text-xs text-gray-600">' + escHtml(account.account_id || '') + '</div>' +
        '</div>' +
        (warnBadge || phase1StatusBadge(account.status || 'unknown')) +
      '</div>' +
      '<div class="mt-3">' + phase1QuotaBar(account.sent_today, account.daily_limit) + '</div>' +
      '<div class="mt-2 flex items-center justify-between text-xs"><span class="text-gray-400">Hôm nay <span class="text-gray-200 font-medium">' + phase1Num(account.sent_today) + '</span>/' + phase1Num(account.daily_limit) + '</span><span class="text-gray-500">còn ' + phase1Num(account.remaining_today) + '</span></div>' +
      '<div class="mt-1 text-xs text-gray-600">Đã duyệt ' + phase1Num(account.approved) + ' / đang chạy ' + phase1Num(account.running) + ' / lỗi ' + phase1Num(account.failed) + '</div>' +
    '</div>';
  }).join('');
  el.innerHTML =
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Đang chờ</div>' +
      '<div class="mt-2 text-2xl font-semibold text-white">' + phase1Num(stats.pending) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Đã xếp hàng + đã duyệt</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Đang chạy</div>' +
      '<div class="mt-2 text-2xl font-semibold text-cyan-300">' + phase1Num(stats.running) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Đang gửi lần lượt</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Đã gửi hôm nay</div>' +
      '<div class="mt-2 text-2xl font-semibold text-emerald-300">' + phase1Num(stats.today?.sent) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Tổng thành công ' + phase1Num(stats.success) + '</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Lỗi / bị chặn</div>' +
      '<div class="mt-2 text-2xl font-semibold text-red-300">' + phase1Num(stats.failed) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Lỗi hôm nay ' + phase1Num(stats.today?.failed) + '</div>' +
    '</div>' +
    accountRows;
}

function activePhase1CampaignId() {
  return document.getElementById('phase1CampaignId')?.value.trim() || '';
}

function buildPhase1MessageCampaignBody(dryRun) {
  const campaignId = activePhase1CampaignId();
  const message = document.getElementById('phase1CampaignMessage')?.value.trim() || '';
  if (!campaignId) throw new Error('Cần nhập mã chiến dịch.');
  if (!message) throw new Error('Cần nhập nội dung tin nhắn.');
  const templateRows = phase1ReadTemplateRowsText(document.getElementById('phase1CampaignTemplateRows')?.value || '').rows;
  return {
    campaign_id: campaignId,
    template_id: document.getElementById('phase1CampaignTemplate')?.value.trim() || undefined,
    group_id: document.getElementById('phase1CampaignGroupId')?.value.trim() || undefined,
    account_ids: phase1ParseLines(document.getElementById('phase1CampaignAccountIds')?.value || ''),
    uids: phase1ParseLines(document.getElementById('phase1CampaignUids')?.value || ''),
    message,
    attachment_paths: phase1ParseLines(document.getElementById('phase1CampaignAttachmentPaths')?.value || ''),
    limit: Number(document.getElementById('phase1CampaignLimit')?.value || 100),
    per_account_limit: Number(document.getElementById('phase1CampaignPerAccount')?.value || 20),
    delay_ms: Number(document.getElementById('phase1CampaignDelay')?.value || 15000),
    jitter_ms: Number(document.getElementById('phase1CampaignJitter')?.value || 5000),
    auto_approve: document.getElementById('phase1CampaignAutoApprove')?.checked !== false,
    template_rows: templateRows.length ? templateRows : undefined,
    dry_run: !!dryRun,
  };
}

function formatPhase1CampaignPlan(data) {
  const accounts = Array.isArray(data.accounts) ? data.accounts : [];
  const renderedPreview = Array.isArray(data.rendered_preview) ? data.rendered_preview : [];
  return [
    'Chiến dịch: ' + phase1Label(data.campaign_id),
    'Nguồn: ' + phase1Label(data.source) + (data.group_id ? ' / nhóm ' + data.group_id : ''),
    'Yêu cầu: ' + phase1Num(data.requested) + ', không trùng: ' + phase1Num(data.unique_targets) + ', đã chọn/xếp hàng: ' + phase1Num(data.selected ?? data.enqueued),
    'Bỏ qua trùng: ' + phase1Num(data.skipped_duplicate) + ', UID của mình: ' + phase1Num(data.skipped_own_id) + ', hết sức chứa: ' + phase1Num(data.not_assigned),
    'Tài khoản: ' + accounts.map((account) =>
      phase1AccountLabel(account.account_id) + ' được phân ' + phase1Num(account.assigned) + ' / sức chứa ' + phase1Num(account.campaign_capacity)
    ).join('; '),
    Array.isArray(data.template_variables) && data.template_variables.length ? ('Biến mẫu: ' + data.template_variables.map((key) => '{{' + key + '}}').join(' ')) : '',
    renderedPreview.length ? ('Preview:\\n' + renderedPreview.slice(0, 3).map((item) =>
      '- ' + phase1Label(item.uid) + ': ' + String(item.message || '').slice(0, 260) +
      (Array.isArray(item.unresolved) && item.unresolved.length ? ('\\n  Chưa có: ' + item.unresolved.map((key) => '{{' + key + '}}').join(' ')) : '')
    ).join('\\n')) : '',
    'Độ trễ: ' + phase1Num(data.rate_limit?.delay_ms) + 'ms, dao động: ' + phase1Num(data.rate_limit?.jitter_ms) + 'ms',
  ].filter(Boolean).join('\\n');
}

function renderPhase1MessageCampaignStats() {
  const el = document.getElementById('phase1CampaignStats');
  if (!el) return;
  const stats = phase1Data.messageCampaignStats;
  const campaignId = activePhase1CampaignId();
  const campaigns = stats?.campaigns || (stats?.campaign_id ? [stats] : []);
  const selected = campaignId
    ? campaigns.find((item) => item.campaign_id === campaignId) || (stats?.campaign_id === campaignId ? stats : null)
    : campaigns[0];

  if (!selected) {
    el.innerHTML = '<div class="text-sm text-gray-500 md:col-span-2 xl:col-span-4">Chưa có hàng đợi chiến dịch tin nhắn.</div>';
    return;
  }

  const status = selected.by_status || {};
  const accountRows = Array.isArray(selected.by_account) ? selected.by_account.slice(0, 8) : [];
  el.innerHTML =
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Chiến dịch</div>' +
      '<div class="mt-2 text-sm font-semibold text-white mono break-all">' + escHtml(selected.campaign_id || '') + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Mục tiêu ' + phase1Num(selected.unique_targets) + ' / thao tác ' + phase1Num(selected.total) + '</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Đang chờ</div>' +
      '<div class="mt-2 text-2xl font-semibold text-cyan-300">' + phase1Num(selected.pending) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Đã xếp hàng ' + phase1Num(status.queued) + ' / đã duyệt ' + phase1Num(status.approved) + ' / đang chạy ' + phase1Num(status.running) + '</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Đã gửi</div>' +
      '<div class="mt-2 text-2xl font-semibold text-emerald-300">' + phase1Num(selected.sent) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Bỏ qua ' + phase1Num(selected.skipped) + '</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Lỗi</div>' +
      '<div class="mt-2 text-2xl font-semibold text-red-300">' + phase1Num(selected.failed) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Cập nhật ' + escHtml(formatDateTime(selected.updated_at)) + '</div>' +
    '</div>' +
    accountRows.map((account) =>
      '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
        '<div class="text-sm font-medium text-white">' + escHtml(phase1AccountLabel(account.account_id)) + '</div>' +
        '<div class="mt-1 text-xs text-gray-600 mono">' + escHtml(account.account_id || '') + '</div>' +
        '<div class="mt-2 text-xs text-gray-500">Đã gửi ' + phase1Num(account.sent) + ' / đang chờ ' + phase1Num(account.pending) + ' / lỗi ' + phase1Num(account.failed) + '</div>' +
      '</div>'
    ).join('');
}

async function refreshPhase1MessageCampaignStats() {
  try {
    const campaignId = activePhase1CampaignId();
    phase1Data.messageCampaignStats = campaignId
      ? await phase1Request('/message-campaigns/' + encodeURIComponent(campaignId))
      : await phase1Request('/message-campaigns');
    renderPhase1MessageCampaignStats();
  } catch (e) {
    setPhase1Status('Tải số liệu chiến dịch tin nhắn lỗi: ' + e.message, 'text-red-400');
  }
}

async function dryRunPhase1MessageCampaign() {
  try {
    const data = await phase1Post('/message-campaigns', buildPhase1MessageCampaignBody(true));
    document.getElementById('phase1CampaignResult').textContent = formatPhase1CampaignPlan(data);
    phase1Data.messageCampaignStats = data.stats || phase1Data.messageCampaignStats;
    renderPhase1MessageCampaignStats();
    setPhase1Status('Xem thử chiến dịch tin nhắn OK.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1CampaignResult').textContent = 'Xem thử lỗi: ' + e.message;
    setPhase1Status('Xem thử chiến dịch tin nhắn lỗi: ' + e.message, 'text-red-400');
  }
}

async function createPhase1MessageCampaign() {
  try {
    const data = await phase1Post('/message-campaigns', buildPhase1MessageCampaignBody(false));
    document.getElementById('phase1CampaignResult').textContent = formatPhase1CampaignPlan(data);
    phase1Data.messageCampaignStats = data.stats || phase1Data.messageCampaignStats;
    const filter = document.getElementById('phase1QueueCampaignFilter');
    if (filter) filter.value = data.campaign_id || activePhase1CampaignId();
    await refreshPhase1Queue();
    setPhase1Status('Đã tạo hàng đợi chiến dịch tin nhắn: ' + phase1Num(data.enqueued) + ' thao tác.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1CampaignResult').textContent = 'Tạo hàng đợi lỗi: ' + e.message;
    setPhase1Status('Tạo chiến dịch tin nhắn lỗi: ' + e.message, 'text-red-400');
  }
}

async function approvePhase1MessageCampaign() {
  const campaignId = activePhase1CampaignId();
  if (!campaignId) {
    alert('Nhập mã chiến dịch.');
    return;
  }
  try {
    const data = await phase1Post('/message-campaigns/' + encodeURIComponent(campaignId) + '/approve', {
      account_id: document.getElementById('phase1QueueAccountFilter')?.value || undefined,
    });
    document.getElementById('phase1CampaignResult').textContent = 'Đã duyệt ' + phase1Num(data.approved) + ' thao tác đang chờ.';
    phase1Data.messageCampaignStats = data.stats;
    await refreshPhase1Queue();
    setPhase1Status('Đã duyệt hàng đợi chiến dịch.', 'text-emerald-400');
  } catch (e) {
    setPhase1Status('Duyệt chiến dịch lỗi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1MessageCampaignNext(accountId) {
  const campaignId = activePhase1CampaignId();
  if (!campaignId) {
    alert('Nhập mã chiến dịch.');
    return;
  }
  try {
    const data = await phase1Post('/message-campaigns/' + encodeURIComponent(campaignId) + '/run-next', {
      account_id: accountId || undefined,
      count: Number(document.getElementById('phase1CampaignRunCount')?.value || 1),
      delay_ms: Number(document.getElementById('phase1CampaignDelay')?.value || 15000),
      jitter_ms: Number(document.getElementById('phase1CampaignJitter')?.value || 5000),
    });
    const success = (data.executed || []).filter((action) => action.status === 'success').length;
    document.getElementById('phase1CampaignResult').textContent = 'Đã chạy ' + phase1Num((data.executed || []).length) + ', thành công ' + phase1Num(success) + '.';
    phase1Data.messageCampaignStats = data.stats;
    await refreshPhase1Queue();
    setPhase1Status('Đã chạy lượt tiếp theo của chiến dịch.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1CampaignResult').textContent = 'Chạy chiến dịch lỗi: ' + e.message;
    setPhase1Status('Chạy chiến dịch lỗi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1MessageCampaignNextForAccount() {
  const accountId = document.getElementById('phase1QueueAccountFilter')?.value
    || phase1ParseLines(document.getElementById('phase1CampaignAccountIds')?.value || '')[0];
  if (!accountId) {
    alert('Chọn bộ lọc tài khoản hoặc nhập ID tài khoản.');
    return;
  }
  await runPhase1MessageCampaignNext(accountId);
}

// ── Đăng bài vào nhóm (post_group) ────────────────────────────────────────────
let phase1PostSelected = new Set();
let phase1PostTemplateRowsCache = [];
let phase1PostTemplateHeadersCache = [];
let phase1PostWorkbookPlan = null;

function phase1TemplateNormalizeKey(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function phase1TemplateKeys(template) {
  return Array.from(new Set(
    Array.from(String(template || '').matchAll(/\\{\\{\\s*([^{}]+?)\\s*\\}\\}/g))
      .map((match) => String(match[1] || '').trim())
      .filter(Boolean)
  ));
}

function phase1TemplateLookup(row, key) {
  if (!row || typeof row !== 'object') return undefined;
  if (Object.prototype.hasOwnProperty.call(row, key)) return row[key];
  const normalized = phase1TemplateNormalizeKey(key);
  return Object.entries(row).find(([rowKey]) => phase1TemplateNormalizeKey(rowKey) === normalized)?.[1];
}

function phase1TemplateRender(template, variables) {
  return String(template || '').replace(/\\{\\{\\s*([^{}]+?)\\s*\\}\\}/g, function(_match, rawKey) {
    const value = phase1TemplateLookup(variables, String(rawKey || '').trim());
    return value === undefined || value === null ? '' : String(value);
  });
}

function phase1TemplateUnresolved(template, variables) {
  return phase1TemplateKeys(template).filter((key) => phase1TemplateLookup(variables, key) === undefined);
}

function phase1ParseDelimitedTemplateRows(text) {
  const raw = String(text || '').replace(/^\\uFEFF/, '');
  const firstLine = raw.split(/\\r?\\n/).find((line) => line.trim()) || '';
  const delimiter = ((firstLine.match(/\\t/g) || []).length > (firstLine.match(/,/g) || []).length) ? '\\t' : ',';
  const table = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const next = raw[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (!inQuotes && ch === delimiter) {
      row.push(cell);
      cell = '';
      continue;
    }
    if (!inQuotes && (ch === '\\n' || ch === '\\r')) {
      if (ch === '\\r' && next === '\\n') i++;
      row.push(cell);
      if (row.some((value) => String(value || '').trim())) table.push(row);
      row = [];
      cell = '';
      continue;
    }
    cell += ch;
  }
  row.push(cell);
  if (row.some((value) => String(value || '').trim())) table.push(row);
  const headerIndex = table.slice(0, Math.min(table.length, 10)).reduce((bestIndex, currentRow, currentIndex, rows) => {
    const currentCount = currentRow.filter((value) => String(value || '').trim()).length;
    const bestCount = (rows[bestIndex] || []).filter((value) => String(value || '').trim()).length;
    return currentCount > bestCount ? currentIndex : bestIndex;
  }, 0);
  const headers = (table[headerIndex] || []).map((value, index) => String(value || '').trim() || ('column_' + (index + 1)));
  const rows = table.slice(headerIndex + 1).map((values) => {
    const record = {};
    headers.forEach((header, index) => { record[header] = String(values[index] || '').trim(); });
    return record;
  }).filter((record) => Object.values(record).some((value) => String(value || '').trim()));
  return { headers, rows };
}

function phase1ReadTemplateRowsText(rawText) {
  const raw = String(rawText || '');
  if (!raw.trim()) return { headers: [], rows: [] };
  const trimmed = raw.trim();
  try {
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      const rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed.rows) ? parsed.rows : [];
      const cleanRows = rows.filter((row) => row && typeof row === 'object' && !Array.isArray(row));
      const headers = Array.isArray(parsed.headers) ? parsed.headers : Array.from(cleanRows.reduce((set, row) => {
        Object.keys(row).forEach((key) => set.add(key));
        return set;
      }, new Set()));
      return { headers, rows: cleanRows };
    }
    return phase1ParseDelimitedTemplateRows(trimmed);
  } catch (e) {
    return { headers: [], rows: [], error: e.message };
  }
}

function phase1TemplateRowsToTsv(headers, rows) {
  const columns = Array.isArray(headers) && headers.length
    ? headers
    : Array.from(rows.reduce((set, row) => {
        Object.keys(row || {}).forEach((key) => set.add(key));
        return set;
      }, new Set()));
  const esc = (value) => String(value === undefined || value === null ? '' : value).replace(/\\t/g, ' ').replace(/\\r?\\n/g, ' ');
  return [columns.join('\\t')].concat(rows.map((row) => columns.map((column) => esc(row[column])).join('\\t'))).join('\\n');
}

function phase1ReadPostTemplateRows() {
  return phase1ReadTemplateRowsText(document.getElementById('phase1PostTemplateRows')?.value || '');
}

function phase1SetPostTemplateRows(headers, rows, source) {
  phase1PostTemplateHeadersCache = Array.isArray(headers) ? headers : [];
  phase1PostTemplateRowsCache = Array.isArray(rows) ? rows : [];
  const textarea = document.getElementById('phase1PostTemplateRows');
  if (textarea && phase1PostTemplateRowsCache.length) {
    textarea.value = phase1TemplateRowsToTsv(phase1PostTemplateHeadersCache, phase1PostTemplateRowsCache);
  }
  const meta = document.getElementById('phase1PostTemplateMeta');
  if (meta) {
    meta.textContent = phase1PostTemplateRowsCache.length
      ? 'Đã nạp ' + phase1Num(phase1PostTemplateRowsCache.length) + ' dòng placeholder' + (source ? (' từ ' + source) : '') + '.'
      : 'Chưa nạp dữ liệu placeholder.';
  }
  renderPhase1PostTemplateTokens();
}

function handlePhase1PostTemplateRowsInput() {
  const parsed = phase1ReadPostTemplateRows();
  phase1PostTemplateHeadersCache = parsed.headers || [];
  phase1PostTemplateRowsCache = parsed.rows || [];
  const meta = document.getElementById('phase1PostTemplateMeta');
  if (meta) {
    meta.textContent = parsed.error
      ? ('Dữ liệu placeholder lỗi: ' + parsed.error)
      : phase1PostTemplateRowsCache.length
        ? 'Đang dùng ' + phase1Num(phase1PostTemplateRowsCache.length) + ' dòng placeholder đã paste.'
        : 'Chưa nạp dữ liệu placeholder.';
  }
  renderPhase1PostTemplateTokens();
}

function renderPhase1PostTemplateTokens() {
  const el = document.getElementById('phase1PostTemplateTokens');
  if (!el) return;
  const keys = phase1TemplateKeys(document.getElementById('phase1PostMessage')?.value || '');
  const headers = phase1PostTemplateHeadersCache.length ? phase1PostTemplateHeadersCache : phase1ReadPostTemplateRows().headers;
  const tokens = Array.from(new Set(keys.concat((headers || []).slice(0, 24))));
  el.innerHTML = tokens.length
    ? tokens.slice(0, 36).map((key) => '<span class="template-token">{{' + escHtml(key) + '}}</span>').join('')
    : '<span class="text-xs text-gray-500">Chưa có placeholder trong nội dung.</span>';
}

async function loadPhase1PostTemplateSheet() {
  const url = document.getElementById('phase1PostSheetUrl')?.value.trim() || '';
  const limit = Number(document.getElementById('phase1PostTemplateRowLimit')?.value || 1000);
  const preview = document.getElementById('phase1PostTemplatePreview');
  if (!url) { alert('Nhập link Google Sheet hoặc CSV public.'); return; }
  if (preview) preview.textContent = 'Đang nạp sheet...';
  try {
    const data = await phase1Post('/template-sheet/rows', { spreadsheet_url: url, limit });
    phase1SetPostTemplateRows(data.headers || [], data.rows || [], data.source || 'sheet');
    if (preview) preview.textContent = 'Đã nạp ' + phase1Num(data.returned_rows || 0) + '/' + phase1Num(data.total_rows || 0) + ' dòng.';
  } catch (e) {
    if (preview) preview.textContent = 'Nạp sheet lỗi: ' + e.message + '\\nNếu sheet chưa public, hãy copy vùng dữ liệu rồi paste CSV/TSV vào ô bên dưới.';
  }
}

function phase1PostWorkbookGroups() {
  return phase1PostWorkbookPlan && Array.isArray(phase1PostWorkbookPlan.groups) ? phase1PostWorkbookPlan.groups : [];
}

function phase1PostWorkbookScheduleTabs() {
  return phase1PostWorkbookPlan && Array.isArray(phase1PostWorkbookPlan.schedule_tabs) ? phase1PostWorkbookPlan.schedule_tabs : [];
}

function phase1PostWorkbookGroupById(id) {
  return phase1PostWorkbookGroups().find((group) => String(group.workbook_group_id || '') === String(id || '')) || null;
}

function phase1PostWorkbookSelectedGroup() {
  const selectedId = document.getElementById('phase1PostWorkbookGroup')?.value || '';
  return phase1PostWorkbookGroupById(selectedId) || phase1PostWorkbookGroups()[0] || null;
}

function phase1PostWorkbookGroupLabel(group) {
  const status = Array.isArray(group.matched_app_groups) && group.matched_app_groups.length ? 'OK' : 'chưa map ID';
  return '[' + status + '] ' + (group.group_name || group.workbook_group_id || 'Nhóm') +
    (group.schedule_tab ? (' · ' + group.schedule_tab) : '');
}

function phase1PostWorkbookScheduleRowsForGroup(group) {
  if (!group) return [];
  const tabs = phase1PostWorkbookScheduleTabs();
  const tabName = String(group.schedule_tab || '');
  const tab = tabs.find((item) => item.title === tabName || item.key === tabName);
  return tab && Array.isArray(tab.rows) ? tab.rows : [];
}

function phase1PostWorkbookScheduleValue(row) {
  return String(row?.schedule_tab || row?.schedule_key || '') + '::' + String(row?.schedule_row_index || '');
}

function phase1PostWorkbookScheduleLabel(row, index) {
  const day = phase1TemplateLookup(row, 'Ngày') || phase1TemplateLookup(row, 'Ngay');
  const week = phase1TemplateLookup(row, 'Tuần') || phase1TemplateLookup(row, 'Tuan');
  const time = phase1TemplateLookup(row, 'Khung giờ') || phase1TemplateLookup(row, 'Khung gio');
  const templateId = phase1TemplateLookup(row, 'template_id') || phase1TemplateLookup(row, 'Template ID');
  const topic = phase1TemplateLookup(row, 'Chủ đề cụ thể') || phase1TemplateLookup(row, 'Chu de cu the');
  const parts = [day, week, time, templateId, topic].filter(Boolean);
  return parts.length ? parts.join(' · ') : ('Dòng lịch ' + (index + 1));
}

function phase1PostWorkbookSelectedSchedule() {
  const group = phase1PostWorkbookSelectedGroup();
  const rows = phase1PostWorkbookScheduleRowsForGroup(group);
  const selectedValue = document.getElementById('phase1PostWorkbookSchedule')?.value || '';
  return rows.find((row) => phase1PostWorkbookScheduleValue(row) === selectedValue) || rows[0] || null;
}

function renderPhase1PostWorkbookMeta() {
  const el = document.getElementById('phase1PostWorkbookMeta');
  if (!el) return;
  if (!phase1PostWorkbookPlan) {
    el.textContent = 'Chưa nạp workbook.';
    return;
  }
  const stats = phase1PostWorkbookPlan.stats || {};
  const group = phase1PostWorkbookSelectedGroup();
  const matched = Array.isArray(group?.matched_app_groups) ? group.matched_app_groups : [];
  const lines = [
    'Đã nạp ' + phase1Num(stats.group_count || 0) + ' nhóm, ' +
      phase1Num(stats.schedule_row_count || 0) + ' dòng lịch, ' +
      phase1Num(stats.template_count || 0) + ' template. Gửi được ngay: ' +
      phase1Num(stats.executable_group_count || 0) + ' nhóm đã map ID app.',
  ];
  if (group) {
    lines.push(
      'Đang chọn: ' + escHtml(group.group_name || group.workbook_group_id || 'Nhóm') +
      ' · ' + escHtml(group.schedule_tab || 'chưa có tab lịch') +
      ' · ' + escHtml(group.frequency || 'chưa có tần suất'),
    );
    lines.push(matched.length
      ? '<span class="post-workbook-match">Có group app: ' + matched.map((item) => escHtml(item.source_group_id || item.source_group_name || '')).join(', ') + '</span>'
      : '<span class="post-workbook-unmatched">Chưa thấy group ID trong app; chỉ preview, chưa queue gửi được cho nhóm này.</span>');
  }
  const warnings = Array.isArray(phase1PostWorkbookPlan.warnings) ? phase1PostWorkbookPlan.warnings : [];
  warnings.slice(0, 3).forEach((warning) => {
    lines.push('<span class="post-workbook-warning">' + escHtml(warning) + '</span>');
  });
  el.innerHTML = lines.join('<br>');
}

function renderPhase1PostWorkbookSchedules() {
  const group = phase1PostWorkbookSelectedGroup();
  const rows = phase1PostWorkbookScheduleRowsForGroup(group);
  const select = document.getElementById('phase1PostWorkbookSchedule');
  if (select) {
    const current = select.value;
    select.innerHTML = rows.length
      ? rows.slice(0, 1000).map((row, index) => {
          const value = phase1PostWorkbookScheduleValue(row);
          return '<option value="' + escHtml(value) + '">' + escHtml(phase1PostWorkbookScheduleLabel(row, index)) + '</option>';
        }).join('')
      : '<option value="">Chưa có dòng lịch cho nhóm này</option>';
    if (current && Array.from(select.options).some((option) => option.value === current)) select.value = current;
  }
  renderPhase1PostWorkbookMeta();
}

function renderPhase1PostWorkbookControls() {
  const groups = phase1PostWorkbookGroups();
  const select = document.getElementById('phase1PostWorkbookGroup');
  if (select) {
    const current = select.value;
    select.innerHTML = groups.length
      ? groups.map((group) =>
          '<option value="' + escHtml(group.workbook_group_id || '') + '">' +
          escHtml(phase1PostWorkbookGroupLabel(group)) +
          '</option>'
        ).join('')
      : '<option value="">Chưa có nhóm trong workbook</option>';
    if (current && Array.from(select.options).some((option) => option.value === current)) select.value = current;
  }
  renderPhase1PostWorkbookSchedules();
}

async function loadPhase1PostWorkbook() {
  const workbookUrl = document.getElementById('phase1PostWorkbookUrl')?.value.trim() || document.getElementById('phase1PostSheetUrl')?.value.trim() || '';
  const meta = document.getElementById('phase1PostWorkbookMeta');
  const preview = document.getElementById('phase1PostTemplatePreview');
  if (!workbookUrl) { alert('Nhập link workbook Google Sheet.'); return; }
  if (meta) meta.textContent = 'Đang nạp workbook và các tab Lich_*...';
  if (preview) preview.textContent = 'Đang nạp workbook...';
  try {
    const data = await phase1Post('/template-workbook/plan', {
      spreadsheet_url: workbookUrl,
      limit_groups: Number(document.getElementById('phase1PostTemplateRowLimit')?.value || 1000),
      limit_schedule_rows: 1200,
    });
    phase1PostWorkbookPlan = data;
    const sheetInput = document.getElementById('phase1PostSheetUrl');
    if (sheetInput && !sheetInput.value.trim()) sheetInput.value = workbookUrl;
    renderPhase1PostWorkbookControls();
    if (preview) preview.textContent = 'Đã nạp workbook. Chọn nhóm và dòng lịch rồi bấm Preview hoặc Áp template.';
  } catch (e) {
    phase1PostWorkbookPlan = null;
    if (meta) meta.textContent = 'Nạp workbook lỗi: ' + e.message;
    if (preview) preview.textContent = 'Nạp workbook lỗi: ' + e.message + '\\nWorkbook cần public CSV export hoặc phải paste dữ liệu thủ công.';
  }
}

function phase1PostWorkbookVariables(group, schedule) {
  const appMatch = Array.isArray(group?.matched_app_groups) ? group.matched_app_groups[0] : null;
  const variables = {
    ...(group?.variables || {}),
    ...(group?.overview || {}),
    ...(group?.detailed_plan || {}),
    ...(schedule || {}),
    workbook_group_id: group?.workbook_group_id || '',
    workbook_group_name: group?.group_name || '',
    group_name: group?.group_name || '',
    source_group_name: group?.group_name || '',
    group_link: group?.group_link || '',
    source_link: group?.group_link || '',
    group_type: group?.fixed_group_name || '',
    fixed_group_name: group?.fixed_group_name || '',
    branch: group?.branch || '',
    schedule_tab: group?.schedule_tab || schedule?.schedule_tab || '',
    form_message: schedule?.form_message || '',
    poster_prompt: schedule?.poster_prompt || '',
    'Nhóm Zalo final': group?.group_name || '',
    'TÊN NHÓM ZALO final': group?.group_name || '',
    'LINK NHÓM ZALO': group?.group_link || '',
    'Tab lịch chi tiết': group?.schedule_tab || schedule?.schedule_tab || '',
    'Form mẫu tin nhắn': schedule?.form_message || '',
    'Prompt generate ảnh poster': schedule?.poster_prompt || '',
  };
  if (appMatch?.source_group_id) {
    variables.group_id = appMatch.source_group_id;
    variables.source_group_id = appMatch.source_group_id;
    variables.app_source_group_id = appMatch.source_group_id;
    variables.app_source_group_name = appMatch.source_group_name || '';
    variables.app_source_link = appMatch.source_link || '';
  }
  return variables;
}

function phase1PostWorkbookFindGroupForAppGroup(groupId) {
  const appGroup = phase1PostGroups().find((item) => item.source_group_id === groupId) || {};
  const appName = phase1TemplateNormalizeKey(appGroup.source_group_name || groupId);
  const appLink = String(appGroup.source_link || '').trim().toLowerCase();
  return phase1PostWorkbookGroups().find((group) => {
    const matches = Array.isArray(group.matched_app_groups) ? group.matched_app_groups : [];
    if (matches.some((match) => match.source_group_id === groupId)) return true;
    const groupLink = String(group.group_link || '').trim().toLowerCase();
    if (appLink && groupLink && appLink === groupLink) return true;
    return appName && phase1TemplateNormalizeKey(group.group_name || '') === appName;
  }) || null;
}

function phase1PostWorkbookVariablesForAppGroup(groupId) {
  if (!phase1PostWorkbookPlan) return {};
  const group = phase1PostWorkbookFindGroupForAppGroup(groupId);
  if (!group) return {};
  const schedule = phase1PostWorkbookSelectedSchedule();
  return phase1PostWorkbookVariables(group, schedule);
}

function selectPhase1PostWorkbookMatchedGroups(silent) {
  const group = phase1PostWorkbookSelectedGroup();
  const matches = Array.isArray(group?.matched_app_groups) ? group.matched_app_groups : [];
  const ids = matches.map((item) => item.source_group_id).filter(Boolean);
  if (!ids.length) {
    if (!silent) alert('Nhóm workbook này chưa match với group ID trong app. Hãy thêm/map nhóm ở QL nhóm nguồn trước.');
    renderPhase1PostWorkbookMeta();
    return;
  }
  ids.forEach((id) => phase1PostSelected.add(id));
  renderPhase1PostGroupPicker();
  if (!silent) setPhase1Status('Đã chọn ' + phase1Num(ids.length) + ' group app đã map từ workbook.', 'text-emerald-400');
  renderPhase1PostWorkbookMeta();
}

function applyPhase1PostWorkbookTemplate() {
  const group = phase1PostWorkbookSelectedGroup();
  const schedule = phase1PostWorkbookSelectedSchedule();
  if (!group) { alert('Nạp workbook và chọn nhóm trước.'); return; }
  if (!schedule) { alert('Nhóm này chưa có dòng lịch/template.'); return; }
  const message = String(schedule.form_message || schedule.template_catalog_message || '').trim();
  if (!message) { alert('Dòng lịch này chưa có Form mẫu tin nhắn.'); return; }
  const messageInput = document.getElementById('phase1PostMessage');
  if (messageInput) messageInput.value = message;
  const variables = phase1PostWorkbookVariables(group, schedule);
  phase1SetPostTemplateRows(Object.keys(variables), [variables], 'workbook');
  selectPhase1PostWorkbookMatchedGroups(true);
  previewPhase1PostWorkbook();
  renderPhase1PostTemplateTokens();
}

function previewPhase1PostWorkbook() {
  const preview = document.getElementById('phase1PostTemplatePreview');
  const group = phase1PostWorkbookSelectedGroup();
  const schedule = phase1PostWorkbookSelectedSchedule();
  if (!preview) return;
  if (!phase1PostWorkbookPlan || !group) {
    preview.textContent = 'Chưa nạp workbook.';
    return;
  }
  const message = String(schedule?.form_message || schedule?.template_catalog_message || document.getElementById('phase1PostMessage')?.value || '').trim();
  const variables = phase1PostWorkbookVariables(group, schedule || {});
  const unresolved = phase1TemplateUnresolved(message, variables);
  const matched = Array.isArray(group.matched_app_groups) ? group.matched_app_groups : [];
  preview.textContent = [
    'Workbook preview: ' + (group.group_name || group.workbook_group_id || 'Nhóm'),
    'Tab lịch: ' + (group.schedule_tab || schedule?.schedule_tab || 'chưa có') +
      (schedule ? (' · ' + phase1PostWorkbookScheduleLabel(schedule, Number(schedule.schedule_row_index || 1) - 1)) : ''),
    matched.length
      ? ('Có thể gửi qua group app: ' + matched.map((item) => item.source_group_id || item.source_group_name).join(', '))
      : 'Chưa có group ID trong app: chỉ preview, chưa queue gửi thật.',
    unresolved.length ? ('Chưa có dữ liệu: ' + unresolved.map((key) => '{{' + key + '}}').join(' ')) : 'Placeholder {{}}: OK',
    '',
    message ? phase1TemplateRender(message, variables) : 'Dòng lịch chưa có nội dung tin nhắn.',
    variables.poster_prompt ? ('\\nPrompt poster:\\n' + variables.poster_prompt) : '',
  ].filter((line) => line !== '').join('\\n');
  renderPhase1PostWorkbookMeta();
}

function phase1PostTemplateGroupBase(groupId) {
  const group = phase1PostGroups().find((item) => item.source_group_id === groupId) || {};
  return {
    group_id: groupId,
    source_group_id: groupId,
    group_name: group.source_group_name || groupId,
    source_group_name: group.source_group_name || '',
    source_link: group.source_link || '',
    source_account: phase1SourceGroupOwner(group) || '',
    owner_account: phase1SourceGroupOwner(group) || '',
    canonical_cluster: group.canonical_cluster || '',
    classification: group.classification || '',
    priority: group.priority || '',
    recommended_target_group: group.recommended_target_group || '',
    matched_target_group_id: group.matched_target_group_id || '',
    member_count: group.member_count ?? '',
    conversion_score: group.conversion_score ?? '',
    access_status: group.access_status || '',
    status: group.status || '',
  };
}

function phase1PostTemplateFindRow(groupId, rows, matchColumn) {
  const group = phase1PostGroups().find((item) => item.source_group_id === groupId) || {};
  const groupNames = [group.source_group_name, groupId].map(phase1TemplateNormalizeKey).filter(Boolean);
  const idKeys = ['group_id','groupId','source_group_id','sourceGroupId','target_group_id','targetGroupId','id'];
  const nameKeys = [matchColumn, 'Nhóm Zalo final', 'Nhom Zalo final', 'source_group_name', 'target_group_name', 'group_name', 'name', 'Tên nhóm'].filter(Boolean);
  return rows.find((row) => {
    const idMatch = idKeys.some((key) => String(phase1TemplateLookup(row, key) || '').trim() === groupId);
    if (idMatch) return true;
    return nameKeys.some((key) => {
      const value = phase1TemplateLookup(row, key);
      return value && groupNames.includes(phase1TemplateNormalizeKey(value));
    });
  });
}

function phase1PostTemplateVariablesForGroup(groupId, parsed) {
  const rows = parsed?.rows || phase1PostTemplateRowsCache || [];
  const matchColumn = document.getElementById('phase1PostTemplateMatchColumn')?.value.trim() || 'Nhóm Zalo final';
  return {
    ...phase1PostTemplateGroupBase(groupId),
    ...phase1PostWorkbookVariablesForAppGroup(groupId),
    ...(phase1PostTemplateFindRow(groupId, rows, matchColumn) || {}),
  };
}

function previewPhase1PostTemplate() {
  handlePhase1PostTemplateRowsInput();
  const message = (document.getElementById('phase1PostMessage')?.value || '').trim();
  const preview = document.getElementById('phase1PostTemplatePreview');
  if (!message) { alert('Nhập nội dung bài đăng trước.'); return; }
  const selected = Array.from(phase1PostSelected);
  const groupIds = selected.length ? selected : phase1PostFilteredGroups().slice(0, 3).map((group) => group.source_group_id).filter(Boolean);
  if (!groupIds.length) { alert('Chọn nhóm hoặc lọc được ít nhất một nhóm để preview.'); return; }
  const parsed = phase1ReadPostTemplateRows();
  const lines = groupIds.slice(0, 5).map((groupId, index) => {
    const variables = phase1PostTemplateVariablesForGroup(groupId, parsed);
    const unresolved = phase1TemplateUnresolved(message, variables);
    return [
      '#'+ (index + 1) + ' ' + (variables.source_group_name || groupId),
      unresolved.length ? ('Chưa có dữ liệu: ' + unresolved.map((key) => '{{' + key + '}}').join(' ')) : 'OK',
      phase1TemplateRender(message, variables),
    ].join('\\n');
  });
  if (preview) preview.textContent = lines.join('\\n\\n---\\n\\n');
}

function phase1PostGroups() {
  return Array.isArray(phase1Data.inviteSourceGroups) ? phase1Data.inviteSourceGroups : [];
}

function phase1PostFilteredGroups() {
  const search = (document.getElementById('phase1PostGroupSearch')?.value || '').trim().toLowerCase();
  let groups = phase1PostGroups();
  if (search) {
    groups = groups.filter((g) => [g.source_group_id, g.source_group_name, g.canonical_cluster, g.source_account]
      .map((v) => String(v || '').toLowerCase()).join(' ').includes(search));
  }
  return groups;
}

async function refreshPhase1PostComposer() {
  try {
    if (!phase1PostGroups().length) {
      const sources = await phase1Request('/invite-source-groups');
      phase1Data.inviteSourceGroups = Array.isArray(sources) ? sources : [];
    }
  } catch (e) {
    setPhase1Status('Tải nhóm cho đăng bài lỗi: ' + e.message, 'text-red-400');
  }
  const sel = document.getElementById('phase1PostAccount');
  if (sel) {
    const cur = sel.value;
    sel.innerHTML = '<option value="">-- Chọn tài khoản đăng --</option>' + accountsCache.map((a) =>
      '<option value="' + escHtml(a.accountId) + '"' + (a.accountId === cur ? ' selected' : '') + '>' + escHtml(getAccountOptionLabel(a)) + '</option>').join('');
  }
  renderPhase1PostGroupPicker();
}

function renderPhase1PostGroupPicker() {
  const el = document.getElementById('phase1PostGroupPicker');
  if (!el) return;
  const groups = phase1PostFilteredGroups();
  if (!groups.length) {
    el.innerHTML = '<div class="post-empty">Chưa có nhóm phù hợp. Khai báo nhóm ở tab “QL nhóm nguồn” trước.</div>';
    updatePhase1PostGroupCount();
    return;
  }
  el.innerHTML = groups.slice(0, 500).map((g) => {
    const id = g.source_group_id || '';
    const owner = phase1SourceGroupOwner(g);
    const isSel = phase1PostSelected.has(id);
    return '<label class="post-group-item' + (isSel ? ' is-selected' : '') + '">' +
      '<input type="checkbox" ' + (isSel ? 'checked' : '') + ' onchange="togglePhase1PostGroup(&quot;' + escHtml(id) + '&quot;, this.checked)" />' +
      '<span class="post-group-item__body"><span class="post-group-item__name">' + escHtml(g.source_group_name || id || 'Nhóm') + '</span>' +
      '<span class="post-group-item__meta">' + phase1AccountTag(owner) + '<span class="mono">' + escHtml(id) + '</span></span></span>' +
    '</label>';
  }).join('');
  updatePhase1PostGroupCount();
}

function togglePhase1PostGroup(id, checked) {
  if (checked) phase1PostSelected.add(id); else phase1PostSelected.delete(id);
  renderPhase1PostGroupPicker();
}

function selectAllPhase1PostGroups(select) {
  if (select) phase1PostFilteredGroups().forEach((g) => { if (g.source_group_id) phase1PostSelected.add(g.source_group_id); });
  else phase1PostSelected.clear();
  renderPhase1PostGroupPicker();
}

function updatePhase1PostGroupCount() {
  const el = document.getElementById('phase1PostGroupCount');
  if (el) el.textContent = phase1Num(phase1PostSelected.size) + ' nhóm được chọn';
  // Gợi ý tài khoản: nếu mọi nhóm đã chọn cùng một người phụ trách thì auto chọn.
  const sel = document.getElementById('phase1PostAccount');
  if (sel && !sel.value && phase1PostSelected.size) {
    const owners = new Set();
    phase1PostGroups().forEach((g) => { if (phase1PostSelected.has(g.source_group_id)) owners.add(phase1SourceGroupOwner(g)); });
    owners.delete('');
    if (owners.size === 1) {
      const owner = Array.from(owners)[0];
      if (Array.from(sel.options).some((o) => o.value === owner)) sel.value = owner;
    }
  }
}

async function enqueuePhase1GroupPost(holdForApproval) {
  const accountId = document.getElementById('phase1PostAccount')?.value || '';
  const message = (document.getElementById('phase1PostMessage')?.value || '').trim();
  const attachments = phase1ParseLines(document.getElementById('phase1PostAttachments')?.value || '');
  const campaignId = (document.getElementById('phase1PostCampaignId')?.value || '').trim() || undefined;
  const groupIds = Array.from(phase1PostSelected);
  const resultEl = document.getElementById('phase1PostResult');
  if (!accountId) { alert('Chọn tài khoản đăng.'); return; }
  if (!groupIds.length) { alert('Chọn ít nhất một nhóm đích.'); return; }
  if (!message && !attachments.length) { alert('Nhập nội dung hoặc đính kèm ít nhất 1 ảnh.'); return; }
  handlePhase1PostTemplateRowsInput();
  const parsedTemplateRows = phase1ReadPostTemplateRows();
  const unresolvedByGroup = message
    ? groupIds.map((groupId) => {
        const variables = phase1PostTemplateVariablesForGroup(groupId, parsedTemplateRows);
        return {
          groupId,
          label: variables.source_group_name || groupId,
          unresolved: phase1TemplateUnresolved(message, variables),
        };
      }).filter((item) => item.unresolved.length)
    : [];
  if (unresolvedByGroup.length) {
    const detail = unresolvedByGroup.slice(0, 4).map((item) =>
      item.label + ': ' + item.unresolved.map((key) => '{{' + key + '}}').join(' ')
    ).join('\\n');
    alert('Còn placeholder chưa có dữ liệu, chưa gửi.\\n' + detail);
    const preview = document.getElementById('phase1PostTemplatePreview');
    if (preview) preview.textContent = 'Còn placeholder chưa có dữ liệu:\\n' + detail;
    return;
  }
  const acctLabel = getAccountById(accountId) ? getAccountPrimaryLabel(getAccountById(accountId)) : accountId;
  const verb = holdForApproval ? 'tạo hàng đợi đăng bài (chờ duyệt) vào' : 'ĐĂNG NGAY vào';
  if (!confirm('Xác nhận ' + verb + ' ' + groupIds.length + ' nhóm bằng tài khoản "' + acctLabel + '"?')) return;
  if (resultEl) { resultEl.className = 'text-xs text-cyan-400'; resultEl.textContent = 'Đang xử lý 0/' + groupIds.length + '...'; }
  let created = 0, posted = 0, conflict = 0, failed = 0;
  const errors = [];
  for (let i = 0; i < groupIds.length; i++) {
    const groupId = groupIds[i];
    try {
      const templateVariables = phase1PostTemplateVariablesForGroup(groupId, parsedTemplateRows);
      const action = await phase1Post('/action-queue', {
        type: 'post_group', account_id: accountId, target_type: 'group', target_id: groupId,
        campaign_id: campaignId,
        payload: {
          message,
          attachments,
          template_variables: templateVariables,
          template_match_column: document.getElementById('phase1PostTemplateMatchColumn')?.value.trim() || 'Nhóm Zalo final',
        },
      });
      created++;
      const actionId = action?.action_id;
      if (!holdForApproval && actionId) {
        await phase1Post('/action-queue/' + encodeURIComponent(actionId) + '/approve', {});
        await phase1Post('/action-queue/run-next', { action_id: actionId });
        posted++;
      }
    } catch (e) {
      const msg = String(e.message || '');
      if (/trùng|conflict|duplicate|đã (gửi|đăng|mời)/i.test(msg)) conflict++;
      else { failed++; if (errors.length < 4) errors.push(groupId + ': ' + msg); }
    }
    if (resultEl) resultEl.textContent = 'Đang xử lý ' + (i + 1) + '/' + groupIds.length + '...';
  }
  const summary = holdForApproval
    ? ('Đã tạo ' + created + ' job đăng bài (chờ duyệt). Bỏ qua trùng: ' + conflict + '. Lỗi: ' + failed + '.')
    : ('Đã đăng ' + posted + '/' + groupIds.length + ' nhóm. Bỏ qua trùng: ' + conflict + '. Lỗi: ' + failed + '.');
  if (resultEl) {
    resultEl.className = 'text-xs ' + (failed ? 'text-amber-400' : 'text-emerald-400');
    resultEl.textContent = summary + (errors.length ? (' | ' + errors.join(' · ')) : '');
  }
  setPhase1Status(summary, failed ? 'text-amber-400' : 'text-emerald-400');
}

async function refreshPhase1Queue() {
  try {
    phase1Data.queue = await phase1Request('/action-queue');
    phase1Data.queueStats = await phase1Request('/action-queue/stats');
    phase1Data.friendStats = await phase1Request('/friend-requests/stats');
    phase1Data.messageCampaignStats = await phase1Request('/message-campaigns');
    renderPhase1Queue();
    renderPhase1FriendQueueStats();
    renderPhase1MessageCampaignStats();
    await refreshPhase1DashboardOnly();
  } catch (e) {
    setPhase1Status('Tải hàng đợi thao tác lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1Queue() {
  renderPhase1QueueKpis();
  const tbody = document.getElementById('phase1QueueTbody');
  if (!tbody) return;
  const statusFilter = document.getElementById('phase1QueueStatusFilter')?.value || 'all';
  const typeFilter = document.getElementById('phase1QueueTypeFilter')?.value || '';
  const accountFilter = document.getElementById('phase1QueueAccountFilter')?.value || '';
  const campaignFilter = (document.getElementById('phase1QueueCampaignFilter')?.value || '').trim().toLowerCase();
  const searchFilter = (document.getElementById('phase1QueueSearchFilter')?.value || '').trim().toLowerCase();
  let rows = Array.isArray(phase1Data.queue) ? phase1Data.queue.slice() : [];
  rows = rows.filter((action) => {
    if (statusFilter !== 'all' && action.status !== statusFilter) return false;
    if (typeFilter && action.type !== typeFilter) return false;
    if (accountFilter && action.account_id !== accountFilter) return false;
    if (campaignFilter && !String(action.campaign_id || '').toLowerCase().includes(campaignFilter)) return false;
    if (searchFilter) {
      const haystack = [
        action.action_id,
        action.type,
        action.campaign_id,
        action.template_id,
        action.account_id,
        phase1AccountLabel(action.account_id),
        action.target_type,
        action.target_id,
        action.status,
        action.reason,
        action.error,
      ].map((value) => String(value || '').toLowerCase()).join(' ');
      if (!haystack.includes(searchFilter)) return false;
    }
    return true;
  }).sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  if (!rows.length) {
    tbody.innerHTML = phase1EmptyRow(9, 'Không có thao tác phù hợp.');
    return;
  }
  tbody.innerHTML = rows.slice(0, 1000).map((action) => {
    const stale = action.status === 'running' && action.started_at && (Date.now() - new Date(action.started_at).getTime()) > 15 * 60 * 1000;
    const noisy = String(action.reason || action.error || '').toLowerCase();
    const duplicate = noisy.includes('duplicate') || noisy.includes('trùng');
    const trCls = action.status === 'failed' || action.status === 'blocked'
      ? ' class="bg-red-950/20"'
      : stale
        ? ' class="bg-amber-950/20"'
        : duplicate
          ? ' class="bg-gray-900/70"'
          : '';
    return '<tr' + trCls + '>' +
      '<td class="mono text-cyan-300 min-w-[190px]">' + escHtml(action.action_id || '—') + '</td>' +
      '<td><span class="text-gray-300">' + escHtml(action.type || '—') + '</span></td>' +
      '<td><button onclick="setPhase1QueueCampaignFilter(&quot;' + escHtml(action.campaign_id || '') + '&quot;)" class="text-gray-300 hover:text-white mono max-w-[180px] truncate block">' + escHtml(action.campaign_id || '—') + '</button><div class="text-xs text-gray-600">' + escHtml(action.template_id || '') + '</div></td>' +
      '<td>' + escHtml(phase1AccountLabel(action.account_id)) + '<div class="text-xs text-gray-600 mono">' + escHtml(action.account_id || '') + '</div></td>' +
      '<td><div>' + escHtml(action.target_type || '—') + '</div><div class="text-xs text-gray-500 mono max-w-[220px] truncate">' + escHtml(action.target_id || '—') + '</div></td>' +
      '<td>' + phase1StatusBadge(action.status || 'queued') + (stale ? '<div class="mt-1 text-xs text-amber-300">chạy quá lâu</div>' : '') + (duplicate ? '<div class="mt-1 text-xs text-gray-500">trùng / bỏ qua</div>' : '') + '</td>' +
      '<td class="text-gray-500 whitespace-nowrap">' + escHtml(formatDateTime(action.created_at)) + '</td>' +
      '<td class="text-gray-500 whitespace-nowrap">' + escHtml(formatDateTime(action.updated_at)) + '</td>' +
      '<td class="space-x-2 whitespace-nowrap">' +
        (action.status === 'queued' ? '<button onclick="approvePhase1Action(&quot;' + escHtml(action.action_id) + '&quot;)" class="phase1-btn secondary">Duyệt</button>' : '') +
        '<button onclick="runPhase1Action(&quot;' + escHtml(action.action_id) + '&quot;)" class="phase1-btn secondary">' + (action.status === 'failed' || action.status === 'blocked' ? 'Chạy lại' : 'Chạy') + '</button>' +
        '<button onclick="openPhase1Drawer(&quot;JSON thao tác&quot;, &quot;' + escHtml(action.action_id) + '&quot;, phase1FindAction(&quot;' + escHtml(action.action_id) + '&quot;))" class="phase1-btn secondary">JSON</button>' +
      '</td>' +
    '</tr>';
  }).join('');
}

// Job-monitor KPI strip: gom trạng thái queue thành 4 nhóm dễ đọc.
function renderPhase1QueueKpis() {
  const el = document.getElementById('phase1QueueKpiStrip');
  if (!el) return;
  const rows = Array.isArray(phase1Data.queue) ? phase1Data.queue : [];
  const counts = {};
  rows.forEach((action) => { const s = action.status || 'queued'; counts[s] = (counts[s] || 0) + 1; });
  const pending = (counts.queued || 0) + (counts.approved || 0);
  const running = counts.running || 0;
  const done = (counts.success || 0) + (counts.sent || 0);
  const failed = (counts.failed || 0) + (counts.blocked || 0);
  const activeFilter = document.getElementById('phase1QueueStatusFilter')?.value || 'all';
  const tiles = [
    { tone: 'idle', label: 'Đang chờ', value: pending, meta: phase1Num(counts.queued || 0) + ' chờ + ' + phase1Num(counts.approved || 0) + ' đã duyệt', filter: 'queued' },
    { tone: 'running', label: 'Đang chạy', value: running, meta: 'Đang gửi lần lượt', filter: 'running', pulse: running > 0 },
    { tone: 'ok', label: 'Thành công', value: done, meta: 'Đã hoàn tất', filter: 'success' },
    { tone: 'error', label: 'Lỗi / bị chặn', value: failed, meta: phase1Num(counts.failed || 0) + ' lỗi + ' + phase1Num(counts.blocked || 0) + ' chặn', filter: 'failed' },
  ];
  el.innerHTML = tiles.map((t) => {
    const isActive = activeFilter === t.filter;
    return '<button type="button" class="job-kpi job-kpi--' + t.tone + (isActive ? ' is-active' : '') +
      '" onclick="filterPhase1QueueByStatus(&quot;' + t.filter + '&quot;)">' +
      '<span class="job-kpi__label"><span class="zc-dot zc-dot--' + t.tone + (t.pulse ? '' : '') + '"></span>' + escHtml(t.label) + '</span>' +
      '<span class="job-kpi__value' + (t.value ? '' : ' is-zero') + '">' + phase1Num(t.value) + '</span>' +
      '<span class="job-kpi__meta">' + escHtml(t.meta) + '</span>' +
    '</button>';
  }).join('');
}

function filterPhase1QueueByStatus(status) {
  const sel = document.getElementById('phase1QueueStatusFilter');
  if (!sel) return;
  // Bấm lại ô đang active để bỏ lọc.
  sel.value = (sel.value === status) ? 'all' : status;
  renderPhase1Queue();
}

// Auto-refresh job monitor (poll API GET sẵn có, không đổi logic).
let phase1QueueAutoRefreshTimer = null;
function togglePhase1QueueAutoRefresh() {
  const checkbox = document.getElementById('phase1QueueAutoRefresh');
  const dot = document.getElementById('phase1QueueAutoRefreshDot');
  if (phase1QueueAutoRefreshTimer) { clearInterval(phase1QueueAutoRefreshTimer); phase1QueueAutoRefreshTimer = null; }
  if (checkbox && checkbox.checked) {
    if (dot) dot.className = 'zc-dot zc-dot--running';
    phase1QueueAutoRefreshTimer = setInterval(() => {
      const queueVisible = !document.getElementById('panel-phase1')?.classList.contains('hidden')
        && !document.getElementById('phase1-view-queue')?.classList.contains('hidden');
      if (queueVisible && !document.hidden) refreshPhase1Queue();
    }, 5000);
  } else if (dot) {
    dot.className = 'zc-dot zc-dot--idle';
  }
}

function setPhase1QueueCampaignFilter(campaignId) {
  const input = document.getElementById('phase1QueueCampaignFilter');
  if (!input) return;
  input.value = campaignId || '';
  renderPhase1Queue();
}

function phase1FindAction(actionId) {
  return (phase1Data.queue || []).find((action) => action.action_id === actionId) || null;
}

async function createPhase1Action() {
  const accountId = document.getElementById('phase1NewActionAccount').value;
  const targetId = document.getElementById('phase1NewActionTargetId').value.trim();
  if (!accountId || !targetId) {
    alert('Chọn tài khoản và ID mục tiêu.');
    return;
  }
  let payload = {};
  try {
    payload = phase1JsonBody('phase1NewActionPayload', {});
  } catch (e) {
    document.getElementById('phase1ActionResult').textContent = 'Payload JSON lỗi: ' + e.message;
    return;
  }
  const body = {
    type: document.getElementById('phase1NewActionType').value,
    account_id: accountId,
    target_type: document.getElementById('phase1NewActionTargetType').value,
    target_id: targetId,
    campaign_id: document.getElementById('phase1NewActionCampaign').value.trim() || undefined,
    template_id: document.getElementById('phase1NewActionTemplate').value.trim() || undefined,
    payload,
  };
  try {
    const data = await phase1Post('/action-queue', body);
    document.getElementById('phase1ActionResult').textContent = 'Đã tạo thao tác chờ ' + data.action_id;
    await refreshPhase1Queue();
  } catch (e) {
    document.getElementById('phase1ActionResult').textContent = 'Lỗi: ' + e.message;
  }
}

async function approvePhase1Action(actionId) {
  try {
    await phase1Post('/action-queue/' + encodeURIComponent(actionId) + '/approve', {});
    setPhase1Status('Đã duyệt ' + actionId + '.', 'text-emerald-400');
    await refreshPhase1Queue();
  } catch (e) {
    setPhase1Status('Duyệt lỗi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1Action(actionId) {
  try {
    const data = await phase1Post('/action-queue/run-next', { action_id: actionId });
    openPhase1Drawer('Kết quả chạy', actionId, data);
    await refreshPhase1Queue();
    await refreshPhase1Leads();
    await refreshPhase1Groups();
  } catch (e) {
    setPhase1Status('Chạy thao tác lỗi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1Next() {
  try {
    const data = await phase1Post('/action-queue/run-next', {});
    openPhase1Drawer('Kết quả chạy tiếp', data.action_id || '', data);
    await refreshPhase1Queue();
    await refreshPhase1Leads();
    await refreshPhase1Groups();
  } catch (e) {
    setPhase1Status('Chạy tiếp lỗi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1NextForAccount() {
  const accountId = document.getElementById('phase1QueueAccountFilter').value || document.getElementById('phase1NewActionAccount').value;
  if (!accountId) {
    alert('Chọn bộ lọc tài khoản hoặc tài khoản tạo thao tác.');
    return;
  }
  try {
    const data = await phase1Post('/action-queue/run-next', { account_id: accountId });
    openPhase1Drawer('Kết quả chạy tiếp theo tài khoản', accountId, data);
    await refreshPhase1Queue();
    await refreshPhase1Leads();
    await refreshPhase1Groups();
  } catch (e) {
    setPhase1Status('Chạy tiếp theo tài khoản lỗi: ' + e.message, 'text-red-400');
  }
}

function openPhase1ActionApi(actionId) {
  const action = phase1FindAction(actionId);
  if (action) openPhase1Drawer('JSON thao tác', action.action_id || actionId, action);
}

function openPhase1Drawer(title, meta, data) {
  document.getElementById('phase1DrawerTitle').textContent = title || 'JSON gốc';
  document.getElementById('phase1DrawerMeta').textContent = meta || '';
  document.getElementById('phase1DrawerBody').textContent = JSON.stringify(data || {}, null, 2);
  const drawer = document.getElementById('phase1JsonDrawer');
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  updatePanelModalLock();
}

function closePhase1Drawer() {
  const drawer = document.getElementById('phase1JsonDrawer');
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  updatePanelModalLock();
}

async function refreshPhase1Notifications() {
  try {
    phase1Data.notifications = await phase1Request('/notifications');
    renderPhase1Notifications();
    renderPhase1Dashboard();
  } catch (e) {
    setPhase1Status('Tải thông báo lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1NotificationList(targetId, limit = 100) {
  const el = document.getElementById(targetId);
  if (!el) return;
  const items = (Array.isArray(phase1Data.notifications) ? phase1Data.notifications.slice() : [])
    .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))
    .slice(0, limit);
  if (!items.length) {
    el.innerHTML = '<div class="px-4 py-6 text-sm text-gray-500">Chưa có thông báo.</div>';
    return;
  }
  el.innerHTML = '<div class="divide-y divide-gray-800">' + items.map((item) => {
    const eventId = item.metadata?.event_id || '';
    return '<div class="px-4 py-3">' +
      '<div class="flex items-start gap-3">' +
        '<div class="shrink-0">' + phase1StatusBadge(item.type || 'notification') + '</div>' +
        '<div class="min-w-0 flex-1">' +
          '<div class="text-sm text-white">' + escHtml(item.message || '—') + '</div>' +
          '<div class="text-xs text-gray-500 mt-1">' + escHtml(item.account_id || '—') + ' · ' + escHtml(item.thread_id || '—') + ' · ' + escHtml(formatDateTime(item.created_at)) + '</div>' +
          (eventId ? '<div class="text-xs text-gray-600 mono mt-1">sự kiện: ' + escHtml(eventId) + '</div>' : '') +
        '</div>' +
        '<div class="flex gap-2 shrink-0">' +
          (eventId ? '<button onclick="prefillPhase1SyncEvent(&quot;' + escHtml(eventId) + '&quot;, &quot;' + escHtml(item.account_id || '') + '&quot;)" class="phase1-btn secondary">Đồng bộ</button>' : '') +
          '<button onclick="openPhase1Drawer(&quot;JSON thông báo&quot;, &quot;' + escHtml(item.notification_id || '') + '&quot;, phase1FindNotification(&quot;' + escHtml(item.notification_id || '') + '&quot;))" class="phase1-btn secondary">JSON</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('') + '</div>';
}

function renderPhase1Notifications() {
  renderPhase1NotificationList('phase1NotificationsList', 200);
}

function phase1FindNotification(notificationId) {
  return (phase1Data.notifications || []).find((item) => item.notification_id === notificationId) || null;
}

function prefillPhase1SyncEvent(eventId, accountId) {
  switchPhase1View('crm');
  document.getElementById('phase1SyncEventId').value = eventId || '';
  document.getElementById('phase1SyncAccountId').value = accountId || '';
}

async function refreshPhase1CrmConfig() {
  try {
    phase1Data.crmConfig = await phase1Request('/zalo-crm/config');
    renderPhase1CrmConfig();
  } catch (e) {
    setPhase1Status('Tải cấu hình CRM lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1CrmConfig() {
  const el = document.getElementById('phase1CrmEnv');
  if (!el) return;
  const cfg = phase1Data.crmConfig || {};
  const rows = [
    ['ZALOCRM_BASE_URL', cfg.base_url_configured ? 'đã cấu hình' : 'chưa cấu hình'],
    ['Đường dẫn đồng bộ', cfg.sync_path || '/api/zca-js/conversations/sync'],
    ['Cho phép mock', cfg.mock_allowed ? 'có' : 'không'],
    ['Secret', cfg.has_secret ? 'đã cấu hình' : 'chưa cấu hình'],
    ['Org ID', cfg.has_org_id ? 'đã cấu hình' : 'chưa cấu hình'],
    ['API key', cfg.has_api_key ? 'đã cấu hình' : 'chưa cấu hình'],
    ['Timeout', phase1Num(cfg.timeout_ms) + 'ms'],
  ];
  el.innerHTML = rows.map((row) => '<dt>' + escHtml(row[0]) + '</dt><dd>' + escHtml(row[1]) + '</dd>').join('');
}

async function updatePhase1CustomerStage() {
  const customerId = document.getElementById('phase1StageCustomerId').value.trim();
  if (!customerId) {
    alert('Nhập phone hoặc Zalo UID.');
    return;
  }
  const strict = document.getElementById('phase1StageStrict').checked;
  const body = {
    stage: document.getElementById('phase1StageSelect').value,
    reason: document.getElementById('phase1StageReason').value.trim() || undefined,
    operator: document.getElementById('phase1StageOperator').value.trim() || undefined,
    strict,
  };
  try {
    const data = await phase1Post('/customers/' + encodeURIComponent(customerId) + '/stage' + (strict ? '?strict=true' : ''), body, 'PATCH');
    document.getElementById('phase1StageResult').textContent = 'Đã cập nhật khách SĐT=' + data.updated.phone_lead + ', thành viên nhóm=' + data.updated.group_members;
    await refreshPhase1Leads();
    await refreshPhase1Groups();
    await refreshPhase1DashboardOnly();
  } catch (e) {
    document.getElementById('phase1StageResult').textContent = 'Lỗi: ' + e.message;
  }
}

function prefillPhase1Stage(customerId, stage) {
  switchPhase1View('crm');
  document.getElementById('phase1StageCustomerId').value = customerId || '';
  document.getElementById('phase1StageSelect').value = stage || 'engaged';
}

async function syncPhase1EventToCrm() {
  const body = {
    event_id: document.getElementById('phase1SyncEventId').value.trim() || undefined,
    account_id: document.getElementById('phase1SyncAccountId').value.trim() || undefined,
  };
  try {
    const data = await phase1Post('/zalo-crm/sync-conversation', body);
    document.getElementById('phase1CrmResult').textContent = JSON.stringify(data, null, 2);
    setPhase1Status('Đã gọi đồng bộ ZaloCRM.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1CrmResult').textContent = 'Đồng bộ lỗi: ' + e.message;
    setPhase1Status('Đồng bộ ZaloCRM lỗi: ' + e.message, 'text-red-400');
  }
}

async function savePhase1WebhookEvent() {
  let body;
  try {
    body = phase1JsonBody('phase1WebhookJson', {});
  } catch (e) {
    document.getElementById('phase1CrmResult').textContent = 'Webhook JSON lỗi: ' + e.message;
    return;
  }
  try {
    const data = await phase1Post('/webhooks/zalo-event', body);
    document.getElementById('phase1CrmResult').textContent = JSON.stringify(data, null, 2);
    if (data.event?.event_id) document.getElementById('phase1SyncEventId').value = data.event.event_id;
    if (data.event?.account_id) document.getElementById('phase1SyncAccountId').value = data.event.account_id;
    await refreshPhase1Notifications();
    setPhase1Status('Đã lưu sự kiện vào chiến dịch.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1CrmResult').textContent = 'Lưu sự kiện lỗi: ' + e.message;
  }
}

async function sendPhase1TestNotification() {
  try {
    const accountId = document.getElementById('phase1SyncAccountId').value.trim() || document.getElementById('phase1NewActionAccount').value || undefined;
    const data = await phase1Post('/notifications/test', {
      type: 'new_inbox',
      account_id: accountId,
      thread_id: document.getElementById('phase1StageCustomerId').value.trim() || 'test-thread',
      message: 'Thông báo thử từ giao diện chiến dịch',
    });
    openPhase1Drawer('Thông báo thử', data.notification_id, data);
    await refreshPhase1Notifications();
  } catch (e) {
    setPhase1Status('Gửi thông báo thử lỗi: ' + e.message, 'text-red-400');
  }
}

function openPhase1Notifications() {
  switchTab('phase1');
  switchPhase1View('crm');
}

function phase1CsvEscape(value) {
  const text = value === undefined || value === null ? '' : String(value);
  return '"' + text.replace(/"/g, '""') + '"';
}

function phase1RowsToCsv(rows) {
  const columns = Array.from(rows.reduce((set, row) => {
    Object.keys(row || {}).forEach((key) => set.add(key));
    return set;
  }, new Set()));
  return columns.map(phase1CsvEscape).join(',') + '\\n' + rows.map((row) =>
    columns.map((col) => phase1CsvEscape(typeof row[col] === 'object' ? JSON.stringify(row[col]) : row[col])).join(',')
  ).join('\\n');
}

function exportPhase1LeadsCsv() {
  const rows = Array.isArray(phase1Data.phoneLeads) ? phase1Data.phoneLeads : [];
  triggerCsvDownload('phase1-phone-leads.csv', phase1RowsToCsv(rows));
}

function exportPhase1GroupsCsv() {
  const rows = Array.isArray(phase1Data.groups) ? phase1Data.groups : [];
  triggerCsvDownload('phase1-group-candidates.csv', phase1RowsToCsv(rows));
}

function exportPhase1GroupMembersCsv() {
  const groupFilter = (document.getElementById('phase1MemberGroupFilter')?.value || '').trim().toLowerCase();
  let rows = Array.isArray(phase1Data.groupMembers) ? phase1Data.groupMembers : [];
  if (groupFilter) rows = rows.filter((member) => String(member.group_id || '').toLowerCase().includes(groupFilter));
  triggerCsvDownload('phase1-group-members.csv', phase1RowsToCsv(rows));
}

async function savePhase1GroupMembersCsv() {
  const groupId = (document.getElementById('phase1MemberGroupFilter')?.value || '').trim();
  try {
    const response = await fetch('/phase1/group-members.csv' + (groupId ? ('?group_id=' + encodeURIComponent(groupId)) : ''));
    const csv = await response.text();
    if (!response.ok) throw new Error(csv || ('HTTP ' + response.status));
    const dataset = {
      id: 'phase1_group_members_' + Date.now().toString(36),
      type: 'phase1_group_members',
      title: 'Thành viên nhóm chiến dịch' + (groupId ? (' · ' + groupId) : ''),
      accountId: '',
      columns: csv.split('\\n')[0]?.split(',').map((item) => item.replace(/^"|"$/g, '').replace(/""/g, '"')) || [],
      rows: (Array.isArray(phase1Data.groupMembers) ? phase1Data.groupMembers : []).map((row) => ({
        group_id: row.group_id || '',
        zalo_uid: row.zalo_uid || '',
        name: row.name || '',
        source_id: row.source_id || '',
        stage: row.stage || '',
        tags: Array.isArray(row.tags) ? row.tags.join('|') : '',
        created_at: row.created_at || '',
        updated_at: row.updated_at || '',
      })),
      createdAt: new Date().toISOString(),
    };
    dataSets.unshift(dataset);
    activeDataSetId = dataset.id;
    saveDataSets();
    document.getElementById('phase1MembersResult').textContent = 'Đã lưu CSV vào tab Dữ liệu: ' + dataset.title;
    refreshDataTab();
  } catch (e) {
    document.getElementById('phase1MembersResult').textContent = 'Lưu CSV lỗi: ' + e.message;
  }
}

async function loadPhase1DataSet(type) {
  const endpoints = {
    phoneLeads: '/phone-leads',
    groupCandidates: '/group-candidates',
    groupMembers: '/group-members',
    actionQueue: '/action-queue',
    conversationEvents: '/conversation-events',
  };
  const titles = {
    phoneLeads: 'Khách SĐT',
    groupCandidates: 'Nhóm tiềm năng',
    groupMembers: 'Thành viên nhóm',
    actionQueue: 'Hàng đợi thao tác',
    conversationEvents: 'Sự kiện hội thoại',
  };
  const path = endpoints[type];
  if (!path) return;
  try {
    const data = await phase1Request(path);
    const rows = Array.isArray(data) ? data : [];
    const columns = Array.from(rows.reduce((set, row) => {
      Object.keys(row || {}).forEach((key) => set.add(key));
      return set;
    }, new Set()));
    const now = new Date().toISOString();
    const dataSet = {
      id: 'phase1_' + type + '_' + Date.now().toString(36),
      type: 'phase1_' + type,
      title: (titles[type] || 'Bộ dữ liệu chiến dịch'),
      accountId: '',
      columns,
      rows: rows.map((row) => {
        const flat = {};
        columns.forEach((col) => {
          flat[col] = typeof row[col] === 'object' ? JSON.stringify(row[col]) : row[col];
        });
        return flat;
      }),
      createdAt: now,
    };
    dataSets.unshift(dataSet);
    activeDataSetId = dataSet.id;
    saveDataSets();
    refreshDataTab();
  } catch (e) {
    alert('Tải bộ dữ liệu lỗi: ' + e.message);
  }
}

function normalizeListenerPayloadForPhase1(cacheId) {
  const item = phase1ListenerEvents[cacheId];
  if (!item) throw new Error('Không tìm thấy sự kiện listener.');
  const data = item.data && typeof item.data === 'object' ? item.data : { message_text: String(item.data || '') };
  const accountId = document.getElementById('listenerAccount')?.value || data.account_id || data.accountId || 'unknown';
  const threadId = data.thread_id || data.threadId || data.group_id || data.groupId || data.grid || data.uidFrom || data.senderId || data.fromId || 'unknown';
  const eventId = data.event_id || data.eventId || data.msgId || data.msg_id || undefined;
  const messageText = data.message_text || data.messageText || data.text || data.message || data.msg || data.content;
  const threadType = data.thread_type || data.threadType || (data.group_id || data.groupId || data.grid ? 'group' : 'user');
  return {
    ...data,
    event_id: eventId,
    event_type: item.event,
    account_id: accountId,
    thread_id: String(threadId),
    thread_type: threadType,
    direction: data.direction || 'inbound',
    message_text: messageText,
  };
}

async function saveListenerEventToPhase1(cacheId) {
  try {
    const payload = normalizeListenerPayloadForPhase1(cacheId);
    const data = await phase1Post('/webhooks/zalo-event', payload);
    setPhase1Status('Đã lưu sự kiện listener vào chiến dịch: ' + data.event.event_id, 'text-emerald-400');
    await refreshPhase1Notifications();
    return data;
  } catch (e) {
    setPhase1Status('Lưu sự kiện listener lỗi: ' + e.message, 'text-red-400');
    throw e;
  }
}

async function syncListenerEventToCrm(cacheId) {
  try {
    const saved = await saveListenerEventToPhase1(cacheId);
    const event = saved.event || {};
    const data = await phase1Post('/zalo-crm/sync-conversation', {
      event_id: event.event_id,
      account_id: event.account_id,
    });
    switchTab('phase1');
    switchPhase1View('crm');
    document.getElementById('phase1SyncEventId').value = event.event_id || '';
    document.getElementById('phase1SyncAccountId').value = event.account_id || '';
    document.getElementById('phase1CrmResult').textContent = JSON.stringify(data, null, 2);
  } catch (e) {
    switchTab('phase1');
    switchPhase1View('crm');
    document.getElementById('phase1CrmResult').textContent = 'Đồng bộ sự kiện listener lỗi: ' + e.message;
  }
}

function clearEvents() {
  document.getElementById('eventLog').innerHTML = '<p class="text-gray-600">// Log đã xóa.</p>';
}

function updateListenerStatus(msg, cls = 'text-gray-400') {
  const el = document.getElementById('listenerStatus');
  el.textContent = msg;
  el.className = 'shrink-0 px-4 py-1.5 text-xs border-b border-gray-800 bg-gray-950 ' + cls;
}

function toggleListener() {
  if (listenerConnected) {
    disconnectListener();
  } else {
    connectListener();
  }
}

function connectListener() {
  const accountId = document.getElementById('listenerAccount').value;
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }

  if (listenerES) listenerES.close();
  listenerES = new EventSource(\`/api/\${accountId}/listen\`);

  const btn = document.getElementById('listenerBtn');

  listenerES.addEventListener('ready', e => {
    listenerConnected = true;
    btn.textContent = '■ Ngắt kết nối';
    btn.className = 'text-sm px-4 py-1.5 rounded font-semibold bg-red-700 hover:bg-red-600 text-white';
    updateListenerStatus('● Đang lắng nghe: ' + accountId, 'text-emerald-400');
    appendEvent('ready', JSON.parse(e.data).message);
  });

  listenerES.addEventListener('connected', e => appendEvent('connected', JSON.parse(e.data)));
  listenerES.addEventListener('disconnected', e => {
    appendEvent('disconnected', JSON.parse(e.data));
    updateListenerStatus('⚠ Zalo WS ngắt kết nối', 'text-orange-400');
  });

  const allEvts = ['message','reaction','undo','typing','group_event','friend_event',
                   'seen_messages','delivered_messages','upload_attachment','old_messages',
                   'old_reactions','error','ping'];
  allEvts.forEach(evt => {
    listenerES.addEventListener(evt, e => {
      try { appendEvent(evt, JSON.parse(e.data)); } catch { appendEvent(evt, e.data); }
    });
  });

  listenerES.onerror = () => {
    if (listenerES.readyState === EventSource.CLOSED) {
      disconnectListener(false);
      updateListenerStatus('✕ Mất kết nối SSE', 'text-red-400');
    }
  };

  updateListenerStatus('⏳ Đang kết nối...', 'text-yellow-400');
}

function disconnectListener(manual = true) {
  if (listenerES) { listenerES.close(); listenerES = null; }
  listenerConnected = false;
  const btn = document.getElementById('listenerBtn');
  btn.textContent = '▶ Kết nối';
  btn.className = 'text-sm px-4 py-1.5 rounded font-semibold bg-emerald-700 hover:bg-emerald-600 text-white';
  if (manual) updateListenerStatus('Đã ngắt kết nối.', 'text-gray-500');
}

// ── Login modal ────────────────────────────────────────────
function openLoginModal(options = {})  {
  document.getElementById('loginModal').classList.remove('hidden');
  document.getElementById('loginModalTitle').textContent = options.mode === 'qr-relogin'
    ? '🔄 Quét QR lại cho ' + (getAccountPrimaryLabel(getAccountById(options.accountId) || { accountId: options.accountId }))
    : '🔑 Đăng nhập';
  const qrModeHint = document.getElementById('qrModeHint');
  if (qrModeHint) {
    qrModeHint.textContent = options.mode === 'qr-relogin'
      ? 'Luồng này dùng lại IMEI/client đã lưu của tài khoản, rồi ghi đè cookie mới sau khi quét thành công.'
      : 'Đăng nhập QR mới sẽ tạo credential mới và lưu theo tài khoản sau khi xác nhận.';
  }
  refreshProxies();
}
function closeLoginModal() {
  document.getElementById('loginModal').classList.add('hidden');
  document.getElementById('loginModalTitle').textContent = '🔑 Đăng nhập';
  qrReloginAccountId = '';
  if (qrES) {
    qrES.close();
    qrES = null;
  }
  stopQrAccountPolling();
  qrHasImage = false;
  qrScanned = false;
  qrFinishing = false;
}

document.getElementById('loginModal').addEventListener('click', e => {
  if (e.target === document.getElementById('loginModal')) closeLoginModal();
});

function switchLoginTab(name) {
  ['cookie','qr'].forEach(t => {
    document.getElementById('lpanel-' + t).classList.toggle('hidden', t !== name);
    document.getElementById('ltab-' + t).className = t === name
      ? 'tab-active px-4 py-2 text-sm'
      : 'px-4 py-2 text-sm text-gray-400 hover:text-white';
  });
}

function autoFillCredentials() {
  const raw = document.getElementById('li-credentialsJson').value.trim();
  if (!raw) return;
  try {
    const d = JSON.parse(raw);
    if (d.imei) document.getElementById('li-imei').value = d.imei;
    if (d.userAgent) document.getElementById('li-userAgent').value = d.userAgent;
    if (d.cookie) document.getElementById('li-cookie').value = JSON.stringify(d.cookie, null, 2);
  } catch {}
}

async function doLogin() {
  const accountId = document.getElementById('li-accountId').value.trim();
  const imei      = document.getElementById('li-imei').value.trim();
  const userAgent = document.getElementById('li-userAgent').value.trim();
  const cookieRaw = document.getElementById('li-cookie').value.trim();
  const errEl     = document.getElementById('loginError');
  errEl.classList.add('hidden');

  if (!accountId || !imei || !userAgent || !cookieRaw) {
    errEl.textContent = 'Vui lòng điền đầy đủ thông tin.';
    errEl.classList.remove('hidden'); return;
  }
  let cookie;
  try { cookie = JSON.parse(cookieRaw); } catch {
    errEl.textContent = 'Cookie JSON không hợp lệ.';
    errEl.classList.remove('hidden'); return;
  }

  const btn = document.getElementById('loginBtn');
  btn.disabled = true; btn.textContent = 'Đang đăng nhập...';

  try {
    const proxyUrl = document.getElementById('li-proxy').value || undefined;
    const r = await fetch('/accounts/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId, imei, userAgent, cookie, proxyUrl }),
    });
    const d = await r.json();
    if (d.ok) {
      closeLoginModal();
      chatAccountId = d.data.accountId;
      await refreshAccounts();
      syncAccountSelectors(d.data.accountId);
    } else {
      errEl.textContent = typeof d.error === 'string' ? d.error : JSON.stringify(d.error);
      errEl.classList.remove('hidden');
    }
  } catch(e) {
    errEl.textContent = 'Lỗi kết nối: ' + e.message;
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false; btn.textContent = 'Đăng nhập';
  }
}

// ── QR Login ───────────────────────────────────────────────

function stopQrAccountPolling() {
  if (qrAccountPollTimer) {
    clearInterval(qrAccountPollTimer);
    qrAccountPollTimer = null;
  }
}

async function finishQRLogin(accountId, ownId = '', displayName = '') {
  if (qrFinishing) return;
  qrFinishing = true;
  stopQrAccountPolling();
  if (qrES) {
    qrES.close();
    qrES = null;
  }
  document.getElementById('qrStatus').textContent = '\u{1F389} Đăng nhập thành công! ID Zalo: ' + (ownId || accountId || '');
  document.getElementById('qrBtn').disabled = false;
  document.getElementById('qrReloadBtn').disabled = false;

  await refreshAccounts();
  await refreshManageAccountsOverview();

  const targetAccountId = accountId || accountsCache.find(a => a.ownId === ownId)?.accountId || '';
  if (targetAccountId) {
    chatAccountId = targetAccountId;
    syncAccountSelectors(targetAccountId);
    if (document.getElementById('manageAccount').value === targetAccountId) await loadAccountManager();
  } else if (displayName) {
    setChatAccount(chatAccountId);
  }

  setTimeout(closeLoginModal, 1500);
}

function startQrAccountPolling(expectedAccountId = '') {
  stopQrAccountPolling();
  let attempts = 0;
  const known = new Set(qrKnownAccountIds);

  qrAccountPollTimer = setInterval(async () => {
    attempts += 1;
    try {
      const r = await fetch('/accounts');
      const d = await r.json();
      const accounts = Array.isArray(d.data) ? d.data.filter((account) => isAccountActive(account)) : [];
      const matched = expectedAccountId
        ? accounts.find(a => a.accountId === expectedAccountId || a.ownId === expectedAccountId)
        : accounts.find(a => !known.has(a.accountId));

      if (matched) {
        await finishQRLogin(matched.accountId, matched.ownId, matched.displayName);
        return;
      }
    } catch {}

    if (attempts >= 45) {
      stopQrAccountPolling();
      document.getElementById('qrStatus').textContent = '⚠️ Đã quét nhưng chưa thấy tài khoản mới. Bấm Làm mới tài khoản hoặc Tải lại mã QR.';
      document.getElementById('qrBtn').disabled = false;
      document.getElementById('qrReloadBtn').disabled = false;
    }
  }, 2000);
}

async function startQRLogin() {
  if (qrES) qrES.close();
  stopQrAccountPolling();
  qrHasImage = false;
  qrScanned = false;
  qrFinishing = false;
  qrKnownAccountIds = getActiveAccounts().map(a => a.accountId);
  document.getElementById('qrContainer').classList.remove('hidden');
  document.getElementById('qrStatus').textContent = qrReloginAccountId
    ? 'Đang lấy mã QR bằng IMEI/client đã lưu...'
    : 'Đang lấy mã QR...';
  document.getElementById('qrImage').src = '';
  document.getElementById('qrBtn').disabled = true;
  document.getElementById('qrReloadBtn').disabled = true;

  const qrProxyUrl = document.getElementById('li-qr-proxy').value;
  const qrBase = qrReloginAccountId
    ? '/accounts/' + encodeURIComponent(qrReloginAccountId) + '/login/qr'
    : '/accounts/login/qr';
  const qrUrl = qrBase + (qrProxyUrl ? '?proxyUrl=' + encodeURIComponent(qrProxyUrl) : '');

  qrES = new EventSource(qrUrl);

  qrES.addEventListener('qr', e => {
    const d = JSON.parse(e.data);
    const image = String(d.image || '');
    document.getElementById('qrImage').src = image.startsWith('data:image/')
      ? image
      : 'data:image/png;base64,' + image;
    qrHasImage = true;
    document.getElementById('qrStatus').textContent = qrReloginAccountId
      ? 'Mở Zalo và quét QR này để khôi phục tài khoản cũ'
      : 'Mở Zalo và quét QR này';
    document.getElementById('qrReloadBtn').disabled = false;
  });
  qrES.addEventListener('expired',  () => {
    stopQrAccountPolling();
    document.getElementById('qrStatus').textContent = '⚠️ Mã QR hết hạn. Bấm Tải lại mã QR để lấy mã mới.';
    document.getElementById('qrBtn').disabled = false;
    document.getElementById('qrReloadBtn').disabled = false;
  });
  qrES.addEventListener('scanned',  e => {
    const d = JSON.parse(e.data);
    qrScanned = true;
    document.getElementById('qrStatus').textContent = '✅ Đã quét! Xác nhận trên điện thoại rồi chờ vài giây...';
    startQrAccountPolling(qrReloginAccountId);
  });
  qrES.addEventListener('declined', () => {
    stopQrAccountPolling();
    document.getElementById('qrStatus').textContent = '❌ Bị từ chối.';
    qrES.close();
    qrES = null;
    document.getElementById('qrBtn').disabled = false;
    document.getElementById('qrReloadBtn').disabled = false;
  });
  qrES.addEventListener('done', async e => {
    const d = JSON.parse(e.data);
    await finishQRLogin(d.accountId, d.ownId, d.displayName);
  });
  qrES.addEventListener('qr_error', e => {
    stopQrAccountPolling();
    let message = 'Lỗi QR login.';
    try {
      const d = JSON.parse(e.data || '{}');
      message = d.error || message;
    } catch {}
    document.getElementById('qrStatus').textContent = '❌ Lỗi: ' + message;
    qrES.close();
    qrES = null;
    document.getElementById('qrBtn').disabled = false;
    document.getElementById('qrReloadBtn').disabled = false;
  });
  qrES.onerror = () => {
    if (!qrES) return;
    document.getElementById('qrStatus').textContent = qrScanned
      ? '⏳ Kết nối QR bị ngắt sau khi quét. Đang kiểm tra tài khoản mới...'
      : qrHasImage
      ? '⚠️ Kết nối QR bị ngắt trong lúc chờ quét. Bấm Tải lại mã QR để lấy mã mới.'
      : '❌ Không kết nối được luồng QR. Kiểm tra log máy chủ hoặc proxy rồi thử lại.';
    qrES.close();
    qrES = null;
    document.getElementById('qrBtn').disabled = false;
    document.getElementById('qrReloadBtn').disabled = false;
    if (!qrScanned) stopQrAccountPolling();
  };
}

function reloadQRLogin() {
  startQRLogin();
}

function onQRProxyChange() {
  if (document.getElementById('qrContainer').classList.contains('hidden')) return;
  reloadQRLogin();
}

// ── Keyboard shortcut ──────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeToolsPanel();
    closePhase1Drawer();
    document.querySelectorAll('.action-menu[open]').forEach((el) => el.removeAttribute('open'));
  }
});

function updatePanelModalLock() {
  const toolsOpen = document.getElementById('toolsPanel')?.classList.contains('open');
  const drawerOpen = document.getElementById('phase1JsonDrawer')?.classList.contains('open');
  document.body.classList.toggle('panel-modal-open', !!(toolsOpen || drawerOpen));
}

// ── Proxy management ──────────────────────────────────────
let proxyPanelOpen = false;

function toggleProxyPanel() {
  proxyPanelOpen = !proxyPanelOpen;
  document.getElementById('proxyPanel').classList.toggle('hidden', !proxyPanelOpen);
  document.getElementById('proxyToggleIcon').textContent = proxyPanelOpen ? '▲' : '▼';
}

async function refreshProxies() {
  const r = await fetch('/proxies');
  const d = await r.json();
  const items = d.data || [];

  const listEl = document.getElementById('proxyList');
  listEl.innerHTML = items.length
    ? items.map(p => \`
        <div class="flex items-center justify-between py-1 group">
          <div class="min-w-0">
            <p class="text-xs text-white truncate">\${p.label}</p>
            <p class="text-xs text-gray-500 truncate mono">\${p.url}</p>
          </div>
          <button onclick="deleteProxy('\${p.id}')"
            class="text-xs text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 ml-2 shrink-0">✕</button>
        </div>
      \`).join('')
    : '<p class="text-xs text-gray-500 py-1">Chưa có proxy.</p>';

  // Update all proxy selectors in the login modal
  const proxyOptions = '<option value="">Không dùng proxy</option>' +
    items.map(p => \`<option value="\${p.url}">\${p.label} (\${p.url})</option>\`).join('');
  ['li-proxy', 'li-qr-proxy', 'manageProxySelect'].forEach(id => {
    const sel = document.getElementById(id);
    if (sel) { const cur = sel.value; sel.innerHTML = proxyOptions; sel.value = cur; }
  });

  if (qrReloginAccountId) {
    const currentProxy = getAccountById(qrReloginAccountId)?.proxyUrl || '';
    const qrProxySelect = document.getElementById('li-qr-proxy');
    if (qrProxySelect) qrProxySelect.value = currentProxy;
  }

  if (manageProxyTargetAccountId) {
    const currentProxy = getAccountById(manageProxyTargetAccountId)?.proxyUrl || '';
    const manageProxySelect = document.getElementById('manageProxySelect');
    if (manageProxySelect) manageProxySelect.value = currentProxy;
  }
}

async function addProxyItem() {
  const id    = document.getElementById('proxyId').value.trim();
  const url   = document.getElementById('proxyUrl').value.trim();
  const label = document.getElementById('proxyLabel').value.trim();
  const errEl = document.getElementById('proxyAddError');
  errEl.classList.add('hidden');

  if (!id || !url) { errEl.textContent = 'ID và URL là bắt buộc.'; errEl.classList.remove('hidden'); return; }

  const r = await fetch('/proxies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, url, label: label || id }),
  });
  const d = await r.json();
  if (!d.ok) {
    errEl.textContent = typeof d.error === 'string' ? d.error : JSON.stringify(d.error);
    errEl.classList.remove('hidden');
    return;
  }
  document.getElementById('proxyId').value = '';
  document.getElementById('proxyUrl').value = '';
  document.getElementById('proxyLabel').value = '';
  await refreshProxies();
}

async function deleteProxy(id) {
  await fetch('/proxies/' + id, { method: 'DELETE' });
  await refreshProxies();
}

// ── Chat AI ────────────────────────────────────────────────
let chatHistory = [];
let chatBusy = false;

function clearChatMsgs() {
  chatHistory = [];
  persistActiveChatSession();
  renderChatMessages();
}

function toggleChatHistoryPanel() {
  chatHistoryPanelOpen = !chatHistoryPanelOpen;
  document.getElementById('chatHistoryPanel').classList.toggle('hidden', !chatHistoryPanelOpen);
  renderChatSessionList();
}

function renderChatSessionList() {
  const el = document.getElementById('chatSessionList');
  if (!el) return;
  if (!chatAccountId) {
    el.innerHTML = '<div class="text-xs text-gray-600">Chọn tài khoản chat trước.</div>';
    return;
  }

  const sessions = getChatSessions(chatAccountId, true)
    .slice()
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));

  if (!sessions.length) {
    el.innerHTML = '<div class="text-xs text-gray-600">Chưa có đoạn chat nào. Bấm "+ Chat mới" để tạo.</div>';
    return;
  }

  el.innerHTML = sessions.map((session) => {
    const active = session.id === activeChatSessionId;
    const messageCount = Array.isArray(session.messages) ? session.messages.length : 0;
    return '<div class="rounded-lg border ' + (active ? 'border-indigo-700 bg-indigo-950/20' : 'border-gray-800 bg-gray-950/40') + ' p-3">' +
      '<div class="flex items-start gap-3">' +
        '<button onclick="openChatSession(&quot;' + escHtml(session.id) + '&quot;)" class="flex-1 text-left min-w-0">' +
          '<div class="text-sm ' + (active ? 'text-indigo-200' : 'text-white') + ' truncate">' + escHtml(session.title || 'Chat mới') + '</div>' +
          '<div class="text-xs text-gray-500 mt-1">' + escHtml(formatDateTime(session.updatedAt)) + ' · ' + messageCount + ' tin</div>' +
        '</button>' +
        '<button onclick="event.stopPropagation();deleteChatSession(&quot;' + escHtml(session.id) + '&quot;)" class="text-xs px-2 py-1 rounded border border-red-900 text-red-300 hover:text-white hover:border-red-700">Xóa</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

function startNewChatSession() {
  if (!chatAccountId) { alert('Chọn tài khoản chat trước.'); return; }
  const sessions = getChatSessions(chatAccountId, true);
  const session = createChatSession();
  sessions.unshift(session);
  activeChatSessionIds[chatAccountId] = session.id;
  activeChatSessionId = session.id;
  chatHistory = [];
  saveChatSessionStore();
  renderChatMessages();
  renderChatSessionList();
  updateChatAccountDisplay();
}

function openChatSession(sessionId) {
  if (!chatAccountId) return;
  const session = getChatSessionById(chatAccountId, sessionId);
  if (!session) return;
  activeChatSessionIds[chatAccountId] = session.id;
  activeChatSessionId = session.id;
  chatHistory = cloneChatMessages(session.messages || []);
  saveChatSessionStore();
  renderChatMessages();
  renderChatSessionList();
  updateChatAccountDisplay();
}

function deleteChatSession(sessionId) {
  if (!chatAccountId) return;
  const sessions = getChatSessions(chatAccountId, true);
  const session = getChatSessionById(chatAccountId, sessionId);
  if (!session) return;
  if (!confirm('Xóa đoạn chat "' + session.title + '"?')) return;

  const idx = sessions.findIndex((item) => item.id === sessionId);
  if (idx >= 0) sessions.splice(idx, 1);

  if (activeChatSessionId === sessionId || activeChatSessionIds[chatAccountId] === sessionId) {
    const nextSession = sessions[0] || createChatSession();
    if (!sessions.length) sessions.unshift(nextSession);
    activeChatSessionIds[chatAccountId] = nextSession.id;
    activeChatSessionId = nextSession.id;
    chatHistory = cloneChatMessages(nextSession.messages || []);
    renderChatMessages();
  }

  saveChatSessionStore();
  renderChatSessionList();
  updateChatAccountDisplay();
}

function deleteActiveChatSession() {
  if (!activeChatSessionId) { alert('Chưa có đoạn chat nào để xóa.'); return; }
  deleteChatSession(activeChatSessionId);
}

function decodeToolResultPayload(raw) {
  let parsed = raw;
  if (typeof parsed === 'string') {
    try { parsed = JSON.parse(parsed); } catch { return parsed; }
  }

  if (Array.isArray(parsed) && parsed.length === 1 && parsed[0]?.type === 'text' && typeof parsed[0].text === 'string') {
    const text = parsed[0].text;
    try { return JSON.parse(text); } catch { return text; }
  }

  if (Array.isArray(parsed) && parsed.every((item) => item && item.type === 'text' && typeof item.text === 'string')) {
    const text = parsed.map((item) => item.text).join('\\n');
    try { return JSON.parse(text); } catch { return text; }
  }

  return parsed;
}

function normalizeUserRecord(item) {
  if (!item || typeof item !== 'object') return null;
  const obj = item;
  const userId = obj.userId || obj.uid || obj.id || obj.user_id || '';
  const displayName = obj.displayName || obj.display_name || obj.name || '';
  const zaloName = obj.zaloName || obj.zalo_name || '';
  const phoneNumber = obj.phoneNumber || obj.phone_number || obj.phone || '';
  const gender = obj.gender ?? obj.sex ?? '';
  const username = obj.username || '';
  if (!userId && !displayName && !zaloName && !phoneNumber) return null;
  return {
    user_id: String(userId || ''),
    display_name: String(displayName || ''),
    zalo_name: String(zaloName || ''),
    phone_number: String(phoneNumber || ''),
    gender: String(gender || ''),
    username: String(username || ''),
  };
}

function normalizeGroupRecord(item) {
  if (!item || typeof item !== 'object') return null;
  const obj = item;
  const groupId = obj.groupId || obj.group_id || obj.id || '';
  const name = obj.name || obj.groupName || obj.group_name || '';
  const totalMember = obj.totalMember ?? obj.total_member ?? obj.memVerList?.length ?? '';
  if (!groupId && !name) return null;
  return {
    group_id: String(groupId || ''),
    group_name: String(name || ''),
    total_member: String(totalMember ?? ''),
  };
}

function toObjectValuesArray(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  const values = Object.values(payload).filter(Boolean);
  return values.length ? values : null;
}

function detectDatasetFromToolResult(toolName, raw) {
  const payload = decodeToolResultPayload(raw);
  const lowerTool = String(toolName || '').toLowerCase();

  const asArray = (value) => Array.isArray(value) ? value : [];
  const objectValues = toObjectValuesArray(payload);

  const userTool = /(friend_get_all|getallfriends|friend_find_user|finduser|getuserinfo|friend_find_by_phones|getmultiusersbyphones|group_get_members_info|getgroupmembersinfo|account_fetch_info|fetchaccountinfo)/i.test(lowerTool);
  const groupTool = /(group_get_all|getallgroups|group_get_info|getgroupinfo)/i.test(lowerTool);
  const memberTool = /(group_get_members_info|getgroupmembersinfo)/i.test(lowerTool);

  let users = [];
  let groups = [];

  if (userTool) {
    users = asArray(payload).map(normalizeUserRecord).filter(Boolean);
    if (!users.length && objectValues) users = objectValues.map(normalizeUserRecord).filter(Boolean);
    if (!users.length && payload && typeof payload === 'object') {
      if (payload.profile) {
        const profileUser = normalizeUserRecord(payload.profile);
        if (profileUser) users = [profileUser];
      } else {
        const singleUser = normalizeUserRecord(payload);
        if (singleUser) users = [singleUser];
      }
    }
    if (users.length) {
      return {
        type: memberTool ? 'members' : /(friend_get_all|getallfriends)/i.test(lowerTool) ? 'friends' : 'users',
        rows: users,
        columns: ['user_id', 'display_name', 'zalo_name', 'phone_number', 'gender', 'username'],
      };
    }
  }

  if (groupTool) {
    groups = asArray(payload).map(normalizeGroupRecord).filter(Boolean);
    if (!groups.length && objectValues) groups = objectValues.map(normalizeGroupRecord).filter(Boolean);
    if (!groups.length && payload && typeof payload === 'object') {
      if (payload.gridInfoMap) groups = Object.values(payload.gridInfoMap).map(normalizeGroupRecord).filter(Boolean);
      else {
        const singleGroup = normalizeGroupRecord(payload);
        if (singleGroup) groups = [singleGroup];
      }
    }
    if (groups.length) {
      return {
        type: 'groups',
        rows: groups,
        columns: ['group_id', 'group_name', 'total_member'],
      };
    }
  }

  return null;
}

function makeDatasetTitle(type, toolName, rowCount) {
  const labelMap = {
    friends: 'Danh sách bạn bè',
    groups: 'Danh sách nhóm',
    members: 'Danh sách thành viên nhóm',
    users: 'Danh sách người dùng',
  };
  const base = labelMap[type] || 'Bộ dữ liệu';
  return base + ' · ' + toolLabel(toolName) + ' · ' + rowCount + ' dòng';
}

function createDataSetFromDetection(toolName, detection) {
  return {
    id: 'data_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    accountId: chatAccountId || '',
    sessionId: activeChatSessionId || '',
    type: detection.type,
    toolName,
    title: makeDatasetTitle(detection.type, toolName, detection.rows.length),
    createdAt: new Date().toISOString(),
    columns: detection.columns,
    rows: detection.rows,
  };
}

function escapeCsvCell(value) {
  const text = String(value ?? '');
  if (text.includes('"') || text.includes(',') || text.includes('\\n')) return '"' + text.replace(/"/g, '""') + '"';
  return text;
}

function buildCsvFromDataSet(dataSet) {
  const header = dataSet.columns.join(',');
  const rows = dataSet.rows.map((row) => dataSet.columns.map((col) => escapeCsvCell(row[col] ?? '')).join(','));
  return [header, ...rows].join('\\n');
}

function triggerCsvDownload(filename, csvText) {
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function saveDetectedDataSet(toolName, raw) {
  const detection = detectDatasetFromToolResult(toolName, raw);
  if (!detection) return null;
  const dataSet = createDataSetFromDetection(toolName, detection);
  dataSets.unshift(dataSet);
  activeDataSetId = dataSet.id;
  saveDataSets();
  refreshDataTab();
  return dataSet;
}

function getActiveDataSet() {
  return dataSets.find((item) => item.id === activeDataSetId) || null;
}

function openDataSet(id) {
  activeDataSetId = id;
  refreshDataTab();
}

function downloadDataSetCsv(id) {
  const dataSet = dataSets.find((item) => item.id === id);
  if (!dataSet) return;
  const safeType = String(dataSet.type || 'data').replace(/[^a-z0-9_-]+/gi, '-').toLowerCase();
  const safeDate = String(dataSet.createdAt || '').replace(/[:.]/g, '-');
  triggerCsvDownload(safeType + '-' + safeDate + '.csv', buildCsvFromDataSet(dataSet));
}

function downloadActiveDatasetCsv() {
  const dataSet = getActiveDataSet();
  if (!dataSet) return;
  downloadDataSetCsv(dataSet.id);
}

function deleteDataSet(id) {
  const idx = dataSets.findIndex((item) => item.id === id);
  if (idx < 0) return;
  const title = dataSets[idx].title;
  if (!confirm('Xóa bộ dữ liệu "' + title + '"?')) return;
  dataSets.splice(idx, 1);
  if (activeDataSetId === id) activeDataSetId = dataSets[0]?.id || '';
  saveDataSets();
  refreshDataTab();
}

function deleteActiveDataset() {
  if (!activeDataSetId) return;
  deleteDataSet(activeDataSetId);
}

function renderDataPreview(dataSet) {
  const wrap = document.getElementById('dataPreviewWrap');
  if (!wrap) return;
  if (!dataSet) {
    wrap.innerHTML = '<div class="advanced-panel-note">Chọn bộ dữ liệu ở danh sách bên trái khi cần kiểm tra hoặc xuất dữ liệu hỗ trợ. Workflow chính vẫn nằm ở Tin nhắn và Chiến dịch.</div>';
    return;
  }
  if (!dataSet.rows.length) {
    wrap.innerHTML = '<div class="advanced-panel-note">Bộ dữ liệu hỗ trợ này không có dòng nào. Workflow chính vẫn nằm ở Tin nhắn và Chiến dịch.</div>';
    return;
  }

  const head = dataSet.columns.map((col) => '<th class="px-4 py-3 font-medium whitespace-nowrap">' + escHtml(col) + '</th>').join('');
  const body = dataSet.rows.slice(0, 200).map((row) =>
    '<tr class="border-t border-gray-800">' +
      dataSet.columns.map((col) => '<td class="px-4 py-3 text-sm text-gray-200 align-top whitespace-nowrap">' + escHtml(row[col] ?? '') + '</td>').join('') +
    '</tr>'
  ).join('');

  wrap.innerHTML =
    '<div class="text-xs text-gray-500 mb-3">Xem trước tối đa 200 dòng đầu tiên.</div>' +
    '<div class="overflow-auto rounded-xl border border-gray-800 bg-gray-900">' +
      '<table class="w-full text-left">' +
        '<thead class="bg-gray-950 text-gray-500 sticky top-0"><tr>' + head + '</tr></thead>' +
        '<tbody>' + body + '</tbody>' +
      '</table>' +
    '</div>';
}

function refreshDataTab() {
  const listEl = document.getElementById('dataList');
  const titleEl = document.getElementById('dataTitle');
  const metaEl = document.getElementById('dataMeta');
  const exportBtn = document.getElementById('dataExportBtn');
  const deleteBtn = document.getElementById('dataDeleteBtn');
  if (!listEl || !titleEl || !metaEl || !exportBtn || !deleteBtn) return;

  if (!dataSets.length) {
    listEl.innerHTML = '<p class="text-xs text-gray-500">Chưa có bộ dữ liệu nào.</p>';
    titleEl.textContent = 'Chưa chọn bộ dữ liệu';
    metaEl.textContent = 'Kho dữ liệu hỗ trợ cho chat và chiến dịch.';
    exportBtn.classList.add('hidden');
    deleteBtn.classList.add('hidden');
    renderDataPreview(null);
    return;
  }

  if (!activeDataSetId || !dataSets.some((item) => item.id === activeDataSetId)) {
    activeDataSetId = dataSets[0].id;
  }

  listEl.innerHTML = dataSets.map((item) => {
    const active = item.id === activeDataSetId;
    return '<div class="rounded-lg border ' + (active ? 'border-indigo-700 bg-indigo-950/20' : 'border-gray-800 bg-gray-950/40') + ' p-3">' +
      '<button onclick="openDataSet(&quot;' + escHtml(item.id) + '&quot;)" class="w-full text-left">' +
        '<div class="text-sm ' + (active ? 'text-indigo-200' : 'text-white') + ' truncate">' + escHtml(item.title) + '</div>' +
        '<div class="text-xs text-gray-500 mt-1">' + escHtml(item.accountId || '—') + ' · ' + escHtml(formatDateTime(item.createdAt)) + '</div>' +
        '<div class="text-xs text-gray-600 mt-1">' + escHtml(item.type) + ' · ' + item.rows.length + ' dòng</div>' +
      '</button>' +
    '</div>';
  }).join('');

  const active = getActiveDataSet();
  titleEl.textContent = active?.title || 'Chưa chọn bộ dữ liệu';
  metaEl.textContent = active
    ? ((active.accountId || '—') + ' · ' + active.type + ' · ' + active.rows.length + ' dòng · ' + formatDateTime(active.createdAt))
    : 'Kho dữ liệu hỗ trợ cho chat và chiến dịch.';
  exportBtn.classList.toggle('hidden', !active);
  deleteBtn.classList.toggle('hidden', !active);
  renderDataPreview(active);
}

function onChatKey(e) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); sendChat(); }
}

async function sendChat() {
  const accountId = chatAccountId;
  const inputEl = document.getElementById('chatInput');
  const text = inputEl.value.trim();
  if (!text || chatBusy) return;
  if (!accountId) { alert('Chưa có tài khoản nào. Đăng nhập trước.'); return; }

  inputEl.value = '';
  chatBusy = true;
  document.getElementById('chatSendBtn').disabled = true;

  appendChatBubble('user', text);
  chatHistory.push({ role: 'user', content: text });
  persistActiveChatSession();
  const typingEl = appendChatTyping();
  setAgentStatus('thinking', '\u{1F914}', '\u0110ang suy ngh\u0129');

  let totalTokens = { prompt: 0, completion: 0, total: 0 };
  let totalCostCredits = 0;
  let totalStart = Date.now();

  try {
    const res = await fetch('/ui/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId, messages: chatHistory }),
    });
    typingEl.remove();
    const cont = appendChatAssistantBlock();
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '', lastContent = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const parts = buf.split('\\n\\n');
      buf = parts.pop();
      for (const part of parts) {
        if (!part.startsWith('data: ')) continue;
        const ev = JSON.parse(part.slice(6));
        if (ev.type === 'tool_call') {
          setAgentStatus('calling', '\u26A1', 'Gọi công cụ: ' + toolLabel(ev.name));
          const toolEl = appendChatTool(cont, ev.name, ev.args);
          if (ev.durationMs) appendMeta(toolEl, '\u23F1 ' + fmtMs(ev.durationMs));
        } else if (ev.type === 'tool_result') {
          setAgentStatus('result', '\u2705', 'Nh\u1EADn k\u1EBFt qu\u1EA3 t\u1EEB ' + toolLabel(ev.name));
          const filled = fillChatToolResult(cont, ev.name, ev.result);
          if (ev.durationMs && filled) appendMeta(filled, '\u23F1 ' + fmtMs(ev.durationMs));
        } else if (ev.type === 'llm_done') {
          if (ev.tokens) {
            totalTokens.prompt += (ev.tokens.prompt_tokens || ev.tokens.prompt || 0);
            totalTokens.completion += (ev.tokens.completion_tokens || ev.tokens.completion || 0);
          }
          if (ev.costCredits) totalCostCredits += Number(ev.costCredits || 0);
          if (ev.durationMs) {
            setAgentStatus('thinking', '\u{1F914}', '\u0110ang suy ngh\u0129 (' + fmtMs(ev.durationMs) + ')');
          }
        } else if (ev.type === 'done') {
          lastContent = ev.content || '';
          if (lastContent) {
            const b = document.createElement('div');
            b.className = 'text-sm text-gray-200 leading-relaxed bg-gray-800 border border-gray-700 rounded-2xl rounded-bl-sm px-4 py-2 max-w-[78%] md-bubble';
            b.innerHTML = renderMd(lastContent);
            cont.appendChild(b);
          }
          if (ev.tokens) {
            totalTokens.prompt = ev.tokens.prompt || totalTokens.prompt;
            totalTokens.completion = ev.tokens.completion || totalTokens.completion;
            totalTokens.total = ev.tokens.total || (totalTokens.prompt + totalTokens.completion);
          }
          if (ev.costCredits !== undefined) totalCostCredits = Number(ev.costCredits || 0);
          chatHistory.push({ role: 'assistant', content: lastContent });
          persistActiveChatSession();
          const totalMs = ev.durationMs || (Date.now() - totalStart);
          const summary = document.createElement('div');
          summary.className = 'chat-total';
          summary.innerHTML = '<span>\u23F1 ' + fmtMs(totalMs) + '</span>' +
            '<span>\u{1F4CA} Prompt: ' + fmtNum(totalTokens.prompt) + ' tokens</span>' +
            '<span>\u270D Completion: ' + fmtNum(totalTokens.completion) + ' tokens</span>' +
            '<span>\u{1F4CB} Total: ' + fmtNum(totalTokens.total) + ' tokens</span>' +
            '<span>Cost: ' + fmtAiCost(totalCostCredits) + ' credits</span>' +
            '<span>' + escHtml(ev.provider || '') + (ev.routedProvider ? ':' + escHtml(ev.routedProvider) : '') + '</span>';
          cont.appendChild(summary);
        } else if (ev.type === 'error') {
          const b = document.createElement('div');
          b.className = 'text-sm text-red-400 px-2';
          b.textContent = '\u26A0 ' + ev.error;
          cont.appendChild(b);
        }
        scrollChat();
      }
    }
    setAgentStatus('done', '\u2728', 'Ho\u00E0n th\u00E0nh');
    setTimeout(clearAgentStatus, 2500);
  } catch (e) {
    typingEl && typingEl.remove();
    const c = appendChatAssistantBlock();
    const b = document.createElement('div');
    b.className = 'text-sm text-red-400 px-2'; b.textContent = '\u26A0 ' + e.message; c.appendChild(b);
    clearAgentStatus();
  }
  chatBusy = false;
  document.getElementById('chatSendBtn').disabled = false;
  scrollChat();
}

function fmtMs(ms) {
  if (ms < 1000) return ms + 'ms';
  return (ms / 1000).toFixed(1) + 's';
}

function fmtNum(n) {
  return n != null ? n.toLocaleString() : '\u2014';
}

function appendMeta(toolEl, text) {
  const meta = toolEl.querySelector('.tool-meta');
  if (!meta) return;
  meta.classList.remove('hidden');
  const span = document.createElement('span');
  span.textContent = text;
  meta.appendChild(span);
}

function scrollChat() { const el = document.getElementById('chatMsgs'); el.scrollTop = el.scrollHeight; }

function renderChatMessages() {
  const msgs = document.getElementById('chatMsgs');
  if (!msgs) return;
  msgs.innerHTML = '';
  if (!chatAccountId) {
    msgs.innerHTML = '<p class="text-sm text-gray-600">Chọn tài khoản để bắt đầu chat.</p>';
    return;
  }
  if (!chatHistory.length) {
    msgs.innerHTML = '<p class="text-sm text-gray-600">Chưa có hội thoại nào cho tài khoản này.</p>';
    return;
  }

  for (const msg of chatHistory) {
    appendChatBubble(msg.role, msg.content, { markdown: msg.role === 'assistant' });
  }
}

function appendChatBubble(role, text, options = {}) {
  const msgs = document.getElementById('chatMsgs');
  const wrap = document.createElement('div');
  wrap.className = 'flex ' + (role === 'user' ? 'justify-end' : 'justify-start');
  const b = document.createElement('div');
  b.className = role === 'user'
    ? 'bg-indigo-600 text-white rounded-2xl rounded-br-sm px-4 py-2 text-sm leading-relaxed max-w-[78%] whitespace-pre-wrap'
    : 'bg-gray-800 border border-gray-700 rounded-2xl rounded-bl-sm px-4 py-2 text-sm text-gray-200 leading-relaxed max-w-[78%]';
  if (role === 'assistant' && options.markdown) {
    b.classList.add('md-bubble');
    b.innerHTML = renderMd(text);
  } else {
    if (role !== 'assistant') b.classList.add('whitespace-pre-wrap');
    b.textContent = text;
  }
  wrap.appendChild(b);
  msgs.appendChild(wrap);
  scrollChat();
}

function appendChatAssistantBlock() {
  const msgs = document.getElementById('chatMsgs');
  const wrap = document.createElement('div');
  wrap.className = 'flex flex-col gap-2 items-start'; msgs.appendChild(wrap); scrollChat(); return wrap;
}

function appendChatTyping() {
  const msgs = document.getElementById('chatMsgs');
  const w = document.createElement('div');
  w.className = 'flex items-center gap-1.5 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 w-fit';
  w.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"></span>' +
    '<span class="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style="animation-delay:.15s"></span>' +
    '<span class="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style="animation-delay:.3s"></span>';
  msgs.appendChild(w); scrollChat(); return w;
}

function appendChatTool(cont, name, args) {
  const block = document.createElement('div');
  block.dataset.tn = name;
  block.className = 'bg-gray-900 border border-yellow-700/40 rounded-lg overflow-hidden text-xs w-full max-w-lg';
  block.innerHTML =
    '<div class="flex items-center gap-2 px-3 py-2 bg-yellow-900/15 cursor-pointer select-none" onclick="this.nextElementSibling.classList.toggle(&quot;hidden&quot;)">' +
      '<span class="text-yellow-400">\u26A1</span>' +
      '<span class="text-yellow-300 font-semibold mono">' + escHtml(name) + '</span>' +
      '<span class="ml-auto text-gray-500">\u25BC</span>' +
    '</div>' +
    '<div class="hidden px-3 py-2 space-y-2">' +
      '<div class="text-gray-500 text-xs uppercase tracking-wider">Tham s\u1ED1</div>' +
      '<pre class="text-blue-300 mono text-xs bg-gray-950 rounded p-2 overflow-auto max-h-36">' + escHtml(JSON.stringify(args, null, 2)) + '</pre>' +
      '<div class="res-lbl text-gray-500 text-xs uppercase tracking-wider hidden">K\u1EBFt qu\u1EA3</div>' +
      '<pre class="tres text-cyan-300 mono text-xs bg-gray-950 rounded p-2 overflow-auto max-h-36 hidden"></pre>' +
      '<div class="tool-actions hidden flex gap-2 flex-wrap"></div>' +
      '<div class="tool-meta chat-meta hidden"></div>' +
    '</div>';
  cont.appendChild(block); scrollChat(); return block;
}

function fillChatToolResult(cont, name, raw) {
  const blocks = [...cont.querySelectorAll('[data-tn]')].reverse();
  for (const b of blocks) {
    if (b.dataset.tn !== name) continue;
    const tres = b.querySelector('.tres');
    if (tres && !tres.textContent) {
      const decoded = decodeToolResultPayload(raw);
      const detection = detectDatasetFromToolResult(name, raw);
      const actions = b.querySelector('.tool-actions');
      let p;
      if (typeof decoded === 'string') p = decoded;
      else { try { p = JSON.stringify(decoded, null, 2); } catch { p = raw; } }
      tres.textContent = p; tres.classList.remove('hidden');
      b.querySelector('.res-lbl').classList.remove('hidden');
      if (actions) {
        actions.innerHTML = '';
        if (detection) {
          const btn = document.createElement('button');
          btn.className = 'text-xs px-3 py-1.5 rounded border border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500';
          btn.textContent = 'Xuất CSV vào Dữ liệu';
          btn.onclick = () => {
            const dataSet = saveDetectedDataSet(name, raw);
            if (!dataSet) return;
            downloadDataSetCsv(dataSet.id);
            switchTab('data');
          };
          actions.appendChild(btn);
        }
        if (actions.children.length) actions.classList.remove('hidden');
      }
      return b;
    }
  }
  return null;
}

async function updateChatMcpStatus() {
  const accountId = chatAccountId;
  const badge = document.getElementById('chatMcpBadge');
  const btn = document.getElementById('chatMcpBtn');
  if (!accountId) { badge.textContent = 'Chưa có tài khoản'; badge.className = 'text-xs text-gray-500'; btn.classList.add('hidden'); return; }
  try {
    const d = await fetch('/ui/mcp/status').then(r => r.json());
    const st = d.data?.[accountId];
    if (st?.connected) {
      badge.textContent = 'Công cụ AI: ' + st.toolCount + ' ✓';
      badge.className = 'text-xs text-emerald-400';
      btn.classList.add('hidden');
    } else {
      badge.textContent = 'Công cụ AI: chưa sẵn sàng';
      badge.className = 'text-xs text-yellow-500';
      btn.classList.remove('hidden');
      btn.textContent = 'Kết nối Zalo MCP';
      btn.disabled = false;
      btn.className = 'text-xs px-2 py-1 rounded bg-indigo-700 hover:bg-indigo-600 text-white font-medium';
    }
  } catch { badge.textContent = 'Công cụ AI: lỗi kết nối'; badge.className = 'text-xs text-red-400'; btn.classList.add('hidden'); }
}

async function toggleChatMcp() {
  const accountId = chatAccountId;
  if (!accountId) return;
  const btn = document.getElementById('chatMcpBtn');
  btn.disabled = true; btn.textContent = '⏳ Đang kết nối...';
  try {
    const r = await fetch('/ui/mcp/connect', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId }),
    });
    const d = await r.json();
    if (!d.ok) { alert('Lỗi: ' + (d.error || 'Không xác định')); btn.disabled = false; btn.textContent = 'Kết nối Zalo MCP'; return; }
    await updateChatMcpStatus();
  } catch (e) { alert('Lỗi: ' + e.message); btn.disabled = false; btn.textContent = 'Kết nối Zalo MCP'; }
}

function updateChatAccountDisplay() {
  const nameEl = document.getElementById('chatAccountName');
  const sessionEl = document.getElementById('chatSessionName');
  if (!nameEl) return;
  if (chatAccountId) {
    const account = accountsCache.find(a => a.accountId === chatAccountId);
    const primary = account ? getAccountPrimaryLabel(account) : chatAccountId;
    const secondary = account ? (getAccountSecondaryLabel(account) || account.accountId) : chatAccountId;
    nameEl.textContent = primary === secondary ? primary : (primary + ' • ' + secondary);
    nameEl.className = 'text-xs text-gray-400';
    if (sessionEl) {
      const session = getChatSessionById(chatAccountId, activeChatSessionId);
      sessionEl.textContent = session ? 'Đoạn chat: ' + session.title : '';
      sessionEl.className = 'text-xs text-indigo-300';
    }
  } else {
    nameEl.textContent = 'Chưa chọn tài khoản chat';
    nameEl.className = 'text-xs text-gray-500';
    if (sessionEl) {
      sessionEl.textContent = '';
    }
  }
  updateChatMcpStatus();
}

// ── MCP Tab ────────────────────────────────────────────────
async function refreshMcpTab() {
  const zaloEl = document.getElementById('mcpZaloSessionList');
  const payosEl = document.getElementById('mcpPayosSessionList');
  try {
    const [zaloStatusD, payosStatusD, sessionsD] = await Promise.all([
      fetch('/ui/mcp/zalo/status').then(r => r.json()),
      fetch('/ui/mcp/payos/status').then(r => r.json()),
      fetch('/accounts').then(r => r.json()),
    ]);
    const zaloStatus = zaloStatusD.data || {};
    const payosStatus = payosStatusD.data || {};
    const sessions = sessionsD.data || [];
    if (!sessions.length) {
      zaloEl.innerHTML = '<p class="text-sm text-gray-500 p-2">Chưa có tài khoản nào. Đăng nhập qua nút &quot;+ Đăng nhập&quot; bên trái.</p>';
    } else {
      const cards = [];
      for (const s of sessions) {
        const connected = !!zaloStatus[s.accountId];
        const toolCount = zaloStatus[s.accountId]?.toolCount ?? 0;
        const primary = getAccountPrimaryLabel(s);
        const secondary = getAccountSecondaryLabel(s);
        let card = '<div class="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">' +
          '<div class="p-4 flex items-center gap-4">' +
            '<div class="flex-1 min-w-0">' +
              '<div class="font-semibold text-white">' + escHtml(primary) + '</div>' +
              (secondary ? '<div class="text-xs text-gray-500 truncate">' + escHtml(secondary) + '</div>' : '') +
              (connected
                ? '<div class="text-xs text-emerald-400 mt-1">\u25CF Zalo MCP đã kết nối · ' + toolCount + ' công cụ</div>'
                : '<div class="text-xs text-gray-500 mt-1">\u25CB Zalo MCP ch\u01B0a k\u1EBFt n\u1ED1i</div>') +
            '</div>' +
            (connected
              ? '<button data-aid="' + escHtml(s.accountId) + '" onclick="mcpZaloDisconnect(this, this.dataset.aid)" class="shrink-0 text-xs px-3 py-1.5 rounded bg-red-900/60 hover:bg-red-800 text-red-200">Ng\u1EAFt Zalo MCP</button>'
              : '<button data-aid="' + escHtml(s.accountId) + '" onclick="mcpZaloConnect(this, this.dataset.aid)" class="shrink-0 text-xs px-3 py-1.5 rounded bg-indigo-700 hover:bg-indigo-600 text-white font-medium">K\u1EBFt n\u1ED1i Zalo MCP</button>') +
          '</div>';
        if (connected && toolCount > 0) {
          card += '<div class="border-t border-gray-800 px-4 py-2">' +
            '<button onclick="toggleSpecificMcpTools(this, &quot;' + escHtml(s.accountId) + '&quot;, &quot;zalo&quot;)" class="w-full flex items-center justify-between text-xs text-gray-400 hover:text-white py-1">' +
              '<span>\u26A1 Xem ' + toolCount + ' công cụ</span><span class="mcp-chevron transition-transform">\u25BC</span>' +
            '</button>' +
            '<div class="mcp-tools-list hidden mt-2 max-h-64 overflow-y-auto space-y-1" id="mcp-zalo-tools-' + escHtml(s.accountId) + '"></div>' +
          '</div>';
        }
        card += '</div>';
        cards.push(card);
      }
      zaloEl.innerHTML = cards.join('');
    }

    const payosConnected = !!payosStatus.connected;
    const payosToolCount = payosStatus.toolCount || 0;
    payosEl.innerHTML =
      '<div class="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">' +
        '<div class="p-4 flex items-center gap-4">' +
          '<div class="flex-1 min-w-0">' +
            '<div class="font-semibold text-white">Quản lý thanh toán payOS</div>' +
            '<div class="text-xs text-gray-500 truncate">MCP toàn cục cho mã QR, checkout URL, webhook và theo dõi thanh toán</div>' +
            (payosConnected
              ? '<div class="text-xs text-emerald-400 mt-1">\u25CF PayOS MCP đã kết nối · ' + payosToolCount + ' công cụ</div>'
              : '<div class="text-xs text-gray-500 mt-1">\u25CB PayOS MCP ch\u01B0a k\u1EBFt n\u1ED1i</div>') +
          '</div>' +
          (payosConnected
            ? '<button onclick="mcpPayosDisconnect(this)" class="shrink-0 text-xs px-3 py-1.5 rounded bg-red-900/60 hover:bg-red-800 text-red-200">Ng\u1EAFt PayOS MCP</button>'
            : '<button onclick="mcpPayosConnect(this)" class="shrink-0 text-xs px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-medium">K\u1EBFt n\u1ED1i PayOS MCP</button>') +
        '</div>' +
        (payosConnected && payosToolCount > 0
          ? '<div class="border-t border-gray-800 px-4 py-2">' +
              '<button onclick="toggleSpecificMcpTools(this, &quot;global&quot;, &quot;payos&quot;)" class="w-full flex items-center justify-between text-xs text-gray-400 hover:text-white py-1">' +
                '<span>\u26A1 Xem ' + payosToolCount + ' công cụ</span><span class="mcp-chevron transition-transform">\u25BC</span>' +
              '</button>' +
              '<div class="mcp-tools-list hidden mt-2 max-h-64 overflow-y-auto space-y-1" id="mcp-payos-tools-global"></div>' +
            '</div>'
          : '') +
      '</div>';
  } catch (e) {
    zaloEl.innerHTML = '<p class="text-sm text-red-400">L\u1ED7i: ' + escHtml(String(e)) + '</p>';
    payosEl.innerHTML = '';
  }
}

async function toggleSpecificMcpTools(btn, accountId, target) {
  const listId = target === 'payos' ? ('mcp-payos-tools-' + accountId) : ('mcp-zalo-tools-' + accountId);
  const list = document.getElementById(listId);
  const chevron = btn.querySelector('.mcp-chevron');
  if (!list.classList.contains('hidden') && list.innerHTML) {
    list.classList.toggle('hidden');
    chevron.style.transform = list.classList.contains('hidden') ? '' : 'rotate(180deg)';
    return;
  }
  try {
    const url = target === 'payos'
      ? '/ui/mcp/payos/tools'
      : ('/ui/mcp/zalo/tools?accountId=' + encodeURIComponent(accountId));
    const tools = await fetch(url).then(r => r.json());
    if (!Array.isArray(tools) || !tools.length) {
      list.innerHTML = '<p class="text-xs text-gray-500 py-1">Không có công cụ.</p>';
    } else {
      list.innerHTML = tools.map(t => {
        const label = TOOL_LABELS[t.name] || t.name;
        const params = t.parameters ? JSON.stringify(t.parameters, null, 2) : null;
        return '<div class="bg-gray-950 border border-gray-800 rounded-lg overflow-hidden">' +
          '<div class="flex items-center gap-2 px-3 py-1.5 cursor-pointer hover:bg-gray-800" onclick="this.nextElementSibling.classList.toggle(&quot;hidden&quot;)">' +
            '<span class="text-cyan-400 text-xs font-semibold mono">' + escHtml(t.name) + '</span>' +
            '<span class="ml-auto text-gray-600 text-xs">\u25BC</span>' +
          '</div>' +
          '<div class="hidden px-3 py-2 border-t border-gray-800">' +
            '<p class="text-xs text-gray-400 mb-1">' + escHtml(t.description || 'Kh\u00F4ng c\u00F3 m\u00F4 t\u1EA3') + '</p>' +
            (params ? '<div class="text-gray-600 text-xs mb-1 uppercase tracking-wider">Tham số</div><pre class="text-blue-300 text-xs bg-gray-950 rounded p-2 overflow-auto max-h-32">' + escHtml(params) + '</pre>' : '') +
          '</div>' +
        '</div>';
      }).join('');
    }
  } catch (e) {
    list.innerHTML = '<p class="text-xs text-red-400 py-1">Lỗi tải công cụ: ' + escHtml(String(e)) + '</p>';
  }
  list.classList.remove('hidden');
  chevron.style.transform = 'rotate(180deg)';
}

async function mcpZaloConnect(btn, accountId) {
  btn.disabled = true; btn.textContent = '⏳ Đang kết nối...';
  try {
    const r = await fetch('/ui/mcp/connect', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId }),
    });
    const d = await r.json();
    if (!d.ok) { alert('Lỗi: ' + (d.error || 'Không xác định')); btn.disabled = false; btn.textContent = 'Kết nối Zalo MCP'; return; }
    await refreshMcpTab();
  } catch (e) { alert('Lỗi: ' + e.message); btn.disabled = false; btn.textContent = 'Kết nối Zalo MCP'; }
}

async function mcpZaloDisconnect(btn, accountId) {
  btn.disabled = true;
  await fetch('/ui/mcp/disconnect/' + accountId, { method: 'DELETE' });
  await refreshMcpTab();
}

async function mcpPayosConnect(btn) {
  btn.disabled = true; btn.textContent = '⏳ Đang kết nối...';
  try {
    const r = await fetch('/ui/mcp/payos/connect', { method: 'POST' });
    const d = await r.json();
    if (!d.ok) { alert('Lỗi: ' + (d.error || 'Không xác định')); btn.disabled = false; btn.textContent = 'Kết nối PayOS MCP'; return; }
    await refreshMcpTab();
    await updateChatMcpStatus();
  } catch (e) { alert('Lỗi: ' + e.message); btn.disabled = false; btn.textContent = 'Kết nối PayOS MCP'; }
}

async function mcpPayosDisconnect(btn) {
  btn.disabled = true;
  await fetch('/ui/mcp/payos/disconnect', { method: 'DELETE' });
  await refreshMcpTab();
  await updateChatMcpStatus();
}

// ── Markdown render ──────────────────────────────────────────
function renderMd(text) {
  if (typeof marked !== 'undefined') {
    try { return marked.parse(text); } catch { return escHtml(text); }
  }
  return escHtml(text).replace(/\\n/g, '<br>');
}

// ── Agent Status ──────────────────────────────────────────────
const DOTS = '<span>.</span><span>.</span><span>.</span>';
const TOOL_LABELS = {
  findUser: 'Tìm kiếm người dùng', getUserInfo: 'Lấy thông tin người dùng',
  getGroupInfo: 'Lấy thông tin nhóm', getGroupMembersInfo: 'Lấy danh sách thành viên nhóm',
  sendMessage: 'Gửi tin nhắn', sendLink: 'Gửi link',
  uploadAttachment: 'Gửi tệp đính kèm', addReaction: 'Thả reaction',
  removeReaction: 'Xóa reaction', sendTypingEvent: 'Gửi sự kiện đang gõ',
  sendSeenEvent: 'Đánh dấu đã xem', sendDeliveredEvent: 'Đánh dấu đã nhận',
  deleteMessage: 'Xóa tin nhắn', undo: 'Thu hồi tin nhắn',
  changeGroupName: 'Đổi tên nhóm', changeGroupSetting: 'Thay đổi cài đặt nhóm',
  getAllFriends: 'Lấy danh sách bạn bè', getAllGroups: 'Lấy danh sách nhóm',
  getGroupDetail: 'Lấy chi tiết nhóm', getGroupMembers: 'Lấy thành viên nhóm',
  getUserDetail: 'Lấy chi tiết người dùng', ping: 'Kiểm tra kết nối',
};
function toolLabel(name) { return TOOL_LABELS[name] || name; }

function setAgentStatus(cls, icon, text) {
  const el = document.getElementById('agentStatus');
  el.className = 'agent-status show ' + cls;
  document.getElementById('asIcon').textContent = icon;
  document.getElementById('asText').textContent = text;
  document.getElementById('asDots').innerHTML = DOTS;
}
function clearAgentStatus() {
  document.getElementById('agentStatus').className = 'agent-status';
}

// ── Tools Panel ───────────────────────────────────────────────
let toolsData = [];

async function fetchTools() {
  try {
    const accountId = chatAccountId;
    if (!accountId) { document.getElementById('toolsCount').textContent = '0'; document.getElementById('toolsList').innerHTML = '<div class="tp-empty">Chưa có tài khoản</div>'; return; }
    const stD = await fetch('/ui/mcp/status').then(r => r.json());
    const mcpSt = stD.data?.[accountId];
    if (!mcpSt?.connected) { document.getElementById('toolsCount').textContent = '0'; document.getElementById('toolsList').innerHTML = '<div class="tp-empty">Chưa có công cụ AI</div>'; return; }
    const r = await fetch('/ui/mcp/tools?accountId=' + encodeURIComponent(accountId));
    toolsData = await r.json();
    document.getElementById('toolsCount').textContent = toolsData.length;
    renderTools(toolsData);
  } catch (e) {
    document.getElementById('toolsCount').textContent = '0';
    document.getElementById('toolsList').innerHTML = '<div class="tp-empty">Lỗi tải công cụ</div>';
  }
}

function renderTools(list) {
  const el = document.getElementById('toolsList');
  if (!list.length) { el.innerHTML = '<div class="tp-empty">Không tìm thấy công cụ</div>'; return; }
  el.innerHTML = list.map(t => {
    const label = TOOL_LABELS[t.name] || t.name;
    const params = t.parameters ? JSON.stringify(t.parameters, null, 2) : null;
    return '<div class="tp-card">' +
      '<div class="tp-card-head" onclick="this.parentElement.classList.toggle(&quot;open&quot;)">' +
        '<span class="tp-name"><span class="tp-label">' + escHtml(label) + '</span><span class="tp-technical-name">' + escHtml(t.name) + '</span></span>' +
        '<span class="tp-arrow">\u25BC</span>' +
      '</div>' +
      '<div class="tp-card-body">' +
        '<div class="tp-card-desc">' + escHtml(t.description || 'Không có mô t\u1EA3') + '</div>' +
        (params ? '<div class="tp-card-params-label">Tham số</div><div class="tp-card-params">' + escHtml(params) + '</div>' : '') +
      '</div>' +
    '</div>';
  }).join('');
}

function filterTools(q) {
  const s = q.toLowerCase().trim();
  if (!s) { renderTools(toolsData); return; }
  renderTools(toolsData.filter(t => t.name.toLowerCase().includes(s) || (t.description || '').toLowerCase().includes(s)));
}

function openToolsPanel() {
  const overlay = document.getElementById('toolsOverlay');
  const panel = document.getElementById('toolsPanel');
  overlay.classList.add('show');
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  document.getElementById('toolsSearch').value = '';
  updatePanelModalLock();
  if (!toolsData.length) fetchTools();
}

function closeToolsPanel() {
  const overlay = document.getElementById('toolsOverlay');
  const panel = document.getElementById('toolsPanel');
  overlay.classList.remove('show');
  panel.classList.remove('open');
  panel.setAttribute('aria-hidden', 'true');
  updatePanelModalLock();
}

// ── Init ───────────────────────────────────────────────────
renderHistory();
initListenerFilterDisclosure();
renderMessageStats();
renderMessageList();
renderMessageRuns();
renderManageOverview();
restoreChatHistories();
restoreDataSets();
refreshDataTab();
applyFeatureFlags();
refreshAccounts();
refreshProxies();
</script>
</body>
</html>`;
