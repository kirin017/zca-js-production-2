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
<title>ZCA-JS Tester</title>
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
  .tools-panel { position:fixed; top:0; right:0; bottom:0; z-index:101; width:480px; max-width:92vw; background:#0f172a; border-left:1px solid #1e293b; display:flex; flex-direction:column; transform:translateX(100%); transition:transform .25s cubic-bezier(.4,0,.2,1); }
  .tools-panel.open { transform:translateX(0); }
  .tools-panel-hd { display:flex; align-items:center; gap:10px; padding:14px 18px; border-bottom:1px solid #1e293b; flex-shrink:0; }
  .tools-panel-hd h2 { font-size:15px; font-weight:700; flex:1; color:#e2e8f0; }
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
  .phase1-drawer { position:fixed; top:53px; right:0; bottom:0; width:min(560px,92vw); background:#020617; border-left:1px solid #1f2937; z-index:70; transform:translateX(100%); transition:transform .2s ease; display:flex; flex-direction:column; }
  .phase1-drawer.open { transform:translateX(0); }
  .phase1-kv { display:grid; grid-template-columns:150px minmax(0,1fr); gap:8px 12px; font-size:13px; }
  .phase1-kv dt { color:#64748b; }
  .phase1-kv dd { color:#e5e7eb; min-width:0; overflow:hidden; text-overflow:ellipsis; }
</style>
</head>
<body class="bg-gray-950 text-gray-100 min-h-screen">

<!-- Header -->
<header class="bg-gray-900 border-b border-gray-800 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
  <div class="flex items-center gap-3">
    <span class="text-xl font-bold text-indigo-400">ZCA-JS</span>
    <span class="text-gray-500 text-sm">REST Tester</span>
  </div>
  <div id="serverStatus" class="flex items-center gap-2 text-sm text-gray-400">
    <span class="w-2 h-2 rounded-full bg-yellow-400 inline-block"></span> Connecting...
  </div>
</header>

<div class="flex h-[calc(100vh-53px)]">

  <!-- Sidebar -->
  <aside class="w-64 bg-gray-900 border-r border-gray-800 flex flex-col shrink-0">

    <!-- Accounts section -->
    <div class="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
      <span class="font-semibold text-sm text-gray-300">Tài khoản</span>
      <button onclick="openLoginModal()" class="text-xs bg-indigo-600 hover:bg-indigo-500 px-2 py-1 rounded text-white">+ Đăng nhập</button>
    </div>
    <div id="accountList" class="overflow-y-auto p-2 space-y-1 flex-1 min-h-0">
      <p class="text-xs text-gray-500 p-2">Chưa có tài khoản nào.</p>
    </div>

    <!-- Proxy section -->
    <div class="border-t border-gray-800 shrink-0">
      <button onclick="toggleProxyPanel()"
        class="w-full px-4 py-2.5 flex items-center justify-between text-sm text-gray-400 hover:text-white hover:bg-gray-800">
        <span class="font-semibold text-gray-300">🌐 Proxy</span>
        <span id="proxyToggleIcon" class="text-gray-500 text-xs">▲</span>
      </button>
      <div id="proxyPanel" class="px-3 pb-3 space-y-2">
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

    <div class="p-3 border-t border-gray-800 shrink-0">
      <button onclick="refreshAccounts()" class="w-full text-xs text-gray-400 hover:text-white py-1">↻ Làm mới tài khoản</button>
    </div>
  </aside>

  <!-- Main -->
  <main class="flex-1 flex flex-col overflow-hidden min-w-0">

    <!-- Tabs -->
    <div class="flex border-b border-gray-800 bg-gray-900 px-4 shrink-0">
      <button onclick="switchTab('api')"      id="tab-api"      class="tab-active px-4 py-3 text-sm">🛠️ API</button>
      <button onclick="switchTab('listener')" id="tab-listener" class="px-4 py-3 text-sm text-gray-400 hover:text-white">📡 Listener</button>
      <button onclick="switchTab('chat')"     id="tab-chat"     class="px-4 py-3 text-sm text-gray-400 hover:text-white">🤖 Chat AI</button>
      <button onclick="switchTab('manage')"   id="tab-manage"   class="px-4 py-3 text-sm text-gray-400 hover:text-white">🗂️ Quản lý TK</button>
      <button onclick="switchTab('phase1')"   id="tab-phase1"   class="px-4 py-3 text-sm text-gray-400 hover:text-white">Phase 1</button>
      <button onclick="switchTab('mcp')"      id="tab-mcp"      class="px-4 py-3 text-sm text-gray-400 hover:text-white">🔌 MCP</button>
      <button onclick="switchTab('data')"     id="tab-data"     class="px-4 py-3 text-sm text-gray-400 hover:text-white">📦 Data</button>
      <button onclick="switchTab('history')"  id="tab-history"  class="px-4 py-3 text-sm text-gray-400 hover:text-white">🕓 Lịch sử</button>
    </div>

    <!-- ── API TAB ── -->
    <div id="panel-api" class="flex flex-1 overflow-hidden">

      <!-- Left: method picker + args -->
      <div class="w-[340px] shrink-0 flex flex-col border-r border-gray-800 overflow-hidden">

        <!-- Account + Probe bar -->
        <div class="px-3 pt-3 pb-2 border-b border-gray-800 space-y-2 shrink-0">
          <select id="selectedAccount" onchange="syncAccountSelectors(this.value)" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
            <option value="">-- Chọn tài khoản --</option>
          </select>
          <div class="flex gap-1.5">
            <input id="methodSearch" type="text" placeholder="Tìm method..." oninput="filterMethods()"
              class="flex-1 bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500" />
            <button onclick="probeAll()" id="probeBtn"
              class="bg-gray-700 hover:bg-gray-600 text-white text-xs px-2.5 rounded font-medium whitespace-nowrap">🔍 Probe</button>
          </div>
          <!-- Status filter tabs -->
          <div class="flex gap-1 text-xs flex-wrap" id="statusFilters">
            <button onclick="setStatusFilter('all')"   id="sf-all"   class="sf-btn sf-active">Tất cả <span id="cnt-all"  class="text-gray-500"></span></button>
            <button onclick="setStatusFilter('ok')"    id="sf-ok"    class="sf-btn">✅ OK <span id="cnt-ok"   class="text-gray-500"></span></button>
            <button onclick="setStatusFilter('args')"  id="sf-args"  class="sf-btn">⚠️ Cần args <span id="cnt-args" class="text-gray-500"></span></button>
            <button onclick="setStatusFilter('error')" id="sf-error" class="sf-btn">❌ Lỗi <span id="cnt-error" class="text-gray-500"></span></button>
          </div>
        </div>

        <!-- Method list -->
        <div id="methodList" class="flex-1 overflow-y-auto"></div>

        <!-- Selected method + args -->
        <div class="shrink-0 border-t border-gray-800">
          <div id="selectedMethodBar" class="hidden px-3 py-2 bg-indigo-950 border-b border-indigo-800 flex items-center gap-2">
            <span id="smStatus" class="text-sm w-5 text-center">⬜</span>
            <span id="smName" class="text-sm mono font-semibold text-white"></span>
            <span id="smBadge" class="text-xs text-gray-400 ml-auto"></span>
          </div>
          <div class="px-3 py-2 space-y-1.5">
            <div class="flex items-center justify-between">
              <label class="text-xs text-gray-400">Args <span class="text-gray-600">(JSON array)</span></label>
              <button onclick="clearArgs()" class="text-xs text-gray-500 hover:text-white">Xóa</button>
            </div>
            <textarea id="argsInput" rows="5" placeholder="[]"
              class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm resize-none focus:outline-none focus:border-indigo-500 text-green-300 mono"></textarea>
            <p id="argsError" class="text-xs text-red-400 hidden"></p>
            <p id="methodHint" class="text-xs text-indigo-300/70 hidden leading-relaxed"></p>
          </div>
          <div class="px-3 pb-3">
            <button onclick="sendRequest()" id="sendBtn"
              class="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded py-2 text-sm font-semibold">
              <span id="sendBtnText">▶ Gửi</span>
            </button>
            <p class="text-center text-xs text-gray-600 mt-1">Ctrl+Enter</p>
          </div>
        </div>
      </div>

      <!-- Response -->
      <div class="flex-1 flex flex-col overflow-hidden min-w-0">
        <div class="px-4 py-2 border-b border-gray-800 flex items-center justify-between bg-gray-900 shrink-0">
          <span class="text-xs text-gray-400">Response</span>
          <div class="flex items-center gap-3">
            <span id="responseStatus" class="text-xs hidden"></span>
            <span id="responseTime" class="text-xs text-gray-500"></span>
            <button onclick="copyResponse()" class="text-xs text-gray-500 hover:text-white">Sao chép</button>
          </div>
        </div>
        <pre id="responseOutput" class="flex-1 overflow-y-auto p-4 text-sm text-gray-300 bg-gray-950 leading-relaxed">// Kết quả sẽ hiển thị ở đây</pre>
      </div>
    </div>

    <!-- ── LISTENER TAB ── -->
    <div id="panel-listener" class="hidden flex-1 flex flex-col overflow-hidden">

      <!-- Toolbar -->
      <div class="shrink-0 border-b border-gray-800 bg-gray-900 px-4 py-3 flex items-center gap-3 flex-wrap">
        <select id="listenerAccount" onchange="syncAccountSelectors(this.value)" class="bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">-- Chọn tài khoản --</option>
        </select>

        <div class="flex gap-1 flex-wrap">
          <span class="text-xs text-gray-500 self-center mr-1">Lọc:</span>
          ${["message","reaction","undo","typing","group_event","friend_event","seen_messages","delivered_messages"].map((e) =>
            `<label class="flex items-center gap-1 text-xs bg-gray-800 px-2 py-1 rounded cursor-pointer hover:bg-gray-700">
              <input type="checkbox" class="evt-filter" value="${e}" checked> ${e}
            </label>`
          ).join("")}
        </div>

        <div class="flex gap-2 ml-auto">
          <button onclick="clearEvents()" class="text-xs text-gray-400 hover:text-white px-2 py-1 border border-gray-700 rounded">Xóa log</button>
          <button onclick="toggleListener()" id="listenerBtn"
            class="text-sm px-4 py-1.5 rounded font-semibold bg-emerald-700 hover:bg-emerald-600 text-white">▶ Kết nối</button>
        </div>
      </div>

      <!-- Status bar -->
      <div id="listenerStatus" class="shrink-0 px-4 py-1.5 text-xs border-b border-gray-800 text-gray-500 bg-gray-950">
        Chưa kết nối.
      </div>

      <!-- Event log -->
      <div id="eventLog" class="flex-1 overflow-y-auto p-3 space-y-1.5 font-mono text-xs bg-gray-950">
        <p class="text-gray-600">// Events sẽ hiển thị ở đây khi kết nối...</p>
      </div>
    </div>

    <!-- ── CHAT AI TAB ── -->
    <div id="panel-chat" class="hidden flex-1 flex-col overflow-hidden">
      <div class="shrink-0 border-b border-gray-800 bg-gray-900 px-4 py-2.5 flex items-center gap-3 flex-wrap">
        <select id="chatAccount" onchange="syncAccountSelectors(this.value)"
          class="bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">-- Chọn tài khoản chat --</option>
        </select>
        <span id="chatAccountName" class="text-xs text-gray-500"></span>
        <span id="chatSessionName" class="text-xs text-indigo-300"></span>
        <span id="chatMcpBadge" class="text-xs text-gray-500">AI tools: chưa chọn tài khoản</span>
        <button id="chatMcpBtn" onclick="toggleChatMcp()" class="hidden text-xs px-2 py-1 rounded bg-indigo-700 hover:bg-indigo-600 text-white font-medium">Kết nối Zalo MCP</button>
        <div class="ml-auto flex gap-2">
          <button onclick="toggleChatHistoryPanel()" class="text-xs text-gray-400 hover:text-white px-2 py-1 border border-gray-700 rounded">🗂 Chat History</button>
          <button onclick="startNewChatSession()" class="text-xs text-gray-400 hover:text-white px-2 py-1 border border-gray-700 rounded">+ Chat mới</button>
          <button onclick="openToolsPanel()" class="text-xs text-gray-400 hover:text-white px-2 py-1 border border-gray-700 rounded">🔧 Tools</button>
          <button onclick="deleteActiveChatSession()" class="text-xs text-red-300 hover:text-white px-2 py-1 border border-red-900 rounded">Xóa đoạn chat</button>
        </div>
      </div>
      <div id="agentStatus" class="agent-status">
        <span class="as-icon" id="asIcon"></span>
        <span class="as-text" id="asText"></span>
        <span class="as-dots" id="asDots"></span>
      </div>
      <div id="chatHistoryPanel" class="hidden shrink-0 border-b border-gray-800 bg-gray-900/70 px-4 py-3">
        <div id="chatSessionList" class="space-y-2 max-h-48 overflow-y-auto"></div>
      </div>
      <div id="chatMsgs" class="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-950"></div>
      <div class="shrink-0 border-t border-gray-800 bg-gray-900 p-3 flex gap-2 items-end">
        <textarea id="chatInput" rows="2"
          placeholder="Nhập tin nhắn... (Ctrl+Enter để gửi, Shift+Enter xuống dòng)"
          onkeydown="onChatKey(event)"
          class="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm resize-none focus:outline-none focus:border-indigo-500"></textarea>
        <button onclick="sendChat()" id="chatSendBtn"
          class="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded">Gửi</button>
      </div>
    </div>

    <!-- ── ACCOUNT MANAGER TAB ── -->
    <div id="panel-manage" class="hidden flex-1 flex-col overflow-hidden">
      <div class="shrink-0 border-b border-gray-800 bg-gray-900 px-4 py-3 flex items-center gap-3 flex-wrap">
        <select id="manageAccount" onchange="loadAccountManager()"
          class="bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">-- Chọn tài khoản --</option>
        </select>
        <select id="manageSource" onchange="if (manageData) renderManageOverview()"
          class="bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
          <option value="api">Nguồn: API</option>
          <option value="mcp">Nguồn: MCP</option>
        </select>
        <button onclick="syncAccountStatus()" id="manageStatusBtn"
          class="text-xs px-3 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-600">Kiểm tra trạng thái</button>
        <button onclick="syncAccountFriends()" id="manageFriendsBtn"
          class="text-xs px-3 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-600">Cập nhật bạn bè</button>
        <button onclick="syncAccountGroups()" id="manageGroupsBtn"
          class="text-xs px-3 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-600">Cập nhật nhóm</button>
        <button onclick="syncAccountAll()" id="manageAllBtn"
          class="text-xs px-3 py-1.5 rounded bg-indigo-700 hover:bg-indigo-600 text-white font-medium">Đồng bộ tất cả</button>
        <button onclick="startManageQrRelogin()"
          class="text-xs px-3 py-1.5 rounded border border-sky-700 text-sky-300 hover:text-white hover:border-sky-500">Quét QR lại</button>
        <button onclick="openManageProxyPanel()"
          class="text-xs px-3 py-1.5 rounded border border-violet-700 text-violet-300 hover:text-white hover:border-violet-500">Đổi proxy</button>
        <button onclick="openManageProxyPanel(true)"
          class="text-xs px-3 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">Thêm proxy</button>
        <button onclick="toggleManagedBot()" id="manageBotBtn"
          class="text-xs px-3 py-1.5 rounded border border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500">Bật bot</button>
        <select id="manageExportFormat"
          class="ml-auto bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500">
          <option value="csv">Xuất CSV</option>
          <option value="json">Xuất JSON</option>
        </select>
        <button onclick="exportManageData('friends')"
          class="text-xs px-3 py-1.5 rounded border border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500">Xuất bạn bè</button>
        <button onclick="exportManageData('groups')"
          class="text-xs px-3 py-1.5 rounded border border-amber-700 text-amber-300 hover:text-white hover:border-amber-500">Xuất nhóm</button>
      </div>
      <div id="manageStatusBar" class="shrink-0 px-4 py-2 text-xs border-b border-gray-800 text-gray-500 bg-gray-950">
        Chọn tài khoản để xem trạng thái và dữ liệu đồng bộ.
      </div>
      <div class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-950">
        <div class="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div class="px-4 py-3 border-b border-gray-800 flex items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-semibold text-white">Tổng quan tài khoản</h3>
              <p class="text-xs text-gray-500">Hiển thị số lượng bạn bè, group, kết nối MCP và tình trạng account.</p>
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
              <p id="manageProxyHint" class="text-xs text-gray-500">Chọn account rồi áp dụng proxy hoặc lưu proxy mới.</p>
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

    <!-- ── PHASE 1 TAB ── -->
    <div id="panel-phase1" class="hidden flex-1 flex-col overflow-hidden">
      <div class="shrink-0 border-b border-gray-800 bg-gray-900 px-4 py-2.5 flex items-center gap-3 flex-wrap">
        <div class="flex gap-1 flex-wrap">
          <button id="phase1-sub-dashboard" onclick="switchPhase1View('dashboard')" class="phase1-subtab active">Dashboard</button>
          <button id="phase1-sub-accounts" onclick="switchPhase1View('accounts')" class="phase1-subtab">Accounts</button>
          <button id="phase1-sub-leads" onclick="switchPhase1View('leads')" class="phase1-subtab">Leads</button>
          <button id="phase1-sub-groups" onclick="switchPhase1View('groups')" class="phase1-subtab">Groups</button>
          <button id="phase1-sub-queue" onclick="switchPhase1View('queue')" class="phase1-subtab">Queue</button>
          <button id="phase1-sub-crm" onclick="switchPhase1View('crm')" class="phase1-subtab">CRM Sync</button>
        </div>
        <div class="ml-auto flex items-center gap-2">
          <button onclick="refreshPhase1All()" class="phase1-btn secondary">Refresh</button>
          <select id="phase1AutoRefresh" onchange="setPhase1AutoRefresh()" class="phase1-field w-auto py-1.5">
            <option value="0">Auto refresh: off</option>
            <option value="10000">10s</option>
            <option value="30000">30s</option>
          </select>
          <button onclick="openPhase1Notifications()" class="phase1-btn secondary">Notifications</button>
        </div>
      </div>
      <div id="phase1StatusBar" class="shrink-0 px-4 py-2 text-xs border-b border-gray-800 text-gray-500 bg-gray-950">
        Phase 1 chưa tải dữ liệu.
      </div>
      <div class="flex-1 overflow-y-auto bg-gray-950 p-4">
        <section id="phase1-view-dashboard" class="phase1-view space-y-4">
          <div id="phase1DashboardCards" class="grid gap-3 md:grid-cols-2 xl:grid-cols-4"></div>
          <div class="grid gap-4 xl:grid-cols-2">
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <div>
                  <h3 class="text-sm font-semibold text-white">Queue Status</h3>
                  <p class="text-xs text-gray-500">Theo queued, approved, running, success, failed, blocked.</p>
                </div>
              </div>
              <div id="phase1QueueStatusBoard" class="phase1-card-bd grid gap-2 sm:grid-cols-3"></div>
            </div>
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <div>
                  <h3 class="text-sm font-semibold text-white">Stage Funnel</h3>
                  <p class="text-xs text-gray-500">new lead tới repeat/lost.</p>
                </div>
              </div>
              <div id="phase1FunnelBoard" class="phase1-card-bd grid gap-2 sm:grid-cols-2"></div>
            </div>
          </div>
          <div class="phase1-card">
            <div class="phase1-card-hd">
              <h3 class="text-sm font-semibold text-white">Notifications mới</h3>
              <button onclick="switchPhase1View('crm')" class="phase1-btn secondary ml-auto">Mở list</button>
            </div>
            <div id="phase1DashboardNotifications" class="max-h-80 overflow-auto"></div>
          </div>
        </section>

        <section id="phase1-view-accounts" class="phase1-view hidden space-y-4">
          <div class="phase1-card">
            <div class="phase1-card-hd">
              <h3 class="text-sm font-semibold text-white">Accounts</h3>
              <button onclick="refreshPhase1Accounts()" class="phase1-btn secondary ml-auto">Refresh</button>
            </div>
            <div class="overflow-auto max-h-[34rem]">
              <table class="phase1-table">
                <thead>
                  <tr>
                    <th>Account</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Daily limit</th>
                    <th>Risk flags</th>
                    <th>Owner</th>
                    <th>Shortcut</th>
                  </tr>
                </thead>
                <tbody id="phase1AccountsTbody"></tbody>
              </table>
            </div>
          </div>

          <div class="grid gap-4 xl:grid-cols-2">
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <h3 class="text-sm font-semibold text-white">Tạo profile set</h3>
              </div>
              <div class="phase1-card-bd grid gap-3 md:grid-cols-2">
                <div>
                  <label class="phase1-label">Campaign</label>
                  <input id="phase1ProfileCampaign" class="phase1-field" placeholder="campaign_id" />
                </div>
                <div>
                  <label class="phase1-label">Target segment</label>
                  <input id="phase1ProfileSegment" class="phase1-field" placeholder="segment" />
                </div>
                <div>
                  <label class="phase1-label">Display name</label>
                  <input id="phase1ProfileName" class="phase1-field" placeholder="Tên hiển thị" />
                </div>
                <div>
                  <label class="phase1-label">Avatar path</label>
                  <input id="phase1ProfileAvatar" class="phase1-field mono" placeholder="./assets/avatar.png" />
                </div>
                <div>
                  <label class="phase1-label">Opening script/template</label>
                  <input id="phase1ProfileScript" class="phase1-field" placeholder="template_id" />
                </div>
                <div>
                  <label class="phase1-label">Bio</label>
                  <input id="phase1ProfileBio" class="phase1-field" placeholder="Bio ngắn" />
                </div>
                <div class="md:col-span-2 flex items-center gap-2">
                  <button onclick="createPhase1ProfileSet()" class="phase1-btn">Tạo profile set</button>
                  <span id="phase1ProfileResult" class="text-xs text-gray-500"></span>
                </div>
              </div>
            </div>

            <div class="phase1-card">
              <div class="phase1-card-hd">
                <h3 class="text-sm font-semibold text-white">Apply profile set</h3>
              </div>
              <div class="phase1-card-bd space-y-3">
                <div>
                  <label class="phase1-label">Account</label>
                  <select id="phase1ApplyAccount" class="phase1-field"></select>
                </div>
                <div>
                  <label class="phase1-label">Profile set</label>
                  <select id="phase1ProfileSetSelect" class="phase1-field"></select>
                </div>
                <button onclick="applyPhase1ProfileSet()" class="phase1-btn">Queue update_profile</button>
                <div id="phase1ProfileSetsList" class="text-xs text-gray-500 space-y-2"></div>
              </div>
            </div>
          </div>
        </section>

        <section id="phase1-view-leads" class="phase1-view hidden space-y-4">
          <div class="grid gap-4 xl:grid-cols-[minmax(360px,0.75fr)_minmax(0,1.25fr)]">
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <h3 class="text-sm font-semibold text-white">Import số điện thoại</h3>
              </div>
              <div class="phase1-card-bd space-y-3">
                <textarea id="phase1PhonesText" rows="9" class="phase1-field resize-y mono" placeholder="0901234567&#10;0912345678"></textarea>
                <div class="grid gap-3 md:grid-cols-3">
                  <div>
                    <label class="phase1-label">Account chạy resolve</label>
                    <select id="phase1LeadAccount" class="phase1-field"></select>
                  </div>
                  <div>
                    <label class="phase1-label">source_id</label>
                    <input id="phase1PhoneSource" class="phase1-field" placeholder="source_phone_may" />
                  </div>
                  <div>
                    <label class="phase1-label">campaign_id</label>
                    <input id="phase1PhoneCampaign" class="phase1-field" placeholder="campaign_may" />
                  </div>
                  <div>
                    <label class="phase1-label">segment</label>
                    <input id="phase1PhoneSegment" class="phase1-field" placeholder="mẹ bỉm" />
                  </div>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  <button onclick="importPhase1Phones()" class="phase1-btn">Import</button>
                  <button onclick="queuePhase1PhoneResolve()" class="phase1-btn secondary">Queue resolve</button>
                  <button onclick="convertPhase1Phones()" class="phase1-btn secondary">Convert SĐT → Zalo</button>
                  <label class="text-xs text-gray-400 flex items-center gap-2 px-2 py-1 rounded border border-gray-800">
                    <input id="phase1ResolveRunNow" type="checkbox" class="accent-indigo-500" /> Run now
                  </label>
                  <span id="phase1PhoneResult" class="text-xs text-gray-500"></span>
                </div>
              </div>
            </div>

            <div class="phase1-card">
              <div class="phase1-card-hd flex-wrap">
                <h3 class="text-sm font-semibold text-white">Phone leads</h3>
                <select id="phase1LeadResolvedFilter" onchange="renderPhase1Leads()" class="phase1-field w-auto ml-auto py-1.5">
                  <option value="all">Tất cả</option>
                  <option value="unresolved">Unresolved</option>
                  <option value="resolved">Resolved</option>
                </select>
                <select id="phase1LeadStageFilter" onchange="renderPhase1Leads()" class="phase1-field w-auto py-1.5"></select>
                <input id="phase1LeadSourceFilter" oninput="renderPhase1Leads()" class="phase1-field w-44 py-1.5" placeholder="source filter" />
                <button onclick="exportPhase1LeadsCsv()" class="phase1-btn secondary">CSV</button>
              </div>
              <div class="overflow-auto max-h-[34rem]">
                <table class="phase1-table">
                  <thead>
                    <tr>
                      <th>Phone</th>
                      <th>Zalo UID</th>
                      <th>Name</th>
                      <th>Friend</th>
                      <th>Segment</th>
                      <th>Stage</th>
                      <th>Source</th>
                      <th>Updated</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody id="phase1LeadsTbody"></tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <section id="phase1-view-groups" class="phase1-view hidden space-y-4">
          <div id="phase1GroupProgress" class="grid gap-3 md:grid-cols-3"></div>
          <div class="grid gap-4 xl:grid-cols-[minmax(360px,0.75fr)_minmax(0,1.25fr)]">
            <div class="space-y-4">
              <div class="phase1-card">
                <div class="phase1-card-hd">
                  <h3 class="text-sm font-semibold text-white">Import link nhóm</h3>
                </div>
                <div class="phase1-card-bd space-y-3">
                  <textarea id="phase1GroupLinksText" rows="7" class="phase1-field resize-y mono" placeholder="https://zalo.me/g/xxxxxx"></textarea>
                  <div class="grid gap-3 md:grid-cols-2">
                    <div>
                      <label class="phase1-label">Account inspect/scan</label>
                      <select id="phase1GroupAccount" class="phase1-field"></select>
                    </div>
                    <div>
                      <label class="phase1-label">Keywords/ngách</label>
                      <input id="phase1GroupKeywords" class="phase1-field" placeholder="mẹ bỉm, dinh dưỡng" />
                    </div>
                    <div>
                      <label class="phase1-label">source_id</label>
                      <input id="phase1GroupSource" class="phase1-field" placeholder="source_group_may" />
                    </div>
                    <div>
                      <label class="phase1-label">Pain signal</label>
                      <input id="phase1GroupPainText" class="phase1-field" placeholder="đau họng, bé biếng ăn" />
                    </div>
                    <div>
                      <label class="phase1-label">campaign_id</label>
                      <input id="phase1GroupCampaign" class="phase1-field" placeholder="campaign_may" />
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <button onclick="importPhase1Groups()" class="phase1-btn">Import group links</button>
                    <button onclick="queuePhase1GroupInspect()" class="phase1-btn secondary">Queue inspect</button>
                    <button onclick="convertPhase1GroupLinksToMembers()" class="phase1-btn secondary">Convert link → member CSV</button>
                    <label class="text-xs text-gray-400 flex items-center gap-2 px-2 py-1 rounded border border-gray-800">
                      <input id="phase1InspectRunNow" type="checkbox" class="accent-indigo-500" /> Run now
                    </label>
                    <label class="text-xs text-gray-400 flex items-center gap-2 px-2 py-1 rounded border border-gray-800">
                      <input id="phase1GroupJoinBeforeScan" type="checkbox" class="accent-indigo-500" /> Join before scan
                    </label>
                    <input id="phase1GroupMaxMembers" type="number" class="phase1-field w-32 py-1.5" value="1000" min="1" placeholder="max members" />
                  </div>
                  <div id="phase1GroupResult" class="text-xs text-gray-500"></div>
                </div>
              </div>

              <div class="phase1-card">
                <div class="phase1-card-hd">
                  <h3 class="text-sm font-semibold text-white">Score group</h3>
                </div>
                <div class="phase1-card-bd space-y-3">
                  <input id="phase1ScoreGroupId" class="phase1-field mono" placeholder="group id hoặc group link" />
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="phase1-label">Activity</label>
                      <input id="phase1ScoreActivity" type="number" class="phase1-field" value="0" />
                    </div>
                    <div>
                      <label class="phase1-label">Leader fit</label>
                      <input id="phase1ScoreLeader" type="number" class="phase1-field" value="0" />
                    </div>
                    <div>
                      <label class="phase1-label">Pain signal</label>
                      <input id="phase1ScorePain" type="number" class="phase1-field" value="0" />
                    </div>
                    <div>
                      <label class="phase1-label">Duplicate penalty</label>
                      <input id="phase1ScoreDuplicate" type="number" class="phase1-field" value="0" />
                    </div>
                  </div>
                  <input id="phase1RecommendedAction" class="phase1-field" placeholder="recommended action" />
                  <button onclick="scorePhase1Group()" class="phase1-btn">Score group</button>
                </div>
              </div>

              <div class="phase1-card">
                <div class="phase1-card-hd">
                  <h3 class="text-sm font-semibold text-white">Batch friend requests</h3>
                </div>
                <div class="phase1-card-bd space-y-3">
                  <div class="grid gap-3 md:grid-cols-2">
                    <div>
                      <label class="phase1-label">Account send</label>
                      <select id="phase1FriendAccount" class="phase1-field"></select>
                    </div>
                    <div>
                      <label class="phase1-label">group_id da scan</label>
                      <input id="phase1FriendGroupId" class="phase1-field mono" placeholder="4213078906177653637" />
                    </div>
                    <div>
                      <label class="phase1-label">limit</label>
                      <input id="phase1FriendLimit" type="number" min="1" class="phase1-field" value="5" />
                    </div>
                    <div>
                      <label class="phase1-label">delay_ms</label>
                      <input id="phase1FriendDelay" type="number" min="30000" class="phase1-field" value="60000" />
                    </div>
                    <div>
                      <label class="phase1-label">jitter_ms</label>
                      <input id="phase1FriendJitter" type="number" min="0" class="phase1-field" value="15000" />
                    </div>
                    <div>
                      <label class="phase1-label">campaign_id</label>
                      <input id="phase1FriendCampaign" class="phase1-field" placeholder="friend_campaign_may" />
                    </div>
                  </div>
                  <div>
                    <label class="phase1-label">UID list (neu khong dung group_id)</label>
                    <textarea id="phase1FriendUids" rows="5" class="phase1-field resize-y mono" placeholder="1234567890&#10;2345678901"></textarea>
                  </div>
                  <div>
                    <label class="phase1-label">Loi nhan ket ban</label>
                    <textarea id="phase1FriendMessage" rows="3" class="phase1-field resize-y" placeholder="Xin chao, minh muon ket ban voi ban.">Xin chao, minh muon ket ban voi ban.</textarea>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <button onclick="dryRunPhase1FriendBatch()" class="phase1-btn secondary">Dry run</button>
                    <button onclick="runPhase1FriendBatch()" class="phase1-btn">Run batch</button>
                  </div>
                  <div id="phase1FriendResult" class="text-xs text-gray-500 whitespace-pre-wrap"></div>
                </div>
              </div>

              <div class="phase1-card">
                <div class="phase1-card-hd">
                  <h3 class="text-sm font-semibold text-white">Batch direct messages</h3>
                </div>
                <div class="phase1-card-bd space-y-3">
                  <div class="grid gap-3 md:grid-cols-2">
                    <div>
                      <label class="phase1-label">Account send</label>
                      <select id="phase1MessageAccount" class="phase1-field"></select>
                    </div>
                    <div>
                      <label class="phase1-label">group_id da scan</label>
                      <input id="phase1MessageGroupId" class="phase1-field mono" placeholder="4213078906177653637" />
                    </div>
                    <div>
                      <label class="phase1-label">limit</label>
                      <input id="phase1MessageLimit" type="number" min="1" class="phase1-field" value="5" />
                    </div>
                    <div>
                      <label class="phase1-label">delay_ms</label>
                      <input id="phase1MessageDelay" type="number" min="10000" class="phase1-field" value="15000" />
                    </div>
                    <div>
                      <label class="phase1-label">jitter_ms</label>
                      <input id="phase1MessageJitter" type="number" min="0" class="phase1-field" value="5000" />
                    </div>
                    <div>
                      <label class="phase1-label">campaign_id</label>
                      <input id="phase1MessageCampaign" class="phase1-field" placeholder="message_campaign_may" />
                    </div>
                  </div>
                  <div>
                    <label class="phase1-label">UID list (neu khong dung group_id)</label>
                    <textarea id="phase1MessageUids" rows="5" class="phase1-field resize-y mono" placeholder="1234567890&#10;2345678901"></textarea>
                  </div>
                  <div>
                    <label class="phase1-label">Noi dung tin nhan</label>
                    <textarea id="phase1MessageText" rows="4" class="phase1-field resize-y" placeholder="Xin chao, minh gui ban thong tin san pham."></textarea>
                  </div>
                  <div>
                    <label class="phase1-label">Anh dinh kem (server-local path, moi dong 1 file)</label>
                    <textarea id="phase1MessageAttachmentPaths" rows="3" class="phase1-field resize-y mono" placeholder="E:\\Huy\\images\\san-pham.jpg&#10;./test/a.png"></textarea>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <button onclick="dryRunPhase1MessageBatch()" class="phase1-btn secondary">Dry run</button>
                    <button onclick="runPhase1MessageBatch()" class="phase1-btn">Run batch</button>
                  </div>
                  <div id="phase1MessageResult" class="text-xs text-gray-500 whitespace-pre-wrap"></div>
                </div>
              </div>
            </div>

            <div class="phase1-card">
              <div class="phase1-card-hd flex-wrap">
                <h3 class="text-sm font-semibold text-white">Group candidates</h3>
                <select id="phase1GroupStatusFilter" onchange="renderPhase1Groups()" class="phase1-field w-auto ml-auto py-1.5">
                  <option value="all">Tất cả</option>
                  <option value="new">new</option>
                  <option value="inspected">inspected</option>
                  <option value="priority">priority</option>
                  <option value="joined">joined</option>
                  <option value="rejected">rejected</option>
                  <option value="error">error</option>
                </select>
                <button onclick="exportPhase1GroupsCsv()" class="phase1-btn secondary">CSV</button>
              </div>
              <div class="overflow-auto max-h-[42rem]">
                <table class="phase1-table">
                  <thead>
                    <tr>
                      <th>Link</th>
                      <th>Group ID</th>
                      <th>Name</th>
                      <th>Members</th>
                      <th>Score</th>
                      <th>Status</th>
                      <th>Recommended</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody id="phase1GroupsTbody"></tbody>
                </table>
              </div>
            </div>

            <div class="phase1-card">
              <div class="phase1-card-hd flex-wrap">
                <h3 class="text-sm font-semibold text-white">Group members</h3>
                <input id="phase1MemberGroupFilter" oninput="renderPhase1GroupMembers()" class="phase1-field w-64 py-1.5 ml-auto mono" placeholder="lọc group_id" />
                <input id="phase1GenderLimit" type="number" min="1" class="phase1-field w-28 py-1.5" value="200" />
                <button onclick="dryRunPhase1GroupMemberGender()" class="phase1-btn secondary">Dry gender</button>
                <button onclick="enrichPhase1GroupMemberGender()" class="phase1-btn secondary">Enrich gender</button>
                <button onclick="refreshPhase1GroupMembers()" class="phase1-btn secondary">Refresh</button>
                <button onclick="exportPhase1GroupMembersCsv()" class="phase1-btn secondary">CSV</button>
                <button onclick="savePhase1GroupMembersCsv()" class="phase1-btn secondary">Save server CSV</button>
              </div>
              <div id="phase1MembersResult" class="px-4 py-2 text-xs text-gray-500 border-b border-gray-800"></div>
              <div class="overflow-auto max-h-[28rem]">
                <table class="phase1-table">
                  <thead>
                    <tr>
                      <th>Group ID</th>
                      <th>Zalo UID</th>
                      <th>Name</th>
                      <th>Gender</th>
                      <th>Stage</th>
                      <th>Source</th>
                      <th>Updated</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody id="phase1MembersTbody"></tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <section id="phase1-view-queue" class="phase1-view hidden space-y-4">
          <div class="phase1-card">
            <div class="phase1-card-hd">
              <div>
                <h3 class="text-sm font-semibold text-white">Friend request queue</h3>
                <p class="text-xs text-gray-500">Theo doi hang cho ket ban, gioi han/ngay va so loi moi da gui hom nay.</p>
              </div>
              <button onclick="refreshPhase1FriendStats()" class="phase1-btn secondary ml-auto">Refresh</button>
            </div>
            <div id="phase1FriendQueueStats" class="phase1-card-bd grid gap-3 md:grid-cols-2 xl:grid-cols-4"></div>
          </div>

          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <div>
                <h3 class="text-sm font-semibold text-white">Message Campaign Queue</h3>
                <p class="text-xs text-gray-500">Chia UID cho nhieu account, chong gui trung theo campaign + template/noi dung.</p>
              </div>
              <button onclick="refreshPhase1MessageCampaignStats()" class="phase1-btn secondary ml-auto">Refresh stats</button>
            </div>
            <div class="phase1-card-bd space-y-3">
              <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                <div>
                  <label class="phase1-label">campaign_id</label>
                  <input id="phase1CampaignId" class="phase1-field" placeholder="message_campaign_may" />
                </div>
                <div>
                  <label class="phase1-label">template_id</label>
                  <input id="phase1CampaignTemplate" class="phase1-field" placeholder="intro_v1" />
                </div>
                <div>
                  <label class="phase1-label">group_id da scan</label>
                  <input id="phase1CampaignGroupId" class="phase1-field mono" placeholder="4213078906177653637" />
                </div>
                <div>
                  <label class="phase1-label">limit tong</label>
                  <input id="phase1CampaignLimit" type="number" min="1" class="phase1-field" value="100" />
                </div>
                <div>
                  <label class="phase1-label">limit/account</label>
                  <input id="phase1CampaignPerAccount" type="number" min="1" class="phase1-field" value="20" />
                </div>
                <div>
                  <label class="phase1-label">delay_ms</label>
                  <input id="phase1CampaignDelay" type="number" min="10000" class="phase1-field" value="15000" />
                </div>
                <div>
                  <label class="phase1-label">jitter_ms</label>
                  <input id="phase1CampaignJitter" type="number" min="0" class="phase1-field" value="5000" />
                </div>
                <div>
                  <label class="phase1-label">run count</label>
                  <input id="phase1CampaignRunCount" type="number" min="1" class="phase1-field" value="1" />
                </div>
              </div>
              <div class="grid gap-3 xl:grid-cols-2">
                <div>
                  <label class="phase1-label">Account IDs gui (bo trong = tat ca account active)</label>
                  <textarea id="phase1CampaignAccountIds" rows="4" class="phase1-field resize-y mono" placeholder="638758290572055343&#10;..."></textarea>
                </div>
                <div>
                  <label class="phase1-label">UID list (neu khong dung group_id)</label>
                  <textarea id="phase1CampaignUids" rows="4" class="phase1-field resize-y mono" placeholder="1234567890&#10;2345678901"></textarea>
                </div>
              </div>
              <div>
                <label class="phase1-label">Noi dung tin nhan</label>
                <textarea id="phase1CampaignMessage" rows="4" class="phase1-field resize-y" placeholder="Xin chao {{salutation}} {{first_name}}, minh gui {{salutation}} thong tin san pham."></textarea>
                <div class="mt-1 text-xs text-gray-500 mono">{{salutation}} {{gender}} {{gender_code}} {{name}} {{first_name}} {{zalo_uid}}</div>
              </div>
              <div>
                <label class="phase1-label">Anh dinh kem (server-local path, moi dong 1 file)</label>
                <textarea id="phase1CampaignAttachmentPaths" rows="3" class="phase1-field resize-y mono" placeholder="E:\\Huy\\images\\san-pham.jpg&#10;./test/a.png"></textarea>
              </div>
              <label class="text-xs text-gray-400 flex items-center gap-2">
                <input id="phase1CampaignAutoApprove" type="checkbox" class="accent-indigo-500" checked /> auto approve queue de co the Run next
              </label>
              <div class="flex flex-wrap items-center gap-2">
                <button onclick="dryRunPhase1MessageCampaign()" class="phase1-btn secondary">Dry run campaign</button>
                <button onclick="createPhase1MessageCampaign()" class="phase1-btn">Create queue</button>
                <button onclick="approvePhase1MessageCampaign()" class="phase1-btn secondary">Approve queued</button>
                <button onclick="runPhase1MessageCampaignNext()" class="phase1-btn">Run next campaign</button>
                <button onclick="runPhase1MessageCampaignNextForAccount()" class="phase1-btn secondary">Run next account</button>
              </div>
              <div id="phase1CampaignResult" class="text-xs text-gray-500 whitespace-pre-wrap"></div>
              <div id="phase1CampaignStats" class="grid gap-3 md:grid-cols-2 xl:grid-cols-4"></div>
            </div>
          </div>

          <div class="phase1-card">
            <div class="phase1-card-hd flex-wrap">
              <h3 class="text-sm font-semibold text-white">Action Queue</h3>
              <input id="phase1QueueCampaignFilter" oninput="renderPhase1Queue()" class="phase1-field w-56 py-1.5 ml-auto" placeholder="Campaign: all" />
              <select id="phase1QueueStatusFilter" onchange="renderPhase1Queue()" class="phase1-field w-auto ml-auto py-1.5">
                <option value="all">Status: all</option>
                <option value="queued">queued</option>
                <option value="approved">approved</option>
                <option value="running">running</option>
                <option value="success">success</option>
                <option value="failed">failed</option>
                <option value="blocked">blocked</option>
                <option value="skipped">skipped</option>
              </select>
              <select id="phase1QueueTypeFilter" onchange="renderPhase1Queue()" class="phase1-field w-auto py-1.5"></select>
              <select id="phase1QueueAccountFilter" onchange="renderPhase1Queue()" class="phase1-field w-auto py-1.5"></select>
              <button onclick="runPhase1Next()" class="phase1-btn">Run next</button>
              <button onclick="runPhase1NextForAccount()" class="phase1-btn secondary">Run next theo account</button>
            </div>
            <div class="overflow-auto max-h-[34rem]">
              <table class="phase1-table">
                <thead>
                  <tr>
                    <th>Action ID</th>
                    <th>Type</th>
                    <th>Campaign</th>
                    <th>Account</th>
                    <th>Target</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Updated</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody id="phase1QueueTbody"></tbody>
              </table>
            </div>
          </div>

          <div class="phase1-card">
            <div class="phase1-card-hd">
              <h3 class="text-sm font-semibold text-white">Tạo queue action</h3>
            </div>
            <div class="phase1-card-bd grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <div>
                <label class="phase1-label">Type</label>
                <select id="phase1NewActionType" class="phase1-field"></select>
              </div>
              <div>
                <label class="phase1-label">Account</label>
                <select id="phase1NewActionAccount" class="phase1-field"></select>
              </div>
              <div>
                <label class="phase1-label">Target type</label>
                <select id="phase1NewActionTargetType" class="phase1-field"></select>
              </div>
              <div>
                <label class="phase1-label">Target id</label>
                <input id="phase1NewActionTargetId" class="phase1-field mono" placeholder="uid/group/phone" />
              </div>
              <div>
                <label class="phase1-label">Campaign</label>
                <input id="phase1NewActionCampaign" class="phase1-field" placeholder="campaign_id" />
              </div>
              <div>
                <label class="phase1-label">Template</label>
                <input id="phase1NewActionTemplate" class="phase1-field" placeholder="template_id" />
              </div>
              <div class="md:col-span-2 xl:col-span-4">
                <label class="phase1-label">Payload JSON</label>
                <textarea id="phase1NewActionPayload" rows="5" class="phase1-field resize-y mono" placeholder='{"message":"Xin chào"}'></textarea>
              </div>
              <div class="md:col-span-2 xl:col-span-4 flex items-center gap-2">
                <button onclick="createPhase1Action()" class="phase1-btn">Tạo action queued</button>
                <span id="phase1ActionResult" class="text-xs text-gray-500"></span>
              </div>
            </div>
          </div>
        </section>

        <section id="phase1-view-crm" class="phase1-view hidden space-y-4">
          <div class="grid gap-4 xl:grid-cols-2">
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <h3 class="text-sm font-semibold text-white">ZaloCRM env</h3>
                <button onclick="refreshPhase1CrmConfig()" class="phase1-btn secondary ml-auto">Refresh</button>
              </div>
              <div class="phase1-card-bd">
                <dl id="phase1CrmEnv" class="phase1-kv"></dl>
              </div>
            </div>
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <h3 class="text-sm font-semibold text-white">Update stage khách</h3>
              </div>
              <div class="phase1-card-bd space-y-3">
                <div class="grid gap-3 md:grid-cols-2">
                  <div>
                    <label class="phase1-label">Phone hoặc Zalo UID</label>
                    <input id="phase1StageCustomerId" class="phase1-field mono" placeholder="84901234567 hoặc uid" />
                  </div>
                  <div>
                    <label class="phase1-label">Stage</label>
                    <select id="phase1StageSelect" class="phase1-field"></select>
                  </div>
                  <div>
                    <label class="phase1-label">Reason</label>
                    <input id="phase1StageReason" class="phase1-field" placeholder="ghi chú" />
                  </div>
                  <div>
                    <label class="phase1-label">Operator</label>
                    <input id="phase1StageOperator" class="phase1-field" placeholder="tên người thao tác" />
                  </div>
                </div>
                <label class="text-xs text-gray-400 flex items-center gap-2">
                  <input id="phase1StageStrict" type="checkbox" class="accent-indigo-500" /> strict=true nếu không match khách
                </label>
                <button onclick="updatePhase1CustomerStage()" class="phase1-btn">Update stage</button>
                <div id="phase1StageResult" class="text-xs text-gray-500"></div>
              </div>
            </div>
          </div>

          <div class="grid gap-4 xl:grid-cols-2">
            <div class="phase1-card">
              <div class="phase1-card-hd flex-wrap">
                <h3 class="text-sm font-semibold text-white">Notifications</h3>
                <button onclick="refreshPhase1Notifications()" class="phase1-btn secondary ml-auto">Refresh</button>
                <button onclick="sendPhase1TestNotification()" class="phase1-btn secondary">Test notification</button>
              </div>
              <div id="phase1NotificationsList" class="max-h-[36rem] overflow-auto"></div>
            </div>
            <div class="phase1-card">
              <div class="phase1-card-hd">
                <h3 class="text-sm font-semibold text-white">Manual event/sync</h3>
              </div>
              <div class="phase1-card-bd space-y-3">
                <div class="grid gap-3 md:grid-cols-2">
                  <div>
                    <label class="phase1-label">event_id để sync</label>
                    <input id="phase1SyncEventId" class="phase1-field mono" placeholder="evt_xxx" />
                  </div>
                  <div>
                    <label class="phase1-label">account_id</label>
                    <input id="phase1SyncAccountId" class="phase1-field mono" placeholder="bot1" />
                  </div>
                </div>
                <button onclick="syncPhase1EventToCrm()" class="phase1-btn">Sync event sang ZaloCRM</button>
                <div>
                  <label class="phase1-label">Webhook event JSON</label>
                  <textarea id="phase1WebhookJson" rows="8" class="phase1-field resize-y mono" placeholder='{"account_id":"bot1","thread_id":"uid","thread_type":"user","direction":"inbound","message_text":"Xin chào"}'></textarea>
                </div>
                <button onclick="savePhase1WebhookEvent()" class="phase1-btn secondary">Save/sync to Phase1</button>
                <pre id="phase1CrmResult" class="text-xs text-cyan-300 bg-gray-950 border border-gray-800 rounded p-3 overflow-auto max-h-72"></pre>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>

    <!-- ── MCP TAB ── -->
    <div id="panel-mcp" class="hidden flex-1 flex-col overflow-hidden">
      <div class="shrink-0 border-b border-gray-800 bg-gray-900 px-4 py-2.5 flex items-center gap-3">
        <span class="text-sm font-semibold text-gray-300">🔌 MCP Sessions</span>
        <span class="text-xs text-gray-500">Tách riêng Zalo MCP theo account và PayOS MCP global</span>
        <button onclick="refreshMcpTab()" class="ml-auto text-xs text-gray-400 hover:text-white px-2 py-1 border border-gray-700 rounded">↻ Làm mới</button>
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
            <span class="text-xs text-gray-500">Một kết nối dùng chung cho toàn server</span>
          </div>
          <div id="mcpPayosSessionList" class="space-y-3"></div>
        </section>
      </div>
    </div>

    <!-- ── DATA TAB ── -->
    <div id="panel-data" class="hidden flex-1 overflow-hidden">
      <div class="w-[360px] shrink-0 border-r border-gray-800 bg-gray-900 flex flex-col">
        <div class="px-4 py-3 border-b border-gray-800 flex items-center gap-2">
          <span class="text-sm font-semibold text-gray-300">Dataset đã lưu</span>
          <button onclick="refreshDataTab()" class="ml-auto text-xs text-gray-400 hover:text-white px-2 py-1 border border-gray-700 rounded">↻ Làm mới</button>
        </div>
        <div class="px-3 py-3 border-b border-gray-800 grid grid-cols-2 gap-2">
          <button onclick="loadPhase1DataSet('phoneLeads')" class="text-xs px-2 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">phoneLeads</button>
          <button onclick="loadPhase1DataSet('groupCandidates')" class="text-xs px-2 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">groups</button>
          <button onclick="loadPhase1DataSet('groupMembers')" class="text-xs px-2 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">members</button>
          <button onclick="loadPhase1DataSet('actionQueue')" class="text-xs px-2 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">queue</button>
          <button onclick="loadPhase1DataSet('conversationEvents')" class="text-xs px-2 py-1.5 rounded border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500">events</button>
        </div>
        <div id="dataList" class="flex-1 overflow-y-auto p-3 space-y-2">
          <p class="text-xs text-gray-500">Chưa có dataset nào.</p>
        </div>
      </div>
      <div class="flex-1 flex flex-col min-w-0">
        <div class="px-4 py-3 border-b border-gray-800 bg-gray-900 flex items-center gap-3">
          <div>
            <div id="dataTitle" class="text-sm font-semibold text-white">Chưa chọn dataset</div>
            <div id="dataMeta" class="text-xs text-gray-500 mt-1">Xuất CSV từ chat sẽ xuất hiện ở đây.</div>
          </div>
          <div class="ml-auto flex gap-2">
            <button onclick="downloadActiveDatasetCsv()" id="dataExportBtn" class="hidden text-xs px-3 py-1.5 rounded border border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500">Xuất CSV</button>
            <button onclick="deleteActiveDataset()" id="dataDeleteBtn" class="hidden text-xs px-3 py-1.5 rounded border border-red-900 text-red-300 hover:text-white hover:border-red-700">Xóa</button>
          </div>
        </div>
        <div id="dataPreviewWrap" class="flex-1 overflow-auto bg-gray-950 p-4">
          <div class="text-sm text-gray-500">Chọn dataset để xem preview.</div>
        </div>
      </div>
    </div>

    <!-- ── HISTORY TAB ── -->
    <div id="panel-history" class="hidden flex-1 overflow-y-auto p-4">
      <div id="historyList" class="space-y-2">
        <p class="text-xs text-gray-500">Chưa có lịch sử.</p>
      </div>
    </div>

  </main>
</div>

<div id="phase1JsonDrawer" class="phase1-drawer">
  <div class="px-4 py-3 border-b border-gray-800 flex items-center gap-3">
    <div class="min-w-0">
      <div id="phase1DrawerTitle" class="text-sm font-semibold text-white truncate">Raw JSON</div>
      <div id="phase1DrawerMeta" class="text-xs text-gray-500 mt-1 truncate"></div>
    </div>
    <button onclick="closePhase1Drawer()" class="phase1-btn secondary ml-auto">Đóng</button>
  </div>
  <pre id="phase1DrawerBody" class="flex-1 overflow-auto p-4 text-xs text-cyan-300 mono"></pre>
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
      <button onclick="switchLoginTab('qr')"     id="ltab-qr"     class="px-4 py-2 text-sm text-gray-400 hover:text-white">QR Code</button>
    </div>

    <!-- Cookie login -->
    <div id="lpanel-cookie" class="p-5 space-y-3">
      <div>
        <label class="text-xs text-gray-400 block mb-1">Account ID <span class="text-gray-500">(vd: bot1)</span></label>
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
          <input id="li-userAgent" type="text" placeholder="User Agent"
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
      <div>
        <label class="text-xs text-gray-400 block mb-1">Proxy <span class="text-gray-500">(tùy chọn)</span></label>
        <select id="li-qr-proxy" onchange="onQRProxyChange()"
          class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">Không dùng proxy</option>
        </select>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <button onclick="startQRLogin()" id="qrBtn"
          class="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded py-2 text-sm font-semibold">Lấy QR Code</button>
        <button onclick="reloadQRLogin()" id="qrReloadBtn" disabled
          class="bg-gray-700 hover:bg-gray-600 disabled:opacity-50 rounded py-2 text-sm font-semibold">Reload QR Code</button>
      </div>
      <div id="qrContainer" class="hidden text-center space-y-2">
        <p id="qrStatus" class="text-xs text-gray-400"></p>
        <img id="qrImage" src="" alt="QR Code" class="mx-auto rounded border border-gray-700 max-w-52" />
      </div>
    </div>
  </div>
</div>

<!-- Tools Panel -->
<div class="tools-overlay" id="toolsOverlay" onclick="closeToolsPanel()"></div>
<div class="tools-panel" id="toolsPanel">
  <div class="tools-panel-hd">
    <h2>MCP Tools</h2>
    <span class="tp-count" id="toolsCount">\u2014</span>
    <button class="tools-close" onclick="closeToolsPanel()">&times;</button>
  </div>
  <div class="tools-search">
    <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
    <input type="text" id="toolsSearch" placeholder="T\u00ecm tool\u2026" oninput="filterTools(this.value)">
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
function switchTab(name) {
  ['api','listener','history','chat','manage','phase1','mcp','data'].forEach(t => {
    const panel = document.getElementById('panel-' + t);
    if (!panel) return;
    panel.classList.toggle('hidden', t !== name);
    if (['api','listener','chat','manage','phase1','mcp','data'].includes(t)) panel.classList.toggle('flex', t === name);
    document.getElementById('tab-' + t).className = t === name
      ? 'tab-active px-4 py-3 text-sm'
      : 'px-4 py-3 text-sm text-gray-400 hover:text-white';
  });
  if (name === 'phase1') initPhase1();
  if (name === 'mcp') refreshMcpTab();
  if (name === 'chat') updateChatMcpStatus();
  if (name === 'data') refreshDataTab();
  if (name !== 'manage') stopManageBotLogsPolling();
  if (name === 'manage') {
    refreshManageAccountsOverview();
    loadAccountManager();
    startManageBotLogsPolling();
  }
}

// ── Accounts ───────────────────────────────────────────────
let chatAccountId = '';
let accountsCache = [];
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
  queue: [],
  queueStats: null,
  friendStats: null,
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

function getAccountById(accountId) {
  return accountsCache.find(a => a.accountId === accountId) || null;
}

function getAccountPrimaryLabel(account) {
  return account.displayName || account.ownId || account.accountId;
}

function getAccountSecondaryLabel(account) {
  return account.displayName && account.ownId ? account.ownId : '';
}

function syncAccountSelectors(accountId) {
  ['selectedAccount', 'listenerAccount', 'manageAccount', 'chatAccount', 'phase1ApplyAccount', 'phase1LeadAccount', 'phase1GroupAccount', 'phase1FriendAccount', 'phase1MessageAccount', 'phase1NewActionAccount', 'phase1QueueAccountFilter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = accountId || '';
  });
  setChatAccount(accountId || '');
  renderManageAccountsBoard();
  renderPhase1Queue();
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
                 document.getElementById('chatAccount'),
                 document.getElementById('phase1ApplyAccount'),
                 document.getElementById('phase1LeadAccount'),
                 document.getElementById('phase1GroupAccount'),
                 document.getElementById('phase1NewActionAccount'),
                 document.getElementById('phase1QueueAccountFilter')];

  sels.forEach(sel => {
    const cur = sel.value;
    sel.innerHTML = '<option value="">-- Chọn tài khoản --</option>';
    if (accountsCache.length) accountsCache.forEach(a => {
      const label = getAccountPrimaryLabel(a);
      const suffix = a.displayName && a.ownId ? ' (' + a.ownId + ')' : '';
      sel.innerHTML += \`<option value="\${a.accountId}" \${a.accountId===cur?'selected':''}>\${label}\${suffix}</option>\`;
    });
  });

  if (accountsCache.length === 1) {
    const autoId = accountsCache[0].accountId;
    syncAccountSelectors(autoId);
  }

  if (!accountsCache.length) {
    setChatAccount('');
  } else if (!chatAccountId || !accountsCache.some(a => a.accountId === chatAccountId)) {
    setChatAccount(accountsCache[0].accountId);
  } else {
    updateChatAccountDisplay();
  }
  renderHistory();
  if (manageData) renderManageOverview();
  renderManageAccountsBoard();
  renderPhase1AccountOptions();

  if (!accountsCache.length) {
    list.innerHTML = '<p class="text-xs text-gray-500 p-2">Chưa có tài khoản nào.</p>';
    return;
  }
  list.innerHTML = accountsCache.map(a => \`
    <div class="flex items-center justify-between p-2 rounded hover:bg-gray-800 cursor-pointer group"
         onclick="selectAccount('\${a.accountId}')">
      <div class="min-w-0">
        <p class="text-sm font-medium text-white truncate">\${getAccountPrimaryLabel(a)}</p>
        \${getAccountSecondaryLabel(a) ? \`<p class="text-xs text-gray-500 truncate">\${getAccountSecondaryLabel(a)}</p>\` : ''}
        \${a.proxyUrl ? \`<p class="text-xs text-indigo-400 truncate mono">🌐 \${a.proxyUrl}</p>\` : ''}
      </div>
      <button onclick="event.stopPropagation();deleteAccount('\${a.accountId}')"
        class="text-xs text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 ml-1 shrink-0">Xóa</button>
    </div>
  \`).join('');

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
    el.innerHTML = '<div class="text-sm text-gray-500">Chưa có tài khoản nào đang hoạt động.</div>';
    return;
  }

  el.innerHTML = '<div class="flex gap-3 min-w-max">' + manageAccountsOverview.map((item) => {
    const isSelected = document.getElementById('manageAccount')?.value === item.accountId;
    const condition = item.accountCondition?.ok === true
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
    const connection = 'Zalo hoạt động';
    const bot = item.bot?.running
      ? ('Bot đang chạy • ' + (item.bot.processedMessages || 0) + ' phản hồi')
      : 'Bot đang tắt';

    return \`
      <div class="w-[320px] shrink-0 rounded-xl border \${isSelected ? 'border-indigo-600 bg-indigo-950/20' : 'border-gray-800 bg-gray-900'} p-4">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="text-base font-semibold text-white truncate">\${escHtml(item.displayName || item.ownId || item.accountId)}</div>
            <div class="text-xs text-gray-500 mono truncate mt-1">\${escHtml(item.ownId || item.accountId)}</div>
            <div class="text-xs text-indigo-300 truncate mt-1">\${escHtml(item.proxyUrl || 'Không dùng proxy')}</div>
            <div class="text-xs text-gray-500 truncate mt-1 mono">\${escHtml(item.ip || 'IP chưa rõ')}</div>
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
          <button onclick="openManageProxyPanel(false, '\${escHtml(item.accountId)}')" class="text-xs px-3 py-1.5 rounded border border-violet-700 text-violet-300 hover:text-white hover:border-violet-500">Đổi proxy</button>
          <button onclick="toggleManagedBot('\${escHtml(item.accountId)}', \${item.bot?.running ? 'false' : 'true'})" class="text-xs px-3 py-1.5 rounded border \${item.bot?.running ? 'border-red-700 text-red-300 hover:text-white hover:border-red-500' : 'border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500'}">\${item.bot?.running ? 'Dừng bot' : 'Bật bot'}</button>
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
          <h3 class="text-sm font-semibold text-white">Bot Logs</h3>
          <p class="text-xs text-gray-500">Log runtime cua bot theo tung account de quan sat va debug.</p>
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
              const location = log.threadId ? ('Thread: ' + log.threadId + (log.threadType === 1 ? ' • group' : log.threadType === 0 ? ' • user' : '')) : '';
              return \`
                <div class="px-4 py-3">
                  <div class="flex items-start gap-3">
                    <span class="shrink-0 rounded-full border px-2 py-1 text-[11px] \${levelCls}">\${escHtml((log.level || 'info').toUpperCase())}</span>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-sm font-medium text-white">\${escHtml(log.event || 'event')}</span>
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
    renderManageAccountsBoard();
    return;
  }

  const session = manageData.session || {};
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
  const connectionLabel = 'Zalo';
  const connectionMeta = 'Zalo listener và bot chạy độc lập với từng MCP connector.';
  const zaloMcpLabel = (mcp.zaloToolCount || 0) > 0 ? 'Đã kết nối' : 'Chưa kết nối';
  const zaloMcpMeta = (mcp.zaloToolCount || 0) > 0
    ? ('Có ' + mcp.zaloToolCount + ' Zalo tools khả dụng cho account này')
    : 'Chưa mở Zalo MCP cho account này';
  const payosMcpLabel = mcp.payosConnected ? 'Đã kết nối' : 'Chưa kết nối';
  const payosMcpMeta = mcp.payosConnected
    ? ('Có ' + (mcp.payosToolCount || 0) + ' PayOS tools dùng chung toàn server')
    : 'PayOS MCP global chưa sẵn sàng';
  const botLabel = bot?.running ? 'Đang chạy' : 'Đã tắt';
  const botMeta = bot?.running
    ? ('Đã trả lời ' + (bot.processedMessages || 0) + ' tin • ' + (bot.lastReplyAt ? formatDateTime(bot.lastReplyAt) : 'Chưa trả lời'))
    : 'Bật bot để auto-reply tin nhắn mới';

  if (botBtn) {
    botBtn.textContent = bot?.running ? 'Dừng bot' : 'Bật bot';
    botBtn.className = bot?.running
      ? 'text-xs px-3 py-1.5 rounded border border-red-700 text-red-300 hover:text-white hover:border-red-500'
      : 'text-xs px-3 py-1.5 rounded border border-emerald-700 text-emerald-300 hover:text-white hover:border-emerald-500';
  }

  summaryEl.innerHTML = [
    {
      title: 'Tài khoản',
      value: selectedAccountLabel,
      meta: 'UID: ' + (profile?.userId || snapshot.ownId || session.ownId || '—'),
      cls: 'text-white',
    },
    {
      title: 'Kết Nối',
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
      title: 'Tình Trạng',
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
      \${lastStatus?.ok === false ? \`<div class="mt-4 text-sm text-red-300 bg-red-950/40 border border-red-900 rounded-lg px-3 py-2">\${escHtml(lastStatus.message)}</div>\` : ''}
    </div>
  \`;

  credentialsEl.innerHTML = \`
    <div class="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <h3 class="text-sm font-semibold text-white">Credentials & Network</h3>
          <p class="text-xs text-gray-500">IMEI, cookie, IP public và proxy của tài khoản đăng nhập qua UI.</p>
        </div>
        <div class="text-xs text-gray-500">Cookie: \${cookieCount} mục</div>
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
    setManageStatusBar('Đã tải thông tin tài khoản ' + getAccountPrimaryLabel(getAccountById(accountId) || { accountId }), 'text-emerald-400');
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
  const q = document.getElementById('methodSearch').value.toLowerCase();
  const el = document.getElementById('methodList');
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
  el.innerHTML = html || '<p class="text-xs text-gray-500 p-3">Không tìm thấy method.</p>';
}

function selectMethod(name) {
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

function clearArgs() { document.getElementById('argsInput').value = ''; }

// ── Probe ──────────────────────────────────────────────────
let probing = false;

async function probeAll() {
  const accountId = document.getElementById('selectedAccount').value;
  if (!accountId) { alert('Chọn tài khoản trước.'); return; }
  if (probing) return;
  probing = true;

  const btn = document.getElementById('probeBtn');
  btn.disabled = true;
  btn.textContent = '⏳ Đang probe...';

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
  btn.textContent = '🔍 Probe';
  setStatusFilter('all');
}

// ── Send API request ───────────────────────────────────────
async function sendRequest() {
  const accountId = document.getElementById('selectedAccount').value;
  const method    = currentMethod;
  const argsRaw   = document.getElementById('argsInput').value.trim();
  const errEl     = document.getElementById('argsError');
  const output    = document.getElementById('responseOutput');
  const statusEl  = document.getElementById('responseStatus');
  const timeEl    = document.getElementById('responseTime');

  errEl.classList.add('hidden');
  if (!accountId) { showArgError('Chọn tài khoản trước.'); return; }
  if (!method)    { showArgError('Chọn method trước.'); return; }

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
    statusEl.textContent = r.status + ' ' + (data.ok ? 'OK' : 'Error');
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
  e.textContent = msg; e.classList.remove('hidden');
}

function copyResponse() {
  navigator.clipboard.writeText(document.getElementById('responseOutput').textContent);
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
  if (!history.length) { el.innerHTML = '<p class="text-xs text-gray-500">Chưa có lịch sử.</p>'; return; }
  el.innerHTML = history.map((h, i) => \`
    <div class="bg-gray-900 border border-gray-800 rounded p-3 cursor-pointer hover:border-gray-700"
         onclick="loadHistory(\${i})">
      <div class="flex items-center justify-between">
        <span class="text-sm mono \${h.response.ok?'text-green-400':'text-red-400'}">\${h.method}</span>
        <span class="text-xs text-gray-500">\${escHtml(getAccountPrimaryLabel(getAccountById(h.accountId) || { accountId: h.accountId }))} · \${h.ms}ms</span>
      </div>
      <p class="text-xs text-gray-500 mt-1 truncate">\${JSON.stringify(h.body).substring(0,80)}</p>
    </div>
  \`).join('');
}

function loadHistory(i) {
  const h = history[i];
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
        '<button onclick="saveListenerEventToPhase1(&quot;' + escHtml(cacheId) + '&quot;)" class="text-xs px-2 py-1 rounded border border-gray-700 text-gray-300 hover:text-white">save/sync Phase1</button>' +
        '<button onclick="syncListenerEventToCrm(&quot;' + escHtml(cacheId) + '&quot;)" class="text-xs px-2 py-1 rounded border border-indigo-800 text-indigo-300 hover:text-white">sync ZaloCRM</button>' +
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
  el.className = 'shrink-0 px-4 py-2 text-xs border-b border-gray-800 bg-gray-950 ' + cls;
}

function phase1Label(value, fallback = '—') {
  return value === undefined || value === null || value === '' ? fallback : String(value);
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

function phase1EmptyRow(cols, text) {
  return '<tr><td colspan="' + cols + '" class="px-4 py-6 text-sm text-gray-500">' + escHtml(text) + '</td></tr>';
}

function phase1Badge(text, cls = 'text-gray-300 border-gray-700 bg-gray-950') {
  return '<span class="phase1-badge ' + cls + '">' + escHtml(text) + '</span>';
}

function phase1StatusBadge(status) {
  const s = phase1Label(status, 'unknown');
  const cls = {
    active: 'text-emerald-300 border-emerald-900 bg-emerald-950/30',
    warming: 'text-cyan-300 border-cyan-900 bg-cyan-950/30',
    limited: 'text-amber-300 border-amber-900 bg-amber-950/30',
    reported: 'text-red-300 border-red-900 bg-red-950/30',
    locked: 'text-red-200 border-red-800 bg-red-950/50',
    queued: 'text-gray-300 border-gray-700 bg-gray-950',
    approved: 'text-indigo-300 border-indigo-900 bg-indigo-950/30',
    running: 'text-cyan-300 border-cyan-900 bg-cyan-950/30',
    success: 'text-emerald-300 border-emerald-900 bg-emerald-950/30',
    failed: 'text-red-300 border-red-900 bg-red-950/30',
    blocked: 'text-orange-300 border-orange-900 bg-orange-950/30',
    skipped: 'text-gray-400 border-gray-800 bg-gray-950/50',
    priority: 'text-emerald-300 border-emerald-900 bg-emerald-950/30',
    inspected: 'text-cyan-300 border-cyan-900 bg-cyan-950/30',
    joined: 'text-indigo-300 border-indigo-900 bg-indigo-950/30',
    rejected: 'text-gray-400 border-gray-800 bg-gray-950/50',
    error: 'text-red-300 border-red-900 bg-red-950/30',
  }[s] || 'text-gray-300 border-gray-700 bg-gray-950';
  return phase1Badge(s, cls);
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
    '<option value="' + escHtml(value) + '"' + (value === selected ? ' selected' : '') + '>' + escHtml(value) + '</option>'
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
    stageFilter.innerHTML = phase1SelectOptions(PHASE1_STAGES, '', 'Stage: all');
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
    queueType.innerHTML = phase1SelectOptions(PHASE1_ACTION_TYPES, '', 'Type: all');
    queueType.dataset.seeded = '1';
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
  const filter = '<option value="">Account: all</option>' + accounts.map((item) =>
    '<option value="' + escHtml(item.id) + '">' + escHtml(item.label || item.id) + '</option>'
  ).join('');

  ['phase1ApplyAccount','phase1LeadAccount','phase1GroupAccount','phase1FriendAccount','phase1MessageAccount','phase1NewActionAccount'].forEach((id) => {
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
}

function switchPhase1View(name) {
  phase1ActiveView = name;
  ['dashboard','accounts','leads','groups','queue','crm'].forEach((view) => {
    const panel = document.getElementById('phase1-view-' + view);
    const btn = document.getElementById('phase1-sub-' + view);
    if (panel) panel.classList.toggle('hidden', view !== name);
    if (btn) btn.classList.toggle('active', view === name);
  });
  if (name === 'accounts') refreshPhase1Accounts();
  if (name === 'leads') refreshPhase1Leads();
  if (name === 'groups') refreshPhase1Groups();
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
  setPhase1Status('Đang tải Phase 1...', 'text-cyan-400');
  const jobs = [
    ['dashboard', phase1Request('/dashboard')],
    ['accounts', phase1Request('/accounts')],
    ['profileSets', phase1Request('/profile-sets')],
    ['phoneLeads', phase1Request('/phone-leads')],
    ['groups', phase1Request('/group-candidates')],
    ['groupProgress', phase1Request('/group-candidates/progress')],
    ['groupMembers', phase1Request('/group-members')],
    ['queue', phase1Request('/action-queue')],
    ['queueStats', phase1Request('/action-queue/stats')],
    ['friendStats', phase1Request('/friend-requests/stats')],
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
  renderPhase1GroupMembers();
  renderPhase1Queue();
  renderPhase1FriendQueueStats();
  renderPhase1MessageCampaignStats();
  renderPhase1Notifications();
  renderPhase1CrmConfig();
  setPhase1Status(failed ? ('Phase 1 tải xong, ' + failed + ' request lỗi.') : ('Phase 1 cập nhật lúc ' + new Date().toLocaleTimeString('vi-VN')), failed ? 'text-amber-400' : 'text-emerald-400');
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
  const cards = [
    {
      title: 'Tổng account',
      value: phase1Num(accounts.total),
      meta: 'Active ' + phase1Num(statuses.active) + ' · limited ' + phase1Num(statuses.limited) + ' · reported ' + phase1Num(statuses.reported) + ' · locked ' + phase1Num(statuses.locked),
      cls: 'text-white',
    },
    {
      title: 'Phone leads',
      value: phase1Num(phone.total),
      meta: 'Resolved ' + phase1Num(phone.resolved),
      cls: 'text-cyan-300',
    },
    {
      title: 'Group candidates',
      value: phase1Num(groups.total),
      meta: 'Priority ' + phase1Num(groups.priority) + ' · scanned members ' + phase1Num(groups.scanned_members),
      cls: 'text-emerald-300',
    },
    {
      title: 'Friend requests',
      value: phase1Num(friend.total),
      meta: 'Pending ' + phase1Num(friend.pending) + ' / sent today ' + phase1Num(friend.today?.sent),
      cls: 'text-amber-300',
    },
    {
      title: 'Inbox/SLA',
      value: phase1Num(inbox.new_notifications),
      meta: 'SLA overdue ' + phase1Num(inbox.sla_overdue) + ' · inbound ' + phase1Num(inbox.inbound_total),
      cls: inbox.sla_overdue ? 'text-red-300' : 'text-indigo-300',
    },
  ];
  const cardsEl = document.getElementById('phase1DashboardCards');
  if (cardsEl) {
    cardsEl.innerHTML = cards.map((card) =>
      '<div class="phase1-card p-4">' +
        '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">' + escHtml(card.title) + '</div>' +
        '<div class="mt-2 text-3xl font-semibold ' + card.cls + '">' + escHtml(card.value) + '</div>' +
        '<div class="mt-2 text-xs text-gray-500">' + escHtml(card.meta) + '</div>' +
      '</div>'
    ).join('');
  }

  const queueStatus = queue.by_status || {};
  const queueEl = document.getElementById('phase1QueueStatusBoard');
  if (queueEl) {
    queueEl.innerHTML = PHASE1_QUEUE_STATUSES.map((status) =>
      '<button onclick="switchPhase1View(&quot;queue&quot;); document.getElementById(&quot;phase1QueueStatusFilter&quot;).value=&quot;' + escHtml(status) + '&quot;; renderPhase1Queue();" class="rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-left hover:border-indigo-700">' +
        '<div class="text-xs text-gray-500">' + escHtml(status) + '</div>' +
        '<div class="mt-1 text-lg font-semibold text-white">' + phase1Num(queueStatus[status]) + '</div>' +
      '</button>'
    ).join('');
  }

  const funnel = d.stage_funnel || {};
  const funnelEl = document.getElementById('phase1FunnelBoard');
  if (funnelEl) {
    funnelEl.innerHTML = PHASE1_STAGES.map((stage) =>
      '<button onclick="switchPhase1View(&quot;leads&quot;); document.getElementById(&quot;phase1LeadStageFilter&quot;).value=&quot;' + escHtml(stage) + '&quot;; renderPhase1Leads();" class="rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-left hover:border-indigo-700">' +
        '<div class="text-xs text-gray-500">' + escHtml(stage) + '</div>' +
        '<div class="mt-1 text-lg font-semibold text-white">' + phase1Num(funnel[stage]) + '</div>' +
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
  } catch (e) {
    setPhase1Status('Tải accounts lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1Accounts() {
  const tbody = document.getElementById('phase1AccountsTbody');
  if (!tbody) return;
  const accounts = Array.isArray(phase1Data.accounts) ? phase1Data.accounts : [];
  if (!accounts.length) {
    tbody.innerHTML = phase1EmptyRow(7, 'Chưa có account Phase 1. Đăng nhập tài khoản hoặc refresh accounts.');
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
    setPhase1Status('Đã cập nhật role cho ' + accountId + '.', 'text-emerald-400');
    await refreshPhase1Accounts();
  } catch (e) {
    setPhase1Status('Cập nhật role lỗi: ' + e.message, 'text-red-400');
  }
}

async function updatePhase1AccountStatus(select) {
  const accountId = select.dataset.accountId;
  if (!accountId) return;
  try {
    await phase1Post('/accounts/' + encodeURIComponent(accountId) + '/status', { status: select.value }, 'PATCH');
    setPhase1Status('Đã cập nhật status cho ' + accountId + '.', 'text-emerald-400');
    await refreshPhase1Accounts();
    await refreshPhase1DashboardOnly();
  } catch (e) {
    setPhase1Status('Cập nhật status lỗi: ' + e.message, 'text-red-400');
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
    select.innerHTML = '<option value="">-- Chọn profile set --</option>' + sets.map((item) =>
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
    ).join('') : '<div class="text-gray-500">Chưa có profile set.</div>';
  }
}

async function applyPhase1ProfileSet() {
  const accountId = document.getElementById('phase1ApplyAccount').value;
  const profileSetId = document.getElementById('phase1ProfileSetSelect').value;
  if (!accountId || !profileSetId) {
    alert('Chọn account và profile set.');
    return;
  }
  try {
    const data = await phase1Post('/accounts/' + encodeURIComponent(accountId) + '/apply-profile-set', { profile_set_id: profileSetId });
    setPhase1Status('Đã queue update_profile: ' + data.action.action_id, 'text-emerald-400');
    await refreshPhase1Queue();
  } catch (e) {
    setPhase1Status('Apply profile set lỗi: ' + e.message, 'text-red-400');
  }
}

async function refreshPhase1DashboardOnly() {
  try {
    phase1Data.dashboard = await phase1Request('/dashboard');
    phase1Data.groupProgress = phase1Data.dashboard?.group_candidates?.progress || phase1Data.groupProgress;
    phase1Data.friendStats = phase1Data.dashboard?.friend_requests || phase1Data.friendStats;
    renderPhase1Dashboard();
    renderPhase1GroupProgress();
    renderPhase1FriendQueueStats();
  } catch {}
}

async function refreshPhase1Leads() {
  try {
    phase1Data.phoneLeads = await phase1Request('/phone-leads');
    renderPhase1Leads();
  } catch (e) {
    setPhase1Status('Tải phone leads lỗi: ' + e.message, 'text-red-400');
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
    document.getElementById('phase1PhoneResult').textContent = 'Imported ' + phase1Num(data.imported) + ' số.';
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
    alert('Chọn account chạy resolve.');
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
    document.getElementById('phase1PhoneResult').textContent = 'Queued ' + phase1Num(data.enqueued) + ' resolve action.';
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
    alert('Chọn account chạy convert SĐT.');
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
    document.getElementById('phase1PhoneResult').textContent = 'Đang convert SĐT sang Zalo...';
    const data = await phase1Post('/phone-leads/convert', body);
    phase1Data.phoneLeads = data.phone_leads || await phase1Request('/phone-leads');
    renderPhase1Leads();
    await refreshPhase1Queue();
    await refreshPhase1DashboardOnly();
    const resolved = (phase1Data.phoneLeads || []).filter((lead) => lead.zalo_uid).length;
    document.getElementById('phase1PhoneResult').textContent = 'Converted ' + phase1Num(data.imported) + ' SĐT, resolved hiện có ' + phase1Num(resolved) + ' Zalo.';
  } catch (e) {
    document.getElementById('phase1PhoneResult').textContent = 'Convert SĐT lỗi: ' + e.message;
  }
}

function renderPhase1Leads() {
  const tbody = document.getElementById('phase1LeadsTbody');
  if (!tbody) return;
  const resolvedFilter = document.getElementById('phase1LeadResolvedFilter')?.value || 'all';
  const stageFilter = document.getElementById('phase1LeadStageFilter')?.value || '';
  const sourceFilter = (document.getElementById('phase1LeadSourceFilter')?.value || '').trim().toLowerCase();
  let rows = Array.isArray(phase1Data.phoneLeads) ? phase1Data.phoneLeads.slice() : [];
  rows = rows.filter((lead) => {
    if (resolvedFilter === 'resolved' && !lead.zalo_uid) return false;
    if (resolvedFilter === 'unresolved' && lead.zalo_uid) return false;
    if (stageFilter && lead.stage !== stageFilter) return false;
    if (sourceFilter && !String(lead.source_id || '').toLowerCase().includes(sourceFilter)) return false;
    return true;
  }).sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
  if (!rows.length) {
    tbody.innerHTML = phase1EmptyRow(8, 'Không có phone lead phù hợp.');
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
    '</tr>'
  ).join('');
}

async function refreshPhase1Groups() {
  try {
    phase1Data.groups = await phase1Request('/group-candidates');
    phase1Data.groupProgress = await phase1Request('/group-candidates/progress');
    phase1Data.groupMembers = await phase1Request('/group-members');
    renderPhase1Groups();
    renderPhase1GroupProgress();
    renderPhase1GroupMembers();
  } catch (e) {
    setPhase1Status('Tải group candidates lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1GroupProgress() {
  const el = document.getElementById('phase1GroupProgress');
  if (!el) return;
  const progress = phase1Data.groupProgress || phase1Data.dashboard?.group_candidates?.progress || {};
  const total = Number(progress.total_groups || 0);
  if (!total && !Number(progress.scanned_members || 0)) {
    el.innerHTML = '<div class="phase1-card p-4 md:col-span-3 text-sm text-gray-500">Chua co tien do quet nhom.</div>';
    return;
  }
  const inspectPercent = phase1ClampPercent(progress.inspect_percent);
  const scanPercent = phase1ClampPercent(progress.scan_percent);
  el.innerHTML =
    '<div class="phase1-card p-4">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Inspect links</div>' +
      '<div class="mt-2 text-2xl font-semibold text-cyan-300">' + phase1Num(progress.inspected_groups) + '/' + phase1Num(progress.total_groups) + '</div>' +
      '<div class="mt-3">' + phase1ProgressBar(inspectPercent, 'bg-cyan-500') + '</div>' +
      '<div class="mt-2 text-xs text-gray-500">' + inspectPercent + '% inspected</div>' +
    '</div>' +
    '<div class="phase1-card p-4">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Scanned groups</div>' +
      '<div class="mt-2 text-2xl font-semibold text-emerald-300">' + phase1Num(progress.scanned_groups) + '/' + phase1Num(progress.total_groups) + '</div>' +
      '<div class="mt-3">' + phase1ProgressBar(scanPercent, 'bg-emerald-500') + '</div>' +
      '<div class="mt-2 text-xs text-gray-500">' + phase1Num(progress.scanned_members) + ' members saved</div>' +
    '</div>' +
    '<div class="phase1-card p-4">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Scanner actions</div>' +
      '<div class="mt-2 text-2xl font-semibold text-white">' + phase1Num(progress.pending_actions) + '</div>' +
      '<div class="mt-2 text-xs text-gray-500">Pending / running ' + phase1Num(progress.running_actions) + ' / joined ' + phase1Num(progress.joined_groups) + '</div>' +
    '</div>';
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
    document.getElementById('phase1GroupResult').textContent = 'Imported ' + phase1Num(data.imported) + ' nhóm.';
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
    alert('Chọn account inspect.');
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
    document.getElementById('phase1GroupResult').textContent = 'Queued ' + phase1Num(data.enqueued) + ' inspect action.';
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
    alert('Chọn account convert link nhóm.');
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
    document.getElementById('phase1GroupResult').textContent = 'Đang inspect link và scan member...';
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
    document.getElementById('phase1GroupResult').textContent = 'Converted ' + phase1Num(data.imported) + ' nhóm, lấy được ' + phase1Num((data.group_members || []).length) + ' members.';
    await savePhase1GroupMembersCsv();
  } catch (e) {
    document.getElementById('phase1GroupResult').textContent = 'Convert link nhóm lỗi: ' + e.message;
  }
}

function renderPhase1Groups() {
  const tbody = document.getElementById('phase1GroupsTbody');
  if (!tbody) return;
  const statusFilter = document.getElementById('phase1GroupStatusFilter')?.value || 'all';
  let rows = Array.isArray(phase1Data.groups) ? phase1Data.groups.slice() : [];
  if (statusFilter !== 'all') rows = rows.filter((group) => group.status === statusFilter);
  rows.sort((a, b) => Number(b.score || 0) - Number(a.score || 0) || String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
  if (!rows.length) {
    tbody.innerHTML = phase1EmptyRow(8, 'Không có group candidate phù hợp.');
    return;
  }
  tbody.innerHTML = rows.slice(0, 1000).map((group) => {
    const identifier = group.group_id || group.group_link || '';
    return '<tr>' +
      '<td class="min-w-[220px]"><div class="text-cyan-300 truncate max-w-xs">' + escHtml(group.group_link || '—') + '</div><button onclick="openPhase1Drawer(&quot;Group raw&quot;, &quot;' + escHtml(identifier) + '&quot;, phase1FindGroup(&quot;' + escHtml(identifier) + '&quot;))" class="text-xs text-gray-500 hover:text-white mt-1">raw JSON</button></td>' +
      '<td class="mono text-gray-400">' + escHtml(group.group_id || '—') + '</td>' +
      '<td>' + escHtml(group.name || '—') + '</td>' +
      '<td>' + phase1Num(group.member_count) + '</td>' +
      '<td class="font-semibold text-white">' + phase1Num(group.score) + '</td>' +
      '<td>' + phase1StatusBadge(group.status || 'new') + '</td>' +
      '<td class="max-w-xs text-gray-400">' + escHtml(group.recommended_action || '—') + '</td>' +
      '<td class="space-x-2 whitespace-nowrap">' +
        '<button onclick="prefillPhase1GroupScore(&quot;' + escHtml(identifier) + '&quot;)" class="phase1-btn secondary">Score</button>' +
        '<button onclick="scanPhase1GroupMembers(&quot;' + escHtml(identifier) + '&quot;)" class="phase1-btn secondary">Scan members</button>' +
        (group.group_id ? '<button onclick="prefillPhase1FriendBatchGroup(&quot;' + escHtml(group.group_id) + '&quot;)" class="phase1-btn secondary">Batch friend</button>' : '') +
        (group.group_id ? '<button onclick="prefillPhase1MessageBatchGroup(&quot;' + escHtml(group.group_id) + '&quot;)" class="phase1-btn secondary">Batch msg</button>' : '') +
      '</td>' +
    '</tr>';
  }).join('');
}

function phase1FindGroup(identifier) {
  return (phase1Data.groups || []).find((group) =>
    group.group_id === identifier || group.group_link === identifier
  ) || null;
}

function prefillPhase1GroupScore(identifier) {
  document.getElementById('phase1ScoreGroupId').value = identifier || '';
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
  if (result) result.textContent = 'Da chon group_id ' + groupId + '. Bam Dry run de xem danh sach truoc khi gui.';
}

function prefillPhase1FriendBatchUid(uid) {
  const textarea = document.getElementById('phase1FriendUids');
  if (!textarea || !uid) return;
  const values = new Set(phase1ParseLines(textarea.value));
  values.add(uid);
  textarea.value = Array.from(values).join('\\n');
  const result = document.getElementById('phase1FriendResult');
  if (result) result.textContent = 'Da them UID ' + uid + ' vao batch.';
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
  if (result) result.textContent = 'Da chon group_id ' + groupId + '. Bam Dry run de xem danh sach truoc khi gui tin.';
}

function prefillPhase1MessageBatchUid(uid) {
  const textarea = document.getElementById('phase1MessageUids');
  if (!textarea || !uid) return;
  const values = new Set(phase1ParseLines(textarea.value));
  values.add(uid);
  textarea.value = Array.from(values).join('\\n');
  const result = document.getElementById('phase1MessageResult');
  if (result) result.textContent = 'Da them UID ' + uid + ' vao batch message.';
}

async function scorePhase1Group() {
  const identifier = document.getElementById('phase1ScoreGroupId').value.trim();
  if (!identifier) {
    alert('Nhập group id hoặc group link.');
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
    document.getElementById('phase1GroupResult').textContent = 'Score group ' + (data.group_id || data.group_link) + ': ' + data.score;
    await refreshPhase1Groups();
    await refreshPhase1DashboardOnly();
  } catch (e) {
    document.getElementById('phase1GroupResult').textContent = 'Lỗi score: ' + e.message;
  }
}

async function scanPhase1GroupMembers(identifier) {
  const accountId = document.getElementById('phase1GroupAccount').value || document.getElementById('selectedAccount').value;
  if (!accountId) {
    alert('Chọn account scan.');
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
    setPhase1Status('Đã queue scan members: ' + data.action.action_id, 'text-emerald-400');
    if (data.executed?.status === 'success') {
      setPhase1Status('Đã scan members: ' + phase1Num(data.executed.result?.scanned) + '/' + phase1Num(data.executed.result?.total_candidates), 'text-emerald-400');
    }
    await refreshPhase1Queue();
    await refreshPhase1Groups();
  } catch (e) {
    setPhase1Status('Queue scan members lỗi: ' + e.message, 'text-red-400');
  }
}

function buildPhase1FriendBatchBody(run) {
  const accountId = document.getElementById('phase1FriendAccount').value || document.getElementById('phase1GroupAccount').value || document.getElementById('selectedAccount').value;
  if (!accountId) throw new Error('Chon account gui ket ban.');
  const groupId = document.getElementById('phase1FriendGroupId').value.trim();
  const uids = phase1ParseLines(document.getElementById('phase1FriendUids').value);
  if (!groupId && !uids.length) throw new Error('Nhap group_id da scan hoac danh sach UID.');
  return {
    account_id: accountId,
    group_id: groupId || undefined,
    uids: uids.length ? uids : undefined,
    limit: Number(document.getElementById('phase1FriendLimit').value || 5),
    delay_ms: Number(document.getElementById('phase1FriendDelay').value || 60000),
    jitter_ms: Number(document.getElementById('phase1FriendJitter').value || 15000),
    campaign_id: document.getElementById('phase1FriendCampaign').value.trim() || undefined,
    message: document.getElementById('phase1FriendMessage').value.trim() || 'Xin chao, minh muon ket ban voi ban.',
    dry_run: !run,
    run: !!run,
  };
}

function renderPhase1FriendBatchResult(data, dryRun) {
  const el = document.getElementById('phase1FriendResult');
  if (!el) return;
  const rate = data.rate_limit || {};
  const lines = [
    dryRun ? 'Dry run OK, chua gui loi moi.' : 'Da tao batch ket ban.',
    'Nguon: ' + (data.source || 'uids') + (data.group_id ? (' / group_id=' + data.group_id) : ''),
    'Requested: ' + phase1Num(data.requested) + ', selected/enqueued: ' + phase1Num(data.selected ?? data.enqueued),
    'Delay: ' + phase1Num(rate.delay_ms) + 'ms, jitter: ' + phase1Num(rate.jitter_ms) + 'ms, daily remaining: ' + phase1Num(rate.remaining_today),
  ];
  if (Array.isArray(data.uids) && data.uids.length) {
    lines.push('UID preview: ' + data.uids.slice(0, 10).join(', ') + (data.uids.length > 10 ? ', ...' : ''));
  }
  if (Array.isArray(data.executed) && data.executed.length) {
    const success = data.executed.filter((item) => item.status === 'success').length;
    lines.push('Executed: ' + phase1Num(data.executed.length) + ', success: ' + phase1Num(success));
  } else if (Array.isArray(data.actions) && data.actions.length) {
    lines.push('Actions approved: ' + data.actions.slice(0, 5).map((item) => item.action_id).join(', ') + (data.actions.length > 5 ? ', ...' : ''));
  }
  el.textContent = lines.join('\\n');
}

async function dryRunPhase1FriendBatch() {
  try {
    const data = await phase1Post('/friend-requests/batch', buildPhase1FriendBatchBody(false));
    renderPhase1FriendBatchResult(data, true);
    setPhase1Status('Dry run batch ket ban OK.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1FriendResult').textContent = 'Dry run loi: ' + e.message;
    setPhase1Status('Dry run batch ket ban loi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1FriendBatch() {
  try {
    const body = buildPhase1FriendBatchBody(true);
    const delayMs = Math.max(Number(body.delay_ms || 0), 30000);
    const limit = Number(body.limit || 0);
    const minutes = limit > 1 ? Math.ceil(((limit - 1) * delayMs) / 60000) : 0;
    if (!confirm('Gui loi moi ket ban that cho toi da ' + limit + ' UID? Thoi gian uoc tinh toi thieu ' + minutes + ' phut.')) return;
    document.getElementById('phase1FriendResult').textContent = 'Dang chay batch ket ban...';
    const data = await phase1Post('/friend-requests/batch', body);
    renderPhase1FriendBatchResult(data, false);
    await refreshPhase1Queue();
    setPhase1Status('Da chay batch ket ban.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1FriendResult').textContent = 'Run batch loi: ' + e.message;
    setPhase1Status('Run batch ket ban loi: ' + e.message, 'text-red-400');
  }
}

function buildPhase1MessageBatchBody(run) {
  const accountId = document.getElementById('phase1MessageAccount').value || document.getElementById('phase1GroupAccount').value || document.getElementById('selectedAccount').value;
  if (!accountId) throw new Error('Chon account gui tin nhan.');
  const groupId = document.getElementById('phase1MessageGroupId').value.trim();
  const uids = phase1ParseLines(document.getElementById('phase1MessageUids').value);
  const message = document.getElementById('phase1MessageText').value.trim();
  const attachmentPaths = phase1ParseLines(document.getElementById('phase1MessageAttachmentPaths')?.value || '');
  if (!groupId && !uids.length) throw new Error('Nhap group_id da scan hoac danh sach UID.');
  if (!message) throw new Error('Nhap noi dung tin nhan.');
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
    dryRun ? 'Dry run OK, chua gui tin nhan.' : 'Da tao batch gui tin nhan.',
    'Nguon: ' + (data.source || 'uids') + (data.group_id ? (' / group_id=' + data.group_id) : ''),
    'Requested: ' + phase1Num(data.requested) + ', selected/enqueued: ' + phase1Num(data.selected ?? data.enqueued),
    'Delay: ' + phase1Num(rate.delay_ms) + 'ms, jitter: ' + phase1Num(rate.jitter_ms) + 'ms, daily remaining: ' + phase1Num(rate.remaining_today),
  ];
  if (rate.max_same_content_per_day !== undefined) {
    lines.push('Same content guardrail: ' + phase1Num(rate.max_same_content_per_day) + '/day');
  }
  if (Array.isArray(data.attachments) && data.attachments.length) {
    lines.push('Attachments: ' + data.attachments.slice(0, 5).join(', ') + (data.attachments.length > 5 ? ', ...' : ''));
  }
  if (Array.isArray(data.uids) && data.uids.length) {
    lines.push('UID preview: ' + data.uids.slice(0, 10).join(', ') + (data.uids.length > 10 ? ', ...' : ''));
  }
  if (Array.isArray(data.executed) && data.executed.length) {
    const success = data.executed.filter((item) => item.status === 'success').length;
    lines.push('Executed: ' + phase1Num(data.executed.length) + ', success: ' + phase1Num(success));
  } else if (Array.isArray(data.actions) && data.actions.length) {
    lines.push('Actions approved: ' + data.actions.slice(0, 5).map((item) => item.action_id).join(', ') + (data.actions.length > 5 ? ', ...' : ''));
  }
  el.textContent = lines.join('\\n');
}

async function dryRunPhase1MessageBatch() {
  try {
    const data = await phase1Post('/messages/batch', buildPhase1MessageBatchBody(false));
    renderPhase1MessageBatchResult(data, true);
    setPhase1Status('Dry run batch gui tin nhan OK.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1MessageResult').textContent = 'Dry run loi: ' + e.message;
    setPhase1Status('Dry run batch gui tin nhan loi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1MessageBatch() {
  try {
    const body = buildPhase1MessageBatchBody(true);
    const delayMs = Math.max(Number(body.delay_ms || 0), 10000);
    const limit = Number(body.limit || 0);
    const attachmentCount = Array.isArray(body.attachment_paths) ? body.attachment_paths.length : 0;
    const minutes = limit > 1 ? Math.ceil(((limit - 1) * delayMs) / 60000) : 0;
    if (!confirm('Gui tin nhan that cho toi da ' + limit + ' UID' + (attachmentCount ? (' kem ' + attachmentCount + ' anh') : '') + '? Thoi gian uoc tinh toi thieu ' + minutes + ' phut.')) return;
    document.getElementById('phase1MessageResult').textContent = 'Dang chay batch gui tin nhan...';
    const data = await phase1Post('/messages/batch', body);
    renderPhase1MessageBatchResult(data, false);
    await refreshPhase1Queue();
    setPhase1Status('Da chay batch gui tin nhan.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1MessageResult').textContent = 'Run batch loi: ' + e.message;
    setPhase1Status('Run batch gui tin nhan loi: ' + e.message, 'text-red-400');
  }
}

async function refreshPhase1GroupMembers() {
  try {
    const groupId = document.getElementById('phase1MemberGroupFilter')?.value.trim();
    phase1Data.groupMembers = await phase1Request('/group-members' + (groupId ? ('?group_id=' + encodeURIComponent(groupId)) : ''));
    renderPhase1GroupMembers();
    document.getElementById('phase1MembersResult').textContent = 'Loaded ' + phase1Num(phase1Data.groupMembers.length) + ' members.';
  } catch (e) {
    document.getElementById('phase1MembersResult').textContent = 'Tải members lỗi: ' + e.message;
  }
}

function buildPhase1GenderEnrichBody(dryRun) {
  const accountId = document.getElementById('phase1GroupAccount')?.value || document.getElementById('phase1MessageAccount')?.value;
  if (!accountId) throw new Error('Chọn account để gọi getUserInfo.');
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
    dryRun ? 'Dry gender OK, chưa gọi getUserInfo.' : 'Enrich gender xong.',
    'Requested: ' + phase1Num(data.requested) + ', selected: ' + phase1Num(data.selected),
    data.known_gender !== undefined ? ('Known gender: ' + phase1Num(data.known_gender)) : ('Fetched profiles: ' + phase1Num(data.fetched_profiles)),
  ];
  if (data.updated !== undefined) lines.push('Updated: ' + phase1Num(data.updated) + ', enriched: ' + phase1Num(data.enriched_gender) + ', unknown: ' + phase1Num(data.unknown_gender));
  if (Array.isArray(data.failed) && data.failed.length) lines.push('Failed batches: ' + phase1Num(data.failed.length));
  if (Array.isArray(data.variables)) lines.push('Variables: ' + data.variables.join(' '));
  el.textContent = lines.join('\\n');
}

async function dryRunPhase1GroupMemberGender() {
  try {
    const data = await phase1Post('/group-members/enrich-gender', buildPhase1GenderEnrichBody(true));
    renderPhase1GenderEnrichResult(data, true);
    setPhase1Status('Dry gender OK.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1MembersResult').textContent = 'Dry gender lỗi: ' + e.message;
    setPhase1Status('Dry gender lỗi: ' + e.message, 'text-red-400');
  }
}

async function enrichPhase1GroupMemberGender() {
  try {
    const body = buildPhase1GenderEnrichBody(false);
    const data = await phase1Post('/group-members/enrich-gender', body);
    await refreshPhase1GroupMembers();
    renderPhase1GenderEnrichResult(data, false);
    setPhase1Status('Đã enrich gender.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1MembersResult').textContent = 'Enrich gender lỗi: ' + e.message;
    setPhase1Status('Enrich gender lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1GroupMembers() {
  const tbody = document.getElementById('phase1MembersTbody');
  if (!tbody) return;
  const groupFilter = (document.getElementById('phase1MemberGroupFilter')?.value || '').trim().toLowerCase();
  let rows = Array.isArray(phase1Data.groupMembers) ? phase1Data.groupMembers.slice() : [];
  if (groupFilter) rows = rows.filter((member) => String(member.group_id || '').toLowerCase().includes(groupFilter));
  rows.sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
  const result = document.getElementById('phase1MembersResult');
  if (result) result.textContent = 'Hiển thị ' + phase1Num(rows.length) + ' members' + (groupFilter ? (' cho group filter "' + groupFilter + '"') : '') + '.';
  if (!rows.length) {
    tbody.innerHTML = phase1EmptyRow(8, 'Chưa có member đã scan.');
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
      '<td class="space-x-2 whitespace-nowrap">' +
        '<button onclick="prefillPhase1MessageBatchUid(&quot;' + escHtml(member.zalo_uid || '') + '&quot;)" class="phase1-btn secondary">Msg UID</button>' +
        '<button onclick="prefillPhase1FriendBatchUid(&quot;' + escHtml(member.zalo_uid || '') + '&quot;)" class="phase1-btn secondary">Friend UID</button>' +
      '</td>' +
    '</tr>'
  ).join('');
}

async function refreshPhase1FriendStats() {
  try {
    phase1Data.friendStats = await phase1Request('/friend-requests/stats');
    renderPhase1FriendQueueStats();
  } catch (e) {
    setPhase1Status('Tai thong ke ket ban loi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1FriendQueueStats() {
  const el = document.getElementById('phase1FriendQueueStats');
  if (!el) return;
  const stats = phase1Data.friendStats || phase1Data.dashboard?.friend_requests || {};
  const accounts = Array.isArray(stats.accounts) ? stats.accounts : [];
  if (!stats.total && !accounts.length) {
    el.innerHTML = '<div class="text-sm text-gray-500 md:col-span-2 xl:col-span-4">Chua co action ket ban nao.</div>';
    return;
  }
  const accountRows = accounts.slice(0, 4).map((account) => {
    const usedPercent = account.daily_limit ? Math.round((Number(account.sent_today || 0) / Number(account.daily_limit || 1)) * 100) : 0;
    return '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="flex items-center gap-2">' +
        '<div class="min-w-0 flex-1">' +
          '<div class="truncate text-sm font-medium text-white">' + escHtml(account.display_name || account.account_id || 'account') + '</div>' +
          '<div class="mono truncate text-xs text-gray-600">' + escHtml(account.account_id || '') + '</div>' +
        '</div>' +
        phase1StatusBadge(account.status || 'unknown') +
      '</div>' +
      '<div class="mt-3">' + phase1ProgressBar(usedPercent, 'bg-amber-500') + '</div>' +
      '<div class="mt-2 text-xs text-gray-500">Today ' + phase1Num(account.sent_today) + '/' + phase1Num(account.daily_limit) + ' / remaining ' + phase1Num(account.remaining_today) + '</div>' +
      '<div class="mt-1 text-xs text-gray-600">Approved ' + phase1Num(account.approved) + ' / running ' + phase1Num(account.running) + ' / failed ' + phase1Num(account.failed) + '</div>' +
    '</div>';
  }).join('');
  el.innerHTML =
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Pending</div>' +
      '<div class="mt-2 text-2xl font-semibold text-white">' + phase1Num(stats.pending) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Queued + approved</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Running</div>' +
      '<div class="mt-2 text-2xl font-semibold text-cyan-300">' + phase1Num(stats.running) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Dang gui lan luot</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Sent today</div>' +
      '<div class="mt-2 text-2xl font-semibold text-emerald-300">' + phase1Num(stats.today?.sent) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Success all-time ' + phase1Num(stats.success) + '</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Failed/blocked</div>' +
      '<div class="mt-2 text-2xl font-semibold text-red-300">' + phase1Num(stats.failed) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Today failed ' + phase1Num(stats.today?.failed) + '</div>' +
    '</div>' +
    accountRows;
}

function activePhase1CampaignId() {
  return document.getElementById('phase1CampaignId')?.value.trim() || '';
}

function buildPhase1MessageCampaignBody(dryRun) {
  const campaignId = activePhase1CampaignId();
  const message = document.getElementById('phase1CampaignMessage')?.value.trim() || '';
  if (!campaignId) throw new Error('campaign_id required');
  if (!message) throw new Error('message required');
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
    dry_run: !!dryRun,
  };
}

function formatPhase1CampaignPlan(data) {
  const accounts = Array.isArray(data.accounts) ? data.accounts : [];
  return [
    'Campaign: ' + phase1Label(data.campaign_id),
    'Source: ' + phase1Label(data.source) + (data.group_id ? ' / group ' + data.group_id : ''),
    'Requested: ' + phase1Num(data.requested) + ', unique: ' + phase1Num(data.unique_targets) + ', selected/enqueued: ' + phase1Num(data.selected ?? data.enqueued),
    'Skipped duplicate: ' + phase1Num(data.skipped_duplicate) + ', own UID: ' + phase1Num(data.skipped_own_id) + ', no capacity: ' + phase1Num(data.not_assigned),
    'Accounts: ' + accounts.map((account) =>
      phase1AccountLabel(account.account_id) + ' assigned ' + phase1Num(account.assigned) + ' / capacity ' + phase1Num(account.campaign_capacity)
    ).join('; '),
    Array.isArray(data.template_variables) && data.template_variables.length ? ('Variables: ' + data.template_variables.map((key) => '{{' + key + '}}').join(' ')) : '',
    'Delay: ' + phase1Num(data.rate_limit?.delay_ms) + 'ms, jitter: ' + phase1Num(data.rate_limit?.jitter_ms) + 'ms',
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
    el.innerHTML = '<div class="text-sm text-gray-500 md:col-span-2 xl:col-span-4">Chua co message campaign queue.</div>';
    return;
  }

  const status = selected.by_status || {};
  const accountRows = Array.isArray(selected.by_account) ? selected.by_account.slice(0, 8) : [];
  el.innerHTML =
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Campaign</div>' +
      '<div class="mt-2 text-sm font-semibold text-white mono break-all">' + escHtml(selected.campaign_id || '') + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Targets ' + phase1Num(selected.unique_targets) + ' / actions ' + phase1Num(selected.total) + '</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Pending</div>' +
      '<div class="mt-2 text-2xl font-semibold text-cyan-300">' + phase1Num(selected.pending) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Queued ' + phase1Num(status.queued) + ' / approved ' + phase1Num(status.approved) + ' / running ' + phase1Num(status.running) + '</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Sent</div>' +
      '<div class="mt-2 text-2xl font-semibold text-emerald-300">' + phase1Num(selected.sent) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Skipped ' + phase1Num(selected.skipped) + '</div>' +
    '</div>' +
    '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
      '<div class="text-xs uppercase tracking-[0.12em] text-gray-500">Failed</div>' +
      '<div class="mt-2 text-2xl font-semibold text-red-300">' + phase1Num(selected.failed) + '</div>' +
      '<div class="mt-1 text-xs text-gray-500">Updated ' + escHtml(formatDateTime(selected.updated_at)) + '</div>' +
    '</div>' +
    accountRows.map((account) =>
      '<div class="rounded-lg border border-gray-800 bg-gray-950 p-3">' +
        '<div class="text-sm font-medium text-white">' + escHtml(phase1AccountLabel(account.account_id)) + '</div>' +
        '<div class="mt-1 text-xs text-gray-600 mono">' + escHtml(account.account_id || '') + '</div>' +
        '<div class="mt-2 text-xs text-gray-500">Sent ' + phase1Num(account.sent) + ' / pending ' + phase1Num(account.pending) + ' / failed ' + phase1Num(account.failed) + '</div>' +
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
    setPhase1Status('Tai message campaign stats loi: ' + e.message, 'text-red-400');
  }
}

async function dryRunPhase1MessageCampaign() {
  try {
    const data = await phase1Post('/message-campaigns', buildPhase1MessageCampaignBody(true));
    document.getElementById('phase1CampaignResult').textContent = formatPhase1CampaignPlan(data);
    phase1Data.messageCampaignStats = data.stats || phase1Data.messageCampaignStats;
    renderPhase1MessageCampaignStats();
    setPhase1Status('Dry run message campaign OK.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1CampaignResult').textContent = 'Dry run loi: ' + e.message;
    setPhase1Status('Dry run message campaign loi: ' + e.message, 'text-red-400');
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
    setPhase1Status('Da tao message campaign queue: ' + phase1Num(data.enqueued) + ' actions.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1CampaignResult').textContent = 'Create queue loi: ' + e.message;
    setPhase1Status('Create message campaign loi: ' + e.message, 'text-red-400');
  }
}

async function approvePhase1MessageCampaign() {
  const campaignId = activePhase1CampaignId();
  if (!campaignId) {
    alert('Nhap campaign_id.');
    return;
  }
  try {
    const data = await phase1Post('/message-campaigns/' + encodeURIComponent(campaignId) + '/approve', {
      account_id: document.getElementById('phase1QueueAccountFilter')?.value || undefined,
    });
    document.getElementById('phase1CampaignResult').textContent = 'Approved ' + phase1Num(data.approved) + ' queued actions.';
    phase1Data.messageCampaignStats = data.stats;
    await refreshPhase1Queue();
    setPhase1Status('Da approve campaign queue.', 'text-emerald-400');
  } catch (e) {
    setPhase1Status('Approve campaign loi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1MessageCampaignNext(accountId) {
  const campaignId = activePhase1CampaignId();
  if (!campaignId) {
    alert('Nhap campaign_id.');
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
    document.getElementById('phase1CampaignResult').textContent = 'Executed ' + phase1Num((data.executed || []).length) + ', success ' + phase1Num(success) + '.';
    phase1Data.messageCampaignStats = data.stats;
    await refreshPhase1Queue();
    setPhase1Status('Da run campaign next.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1CampaignResult').textContent = 'Run campaign loi: ' + e.message;
    setPhase1Status('Run campaign loi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1MessageCampaignNextForAccount() {
  const accountId = document.getElementById('phase1QueueAccountFilter')?.value
    || phase1ParseLines(document.getElementById('phase1CampaignAccountIds')?.value || '')[0];
  if (!accountId) {
    alert('Chon account filter hoac nhap account id.');
    return;
  }
  await runPhase1MessageCampaignNext(accountId);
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
    setPhase1Status('Tải action queue lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1Queue() {
  const tbody = document.getElementById('phase1QueueTbody');
  if (!tbody) return;
  const statusFilter = document.getElementById('phase1QueueStatusFilter')?.value || 'all';
  const typeFilter = document.getElementById('phase1QueueTypeFilter')?.value || '';
  const accountFilter = document.getElementById('phase1QueueAccountFilter')?.value || '';
  const campaignFilter = (document.getElementById('phase1QueueCampaignFilter')?.value || '').trim().toLowerCase();
  let rows = Array.isArray(phase1Data.queue) ? phase1Data.queue.slice() : [];
  rows = rows.filter((action) => {
    if (statusFilter !== 'all' && action.status !== statusFilter) return false;
    if (typeFilter && action.type !== typeFilter) return false;
    if (accountFilter && action.account_id !== accountFilter) return false;
    if (campaignFilter && !String(action.campaign_id || '').toLowerCase().includes(campaignFilter)) return false;
    return true;
  }).sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  if (!rows.length) {
    tbody.innerHTML = phase1EmptyRow(9, 'Không có action phù hợp.');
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
      '<td><button onclick="openPhase1ActionApi(&quot;' + escHtml(action.action_id) + '&quot;)" class="text-indigo-300 hover:underline">' + escHtml(action.type || '—') + '</button></td>' +
      '<td><button onclick="setPhase1QueueCampaignFilter(&quot;' + escHtml(action.campaign_id || '') + '&quot;)" class="text-gray-300 hover:text-white mono max-w-[180px] truncate block">' + escHtml(action.campaign_id || '—') + '</button><div class="text-xs text-gray-600">' + escHtml(action.template_id || '') + '</div></td>' +
      '<td>' + escHtml(phase1AccountLabel(action.account_id)) + '<div class="text-xs text-gray-600 mono">' + escHtml(action.account_id || '') + '</div></td>' +
      '<td><div>' + escHtml(action.target_type || '—') + '</div><div class="text-xs text-gray-500 mono max-w-[220px] truncate">' + escHtml(action.target_id || '—') + '</div></td>' +
      '<td>' + phase1StatusBadge(action.status || 'queued') + (stale ? '<div class="mt-1 text-xs text-amber-300">running quá lâu</div>' : '') + (duplicate ? '<div class="mt-1 text-xs text-gray-500">duplicate/skipped</div>' : '') + '</td>' +
      '<td class="text-gray-500 whitespace-nowrap">' + escHtml(formatDateTime(action.created_at)) + '</td>' +
      '<td class="text-gray-500 whitespace-nowrap">' + escHtml(formatDateTime(action.updated_at)) + '</td>' +
      '<td class="space-x-2 whitespace-nowrap">' +
        (action.status === 'queued' ? '<button onclick="approvePhase1Action(&quot;' + escHtml(action.action_id) + '&quot;)" class="phase1-btn secondary">Approve</button>' : '') +
        '<button onclick="runPhase1Action(&quot;' + escHtml(action.action_id) + '&quot;)" class="phase1-btn secondary">Run</button>' +
        '<button onclick="openPhase1Drawer(&quot;Action JSON&quot;, &quot;' + escHtml(action.action_id) + '&quot;, phase1FindAction(&quot;' + escHtml(action.action_id) + '&quot;))" class="phase1-btn secondary">JSON</button>' +
      '</td>' +
    '</tr>';
  }).join('');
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
    alert('Chọn account và target id.');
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
    document.getElementById('phase1ActionResult').textContent = 'Đã tạo queued action ' + data.action_id;
    await refreshPhase1Queue();
  } catch (e) {
    document.getElementById('phase1ActionResult').textContent = 'Lỗi: ' + e.message;
  }
}

async function approvePhase1Action(actionId) {
  try {
    await phase1Post('/action-queue/' + encodeURIComponent(actionId) + '/approve', {});
    setPhase1Status('Đã approve ' + actionId + '.', 'text-emerald-400');
    await refreshPhase1Queue();
  } catch (e) {
    setPhase1Status('Approve lỗi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1Action(actionId) {
  try {
    const data = await phase1Post('/action-queue/run-next', { action_id: actionId });
    openPhase1Drawer('Run result', actionId, data);
    await refreshPhase1Queue();
    await refreshPhase1Leads();
    await refreshPhase1Groups();
  } catch (e) {
    setPhase1Status('Run action lỗi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1Next() {
  try {
    const data = await phase1Post('/action-queue/run-next', {});
    openPhase1Drawer('Run next result', data.action_id || '', data);
    await refreshPhase1Queue();
    await refreshPhase1Leads();
    await refreshPhase1Groups();
  } catch (e) {
    setPhase1Status('Run next lỗi: ' + e.message, 'text-red-400');
  }
}

async function runPhase1NextForAccount() {
  const accountId = document.getElementById('phase1QueueAccountFilter').value || document.getElementById('phase1NewActionAccount').value;
  if (!accountId) {
    alert('Chọn account filter hoặc account tạo action.');
    return;
  }
  try {
    const data = await phase1Post('/action-queue/run-next', { account_id: accountId });
    openPhase1Drawer('Run next account result', accountId, data);
    await refreshPhase1Queue();
    await refreshPhase1Leads();
    await refreshPhase1Groups();
  } catch (e) {
    setPhase1Status('Run next theo account lỗi: ' + e.message, 'text-red-400');
  }
}

function openPhase1ActionApi(actionId) {
  const action = phase1FindAction(actionId);
  if (!action) return;
  const map = {
    resolve_phone: 'findUser',
    inspect_group: 'getGroupLinkInfo',
    join_group: 'joinGroupLink',
    scan_group_member: 'getGroupInfo',
    send_message: 'sendMessage',
    send_friend_request: 'sendFriendRequest',
    invite_group: 'inviteUserToGroups',
    post_group: 'sendMessage',
    update_profile: 'updateProfile',
  };
  const method = map[action.type] || '';
  if (!method) return;
  switchTab('api');
  syncAccountSelectors(action.account_id || '');
  selectMethod(method);
  const payload = action.payload || {};
  let args = [];
  if (action.type === 'resolve_phone') args = [action.target_id];
  else if (action.type === 'inspect_group') args = [{ link: action.target_id }];
  else if (action.type === 'join_group') args = [payload.group_link || action.target_id];
  else if (action.type === 'scan_group_member') args = [action.target_id];
  else if (action.type === 'send_message' || action.type === 'post_group') args = [{ msg: payload.message || payload.msg || '' }, action.target_id, action.target_type === 'group' ? 1 : 0];
  else if (action.type === 'send_friend_request') args = [payload.message || payload.msg || '', action.target_id];
  else if (action.type === 'invite_group') args = [payload.user_id || action.target_id, payload.group_ids || payload.group_id || []];
  else if (action.type === 'update_profile') args = [payload];
  document.getElementById('argsInput').value = JSON.stringify(args, null, 2);
}

function openPhase1Drawer(title, meta, data) {
  document.getElementById('phase1DrawerTitle').textContent = title || 'Raw JSON';
  document.getElementById('phase1DrawerMeta').textContent = meta || '';
  document.getElementById('phase1DrawerBody').textContent = JSON.stringify(data || {}, null, 2);
  document.getElementById('phase1JsonDrawer').classList.add('open');
}

function closePhase1Drawer() {
  document.getElementById('phase1JsonDrawer').classList.remove('open');
}

async function refreshPhase1Notifications() {
  try {
    phase1Data.notifications = await phase1Request('/notifications');
    renderPhase1Notifications();
    renderPhase1Dashboard();
  } catch (e) {
    setPhase1Status('Tải notifications lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1NotificationList(targetId, limit = 100) {
  const el = document.getElementById(targetId);
  if (!el) return;
  const items = (Array.isArray(phase1Data.notifications) ? phase1Data.notifications.slice() : [])
    .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))
    .slice(0, limit);
  if (!items.length) {
    el.innerHTML = '<div class="px-4 py-6 text-sm text-gray-500">Chưa có notification.</div>';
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
          (eventId ? '<div class="text-xs text-gray-600 mono mt-1">event: ' + escHtml(eventId) + '</div>' : '') +
        '</div>' +
        '<div class="flex gap-2 shrink-0">' +
          (eventId ? '<button onclick="prefillPhase1SyncEvent(&quot;' + escHtml(eventId) + '&quot;, &quot;' + escHtml(item.account_id || '') + '&quot;)" class="phase1-btn secondary">Sync</button>' : '') +
          '<button onclick="openPhase1Drawer(&quot;Notification JSON&quot;, &quot;' + escHtml(item.notification_id || '') + '&quot;, phase1FindNotification(&quot;' + escHtml(item.notification_id || '') + '&quot;))" class="phase1-btn secondary">JSON</button>' +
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
    setPhase1Status('Tải CRM config lỗi: ' + e.message, 'text-red-400');
  }
}

function renderPhase1CrmConfig() {
  const el = document.getElementById('phase1CrmEnv');
  if (!el) return;
  const cfg = phase1Data.crmConfig || {};
  const rows = [
    ['ZALOCRM_BASE_URL', cfg.base_url_configured ? 'configured' : 'not configured'],
    ['Sync path', cfg.sync_path || '/api/zca-js/conversations/sync'],
    ['Mock allowed', cfg.mock_allowed ? 'true' : 'false'],
    ['Secret', cfg.has_secret ? 'configured' : 'not configured'],
    ['Org ID', cfg.has_org_id ? 'configured' : 'not configured'],
    ['API key', cfg.has_api_key ? 'configured' : 'not configured'],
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
    document.getElementById('phase1StageResult').textContent = 'Updated phone_lead=' + data.updated.phone_lead + ', group_members=' + data.updated.group_members;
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
    setPhase1Status('Đã gọi sync ZaloCRM.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1CrmResult').textContent = 'Lỗi sync: ' + e.message;
    setPhase1Status('Sync ZaloCRM lỗi: ' + e.message, 'text-red-400');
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
    setPhase1Status('Đã lưu event vào Phase 1.', 'text-emerald-400');
  } catch (e) {
    document.getElementById('phase1CrmResult').textContent = 'Lỗi save event: ' + e.message;
  }
}

async function sendPhase1TestNotification() {
  try {
    const accountId = document.getElementById('phase1SyncAccountId').value.trim() || document.getElementById('phase1NewActionAccount').value || undefined;
    const data = await phase1Post('/notifications/test', {
      type: 'new_inbox',
      account_id: accountId,
      thread_id: document.getElementById('phase1StageCustomerId').value.trim() || 'test-thread',
      message: 'Phase1 UI test notification',
    });
    openPhase1Drawer('Test notification', data.notification_id, data);
    await refreshPhase1Notifications();
  } catch (e) {
    setPhase1Status('Test notification lỗi: ' + e.message, 'text-red-400');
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
      title: 'Phase1 group members' + (groupId ? (' · ' + groupId) : ''),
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
    document.getElementById('phase1MembersResult').textContent = 'Đã lưu CSV vào Data tab: ' + dataset.title;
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
      title: 'Phase1 ' + type,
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
    alert('Tải dataset lỗi: ' + e.message);
  }
}

function normalizeListenerPayloadForPhase1(cacheId) {
  const item = phase1ListenerEvents[cacheId];
  if (!item) throw new Error('Không tìm thấy listener event.');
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
    setPhase1Status('Đã lưu listener event vào Phase 1: ' + data.event.event_id, 'text-emerald-400');
    await refreshPhase1Notifications();
    return data;
  } catch (e) {
    setPhase1Status('Lưu listener event lỗi: ' + e.message, 'text-red-400');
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
    document.getElementById('phase1CrmResult').textContent = 'Lỗi sync listener event: ' + e.message;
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
  document.getElementById('qrStatus').textContent = '\u{1F389} Th\u00E0nh c\u00F4ng! ownId: ' + (ownId || accountId || '');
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
      const accounts = Array.isArray(d.data) ? d.data : [];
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
      document.getElementById('qrStatus').textContent = '⚠️ Đã quét nhưng chưa thấy account mới. Bấm Refresh tài khoản hoặc Reload QR Code.';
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
  qrKnownAccountIds = accountsCache.map(a => a.accountId);
  document.getElementById('qrContainer').classList.remove('hidden');
  document.getElementById('qrStatus').textContent = '⏳ Đang lấy QR code...';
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
    document.getElementById('qrStatus').textContent = '📱 Mở Zalo và quét QR này';
    document.getElementById('qrReloadBtn').disabled = false;
  });
  qrES.addEventListener('expired',  () => {
    stopQrAccountPolling();
    document.getElementById('qrStatus').textContent = '⚠️ QR hết hạn. Bấm Reload QR Code để lấy mã mới.';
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
      ? '⏳ Kết nối QR bị ngắt sau khi quét. Đang kiểm tra account mới...'
      : qrHasImage
      ? '⚠️ Kết nối QR bị ngắt trong lúc chờ quét. Bấm Reload QR Code để lấy mã mới.'
      : '❌ Không kết nối được luồng QR. Kiểm tra server log hoặc proxy rồi thử lại.';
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
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') sendRequest();
});

// ── Proxy management ──────────────────────────────────────
let proxyPanelOpen = true;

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
    users: 'Danh sách user',
  };
  const base = labelMap[type] || 'Dataset';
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
  if (!confirm('Xóa dataset "' + title + '"?')) return;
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
    wrap.innerHTML = '<div class="text-sm text-gray-500">Chọn dataset để xem preview.</div>';
    return;
  }
  if (!dataSet.rows.length) {
    wrap.innerHTML = '<div class="text-sm text-gray-500">Dataset này không có dòng dữ liệu.</div>';
    return;
  }

  const head = dataSet.columns.map((col) => '<th class="px-4 py-3 font-medium whitespace-nowrap">' + escHtml(col) + '</th>').join('');
  const body = dataSet.rows.slice(0, 200).map((row) =>
    '<tr class="border-t border-gray-800">' +
      dataSet.columns.map((col) => '<td class="px-4 py-3 text-sm text-gray-200 align-top whitespace-nowrap">' + escHtml(row[col] ?? '') + '</td>').join('') +
    '</tr>'
  ).join('');

  wrap.innerHTML =
    '<div class="text-xs text-gray-500 mb-3">Preview tối đa 200 dòng đầu tiên.</div>' +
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
    listEl.innerHTML = '<p class="text-xs text-gray-500">Chưa có dataset nào.</p>';
    titleEl.textContent = 'Chưa chọn dataset';
    metaEl.textContent = 'Xuất CSV từ chat sẽ xuất hiện ở đây.';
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
  titleEl.textContent = active?.title || 'Chưa chọn dataset';
  metaEl.textContent = active
    ? ((active.accountId || '—') + ' · ' + active.type + ' · ' + active.rows.length + ' dòng · ' + formatDateTime(active.createdAt))
    : 'Xuất CSV từ chat sẽ xuất hiện ở đây.';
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
          setAgentStatus('calling', '\u26A1', 'G\u1ECDi tool: ' + toolLabel(ev.name));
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
          chatHistory.push({ role: 'assistant', content: lastContent });
          persistActiveChatSession();
          const totalMs = ev.durationMs || (Date.now() - totalStart);
          const summary = document.createElement('div');
          summary.className = 'chat-total';
          summary.innerHTML = '<span>\u23F1 ' + fmtMs(totalMs) + '</span>' +
            '<span>\u{1F4CA} Prompt: ' + fmtNum(totalTokens.prompt) + ' tokens</span>' +
            '<span>\u270D Completion: ' + fmtNum(totalTokens.completion) + ' tokens</span>' +
            '<span>\u{1F4CB} Total: ' + fmtNum(totalTokens.total) + ' tokens</span>';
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
          btn.textContent = 'Xuất CSV vào Data';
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
      badge.textContent = 'AI tools: ' + st.toolCount + ' ✓';
      badge.className = 'text-xs text-emerald-400';
      btn.classList.add('hidden');
    } else {
      badge.textContent = 'AI tools: chưa sẵn sàng';
      badge.className = 'text-xs text-yellow-500';
      btn.classList.remove('hidden');
      btn.textContent = 'Kết nối Zalo MCP';
      btn.disabled = false;
      btn.className = 'text-xs px-2 py-1 rounded bg-indigo-700 hover:bg-indigo-600 text-white font-medium';
    }
  } catch { badge.textContent = 'AI tools: lỗi kết nối'; badge.className = 'text-xs text-red-400'; btn.classList.add('hidden'); }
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
    if (!d.ok) { alert('Lỗi: ' + (d.error || 'Unknown')); btn.disabled = false; btn.textContent = 'Kết nối Zalo MCP'; return; }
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
                ? '<div class="text-xs text-emerald-400 mt-1">\u25CF Zalo MCP \u0111\u00E3 k\u1EBFt n\u1ED1i \u00B7 ' + toolCount + ' tools</div>'
                : '<div class="text-xs text-gray-500 mt-1">\u25CB Zalo MCP ch\u01B0a k\u1EBFt n\u1ED1i</div>') +
            '</div>' +
            (connected
              ? '<button data-aid="' + escHtml(s.accountId) + '" onclick="mcpZaloDisconnect(this, this.dataset.aid)" class="shrink-0 text-xs px-3 py-1.5 rounded bg-red-900/60 hover:bg-red-800 text-red-200">Ng\u1EAFt Zalo MCP</button>'
              : '<button data-aid="' + escHtml(s.accountId) + '" onclick="mcpZaloConnect(this, this.dataset.aid)" class="shrink-0 text-xs px-3 py-1.5 rounded bg-indigo-700 hover:bg-indigo-600 text-white font-medium">K\u1EBFt n\u1ED1i Zalo MCP</button>') +
          '</div>';
        if (connected && toolCount > 0) {
          card += '<div class="border-t border-gray-800 px-4 py-2">' +
            '<button onclick="toggleSpecificMcpTools(this, &quot;' + escHtml(s.accountId) + '&quot;, &quot;zalo&quot;)" class="w-full flex items-center justify-between text-xs text-gray-400 hover:text-white py-1">' +
              '<span>\u26A1 Xem ' + toolCount + ' tools</span><span class="mcp-chevron transition-transform">\u25BC</span>' +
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
            '<div class="font-semibold text-white">payOS Payment Manager</div>' +
            '<div class="text-xs text-gray-500 truncate">Global MCP cho QR, checkout URL, webhook va theo doi thanh toan</div>' +
            (payosConnected
              ? '<div class="text-xs text-emerald-400 mt-1">\u25CF PayOS MCP \u0111\u00E3 k\u1EBFt n\u1ED1i \u00B7 ' + payosToolCount + ' tools</div>'
              : '<div class="text-xs text-gray-500 mt-1">\u25CB PayOS MCP ch\u01B0a k\u1EBFt n\u1ED1i</div>') +
          '</div>' +
          (payosConnected
            ? '<button onclick="mcpPayosDisconnect(this)" class="shrink-0 text-xs px-3 py-1.5 rounded bg-red-900/60 hover:bg-red-800 text-red-200">Ng\u1EAFt PayOS MCP</button>'
            : '<button onclick="mcpPayosConnect(this)" class="shrink-0 text-xs px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-medium">K\u1EBFt n\u1ED1i PayOS MCP</button>') +
        '</div>' +
        (payosConnected && payosToolCount > 0
          ? '<div class="border-t border-gray-800 px-4 py-2">' +
              '<button onclick="toggleSpecificMcpTools(this, &quot;global&quot;, &quot;payos&quot;)" class="w-full flex items-center justify-between text-xs text-gray-400 hover:text-white py-1">' +
                '<span>\u26A1 Xem ' + payosToolCount + ' tools</span><span class="mcp-chevron transition-transform">\u25BC</span>' +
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
      list.innerHTML = '<p class="text-xs text-gray-500 py-1">Kh\u00F4ng c\u00F3 tool.</p>';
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
            (params ? '<div class="text-gray-600 text-xs mb-1 uppercase tracking-wider">Parameters</div><pre class="text-blue-300 text-xs bg-gray-950 rounded p-2 overflow-auto max-h-32">' + escHtml(params) + '</pre>' : '') +
          '</div>' +
        '</div>';
      }).join('');
    }
  } catch (e) {
    list.innerHTML = '<p class="text-xs text-red-400 py-1">L\u1ED7i t\u1EA3i tools: ' + escHtml(String(e)) + '</p>';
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
    if (!d.ok) { alert('Lỗi: ' + (d.error || 'Unknown')); btn.disabled = false; btn.textContent = 'Kết nối Zalo MCP'; return; }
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
    if (!d.ok) { alert('Lỗi: ' + (d.error || 'Unknown')); btn.disabled = false; btn.textContent = 'Kết nối PayOS MCP'; return; }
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
    if (!mcpSt?.connected) { document.getElementById('toolsCount').textContent = '0'; document.getElementById('toolsList').innerHTML = '<div class="tp-empty">Chưa có AI tools</div>'; return; }
    const r = await fetch('/ui/mcp/tools?accountId=' + encodeURIComponent(accountId));
    toolsData = await r.json();
    document.getElementById('toolsCount').textContent = toolsData.length;
    renderTools(toolsData);
  } catch (e) {
    document.getElementById('toolsCount').textContent = '0';
    document.getElementById('toolsList').innerHTML = '<div class="tp-empty">Lỗi tải tools</div>';
  }
}

function renderTools(list) {
  const el = document.getElementById('toolsList');
  if (!list.length) { el.innerHTML = '<div class="tp-empty">Không tìm thấy tool</div>'; return; }
  el.innerHTML = list.map(t => {
    const label = TOOL_LABELS[t.name] || t.name;
    const params = t.parameters ? JSON.stringify(t.parameters, null, 2) : null;
    return '<div class="tp-card">' +
      '<div class="tp-card-head" onclick="this.parentElement.classList.toggle(&quot;open&quot;)">' +
        '<span class="tp-name">' + escHtml(t.name) + '</span>' +
        '<span class="tp-arrow">\u25BC</span>' +
      '</div>' +
      '<div class="tp-card-body">' +
        '<div class="tp-card-desc">' + escHtml(t.description || 'Không có mô t\u1EA3') + '</div>' +
        (params ? '<div class="tp-card-params-label">Parameters</div><div class="tp-card-params">' + escHtml(params) + '</div>' : '') +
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
  document.getElementById('toolsOverlay').classList.add('show');
  document.getElementById('toolsPanel').classList.add('open');
  document.getElementById('toolsSearch').value = '';
  if (!toolsData.length) fetchTools();
}

function closeToolsPanel() {
  document.getElementById('toolsOverlay').classList.remove('show');
  document.getElementById('toolsPanel').classList.remove('open');
}

// ── Init ───────────────────────────────────────────────────
renderMethodList();
renderHistory();
renderManageOverview();
restoreChatHistories();
restoreDataSets();
refreshDataTab();
loadMethodStatus();
refreshAccounts();
refreshProxies();
</script>
</body>
</html>`;
