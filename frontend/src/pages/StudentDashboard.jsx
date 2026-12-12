
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  ClipboardList,
  Clock3,
  CheckCircle2,
  AlertCircle,
  MapPin,
  ArrowUpRight,
  Wrench,
  Zap,
  Droplets,
  Armchair,
  Sparkles,
  CalendarDays,
  ChevronRight,
} from "lucide-react";
import {
  getMyComplaints,
  submitComplaint,
} from "../services/complaintService";

const initialForm = {
  title: "",
  category: "Electrical",
  priority: "Medium",
  location: "",
  description: "",
};

const categoryDetails = {
  ELECTRICAL: { label: "Electrical", icon: Zap, color: "orange" },
  PLUMBING: { label: "Plumbing", icon: Droplets, color: "blue" },
  CLEANING: { label: "Cleaning", icon: Sparkles, color: "green" },
  FURNITURE: { label: "Furniture", icon: Armchair, color: "purple" },
  INTERNET: { label: "Internet", icon: Wrench, color: "blue" },
  OTHER: { label: "Other", icon: Wrench, color: "blue" },
};

const categoryValues = {
  Electrical: "ELECTRICAL",
  Plumbing: "PLUMBING",
  Cleaning: "CLEANING",
  Furniture: "FURNITURE",
  Internet: "INTERNET",
  Other: "OTHER",
};

const priorityValues = {
  Low: "LOW",
  Medium: "MEDIUM",
  High: "HIGH",
  Urgent: "URGENT",
};

const priorityDetails = {
  LOW: { label: "Low", className: "low" },
  MEDIUM: { label: "Medium", className: "medium" },
  HIGH: { label: "High", className: "high" },
  URGENT: { label: "Urgent", className: "high" },
};

const statusDetails = {
  OPEN: { label: "Open", className: "open" },
  IN_PROGRESS: { label: "In Progress", className: "progress" },
  RESOLVED: { label: "Resolved", className: "resolved" },
  REOPENED: { label: "Reopened", className: "open" },
};

function formatComplaint(complaint) {
  const category = categoryDetails[complaint.category] || categoryDetails.OTHER;
  const priority = priorityDetails[complaint.priority] || priorityDetails.MEDIUM;
  const status = statusDetails[complaint.status] || statusDetails.OPEN;
  const createdAt = new Date(complaint.createdAt);

  return {
    ...complaint,
    category: category.label,
    priority,
    status,
    location: complaint.room
      ? `${complaint.block} · Room ${complaint.room}`
      : complaint.block,
    date: Number.isNaN(createdAt.getTime())
      ? "Date unavailable"
      : createdAt.toLocaleString(undefined, {
          dateStyle: "medium",
          timeStyle: "short",
        }),
    icon: category.icon,
    color: category.color,
  };
}

function parseLocation(location) {
  const normalizedLocation = location.trim().replace(/\s+/g, " ");
  const labeledRoomMatch = normalizedLocation.match(
    /\broom\s*#?\s*(\d+[A-Za-z]?|[A-Za-z]-?\d+)\b/i
  );
  const trailingNumberMatch = normalizedLocation.match(
    /(?:[,·|/-]\s*|\s+)(\d+[A-Za-z]?)$/
  );
  const trailingContext = trailingNumberMatch
    ? normalizedLocation.slice(0, trailingNumberMatch.index)
    : "";
  const roomMatch =
    labeledRoomMatch ||
    (trailingNumberMatch &&
    !/\b(?:floor|level|building|block)\s*$/i.test(trailingContext)
      ? trailingNumberMatch
      : null);

  if (!roomMatch) {
    return { block: normalizedLocation, room: null };
  }

  const block = normalizedLocation
    .slice(0, roomMatch.index)
    .replace(/[,\s·|/-]+$/, "")
    .trim();

  return {
    block,
    room: roomMatch[1],
  };
}

function getRequestErrorMessage(error, fallback) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.request) {
    return "Could not connect to CampusDesk. Check that the backend is running.";
  }

  return fallback;
}

async function requestComplaints() {
  const data = await getMyComplaints();
  if (!Array.isArray(data.complaints)) {
    throw new Error("Unexpected complaint response from the server.");
  }

  return data.complaints.map(formatComplaint);
}

function StudentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const loadComplaints = useCallback(async () => {
    setLoadError("");

    try {
      setComplaints(await requestComplaints());
    } catch (error) {
      setLoadError(
        getRequestErrorMessage(error, "Unable to load your complaints.")
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;

    requestComplaints()
      .then((loadedComplaints) => {
        if (isCurrent) {
          setComplaints(loadedComplaints);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setLoadError(
            getRequestErrorMessage(error, "Unable to load your complaints.")
          );
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  function handleFormChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    setSubmitError("");
  }

  function openComplaintForm() {
    setSelectedComplaint(null);
    setSubmitError("");
    setShowForm(true);
  }

  function closeComplaintForm() {
    if (isSubmitting) {
      return;
    }

    setSubmitError("");
    setShowForm(false);
  }

  const stats = [
    {
      label: "Total Complaints",
      value: complaints.length,
      icon: ClipboardList,
      color: "blue",
    },
    {
      label: "Pending",
      value: complaints.filter(
        (c) =>
          c.status.label === "Open" || c.status.label === "Reopened"
      ).length,
      icon: AlertCircle,
      color: "orange",
    },
    {
      label: "In Progress",
      value: complaints.filter((c) => c.status.label === "In Progress").length,
      icon: Clock3,
      color: "purple",
    },
    {
      label: "Resolved",
      value: complaints.filter((c) => c.status.label === "Resolved").length,
      icon: CheckCircle2,
      color: "green",
    },
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) {
      return;
    }

    const locationFields = parseLocation(form.location);
    if (!locationFields.block) {
      setSubmitError(
        "Include a block or campus area along with the room number."
      );
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      await submitComplaint({
        title: form.title.trim(),
        description: form.description.trim(),
        category: categoryValues[form.category],
        priority: priorityValues[form.priority],
        ...locationFields,
      });

      setForm(initialForm);
      setShowForm(false);
      setIsLoading(true);
      await loadComplaints();
    } catch (error) {
      setSubmitError(
        getRequestErrorMessage(error, "Unable to submit your complaint.")
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="student-page">
      <section className="welcome-section student-welcome">
        <div>
          <div className="welcome-tag">
            <span className="live-dot" />
            STUDENT PORTAL
          </div>
          <h1>Welcome back, Student 👋</h1>
          <p>
            Have a maintenance issue? Report it here and we'll help
            get it resolved.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={openComplaintForm}
        >
          <Plus size={18} />
          Report an issue
        </button>
      </section>

      <section className="student-notice">
        <div className="notice-icon">
          <Sparkles size={22} />
        </div>
        <div>
          <strong>Your campus, better maintained.</strong>
          <p>
            Submit complaints, follow their progress and help us
            maintain a better campus environment.
          </p>
        </div>
      </section>

      <section className="stats-grid student-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.label}>
              <div className="stat-top">
                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>
              <p className="stat-label">{stat.label}</p>
              <div className="stat-bottom">
                <h2>{stat.value}</h2>
              </div>
            </div>
          );
        })}
      </section>

      <section className="panel student-complaints">
        <div className="panel-heading">
          <div>
            <h3>My complaints</h3>
            <p>Track the progress of your reported issues.</p>
          </div>

          <span className="complaint-total">
            {complaints.length} requests
          </span>
        </div>

        <div className="ticket-list">
          {isLoading ? (
            <div className="empty-state" role="status">
              Loading your complaints...
            </div>
          ) : loadError ? (
            <div className="empty-state" role="alert">
              {loadError}
            </div>
          ) : complaints.length === 0 ? (
            <div className="empty-state">
              You haven’t submitted any complaints yet.
            </div>
          ) : (
            complaints.map((complaint) => {
              const Icon = complaint.icon;

              return (
                <button
                  className="ticket-row student-ticket"
                  key={complaint.id}
                  onClick={() => setSelectedComplaint(complaint)}
                >
                  <div className={`ticket-icon ${complaint.color}`}>
                    <Icon size={19} />
                  </div>

                  <div className="ticket-info">
                    <strong>{complaint.title}</strong>
                    <span>
                      #{complaint.id} · {complaint.category}
                    </span>
                    <small>
                      <MapPin size={13} />
                      {complaint.location}
                    </small>
                  </div>

                  <div className="ticket-meta">
                    <span
                      className={`priority ${complaint.priority.className}`}
                    >
                      {complaint.priority.label}
                    </span>

                    <span
                      className={`status ${complaint.status.className}`}
                    >
                      {complaint.status.label}
                    </span>

                    <small>{complaint.date}</small>
                  </div>

                  <ChevronRight className="student-chevron" size={19} />
                </button>
              );
            })
          )}
        </div>
      </section>

      <section className="student-bottom-grid">
        <div className="panel student-help">
          <div className="notice-icon">
            <Wrench size={21} />
          </div>
          <div>
            <h3>Need maintenance assistance?</h3>
            <p>
              Report electrical, plumbing, cleaning or furniture
              problems directly through CampusDesk.
            </p>
            <button
              className="text-btn"
              onClick={openComplaintForm}
            >
              Submit a complaint <ArrowUpRight size={15} />
            </button>
          </div>
        </div>

        <div className="panel student-info">
          <CalendarDays size={20} />
          <div>
            <strong>Complaint tracking</strong>
            <p>Keep your complaint ID for future reference.</p>
          </div>
        </div>
      </section>

      {showForm && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeComplaintForm();
          }}
        >
          <form className="complaint-modal" onSubmit={handleSubmit}>
            <div className="modal-heading">
              <div>
                <span className="welcome-tag">CAMPUSDESK SUPPORT</span>
                <h2>Report a new issue</h2>
                <p>Provide the details so our team can help you.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeComplaintForm}
                disabled={isSubmitting}
              >
                ×
              </button>
            </div>

            {submitError && (
              <div className="empty-state" role="alert">
                {submitError}
              </div>
            )}

            <label>Issue title</label>
            <input
              required
              name="title"
              value={form.title}
              onChange={handleFormChange}
              placeholder="e.g. Classroom fan not working"
            />

            <div className="form-row">
              <div>
                <label>Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleFormChange}
                >
                  <option>Electrical</option>
                  <option>Plumbing</option>
                  <option>Cleaning</option>
                  <option>Furniture</option>
                  <option>Internet</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label>Priority</label>
                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleFormChange}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Urgent</option>
                </select>
              </div>
            </div>

            <label>Location</label>
            <input
              required
              name="location"
              value={form.location}
              onChange={handleFormChange}
              placeholder="Block, room number or campus area"
            />

            <label>Problem description</label>
            <textarea
              required
              name="description"
              rows={4}
              value={form.description}
              onChange={handleFormChange}
              placeholder="Explain the issue in detail..."
            />

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={closeComplaintForm}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="primary-btn"
                disabled={isSubmitting}
              >
                <Plus size={17} />
                {isSubmitting ? "Submitting..." : "Submit complaint"}
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedComplaint && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedComplaint(null);
            }
          }}
        >
          <div className="complaint-modal">
            <div className="modal-heading">
              <div>
                <span className="welcome-tag">
                  COMPLAINT DETAILS
                </span>
                <h2>{selectedComplaint.title}</h2>
                <p>#{selectedComplaint.id}</p>
              </div>
              <button
                className="modal-close"
                onClick={() => setSelectedComplaint(null)}
              >
                ×
              </button>
            </div>

            <div className="detail-item">
              <span>Status</span>
              <strong>{selectedComplaint.status.label}</strong>
            </div>
            <div className="detail-item">
              <span>Category</span>
              <strong>{selectedComplaint.category}</strong>
            </div>
            <div className="detail-item">
              <span>Priority</span>
              <strong>{selectedComplaint.priority.label}</strong>
            </div>
            <div className="detail-item">
              <span>Location</span>
              <strong>{selectedComplaint.location}</strong>
            </div>
            <div className="detail-item">
              <span>Reported</span>
              <strong>{selectedComplaint.date}</strong>
            </div>

            {selectedComplaint.description && (
              <div className="detail-description">
                <span>Problem description</span>
                <p>{selectedComplaint.description}</p>
              </div>
            )}

            <button
              className="primary-btn detail-close-btn"
              onClick={() => setSelectedComplaint(null)}
            >
              Close details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;
