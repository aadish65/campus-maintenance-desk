
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    BarChart3,
    ClipboardList,
    Clock3,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
} from "lucide-react";
import { getAllComplaints } from "../services/complaintService";

const STATUS_LABELS = {
    OPEN: "Open",
    IN_PROGRESS: "In Progress",
    RESOLVED: "Resolved",
    REOPENED: "Reopened",
};

const PRIORITY_LABELS = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
    URGENT: "Urgent",
};

const readable = (value) =>
    String(value || "OTHER")
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function ReportsPage() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadReports = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getAllComplaints();
            setComplaints(
                Array.isArray(data.complaints) ? data.complaints : []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load reports. Check your admin login and backend."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadReports();
    }, [loadReports]);

    const summary = useMemo(() => {
        const total = complaints.length;

        const open = complaints.filter(
            (item) => item.status === "OPEN" || item.status === "REOPENED"
        ).length;

        const progress = complaints.filter(
            (item) => item.status === "IN_PROGRESS"
        ).length;

        const resolved = complaints.filter(
            (item) => item.status === "RESOLVED"
        ).length;

        const highPriority = complaints.filter(
            (item) =>
                item.priority === "HIGH" || item.priority === "URGENT"
        ).length;

        return {
            total,
            open,
            progress,
            resolved,
            highPriority,
        };
    }, [complaints]);

    const statusData = useMemo(
        () =>
            Object.entries(STATUS_LABELS).map(([key, label]) => ({
                key,
                label,
                count: complaints.filter((item) => item.status === key).length,
            })),
        [complaints]
    );

    const priorityData = useMemo(
        () =>
            Object.entries(PRIORITY_LABELS).map(([key, label]) => ({
                key,
                label,
                count: complaints.filter((item) => item.priority === key).length,
            })),
        [complaints]
    );

    const categoryData = useMemo(() => {
        const counts = {};

        complaints.forEach((item) => {
            const category = item.category || "OTHER";
            counts[category] = (counts[category] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([category, count]) => ({
                category,
                label: readable(category),
                count,
            }))
            .sort((a, b) => b.count - a.count);
    }, [complaints]);

    const maxCategoryCount = Math.max(
        1,
        ...categoryData.map((item) => item.count)
    );

    const maxStatusCount = Math.max(
        1,
        ...statusData.map((item) => item.count)
    );

    const maxPriorityCount = Math.max(
        1,
        ...priorityData.map((item) => item.count)
    );

    const cards = [
        {
            label: "Total Complaints",
            value: summary.total,
            icon: ClipboardList,
            color: "blue",
        },
        {
            label: "Open / Reopened",
            value: summary.open,
            icon: AlertCircle,
            color: "orange",
        },
        {
            label: "In Progress",
            value: summary.progress,
            icon: Clock3,
            color: "purple",
        },
        {
            label: "Resolved",
            value: summary.resolved,
            icon: CheckCircle2,
            color: "green",
        },
    ];

    return (
        <section className="reports-page">
            <div className="reports-heading">
                <div>
                    <span className="welcome-tag">CAMPUSDESK ANALYTICS</span>
                    <h1>Reports & Analytics</h1>
                    <p>
                        Understand complaint trends and campus maintenance performance.
                    </p>
                </div>

                <button
                    className="management-refresh"
                    onClick={loadReports}
                    disabled={loading}
                >
                    <RefreshCw size={16} className={loading ? "spin" : ""} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="management-message error" role="alert">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="management-empty">Loading reports...</div>
            ) : error ? null : (
                <>
                    <div className="report-summary-grid">
                        {cards.map((card) => {
                            const Icon = card.icon;

                            return (
                                <article className="report-stat-card" key={card.label}>
                                    <div className={`report-stat-icon ${card.color}`}>
                                        <Icon size={21} />
                                    </div>
                                    <span>{card.label}</span>
                                    <strong>{card.value}</strong>
                                </article>
                            );
                        })}
                    </div>

                    <div className="report-highlight">
                        <div>
                            <span>High and urgent priority complaints</span>
                            <strong>{summary.highPriority}</strong>
                        </div>
                        <div>
                            <span>Resolution rate</span>
                            <strong>
                                {summary.total
                                    ? `${Math.round((summary.resolved / summary.total) * 100)}%`
                                    : "0%"}
                            </strong>
                        </div>
                    </div>

                    <div className="report-panels">
                        <article className="panel report-panel">
                            <div className="report-panel-heading">
                                <div>
                                    <h3>Complaints by status</h3>
                                    <p>Current distribution of complaint statuses.</p>
                                </div>
                                <BarChart3 size={20} />
                            </div>

                            {statusData.map((item) => (
                                <div className="report-bar-row" key={item.key}>
                                    <div className="report-bar-label">
                                        <span>{item.label}</span>
                                        <strong>{item.count}</strong>
                                    </div>
                                    <div className="report-bar-track">
                                        <div
                                            className={`report-bar-fill ${item.key.toLowerCase()}`}
                                            style={{
                                                width: `${(item.count / maxStatusCount) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </article>

                        <article className="panel report-panel">
                            <div className="report-panel-heading">
                                <div>
                                    <h3>Complaints by priority</h3>
                                    <p>Distribution of reported urgency levels.</p>
                                </div>
                                <AlertCircle size={20} />
                            </div>

                            {priorityData.map((item) => (
                                <div className="report-bar-row" key={item.key}>
                                    <div className="report-bar-label">
                                        <span>{item.label}</span>
                                        <strong>{item.count}</strong>
                                    </div>
                                    <div className="report-bar-track">
                                        <div
                                            className={`report-bar-fill ${item.key.toLowerCase()}`}
                                            style={{
                                                width: `${(item.count / maxPriorityCount) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </article>
                    </div>

                    <article className="panel report-panel category-report">
                        <div className="report-panel-heading">
                            <div>
                                <h3>Complaints by category</h3>
                                <p>Most frequently reported maintenance categories.</p>
                            </div>
                            <ClipboardList size={20} />
                        </div>

                        {categoryData.length === 0 ? (
                            <div className="management-empty">
                                No category data available yet.
                            </div>
                        ) : (
                            categoryData.map((item) => (
                                <div className="report-bar-row" key={item.category}>
                                    <div className="report-bar-label">
                                        <span>{item.label}</span>
                                        <strong>{item.count}</strong>
                                    </div>
                                    <div className="report-bar-track">
                                        <div
                                            className="report-bar-fill category"
                                            style={{
                                                width: `${(item.count / maxCategoryCount) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))
                        )}
                    </article>

                    <p className="report-footnote">
                        Reports are calculated from complaint records currently stored
                        in CampusDesk. Refresh to load the latest records.
                    </p>
                </>
            )}
        </section>
    );
}
