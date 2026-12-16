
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

// ======================================
// INITIAL FORM
// ======================================

const initialForm = {
  title: "",
  category: "Electrical",
  priority: "Medium",
  location: "",
  description: "",
};

// ======================================
// CATEGORY DETAILS
// ======================================

const categoryDetails = {
  ELECTRICAL: {
    label: "Electrical",
    icon: Zap,
    color: "orange",
  },
  PLUMBING: {
    label: "Plumbing",
    icon: Droplets,
    color: "blue",
  },
  CLEANING: {
    label: "Cleaning",
    icon: Sparkles,
    color: "green",
  },
  FURNITURE: {
    label: "Furniture",
    icon: Armchair,
    color: "purple",
  },
  INTERNET: {
    label: "Internet",
    icon: Wrench,
    color: "blue",
  },
  OTHER: {
    label: "Other",
    icon: Wrench,
    color: "blue",
  },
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

// ======================================
// PRIORITY DETAILS
// ======================================

const priorityDetails = {
  LOW: {
    label: "Low",
    className: "low",
  },
  MEDIUM: {
    label: "Medium",
    className: "medium",
  },
  HIGH: {
    label: "High",
    className: "high",
  },
  URGENT: {
    label: "Urgent",
    className: "high",
  },
};

// ======================================
// STATUS DETAILS
// ======================================

const statusDetails = {
  OPEN: {
    label: "Open",
    className: "open",
  },
  IN_PROGRESS: {
    label: "In Progress",
    className: "progress",
  },
  RESOLVED: {
    label: "Resolved",
    className: "resolved",
  },
  REOPENED: {
    label: "Reopened",
    className: "open",
  },
};

// ======================================
// FORMAT COMPLAINT
// ======================================

function formatComplaint(complaint) {
  const category =
    categoryDetails[complaint.category] ||
    categoryDetails.OTHER;

  const priority =
    priorityDetails[complaint.priority] ||
    priorityDetails.MEDIUM;

  const status =
    statusDetails[complaint.status] ||
    statusDetails.OPEN;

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

// ======================================
// PARSE LOCATION
// ======================================

function parseLocation(location) {
  const normalizedLocation = location
    .trim()
    .replace(/\s+/g, " ");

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
      !/\b(?:floor|level|building|block)\s*$/i.test(
        trailingContext
      )
      ? trailingNumberMatch
      : null);

  if (!roomMatch) {
    return {
      block: normalizedLocation,
      room: null,
    };
  }

  const block = normalizedLocation
    .slice(0, roomMatch.index)
    .replace(/[, \s·|/-]+$/, "")
    .trim();

  return {
    block,
    room: roomMatch[1],
  };
}

// ======================================
// ERROR HANDLING
// ======================================

function getRequestErrorMessage(error, fallback) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.request) {
    return "Could not connect to CampusDesk. Check that the backend is running.";
  }

  return error.message || fallback;
}

// ======================================
// FETCH COMPLAINTS
// ======================================

async function requestComplaints() {
  const data = await getMyComplaints();

  if (!Array.isArray(data.complaints)) {
    throw new Error(
      "Unexpected complaint response from the server."
    );
  }

  return data.complaints.map(formatComplaint);
}

// ======================================
// STUDENT DASHBOARD
// ======================================

