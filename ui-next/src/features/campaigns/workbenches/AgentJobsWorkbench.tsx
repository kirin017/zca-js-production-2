import { useEffect, useState } from "react";
import { Ban, CheckCircle2, ClipboardCheck, Code2, Eye, Plus, RefreshCw, RotateCcw, XCircle } from "lucide-react";
import { ApiError } from "../../../shared/api/client";
import { Badge, Button, Panel, TableWrap } from "../../../shared/ui";
import { campaignApi } from "../campaignApi";
import type { AgentJob, AgentJobCreateRequest, AgentJobStatus, AgentJobType, Phase1Account } from "../campaignTypes";

const JOB_TYPES: AgentJobType[] = [
    "discover_sources",
    "inspect_candidates",
    "score_candidates",
    "analyze_care_sample",
    "build_mapping",
    "generate_content",
    "build_queue",
    "run_approved_queue",
    "audit_campaign",
];

const JOB_STATUSES: AgentJobStatus[] = ["queued", "running", "success", "failed", "blocked", "cancelled"];

type BusyState =
    | "load"
    | "create"
    | `claim:${string}`
    | `complete:${string}`
    | `fail:${string}`
    | `block:${string}`
    | `cancel:${string}`
    | `requeue:${string}`
    | `detail:${string}`
    | undefined;

function errorMessage(error: unknown) {
    return error instanceof ApiError ? error.message : String(error);
}

function statusTone(status: AgentJobStatus) {
    if (status === "success") return "success";
    if (status === "failed" || status === "blocked" || status === "cancelled") return "danger";
    if (status === "running") return "warning";
    return "neutral";
}

function formatDateTime(value?: string) {
    if (!value) return "Chưa có";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString("vi-VN");
}

function parseJsonObject(text: string, label: string) {
    const trimmed = text.trim();
    if (!trimmed) return undefined;
    const parsed = JSON.parse(trimmed) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error(`${label} phải là JSON object.`);
    }
    return parsed as Record<string, unknown>;
}

function parseList(text: string) {
    return [...new Set(text.split(/[,\n]/).map((item) => item.trim()).filter(Boolean))];
}

function summarizeJson(value: unknown) {
    if (!value) return "Chưa có";
    return JSON.stringify(value).slice(0, 120);
}

function upsertJob(current: AgentJob[], updated: AgentJob) {
    return current.some((job) => job.job_id === updated.job_id)
        ? current.map((job) => (job.job_id === updated.job_id ? updated : job))
        : [updated, ...current];
}

function accountOptionLabel(account: Phase1Account) {
    return [account.display_name, account.account_id, account.role, account.status].filter(Boolean).join(" - ");
}

