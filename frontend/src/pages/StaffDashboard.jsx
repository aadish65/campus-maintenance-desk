import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  MapPin,
  RefreshCw,
  UserRound,
  Wrench,
} from "lucide-react";
import {
  getAssignedComplaints,
  updateComplaintStatus,
} from "../services/complaintService";
import "../styles/staff-dashboard.css";

const STATUS_LABELS = {
  OPEN: "Open",
  IN_PROGRESS: "In progress",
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

const formatDate = (value) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
};

export default function StaffDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState("ACTIVE");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAssignedComplaints();
      setComplaints(Array.isArray(data.complaints) ? data.complaints : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load your assigned complaints. Check your connection and staff login."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const counts = useMemo(
    () => ({
      total: complaints.length,
      active: complaints.filter((item) => item.status !== "RESOLVED").length,
      progress: complaints.filter((item) => item.status === "IN_PROGRESS").length,
      resolved: complaints.filter((item) => item.status === "RESOLVED").length,
    }),
    [complaints]
  );

  const visibleComplaints = useMemo(() => {
    if (filter === "ACTIVE") {
      return complaints.filter((item) => item.status !== "RESOLVED");
    }
    if (filter === "RESOLVED") {
      return complaints.filter((item) => item.status === "RESOLVED");
    }
    return complaints;
  }, [complaints, filter]);

  const changeStatus = async (complaintId, status) => {
    setBusyId(complaintId);
    setError("");
    setNotice("");
    try {
      const result = await updateComplaintStatus(complaintId, status);
      const updated = result.complaint;
      setComplaints((current) =>
        current.map((item) =>
          item.id === complaintId
            ? {
                ...item,
                status: updated?.status || status,
                resolvedAt:
                  updated?.resolvedAt ??
                  (status === "RESOLVED" ? new Date().toISOString() : null),
              }
            : item
        )
      );
      setNotice(
        status === "RESOLVED"
          ? "Complaint marked as resolved."
          : "Complaint moved back to in-progress."
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not update this complaint."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="staff-dashboard">
      <div className="staff-heading">
        <div>
          <span className="welcome-tag">MAINTENANCE WORKSPACE</span>
          <h1>My Assigned Complaints</h1>
          <p>Review your assigned campus issues and keep their progress updated.</p>
        </div>
        <button
          className="staff-refresh"
          type="button"
          onClick={loadComplaints}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "staff-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="staff-stats">
        <article>
          <span>Total assigned</span>
          <strong>{counts.total}</strong>
          <ClipboardList size={19} />
        </article>
        <article>
          <span>Active work</span>
          <strong>{counts.active}</strong>
          <Wrench size={19} />
        </article>
        <article>
          <span>In progress</span>
          <strong>{counts.progress}</strong>
          <AlertCircle size={19} />
        </article>
        <article>
          <span>Resolved</span>
          <strong>{counts.resolved}</strong>
          <CheckCircle2 size={19} />
        </article>
      </div>

      {notice && <div className="staff-message staff-success">{notice}</div>}
      {error && (
        <div className="staff-message staff-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      <div className="staff-list-heading">
        <div>
          <h2>Work queue</h2>
          <p>Only complaints assigned to your account are shown.</p>
        </div>
        <div className="staff-filters" role="group" aria-label="Filter complaints">
          <button
            type="button"
            className={filter === "ACTIVE" ? "selected" : ""}
            onClick={() => setFilter("ACTIVE")}
          >
            Active
          </button>
          <button
            type="button"
            className={filter === "ALL" ? "selected" : ""}
            onClick={() => setFilter("ALL")}
          >
            All
          </button>
          <button
            type="button"
            className={filter === "RESOLVED" ? "selected" : ""}
            onClick={() => setFilter("RESOLVED")}
          >
            Resolved
          </button>
        </div>
      </div>

      {loading ? (
        <div className="staff-empty">Loading your assigned complaints...</div>
      ) : visibleComplaints.length === 0 ? (
        <div className="staff-empty">
          <ClipboardList size={31} />
          <strong>
            {filter === "RESOLVED"
              ? "No resolved complaints yet"
              : "No complaints assigned"}
          </strong>
          <span>
            {filter === "RESOLVED"
              ? "Resolved work will appear here."
              : "When the administrator assigns a complaint to you, it will appear here."}
          </span>
        </div>
      ) : (
        <div className="staff-complaint-list">
          {visibleComplaints.map((item) => {
            const isResolved = item.status === "RESOLVED";
            return (
              <article className="staff-complaint-card" key={item.id}>
                <div className="staff-card-top">
                  <div>
                    <span className="staff-category">{readable(item.category)}</span>
                    <h3>{item.title}</h3>
                  </div>
                  <span
                    className={`staff-status staff-status-${String(
                      item.status
                    ).toLowerCase()}`}
                  >
                    {STATUS_LABELS[item.status] || readable(item.status)}
                  </span>
                </div>

                <p className="staff-description">{item.description}</p>

                <div className="staff-meta">
                  <span>
                    <MapPin size={14} />
                    {item.block || "Location not specified"}
                    {item.room ? ` · Room ${item.room}` : ""}
                  </span>
                  <span>
                    <UserRound size={14} />
                    Reported by {item.reportedBy?.name || "Student"}
                  </span>
                  <span>
                    <CalendarDays size={14} />
                    {formatDate(item.createdAt)}
                  </span>
                </div>

                <div className="staff-card-bottom">
                  <div className="staff-priority">
                    Priority
                    <strong className={`priority-${String(item.priority).toLowerCase()}`}>
                      {PRIORITY_LABELS[item.priority] || readable(item.priority)}
                    </strong>
                  </div>
                  {isResolved ? (
                    <button
                      type="button"
                      className="staff-secondary-action"
                      disabled={busyId === item.id}
                      onClick={() => changeStatus(item.id, "IN_PROGRESS")}
                    >
                      {busyId === item.id ? "Updating..." : "Reopen work"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="staff-primary-action"
                      disabled={busyId === item.id}
                      onClick={() => changeStatus(item.id, "RESOLVED")}
                    >
                      <CheckCircle2 size={16} />
                      {busyId === item.id ? "Updating..." : "Mark as resolved"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="staff-result-count">
        Showing {visibleComplaints.length} of {complaints.length} assigned complaints
      </p>
    </section>
  );
}
