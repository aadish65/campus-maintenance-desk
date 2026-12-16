
import { useCallback, useEffect, useMemo, useState } from "react";

import StudentDashboard from "./pages/StudentDashboard";
import ComplaintsPage from "./pages/ComplaintsPage";
import StaffDashboard from "./pages/StaffDashboard";
import StaffManagement from "./pages/StaffManagement";
import ReportsPage from "./pages/ReportsPage";
import Login from "./pages/Login";
import Register from "./pages/Register";

import { useAuth } from "./context/AuthContext";
import { getAllComplaints } from "./services/complaintService";

import {
  LayoutDashboard,
  ClipboardList,
  Users,
  BarChart3,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  Plus,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Wrench,
  MoreHorizontal,
  MapPin,
  ChevronDown,
  Zap,
  Droplets,
  Armchair,
  Sparkles,
  Moon,
  Sun,
  RefreshCw,
} from "lucide-react";

// ======================================
// NAVIGATION
// ======================================

const adminNavigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Complaints", icon: ClipboardList },
  { name: "Staff Management", icon: Users },
  { name: "Reports & Analytics", icon: BarChart3 },
];

const staffNavigation = [
  { name: "Dashboard", icon: LayoutDashboard },
];

const studentNavigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "My Complaints", icon: ClipboardList },
  { name: "Report an Issue", icon: Plus },
  { name: "Help & Support", icon: Sparkles },
];

const categoryIcons = {
  ELECTRICAL: Zap,
  PLUMBING: Droplets,
  FURNITURE: Armchair,
  CLEANING: Sparkles,
  INTERNET: Wrench,
  OTHER: Wrench,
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
    : date.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
};

// ======================================
// MAIN APP
// ======================================

