import StudentDashboard from "./pages/StudentDashboard";
import { useState } from "react";
import Login from "./pages/Login";
import { useAuth } from "./context/AuthContext";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Brush,
  BarChart3,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Wrench,
  MoreHorizontal,
  MapPin,
  CalendarDays,
  ChevronDown,
  Zap,
  Droplets,
  Armchair,
  Sparkles,
} from "lucide-react";

const adminNavigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Complaints", icon: ClipboardList },
  { name: "Staff Management", icon: Users },
  { name: "Cleaning Schedule", icon: Brush },
  { name: "Reports & Analytics", icon: BarChart3 },
];

const studentNavigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "My Complaints", icon: ClipboardList },
  { name: "Report an Issue", icon: Plus },
  { name: "Help & Support", icon: Sparkles },
];

const tickets = [
  {
    id: "CMD-1024",
    title: "Ceiling fan not working",
    category: "Electrical",
    location: "Block A · Room 204",
    date: "Today, 10:30 AM",
    priority: "High",
    status: "In Progress",
    icon: Zap,
    color: "orange",
  },
  {
    id: "CMD-1023",
    title: "Water leakage in washroom",
    category: "Plumbing",
    location: "Block B · Ground Floor",
    date: "Today, 09:15 AM",
    priority: "High",
    status: "Open",
    icon: Droplets,
    color: "blue",
  },
  {
    id: "CMD-1022",
    title: "Broken classroom bench",
    category: "Furniture",
    location: "Block C · Room 105",
    date: "Yesterday, 04:45 PM",
    priority: "Medium",
    status: "In Progress",
    icon: Armchair,
    color: "purple",
  },
  {
    id: "CMD-1021",
    title: "Classroom cleaning required",
    category: "Cleaning",
    location: "Block A · Room 101",
    date: "Yesterday, 02:20 PM",
    priority: "Low",
    status: "Resolved",
    icon: Sparkles,
    color: "green",
  },
];

