import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, ClipboardList, Search, RefreshCw, UserRound, MapPin, CalendarDays } from "lucide-react";
import {
  getAllComplaints,
  getMaintenanceStaff,
  assignComplaint,
  updateComplaintPriority,
} from "../services/complaintService";
import "../styles/complaints.css";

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
  String(value || "OTHER").replaceAll("_", " ").toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDate = (value) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
};

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [complaintData, staffData] = await Promise.all([
        getAllComplaints(),
        getMaintenanceStaff(),
      ]);
      setComplaints(Array.isArray(complaintData.complaints) ? complaintData.complaints : []);
      setStaff(Array.isArray(staffData.staff) ? staffData.staff : []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load complaints. Check that the backend is running and you are logged in as Admin.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const categories = useMemo(
    () => [...new Set(complaints.map((item) => item.category).filter(Boolean))].sort(),
    [complaints]
  );

  const filteredComplaints = useMemo(() => {
    const query = search.trim().toLowerCase();
    return complaints.filter((item) => {
      const searchable = [
        item.title, item.description, item.block, item.room,
        item.reportedBy?.name, item.reportedBy?.email,
      ].join(" ").toLowerCase();

      return (!query || searchable.includes(query))
        && (statusFilter === "ALL" || item.status === statusFilter)
        && (priorityFilter === "ALL" || item.priority === priorityFilter)
        && (categoryFilter === "ALL" || item.category === categoryFilter);
    });
  }, [complaints, search, statusFilter, priorityFilter, categoryFilter]);

  const counts = useMemo(() => ({
    total: complaints.length,
    open: complaints.filter((item) => item.status === "OPEN" || item.status === "REOPENED").length,
    progress: complaints.filter((item) => item.status === "IN_PROGRESS").length,
    resolved: complaints.filter((item) => item.status === "RESOLVED").length,
  }), [complaints]);

  const handlePriority = async (complaintId, priority) => {
    setBusyId(complaintId);
    setNotice("");
    setError("");
    try {
      await updateComplaintPriority(complaintId, priority);
      setComplaints((current) => current.map((item) =>
        item.id === complaintId ? { ...item, priority } : item
      ));
      setNotice("Complaint priority updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update complaint priority.");
    } finally {
      setBusyId(null);
    }
  };

  const handleAssign = async (complaintId, staffId) => {
    if (!staffId) return;
    setBusyId(complaintId);
    setNotice("");
    setError("");
    try {
      const result = await assignComplaint(complaintId, Number(staffId));
      setComplaints((current) => current.map((item) =>
        item.id === complaintId
          ? {
              ...item,
              assignedTo: result.complaint?.assignedTo || staff.find((person) => person.id === Number(staffId)),
              assignedToId: Number(staffId),
              status: result.complaint?.status || "IN_PROGRESS",
            }
          : item
      ));
      setNotice("Complaint assigned successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not assign this complaint.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="complaints-page">
      <div className="complaints-page-heading">
        <div>
          <span className="welcome-tag">CAMPUSDESK WORKSPACE</span>
          <h1>Complaint Management</h1>
          <p>Review campus issues, set priorities and assign maintenance staff.</p>
        </div>
        <button className="complaints-refresh" onClick={loadData} disabled={loading}>
          <RefreshCw size={16} className={loading ? "spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="complaint-summary">
        <article><span>Total complaints</span><strong>{counts.total}</strong></article>
        <article><span>Open / reopened</span><strong>{counts.open}</strong></article>
        <article><span>In progress</span><strong>{counts.progress}</strong></article>
        <article><span>Resolved</span><strong>{counts.resolved}</strong></article>
      </div>

      <div className="complaint-toolbar">
        <label className="complaint-search">
          <Search size={17} />
          <input value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title, location or student..." />
        </label>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
          <option value="ALL">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} aria-label="Filter by priority">
          <option value="ALL">All priorities</option>
          {Object.entries(PRIORITY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category">
          <option value="ALL">All categories</option>
          {categories.map((value) => <option key={value} value={value}>{readable(value)}</option>)}
        </select>
      </div>

      {notice && <div className="complaint-notice success">{notice}</div>}
      {error && <div className="complaint-notice error"><AlertCircle size={17} />{error}</div>}

      {loading ? (
        <div className="complaints-empty">Loading complaints...</div>
      ) : filteredComplaints.length === 0 ? (
        <div className="complaints-empty">
          <ClipboardList size={30} />
          <strong>No complaints found</strong>
          <span>{complaints.length ? "Try changing your search or filters." : "Student complaints will appear here when submitted."}</span>
        </div>
      ) : (
        <div className="complaint-cards">
          {filteredComplaints.map((item) => (
            <article className="admin-complaint-card" key={item.id}>
              <div className="admin-complaint-top">
                <div>
                  <span className="complaint-category">{readable(item.category)}</span>
                  <h3>{item.title}</h3>
                </div>
                <span className={`complaint-status status-${String(item.status).toLowerCase()}`}>
                  {STATUS_LABELS[item.status] || readable(item.status)}
                </span>
              </div>

              <p className="admin-complaint-description">{item.description}</p>

              <div className="admin-complaint-meta">
                <span><MapPin size={14} /> {item.block}{item.room ? ` · Room ${item.room}` : ""}</span>
                <span><UserRound size={14} /> {item.reportedBy?.name || "Student"}</span>
                <span><CalendarDays size={14} /> {formatDate(item.createdAt)}</span>
              </div>

              <div className="admin-complaint-actions">
                <label>
                  <span>Priority</span>
                  <select value={item.priority} disabled={busyId === item.id}
                    onChange={(event) => handlePriority(item.id, event.target.value)}>
                    {Object.entries(PRIORITY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                <label className="assign-control">
                  <span>Assign to maintenance staff</span>
                  <select value={item.assignedToId || item.assignedTo?.id || ""}
                    disabled={busyId === item.id || staff.length === 0}
                    onChange={(event) => handleAssign(item.id, event.target.value)}>
                    <option value="" disabled>{staff.length ? "Select staff member" : "No staff accounts found"}</option>
                    {staff.map((person) => (
                      <option key={person.id} value={person.id}>{person.name} ({person.email})</option>
                    ))}
                  </select>
                </label>
                {busyId === item.id && <span className="saving-label">Saving...</span>}
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="complaints-result-count">Showing {filteredComplaints.length} of {complaints.length} complaints</p>
    </section>
  );
}