function App() {
  const { user, loading, logout } = useAuth();

  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [search, setSearch] = useState("");

  // Authentication screen
  const [authMode, setAuthMode] = useState("login");

  // Theme
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("campusdesk-theme") || "light";
  });

  // Admin dashboard data
  const [complaints, setComplaints] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");

  const isStudent = user?.role === "STUDENT";
  const isStaff = user?.role === "MAINTENANCE_STAFF";
  const isAdmin = user?.role === "ADMIN";

  const navigation = isStudent
    ? studentNavigation
    : isStaff
      ? staffNavigation
      : adminNavigation;

  // ======================================
  // THEME
  // ======================================

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("campusdesk-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) =>
      current === "dark" ? "light" : "dark"
    );
  };

  // ======================================
  // ADMIN DASHBOARD API
  // ======================================

  const loadDashboardData = useCallback(async () => {
    if (!user || user.role !== "ADMIN") return;

    setDashboardLoading(true);
    setDashboardError("");

    try {
      const data = await getAllComplaints();

      setComplaints(
        Array.isArray(data.complaints)
          ? data.complaints
          : []
      );
    } catch (error) {
      setDashboardError(
        error.response?.data?.message ||
        "Unable to load dashboard data. Check your backend connection."
      );
    } finally {
      setDashboardLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // ======================================
  // DASHBOARD STATISTICS
  // ======================================

  const dashboardStats = useMemo(() => {
    const total = complaints.length;

    const open = complaints.filter(
      (item) =>
        item.status === "OPEN" ||
        item.status === "REOPENED"
    ).length;

    const progress = complaints.filter(
      (item) => item.status === "IN_PROGRESS"
    ).length;

    const resolved = complaints.filter(
      (item) => item.status === "RESOLVED"
    ).length;

    return [
      {
        label: "Total Complaints",
        value: total,
        icon: ClipboardList,
        color: "blue",
      },
      {
        label: "Open Complaints",
        value: open,
        icon: AlertCircle,
        color: "orange",
      },
      {
        label: "In Progress",
        value: progress,
        icon: Clock3,
        color: "purple",
      },
      {
        label: "Resolved",
        value: resolved,
        icon: CheckCircle2,
        color: "green",
      },
    ];
  }, [complaints]);

  // ======================================
  // RECENT COMPLAINTS
  // ======================================

  const filteredComplaints = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...complaints]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .filter((item) => {
        const searchable = [
          item.title,
          item.description,
          item.category,
          item.status,
          item.priority,
          item.block,
          item.room,
          item.reportedBy?.name,
        ]
          .join(" ")
          .toLowerCase();

        return !query || searchable.includes(query);
      })
      .slice(0, 5);
  }, [complaints, search]);

  // ======================================
  // NAVIGATION
  // ======================================

  const handleNavigation = (page) => {
    setActivePage(page);
    setMobileMenu(false);
  };

  useEffect(() => {
    if (user) {
      setActivePage("Dashboard");
      setMobileMenu(false);
    }
  }, [user]);

  // ======================================
  // LOGOUT
  // ======================================

  const handleLogout = async () => {
    try {
      await logout();
      setActivePage("Dashboard");
      setAuthMode("login");
      setMobileMenu(false);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // ======================================
  // LOADING
  // ======================================

  if (loading) {
    return (
      <div className="loading-screen">
        Loading CampusDesk...
      </div>
    );
  }

  // ======================================
  // LOGIN / REGISTER
  // ======================================

  if (!user) {
    return authMode === "register" ? (
      <Register
        onSwitch={() => setAuthMode("login")}
      />
    ) : (
      <Login
        onSwitch={() => setAuthMode("register")}
      />
    );
  }

  // ======================================
  // ROLE VALIDATION
  // ======================================

  if (
    !["ADMIN", "STUDENT", "MAINTENANCE_STAFF"].includes(
      user.role
    )
  ) {
    return (
      <div className="loading-screen">
        Access denied.
      </div>
    );
  }

  // ======================================
  // MAIN LAYOUT
  // ======================================

  return (
    <div className="app-shell">

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${mobileMenu ? "sidebar-open" : ""
          }`}
      >
        {/* BRAND */}

        <div className="brand">
          <div className="brand-icon">
            <Wrench size={22} />
          </div>

          <div>
            <h2>CampusDesk</h2>
            <span>Maintenance Portal</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">
          WORKSPACE
        </div>

        {/* NAVIGATION */}

        <nav className="nav-links">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-link ${activePage === item.name ? "active" : ""
                  }`}
                onClick={() =>
                  handleNavigation(item.name)
                }
              >
                <Icon size={19} />

                <span>{item.name}</span>

                {isAdmin &&
                  item.name === "Complaints" && (
                    <span className="nav-count">
                      {complaints.length}
                    </span>
                  )}
              </button>
            );
          })}
        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          {/* HELP CARD */}

          <div className="help-card">
            <div className="help-icon">
              <Sparkles size={19} />
            </div>

            <strong>Need assistance?</strong>

            <p>
              Contact the campus support team for help.
            </p>

            <button
              onClick={() =>
                handleNavigation(
                  isStudent ? "Help & Support" : "Settings"
                )
              }
            >
              Get support
              <ArrowUpRight size={15} />
            </button>
          </div>

          {/* SETTINGS */}

          <button
            className={`nav-link settings-link ${activePage === "Settings" ? "active" : ""
              }`}
            onClick={() =>
              handleNavigation("Settings")
            }
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          {/* USER */}

          <div className="sidebar-user">
            <div className="avatar">
              {user.name?.slice(0, 2).toUpperCase() || "CD"}
            </div>

            <div className="user-info">
              <strong>{user.name}</strong>

              <span>
                {user.role.replaceAll("_", " ")}
              </span>
            </div>

            <MoreHorizontal
              size={20}
              className="user-more"
            />
          </div>

          {/* LOGOUT */}

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}

      {mobileMenu && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* MAIN AREA */}

      <main className="main-area">

        {/* TOPBAR */}

        <header className="topbar">

          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="breadcrumb">
                Workspace /
              </span>

              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">

            {/* SEARCH */}

            {!isStudent && (
              <div className="search-box">
                <Search size={18} />

                <input
                  placeholder="Search complaints..."
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                />

                <kbd>⌘ K</kbd>
              </div>
            )}

            {/* NOTIFICATIONS */}

            <button
              className="notification-btn"
              aria-label="Notifications"
              title="Notifications are not implemented yet"
            >
              <Bell size={19} />
            </button>

            {/* PROFILE */}

            <div className="top-profile">
              <div className="avatar">
                {user.name?.slice(0, 2).toUpperCase() || "CD"}
              </div>

              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <div className="page-content">

          {/* =================================
              SETTINGS
          ================================= */}

          {activePage === "Settings" ? (

            <section className="settings-page">

              <div className="welcome-section">
                <div>
                  <div className="welcome-tag">
                    PREFERENCES
                  </div>

                  <h1>Settings</h1>

                  <p>
                    Manage your CampusDesk appearance and preferences.
                  </p>
                </div>
              </div>

              <div className="panel settings-panel">

                <div>
                  <h3>Appearance</h3>

                  <p>
                    Choose how CampusDesk looks on your device.
                  </p>
                </div>

                <div className="theme-setting">

                  <div>
                    <strong>Dark mode</strong>

                    <p>
                      Switch between light and dark appearance.
                    </p>
                  </div>

                  <button
                    type="button"
                    className={`theme-toggle ${theme === "dark" ? "enabled" : ""
                      }`}
                    role="switch"
                    aria-checked={theme === "dark"}
                    aria-label="Toggle dark mode"
                    onClick={toggleTheme}
                  >
                    <span />
                  </button>
                </div>

                <div className="theme-setting">

                  <div>
                    <strong>Current appearance</strong>

                    <p>
                      {theme === "dark"
                        ? "Dark mode enabled"
                        : "Light mode enabled"}
                    </p>
                  </div>

                  {theme === "dark" ? (
                    <Moon size={22} />
                  ) : (
                    <Sun size={22} />
                  )}
                </div>

              </div>
            </section>

          ) : (

            /* =================================
               STUDENT PAGES
            ================================= */

            isStudent ? (

              activePage === "Help & Support" ? (

                <section className="coming-soon">

                  <div className="coming-icon">
                    <Sparkles size={30} />
                  </div>

                  <span className="welcome-tag">
                    STUDENT SUPPORT
                  </span>

                  <h1>Help & Support</h1>

                  <p>
                    Need help with a maintenance issue?
                    Report a complaint and track its progress
                    from your student dashboard.
                  </p>

                  <button
                    className="primary-btn"
                    onClick={() =>
                      handleNavigation("Report an Issue")
                    }
                  >
                    <Plus size={18} />
                    Report an issue
                  </button>
                </section>

              ) : (

                <StudentDashboard
                  openReport={
                    activePage === "Report an Issue"
                  }
                />

              )

            ) : (

              /* =================================
                 STAFF PAGES
              ================================= */

              isStaff ? (

                activePage === "Dashboard" ? (
                  <StaffDashboard />
                ) : (
                  <section className="coming-soon">
                    <div className="coming-icon">
                      <Wrench size={30} />
                    </div>

                    <span className="welcome-tag">
                      STAFF WORKSPACE
                    </span>

                    <h1>{activePage}</h1>

                    <p>
                      This section is not available yet.
                    </p>

                    <button
                      className="primary-btn"
                      onClick={() =>
                        handleNavigation("Dashboard")
                      }
                    >
                      <LayoutDashboard size={18} />
                      Back to dashboard
                    </button>
                  </section>
                )

              ) : (

                /* =================================
                   ADMIN PAGES
                ================================= */

                activePage === "Complaints" ? (

                  <ComplaintsPage />

                ) : activePage === "Staff Management" ? (

                  <StaffManagement />

                ) : activePage === "Reports & Analytics" ? (

                  <ReportsPage />

                ) : (

                  /* ADMIN DASHBOARD */

                  <>
                    <section className="welcome-section">

                      <div>
                        <div className="welcome-tag">
                          <span className="live-dot" />
                          CAMPUS OVERVIEW
                        </div>

                        <h1>
                          Good morning, Admin 👋
                        </h1>

                        <p>
                          Here's what's happening with your campus today.
                          Let's keep everything running smoothly.
                        </p>
                      </div>

                      <button
                        className="primary-btn"
                        onClick={() =>
                          handleNavigation("Complaints")
                        }
                      >
                        <Plus size={18} />
                        Manage complaints
                      </button>
                    </section>

                    {/* REFRESH / ERROR */}

                    {dashboardError && (
                      <div
                        className="management-message error"
                        role="alert"
                      >
                        {dashboardError}
                      </div>
                    )}

                    {/* STATISTICS */}

                    <section className="stats-grid">

                      {dashboardStats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                          <div
                            className="stat-card"
                            key={stat.label}
                          >
                            <div className="stat-top">

                              <div
                                className={`stat-icon ${stat.color}`}
                              >
                                <Icon size={21} />
                              </div>

                              <button
                                className="more-btn"
                                aria-label={stat.label}
                              >
                                <MoreHorizontal size={20} />
                              </button>
                            </div>

                            <p className="stat-label">
                              {stat.label}
                            </p>

                            <div className="stat-bottom">
                              <h2>
                                {dashboardLoading
                                  ? "—"
                                  : stat.value}
                              </h2>
                            </div>

                            <span className="stat-note">
                              Live database data
                            </span>
                          </div>
                        );
                      })}

                    </section>

                    {/* MAIN DASHBOARD CONTENT */}

                    <section className="content-grid">

                      {/* RECENT COMPLAINTS */}

                      <div className="panel complaints-panel">

                        <div className="panel-heading">

                          <div>
                            <h3>Recent complaints</h3>

                            <p>
                              Monitor and manage campus maintenance requests.
                            </p>
                          </div>

                          <button
                            className="text-btn"
                            onClick={() =>
                              handleNavigation("Complaints")
                            }
                          >
                            View all
                            <ArrowUpRight size={15} />
                          </button>
                        </div>

                        <div className="ticket-list">

                          {dashboardLoading ? (

                            <div className="empty-state">
                              Loading complaints...
                            </div>

                          ) : filteredComplaints.length === 0 ? (

                            <div className="empty-state">
                              {dashboardError
                                ? "Could not load complaints."
                                : "No complaints found."}
                            </div>

                          ) : (

                            filteredComplaints.map((ticket) => {
                              const Icon =
                                categoryIcons[ticket.category] ||
                                Wrench;

                              const statusLabel =
                                readable(ticket.status);

                              return (
                                <div
                                  className="ticket-row"
                                  key={ticket.id}
                                >

                                  <div
                                    className={`ticket-icon ${ticket.category === "PLUMBING"
                                        ? "blue"
                                        : ticket.category === "FURNITURE"
                                          ? "purple"
                                          : ticket.category === "CLEANING"
                                            ? "green"
                                            : "orange"
                                      }`}
                                  >
                                    <Icon size={19} />
                                  </div>

                                  <div className="ticket-info">

                                    <strong>
                                      {ticket.title}
                                    </strong>

                                    <span>
                                      #{ticket.id} ·{" "}
                                      {readable(ticket.category)}
                                    </span>

                                    <small>
                                      <MapPin size={13} />

                                      {ticket.room
                                        ? `${ticket.block} · Room ${ticket.room}`
                                        : ticket.block}
                                    </small>

                                    <small>
                                      Reported by:{" "}
                                      {ticket.reportedBy?.name ||
                                        "Student"}
                                    </small>
                                  </div>

                                  <div className="ticket-meta">

                                    <span
                                      className={`priority ${String(ticket.priority || "medium").toLowerCase()
                                        }`}
                                    >
                                      {readable(ticket.priority)}
                                    </span>

                                    <span
                                      className={`status ${ticket.status === "RESOLVED"
                                          ? "resolved"
                                          : ticket.status === "OPEN" ||
                                            ticket.status === "REOPENED"
                                            ? "open"
                                            : "progress"
                                        }`}
                                    >
                                      {statusLabel}
                                    </span>

                                    <small>
                                      {formatDate(ticket.createdAt)}
                                    </small>
                                  </div>

                                  <button
                                    className="row-more"
                                    aria-label="View complaint"
                                    onClick={() =>
                                      handleNavigation("Complaints")
                                    }
                                  >
                                    <MoreHorizontal size={19} />
                                  </button>

                                </div>
                              );
                            })

                          )}

                        </div>

                        <div className="panel-footer">
                          <button
                            className="text-btn"
                            onClick={loadDashboardData}
                            disabled={dashboardLoading}
                          >
                            <RefreshCw
                              size={15}
                              className={
                                dashboardLoading ? "spin" : ""
                              }
                            />
                            Refresh dashboard
                          </button>
                        </div>
                      </div>

                      {/* QUICK ACTIONS */}

                      <div className="right-column">

                        <div className="panel quick-panel">

                          <div className="panel-heading">
                            <div>
                              <h3>Quick actions</h3>

                              <p>
                                Manage daily operations.
                              </p>
                            </div>
                          </div>

                          <button
                            className="quick-action"
                            onClick={() =>
                              handleNavigation("Complaints")
                            }
                          >
                            <div className="quick-icon blue">
                              <ClipboardList size={19} />
                            </div>

                            <span>
                              <strong>View complaints</strong>

                              <small>
                                Manage maintenance tickets
                              </small>
                            </span>

                            <ArrowUpRight size={17} />
                          </button>

                          <button
                            className="quick-action"
                            onClick={() =>
                              handleNavigation("Staff Management")
                            }
                          >
                            <div className="quick-icon purple">
                              <Users size={19} />
                            </div>

                            <span>
                              <strong>Manage staff</strong>

                              <small>
                                View your maintenance team
                              </small>
                            </span>

                            <ArrowUpRight size={17} />
                          </button>

                          <button
                            className="quick-action"
                            onClick={() =>
                              handleNavigation("Reports & Analytics")
                            }
                          >
                            <div className="quick-icon orange">
                              <BarChart3 size={19} />
                            </div>

                            <span>
                              <strong>View reports</strong>

                              <small>
                                Analyze campus performance
                              </small>
                            </span>

                            <ArrowUpRight size={17} />
                          </button>

                        </div>
                      </div>
                    </section>

                    {/* FOOTER */}

                    <footer className="page-footer">
                      <span>
                        © 2026 CampusDesk. Campus maintenance made simpler.
                      </span>

                      <span>
                        Made for better campus experiences.
                      </span>
                    </footer>
                  </>
                )
              )

            )

          )}

        </div>
      </main>
    </div>
  );
}

export default App;