function StudentDashboard({ openReport = false }) {
  const [complaints, setComplaints] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [selectedComplaint, setSelectedComplaint] =
    useState(null);

  const [form, setForm] = useState(initialForm);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // ======================================
  // LOAD COMPLAINTS
  // ======================================

  const loadComplaints = useCallback(async () => {
    setLoadError("");

    try {
      const loadedComplaints = await requestComplaints();
      setComplaints(loadedComplaints);
    } catch (error) {
      setLoadError(
        getRequestErrorMessage(
          error,
          "Unable to load your complaints."
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCurrent = true;

    async function fetchComplaints() {
      try {
        const loadedComplaints = await requestComplaints();

        if (isCurrent) {
          setComplaints(loadedComplaints);
        }
      } catch (error) {
        if (isCurrent) {
          setLoadError(
            getRequestErrorMessage(
              error,
              "Unable to load your complaints."
            )
          );
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    fetchComplaints();

    return () => {
      isCurrent = false;
    };
  }, []);

  // ======================================
  // OPEN FORM FROM SIDEBAR
  // ======================================

  useEffect(() => {
    if (openReport) {
      setSelectedComplaint(null);
      setSubmitError("");
      setShowForm(true);
    }
  }, [openReport]);

  // ======================================
  // FORM HANDLING
  // ======================================

  function handleFormChange(event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));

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

  // ======================================
  // DASHBOARD STATISTICS
  // ======================================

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
        (complaint) =>
          complaint.status.label === "Open" ||
          complaint.status.label === "Reopened"
      ).length,
      icon: AlertCircle,
      color: "orange",
    },
    {
      label: "In Progress",
      value: complaints.filter(
        (complaint) =>
          complaint.status.label === "In Progress"
      ).length,
      icon: Clock3,
      color: "purple",
    },
    {
      label: "Resolved",
      value: complaints.filter(
        (complaint) =>
          complaint.status.label === "Resolved"
      ).length,
      icon: CheckCircle2,
      color: "green",
    },
  ];

  // ======================================
  // SUBMIT COMPLAINT
  // ======================================

  async function handleSubmit(event) {
    event.preventDefault();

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

    if (form.title.trim().length === 0) {
      setSubmitError("Please enter an issue title.");
      return;
    }

    if (form.description.trim().length < 20) {
      setSubmitError(
        "Please provide at least 20 characters in the problem description."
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
        getRequestErrorMessage(
          error,
          "Unable to submit your complaint."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // ======================================
  // DASHBOARD UI
  // ======================================

  return (
    <div className="student-page">

      {/* WELCOME */}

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

      {/* NOTICE */}

      <section className="student-notice">

        <div className="notice-icon">
          <Sparkles size={22} />
        </div>

        <div>
          <strong>
            Your campus, better maintained.
          </strong>

          <p>
            Submit complaints, follow their progress and help us
            maintain a better campus environment.
          </p>
        </div>

      </section>

      {/* STATISTICS */}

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

              <p className="stat-label">
                {stat.label}
              </p>

              <div className="stat-bottom">
                <h2>
                  {isLoading ? "—" : stat.value}
                </h2>
              </div>

            </div>
          );
        })}

      </section>

      {/* MY COMPLAINTS */}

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

              <button
                className="text-btn"
                onClick={() => {
                  setIsLoading(true);
                  loadComplaints();
                }}
              >
                Try again
              </button>
            </div>

          ) : complaints.length === 0 ? (

            <div className="empty-state">
              You haven't submitted any complaints yet.
            </div>

          ) : (

            complaints.map((complaint) => {
              const Icon = complaint.icon;

              return (
                <button
                  type="button"
                  className="ticket-row student-ticket"
                  key={complaint.id}
                  onClick={() =>
                    setSelectedComplaint(complaint)
                  }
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

                  <ChevronRight
                    className="student-chevron"
                    size={19}
                  />

                </button>
              );
            })

          )}

        </div>
      </section>

      {/* BOTTOM CARDS */}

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
              Submit a complaint
              <ArrowUpRight size={15} />
            </button>
          </div>

        </div>

        <div className="panel student-info">

          <CalendarDays size={20} />

          <div>
            <strong>Complaint tracking</strong>

            <p>
              Keep your complaint ID for future reference.
            </p>
          </div>

        </div>

      </section>

      {/* =================================
          NEW COMPLAINT MODAL
      ================================= */}

      {showForm && (

        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeComplaintForm();
            }
          }}
        >

          <form
            className="complaint-modal"
            onSubmit={handleSubmit}
          >

            <div className="modal-heading">

              <div>
                <span className="welcome-tag">
                  CAMPUSDESK SUPPORT
                </span>

                <h2>Report a new issue</h2>

                <p>
                  Provide the details so our team can help you.
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeComplaintForm}
                disabled={isSubmitting}
                aria-label="Close form"
              >
                ×
              </button>

            </div>

            {submitError && (
              <div className="empty-state" role="alert">
                {submitError}
              </div>
            )}

            <label htmlFor="complaint-title">
              Issue title
            </label>

            <input
              id="complaint-title"
              required
              minLength={3}
              maxLength={150}
              name="title"
              value={form.title}
              onChange={handleFormChange}
              placeholder="e.g. Classroom fan not working"
            />

            <div className="form-row">

              <div>
                <label htmlFor="complaint-category">
                  Category
                </label>

                <select
                  id="complaint-category"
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
                <label htmlFor="complaint-priority">
                  Priority
                </label>

                <select
                  id="complaint-priority"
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

            <label htmlFor="complaint-location">
              Location
            </label>

            <input
              id="complaint-location"
              required
              maxLength={150}
              name="location"
              value={form.location}
              onChange={handleFormChange}
              placeholder="Block, room number or campus area"
            />

            <label htmlFor="complaint-description">
              Problem description
            </label>

            <textarea
              id="complaint-description"
              required
              minLength={20}
              maxLength={12000}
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

                {isSubmitting
                  ? "Submitting..."
                  : "Submit complaint"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* =================================
          COMPLAINT DETAILS MODAL
      ================================= */}

      {selectedComplaint && (

        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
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
                type="button"
                className="modal-close"
                onClick={() => setSelectedComplaint(null)}
                aria-label="Close details"
              >
                ×
              </button>

            </div>

            <div className="detail-item">
              <span>Status</span>
              <strong>
                {selectedComplaint.status.label}
              </strong>
            </div>

            <div className="detail-item">
              <span>Category</span>
              <strong>
                {selectedComplaint.category}
              </strong>
            </div>

            <div className="detail-item">
              <span>Priority</span>
              <strong>
                {selectedComplaint.priority.label}
              </strong>
            </div>

            <div className="detail-item">
              <span>Location</span>
              <strong>
                {selectedComplaint.location}
              </strong>
            </div>

            <div className="detail-item">
              <span>Reported</span>
              <strong>
                {selectedComplaint.date}
              </strong>
            </div>

            {selectedComplaint.description && (

              <div className="detail-description">

                <span>Problem description</span>

                <p>
                  {selectedComplaint.description}
                </p>

              </div>

            )}

            <button
              type="button"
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