const stats = [
  {
    label: "Total Complaints",
    value: "248",
    change: "+12.5%",
    positive: true,
    icon: ClipboardList,
    color: "blue",
  },
  {
    label: "Open Complaints",
    value: "42",
    change: "+8.2%",
    positive: false,
    icon: AlertCircle,
    color: "orange",
  },
  {
    label: "In Progress",
    value: "68",
    change: "+4.3%",
    positive: true,
    icon: Clock3,
    color: "purple",
  },
  {
    label: "Resolved",
    value: "138",
    change: "+16.8%",
    positive: true,
    icon: CheckCircle2,
    color: "green",
  },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");
  const { user, loading, logout } = useAuth();

  const isStudent = user?.role === "STUDENT";
  const navigation = isStudent ? studentNavigation : adminNavigation;

  const filteredTickets = tickets.filter((ticket) =>
    `${ticket.title} ${ticket.id} ${ticket.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="loading-screen">Loading CampusDesk...</div>;
  }

  if (!user) {
    return <Login />;
  }

  if (!["ADMIN", "STUDENT", "MAINTENANCE_STAFF", "CLEANING_SUPERVISOR"].includes(user.role)) {
    return <div className="loading-screen">Access denied.</div>;
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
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

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="nav-links">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-link ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {item.name === "Complaints" && (
                  <span className="nav-count">12</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <Sparkles size={19} />
            </div>
            <strong>Need assistance?</strong>
            <p>Contact the campus support team for help.</p>
            <button onClick={() => setActivePage("Settings")}>
              Get support <ArrowUpRight size={15} />
            </button>
          </div>

          <button
            className={`nav-link settings-link ${
              activePage === "Settings" ? "active" : ""
            }`}
            onClick={() => setActivePage("Settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="sidebar-user">
            <div className="avatar">{user.name?.slice(0, 2).toUpperCase() || "CD"}</div>
            <div className="user-info">
              <strong>{user.name}</strong>
              <span>{user.role.replaceAll("_", " ")}</span>
            </div>
            <MoreHorizontal size={20} className="user-more" />
          </div>
          <button
            className="logout-btn"
            onClick={async () => {
              try {
                await logout();
              } catch (error) {
                console.error("Logout failed:", error);
              }
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      {mobileMenu && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main-area">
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
              <span className="breadcrumb">Workspace /</span>
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            {!isStudent && (
              <div className="search-box">
                <Search size={18} />
                <input
                  placeholder="Search anything..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <kbd>⌘ K</kbd>
              </div>
            )}
            <button className="notification-btn" aria-label="Notifications">
              <Bell size={19} />
              <span />
            </button>
            <div className="top-profile">
              <div className="avatar">
                {user.name?.slice(0, 2).toUpperCase() || "CD"}
              </div>
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        <div className="page-content">
          {isStudent ? (
            <StudentDashboard />
          ) : user.role === "MAINTENANCE_STAFF" ? (
            <section className="coming-soon">
              <div className="coming-icon"><Wrench size={30} /></div>
              <span className="welcome-tag">CAMPUSDESK WORKSPACE</span>
              <h1>Maintenance Staff Dashboard</h1>
              <p>Your assigned complaints workspace will be available here.</p>
            </section>
          ) : user.role === "CLEANING_SUPERVISOR" ? (
            <section className="coming-soon">
              <div className="coming-icon"><Brush size={30} /></div>
              <span className="welcome-tag">CAMPUSDESK WORKSPACE</span>
              <h1>Cleaning Supervisor Dashboard</h1>
              <p>Your cleaning schedule and task workspace will be available here.</p>
            </section>
          ) : activePage === "Dashboard" ? (
            <>
              <section className="welcome-section">
                <div>
                  <div className="welcome-tag">
                    <span className="live-dot" />
                    CAMPUS OVERVIEW
                  </div>
                  <h1>Good morning, Admin <span>👋</span></h1>
                  <p>
                    Here's what's happening with your campus today.
                    Let's keep everything running smoothly.
                  </p>
                </div>
                <button
                  className="primary-btn"
                  onClick={() => setActivePage("Complaints")}
                >
                  <Plus size={18} /> Manage complaints
                </button>
              </section>

              <section className="stats-grid">
                {stats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div className="stat-card" key={stat.label}>
                      <div className="stat-top">
                        <div className={`stat-icon ${stat.color}`}>
                          <Icon size={21} />
                        </div>
                        <button
                          className="more-btn"
                          aria-label={`More about ${stat.label}`}
                        >
                          <MoreHorizontal size={20} />
                        </button>
                      </div>
                      <p className="stat-label">{stat.label}</p>
                      <div className="stat-bottom">
                        <h2>{stat.value}</h2>
                        <span className={`change ${stat.positive ? "up" : "down"}`}>
                          {stat.positive ? (
                            <ArrowUpRight size={15} />
                          ) : (
                            <ArrowDownRight size={15} />
                          )}
                          {stat.change}
                        </span>
                      </div>
                      <span className="stat-note">vs. last month</span>
                    </div>
                  );
                })}
              </section>

              <section className="content-grid">
                <div className="panel complaints-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent complaints</h3>
                      <p>Monitor and manage campus maintenance requests.</p>
                    </div>
                    <button
                      className="text-btn"
                      onClick={() => setActivePage("Complaints")}
                    >
                      View all <ArrowUpRight size={15} />
                    </button>
                  </div>

                  <div className="ticket-list">
                    {filteredTickets.map((ticket) => {
                      const Icon = ticket.icon;
                      return (
                        <div className="ticket-row" key={ticket.id}>
                          <div className={`ticket-icon ${ticket.color}`}>
                            <Icon size={19} />
                          </div>
                          <div className="ticket-info">
                            <strong>{ticket.title}</strong>
                            <span>
                              {ticket.id} · {ticket.category}
                            </span>
                            <small>
                              <MapPin size={13} /> {ticket.location}
                            </small>
                          </div>
                          <div className="ticket-meta">
                            <span className={`priority ${ticket.priority.toLowerCase()}`}>
                              {ticket.priority}
                            </span>
                            <span
                              className={`status ${
                                ticket.status === "Resolved"
                                  ? "resolved"
                                  : ticket.status === "Open"
                                  ? "open"
                                  : "progress"
                              }`}
                            >
                              {ticket.status}
                            </span>
                            <small>{ticket.date}</small>
                          </div>
                          <button className="row-more" aria-label="More options">
                            <MoreHorizontal size={19} />
                          </button>
                        </div>
                      );
                    })}
                    {filteredTickets.length === 0 && (
                      <div className="empty-state">
                        No complaints match your search.
                      </div>
                    )}
                  </div>
                </div>

                <div className="right-column">
                  <div className="panel quick-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Quick actions</h3>
                        <p>Manage daily operations.</p>
                      </div>
                    </div>
                    <button
                      className="quick-action"
                      onClick={() => setActivePage("Complaints")}
                    >
                      <div className="quick-icon blue">
                        <ClipboardList size={19} />
                      </div>
                      <span>
                        <strong>View complaints</strong>
                        <small>Manage maintenance tickets</small>
                      </span>
                      <ArrowUpRight size={17} />
                    </button>
                    <button
                      className="quick-action"
                      onClick={() => setActivePage("Staff Management")}
                    >
                      <div className="quick-icon purple">
                        <Users size={19} />
                      </div>
                      <span>
                        <strong>Manage staff</strong>
                        <small>View your maintenance team</small>
                      </span>
                      <ArrowUpRight size={17} />
                    </button>
                    <button
                      className="quick-action"
                      onClick={() => setActivePage("Cleaning Schedule")}
                    >
                      <div className="quick-icon green">
                        <Brush size={19} />
                      </div>
                      <span>
                        <strong>Cleaning schedule</strong>
                        <small>Track daily cleaning rounds</small>
                      </span>
                      <ArrowUpRight size={17} />
                    </button>
                    <button
                      className="quick-action"
                      onClick={() => setActivePage("Reports & Analytics")}
                    >
                      <div className="quick-icon orange">
                        <BarChart3 size={19} />
                      </div>
                      <span>
                        <strong>View reports</strong>
                        <small>Analyze campus performance</small>
                      </span>
                      <ArrowUpRight size={17} />
                    </button>
                  </div>

                  <div className="panel schedule-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Today's overview</h3>
                        <p>Campus maintenance activity</p>
                      </div>
                      <CalendarDays size={19} className="muted-icon" />
                    </div>
                    <div className="schedule-stat">
                      <span>Cleaning tasks completed</span>
                      <strong>18 / 24</strong>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" />
                    </div>
                    <div className="schedule-footer">
                      <span><CheckCircle2 size={15} /> 75% completed</span>
                      <span>6 pending</span>
                    </div>
                  </div>
                </div>
              </section>

              <footer className="page-footer">
                <span>© 2026 CampusDesk. Campus maintenance made simpler.</span>
                <span>Made for better campus experiences.</span>
              </footer>
            </>
          ) : (
            <section className="coming-soon">
              <div className="coming-icon">
                <LayoutDashboard size={30} />
              </div>
              <span className="welcome-tag">CAMPUSDESK WORKSPACE</span>
              <h1>{activePage}</h1>
              <p>
                This section is part of our project roadmap.
                We'll build its complete functionality in the next stages.
              </p>
              <button
                className="primary-btn"
                onClick={() => setActivePage("Dashboard")}
              >
                <LayoutDashboard size={18} /> Back to dashboard
              </button>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
