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
  ['api','listener','history','chat','manage','mcp','data'].forEach(t => {
    const panel = document.getElementById('panel-' + t);
    if (!panel) return;
    panel.classList.toggle('hidden', t !== name);
    if (['api','listener','chat','manage','mcp','data'].includes(t)) panel.classList.toggle('flex', t === name);
    document.getElementById('tab-' + t).className = t === name
      ? 'tab-active px-4 py-3 text-sm'
      : 'px-4 py-3 text-sm text-gray-400 hover:text-white';
  });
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
  ['selectedAccount', 'listenerAccount', 'manageAccount', 'chatAccount'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = accountId || '';
  });
  setChatAccount(accountId || '');
  renderManageAccountsBoard();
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
                 document.getElementById('chatAccount')];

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

  const div = document.createElement('div');
  div.className = 'bg-gray-900 rounded p-2 border border-gray-800';
  div.innerHTML = \`
    <div class="flex items-center gap-2 mb-1">
      <span class="text-xs font-bold \${color}">\${event}</span>
      <span class="text-xs text-gray-600">\${time}</span>
    </div>
    <pre class="text-xs \${color} overflow-x-auto">\${escHtml(text.substring(0, 2000))}\${text.length>2000?'\\n…':''}</pre>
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

async function startQRLogin() {
  if (qrES) qrES.close();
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
    document.getElementById('qrImage').src = 'data:image/png;base64,' + d.image;
    document.getElementById('qrStatus').textContent = '📱 Mở Zalo và quét QR này';
    document.getElementById('qrReloadBtn').disabled = false;
  });
  qrES.addEventListener('expired',  () => {
    document.getElementById('qrStatus').textContent = '⚠️ QR hết hạn. Bấm Reload QR Code để lấy mã mới.';
    document.getElementById('qrBtn').disabled = false;
    document.getElementById('qrReloadBtn').disabled = false;
  });
  qrES.addEventListener('scanned',  e => {
    const d = JSON.parse(e.data);
    document.getElementById('qrStatus').textContent = '✅ Đã quét! Xin chào ' + (d.displayName||'');
  });
  qrES.addEventListener('declined', () => {
    document.getElementById('qrStatus').textContent = '❌ Bị từ chối.';
    qrES.close();
    qrES = null;
    document.getElementById('qrBtn').disabled = false;
    document.getElementById('qrReloadBtn').disabled = false;
  });
  qrES.addEventListener('done', async e => {
    const d = JSON.parse(e.data);
    document.getElementById('qrStatus').textContent = '\u{1F389} Th\u00E0nh c\u00F4ng! ownId: ' + d.ownId;
    qrES.close();
    qrES = null;
    document.getElementById('qrBtn').disabled = false;
    document.getElementById('qrReloadBtn').disabled = false;
    chatAccountId = d.accountId;
    await refreshAccounts();
    await refreshManageAccountsOverview();
    syncAccountSelectors(d.accountId);
    if (document.getElementById('manageAccount').value === d.accountId) await loadAccountManager();
    setTimeout(closeLoginModal, 1500);
  });
  qrES.addEventListener('error', e => {
    try { document.getElementById('qrStatus').textContent = '❌ Lỗi: ' + JSON.parse(e.data).error; }
    catch { document.getElementById('qrStatus').textContent = '❌ Lỗi không xác định.'; }
    qrES.close();
    qrES = null;
    document.getElementById('qrBtn').disabled = false;
    document.getElementById('qrReloadBtn').disabled = false;
  });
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