export function AgentJobsWorkbench() {
    const [jobs, setJobs] = useState<AgentJob[]>([]);
    const [message, setMessage] = useState("Tải agent jobs để điều phối job AI/ops theo chiến dịch.");
    const [busy, setBusy] = useState<BusyState>();
    const [accountSuggestions, setAccountSuggestions] = useState<Phase1Account[]>([]);
    const [accountListMessage, setAccountListMessage] = useState("Đang tải account...");
    const [statusFilter, setStatusFilter] = useState<AgentJobStatus | "">("");
    const [typeFilter, setTypeFilter] = useState<AgentJobType | "">("");
    const [campaignFilter, setCampaignFilter] = useState("");
    const [assignedFilter, setAssignedFilter] = useState("");
    const [agentId, setAgentId] = useState("");
    const [selectedJobId, setSelectedJobId] = useState("");
    const [createType, setCreateType] = useState<AgentJobType>("generate_content");
    const [createPriority, setCreatePriority] = useState("50");
    const [createCampaignId, setCreateCampaignId] = useState("");
    const [createAccountId, setCreateAccountId] = useState("");
    const [createAssignedAgent, setCreateAssignedAgent] = useState("");
    const [createRequestedBy, setCreateRequestedBy] = useState("operator");
    const [createInputText, setCreateInputText] = useState("{}");
    const [createDependsOn, setCreateDependsOn] = useState("");
    const [outputText, setOutputText] = useState("{}");
    const [actionIdsText, setActionIdsText] = useState("");
    const [noteText, setNoteText] = useState("");
    const [requeuePriority, setRequeuePriority] = useState("50");
    const [requeueAssignedAgent, setRequeueAssignedAgent] = useState("");

    const selectedJob = jobs.find((job) => job.job_id === selectedJobId) ?? jobs[0];
    const filteredJobs = jobs.filter((job) => {
        if (statusFilter && job.status !== statusFilter) return false;
        if (typeFilter && job.type !== typeFilter) return false;
        if (campaignFilter.trim() && !job.campaign_id?.toLowerCase().includes(campaignFilter.trim().toLowerCase())) {
            return false;
        }
        if (
            assignedFilter.trim() &&
            !job.assigned_agent?.toLowerCase().includes(assignedFilter.trim().toLowerCase())
        ) {
            return false;
        }
        return true;
    });
    const counts = jobs.reduce<Record<string, number>>((acc, job) => {
        acc[job.status] = (acc[job.status] ?? 0) + 1;
        return acc;
    }, {});
    const issueCount = (counts.failed ?? 0) + (counts.blocked ?? 0) + (counts.cancelled ?? 0);

    async function loadJobs(successMessage?: string) {
        try {
            setBusy("load");
            const data = await campaignApi.agentJobs({
                status: statusFilter,
                type: typeFilter,
                campaignId: campaignFilter,
                assignedAgent: assignedFilter,
                limit: 200,
            });
            setJobs(data);
            setSelectedJobId((current) => (current && data.some((job) => job.job_id === current) ? current : ""));
            setMessage(successMessage ?? `Đã tải ${data.length} agent job.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function loadAccounts() {
        try {
            const nextAccounts = await campaignApi.phase1Accounts();
            const safeAccounts = Array.isArray(nextAccounts) ? nextAccounts : [];
            setAccountSuggestions(safeAccounts);
            setAccountListMessage(
                safeAccounts.length ? `${safeAccounts.length} account sẵn sàng chọn` : "Chưa có account để gợi ý",
            );
        } catch (error) {
            setAccountSuggestions([]);
            setAccountListMessage(`Không tải được account: ${errorMessage(error)}`);
        }
    }

    useEffect(() => {
        void loadJobs();
        void loadAccounts();
    }, []);

    function updateJob(updated: AgentJob, successMessage: string) {
        setJobs((current) => upsertJob(current, updated));
        setSelectedJobId(updated.job_id);
        setMessage(successMessage);
    }

    async function createJob() {
        let input: Record<string, unknown> | undefined;
        try {
            input = parseJsonObject(createInputText, "Input");
        } catch (error) {
            setMessage(errorMessage(error));
            return;
        }

        const priority = Number(createPriority);
        const body: AgentJobCreateRequest = {
            type: createType,
            priority: Number.isFinite(priority) ? priority : 0,
            campaign_id: createCampaignId.trim() || undefined,
            account_id: createAccountId.trim() || undefined,
            assigned_agent: createAssignedAgent.trim() || undefined,
            requested_by: createRequestedBy.trim() || undefined,
            input,
            depends_on: parseList(createDependsOn),
            action_ids: [],
        };

        try {
            setBusy("create");
            const created = await campaignApi.createAgentJob(body);
            updateJob(created, `Đã tạo job ${created.job_id}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function claimJob(jobId: string) {
        const trimmedAgentId = agentId.trim();
        if (!trimmedAgentId) {
            setMessage("Nhập Agent ID thao tác trước khi claim job.");
            return;
        }

        try {
            setBusy(`claim:${jobId}`);
            const claimed = await campaignApi.claimAgentJob({ job_id: jobId, agent_id: trimmedAgentId });
            updateJob(claimed, `Đã claim ${jobId} cho ${trimmedAgentId}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function openJobDetail(jobId: string) {
        try {
            setBusy(`detail:${jobId}`);
            const detail = await campaignApi.agentJob(jobId);
            setJobs((current) => upsertJob(current, detail));
            setSelectedJobId(detail.job_id);
            setMessage(`Đã tải detail job ${detail.job_id}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function completeJob(jobId: string) {
        let output: Record<string, unknown> | undefined;
        try {
            output = parseJsonObject(outputText, "Output");
        } catch (error) {
            setMessage(errorMessage(error));
            return;
        }

        try {
            setBusy(`complete:${jobId}`);
            const actionIds = parseList(actionIdsText);
            const completed = await campaignApi.completeAgentJob(jobId, {
                output,
                action_ids: actionIds.length ? actionIds : undefined,
            });
            updateJob(completed, `Đã hoàn tất ${jobId}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function markJob(jobId: string, nextStatus: "fail" | "block" | "cancel") {
        try {
            setBusy(`${nextStatus}:${jobId}`);
            const note = noteText.trim();
            const updated =
                nextStatus === "fail"
                    ? await campaignApi.failAgentJob(jobId, { error: note || undefined })
                    : nextStatus === "block"
                      ? await campaignApi.blockAgentJob(jobId, { reason: note || undefined })
                      : await campaignApi.cancelAgentJob(jobId, { reason: note || undefined });
            const label = nextStatus === "fail" ? "lỗi" : nextStatus === "block" ? "chặn" : "hủy";
            updateJob(updated, `Đã đánh dấu ${label} ${jobId}.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    async function requeueJob(jobId: string) {
        const priority = Number(requeuePriority);
        try {
            setBusy(`requeue:${jobId}`);
            const requeued = await campaignApi.requeueAgentJob(jobId, {
                priority: Number.isFinite(priority) ? priority : undefined,
                assigned_agent: requeueAssignedAgent.trim() || undefined,
                reason: noteText.trim() || undefined,
            });
            updateJob(requeued, `Đã đưa lại ${jobId} vào hàng đợi.`);
        } catch (error) {
            setMessage(errorMessage(error));
        } finally {
            setBusy(undefined);
        }
    }

    return (
        <section className="workbench-grid agent-job-workbench">
            <Panel title="Agent jobs" description="Điều phối job AI/ops có kiểm soát; không tự claim hay complete khi mở màn hình.">
                <div className="form-stack">
                    <datalist id="campaign-account-options">
                        {accountSuggestions.map((account) => (
                            <option
                                key={account.account_id}
                                value={account.account_id}
                                label={accountOptionLabel(account)}
                            />
                        ))}
                    </datalist>
                    <div className="agent-job-kpi-grid" aria-label="Tóm tắt agent jobs">
                        <button type="button" onClick={() => setStatusFilter(statusFilter === "queued" ? "" : "queued")}>
                            <span>Queued</span>
                            <strong>{counts.queued ?? 0}</strong>
                        </button>
                        <button type="button" onClick={() => setStatusFilter(statusFilter === "running" ? "" : "running")}>
                            <span>Running</span>
                            <strong>{counts.running ?? 0}</strong>
                        </button>
                        <button type="button" onClick={() => setStatusFilter(statusFilter === "success" ? "" : "success")}>
                            <span>Success</span>
                            <strong>{counts.success ?? 0}</strong>
                        </button>
                        <button type="button" onClick={() => setStatusFilter(statusFilter === "blocked" ? "" : "blocked")}>
                            <span>Issues</span>
                            <strong>{issueCount}</strong>
                        </button>
                    </div>
                    <div className="agent-job-control-grid">
                        <label>
                            Lọc status agent job
                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value as AgentJobStatus | "")}
                            >
                                <option value="">Tất cả</option>
                                {JOB_STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Lọc type agent job
                            <select
                                value={typeFilter}
                                onChange={(event) => setTypeFilter(event.target.value as AgentJobType | "")}
                            >
                                <option value="">Tất cả</option>
                                {JOB_TYPES.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Campaign agent job
                            <input
                                value={campaignFilter}
                                onChange={(event) => setCampaignFilter(event.target.value)}
                                placeholder="camp_content"
                            />
                        </label>
                        <label>
                            Assigned agent filter
                            <input
                                value={assignedFilter}
                                onChange={(event) => setAssignedFilter(event.target.value)}
                                placeholder="agent_mkt"
                            />
                        </label>
                    </div>
                    <label>
                        Agent ID thao tác
                        <input value={agentId} onChange={(event) => setAgentId(event.target.value)} placeholder="agent_mkt" />
                    </label>
                    <div className="button-row">
                        <Button icon={<RefreshCw size={16} aria-hidden="true" />} onClick={() => void loadJobs()} disabled={busy === "load"}>
                            {busy === "load" ? "Đang tải" : "Làm mới agent jobs"}
                        </Button>
                    </div>
                    <div className="agent-job-create-panel">
                        <strong>Tạo job mới</strong>
                        <div className="agent-job-form-grid">
                            <label>
                                Agent job type
                                <select value={createType} onChange={(event) => setCreateType(event.target.value as AgentJobType)}>
                                    {JOB_TYPES.map((type) => (
                                        <option key={type} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                Agent job priority
                                <input
                                    type="number"
                                    value={createPriority}
                                    onChange={(event) => setCreatePriority(event.target.value)}
                                />
                            </label>
                            <label>
                                Agent job campaign
                                <input value={createCampaignId} onChange={(event) => setCreateCampaignId(event.target.value)} />
                            </label>
                            <label>
                                Agent job account
                                <input
                                    list="campaign-account-options"
                                    value={createAccountId}
                                    onChange={(event) => setCreateAccountId(event.target.value)}
                                />
                            </label>
                            <label>
                                Agent job assigned agent
                                <input
                                    value={createAssignedAgent}
                                    onChange={(event) => setCreateAssignedAgent(event.target.value)}
                                />
                            </label>
                            <label>
                                Agent job requested by
                                <input value={createRequestedBy} onChange={(event) => setCreateRequestedBy(event.target.value)} />
                            </label>
                        </div>
                        <Badge tone={accountSuggestions.length ? "success" : "neutral"}>{accountListMessage}</Badge>
                        <label>
                            Agent job input JSON
                            <textarea value={createInputText} onChange={(event) => setCreateInputText(event.target.value)} />
                        </label>
                        <label>
                            Agent job dependencies
                            <input
                                value={createDependsOn}
                                onChange={(event) => setCreateDependsOn(event.target.value)}
                                placeholder="job_source_1, job_map_1"
                            />
                        </label>
                        <Button
                            variant="primary"
                            icon={<Plus size={16} aria-hidden="true" />}
                            onClick={() => void createJob()}
                            disabled={busy === "create"}
                        >
                            Tạo agent job
                        </Button>
                    </div>
                </div>
            </Panel>

            <Panel title="Preview & lifecycle" description={message}>
                <div className="agent-job-lifecycle-panel">
                    <div className="agent-job-lifecycle-grid">
                        <label>
                            Agent output JSON
                            <textarea value={outputText} onChange={(event) => setOutputText(event.target.value)} />
                        </label>
                        <label>
                            Agent action IDs
                            <input
                                value={actionIdsText}
                                onChange={(event) => setActionIdsText(event.target.value)}
                                placeholder="act_post_1, act_msg_2"
                            />
                        </label>
                        <label>
                            Agent reason/error note
                            <input
                                value={noteText}
                                onChange={(event) => setNoteText(event.target.value)}
                                placeholder="Missing source sheet"
                            />
                        </label>
                        <label>
                            Requeue priority
                            <input
                                type="number"
                                value={requeuePriority}
                                onChange={(event) => setRequeuePriority(event.target.value)}
                            />
                        </label>
                        <label>
                            Requeue assigned agent
                            <input
                                value={requeueAssignedAgent}
                                onChange={(event) => setRequeueAssignedAgent(event.target.value)}
                                placeholder="agent_ops"
                            />
                        </label>
                    </div>
                </div>
                <TableWrap>
                    <table className="data-table agent-job-table">
                        <thead>
                            <tr>
                                <th>Job</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Priority</th>
                                <th>Campaign</th>
                                <th>Agent</th>
                                <th>Updated</th>
                                <th>Output</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredJobs.slice(0, 100).map((job) => (
                                <tr key={job.job_id}>
                                    <td>
                                        <strong>{job.job_id}</strong>
                                        <span>{job.account_id || job.source_id || "Chưa có nguồn"}</span>
                                    </td>
                                    <td>{job.type}</td>
                                    <td>
                                        <Badge tone={statusTone(job.status)}>{job.status}</Badge>
                                    </td>
                                    <td>{job.priority}</td>
                                    <td>{job.campaign_id || "Chưa có"}</td>
                                    <td>
                                        {job.assigned_agent || "Chưa assign"}
                                        <span>{job.claimed_by ? `claimed: ${job.claimed_by}` : "chưa claim"}</span>
                                    </td>
                                    <td>{formatDateTime(job.updated_at)}</td>
                                    <td>{job.error || job.reason || summarizeJson(job.output)}</td>
                                    <td>
                                        <div className="table-action-row">
                                            <Button
                                                className="compact-button"
                                                icon={<ClipboardCheck size={14} aria-hidden="true" />}
                                                onClick={() => void claimJob(job.job_id)}
                                                disabled={busy === `claim:${job.job_id}` || job.status !== "queued"}
                                                aria-label={`Claim job ${job.job_id}`}
                                            >
                                                Claim
                                            </Button>
                                            <Button
                                                className="compact-button"
                                                icon={<CheckCircle2 size={14} aria-hidden="true" />}
                                                onClick={() => void completeJob(job.job_id)}
                                                disabled={busy === `complete:${job.job_id}`}
                                                aria-label={`Complete job ${job.job_id}`}
                                            >
                                                Complete
                                            </Button>
                                            <Button
                                                className="compact-button"
                                                icon={<XCircle size={14} aria-hidden="true" />}
                                                onClick={() => void markJob(job.job_id, "fail")}
                                                disabled={busy === `fail:${job.job_id}`}
                                                aria-label={`Fail job ${job.job_id}`}
                                            >
                                                Fail
                                            </Button>
                                            <Button
                                                className="compact-button"
                                                icon={<Ban size={14} aria-hidden="true" />}
                                                onClick={() => void markJob(job.job_id, "block")}
                                                disabled={busy === `block:${job.job_id}`}
                                                aria-label={`Block job ${job.job_id}`}
                                            >
                                                Block
                                            </Button>
                                            <Button
                                                className="compact-button"
                                                icon={<Ban size={14} aria-hidden="true" />}
                                                onClick={() => void markJob(job.job_id, "cancel")}
                                                disabled={busy === `cancel:${job.job_id}`}
                                                aria-label={`Cancel job ${job.job_id}`}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                className="compact-button"
                                                icon={<RotateCcw size={14} aria-hidden="true" />}
                                                onClick={() => void requeueJob(job.job_id)}
                                                disabled={busy === `requeue:${job.job_id}`}
                                                aria-label={`Requeue job ${job.job_id}`}
                                            >
                                                Requeue
                                            </Button>
                                            <Button
                                                className="compact-button"
                                                icon={<Eye size={14} aria-hidden="true" />}
                                                onClick={() => void openJobDetail(job.job_id)}
                                                disabled={busy === `detail:${job.job_id}`}
                                                aria-label={`Mở detail job ${job.job_id}`}
                                            >
                                                Detail
                                            </Button>
                                            <Button
                                                className="compact-button"
                                                icon={<Code2 size={14} aria-hidden="true" />}
                                                onClick={() => setSelectedJobId(job.job_id)}
                                                aria-label={`Xem JSON job ${job.job_id}`}
                                            >
                                                JSON
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {!filteredJobs.length ? (
                                <tr>
                                    <td colSpan={9}>Không có agent job phù hợp.</td>
                                </tr>
                            ) : null}
                        </tbody>
                    </table>
                </TableWrap>
                <div className="queue-json-panel">
                    <h3>JSON agent job</h3>
                    {selectedJob ? (
                        <pre>{JSON.stringify(selectedJob, null, 2)}</pre>
                    ) : (
                        <p className="muted-text">Chọn JSON ở một job để kiểm input/output, dependency và action liên quan.</p>
                    )}
                </div>
            </Panel>
        </section>
    );
}
