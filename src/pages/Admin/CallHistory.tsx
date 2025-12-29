import React, { useEffect, useMemo, useState, useCallback } from "react";
import styles from "./CallHistory.module.css";
import {
  fetchCallHistory,
  getCallLogsByTelecaller,
  type CallLog,
} from "../../services/callLogService";
import type { LeadStatus } from "../../types/lutTypes";
import LookupService from "../../services/lookupService";
import {
  BiSearch,
  BiFilter,
  BiPhoneCall,
  BiUser,
  BiCheckCircle,
  BiXCircle,
  BiCalendarEvent,
} from "react-icons/bi";
import { MdOutlineCategory } from "react-icons/md";
import { FaRegStar, FaStickyNote } from "react-icons/fa";
import PaginationComponent from "../../components/pagination";
import { Button } from "react-bootstrap";
import CustomModal from "../../components/Modal";

// Date filter options
const DATE_OPTIONS = [
  { value: "all", label: "All Dates" },
  { value: "today", label: "Today" },
  { value: "last7", label: "Last 7 Days" },
  { value: "last30", label: "Last 30 Days" },
  { value: "custom", label: "Custom Range" },
];

// Utility to get unique list
const uniqueList = <T, K extends keyof T>(arr: T[], key: K) =>
  Array.from(new Set(arr.map((item) => item[key]))).filter(Boolean) as string[];

// Format call duration
const formatDuration = (d?: CallLog["call_duration"]) =>
  d
    ? [d.hours && `${d.hours}h`, d.minutes && `${d.minutes}m`, d.seconds && `${d.seconds}s`]
        .filter(Boolean)
        .join(" ") || "-"
    : "-";

const CallHistory: React.FC = () => {
  // State
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [totals, setTotals] = useState({
    totalCalls: 0,
    completedCalls: 0,
    missedCalls: 0,
    interestedLeads: 0,
  });
  const [statuses, setStatuses] = useState<LeadStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    date: "all",
    telecaller: "all",
    fromDate: "",
    toDate: ""
  });
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showCustomDateRange, setShowCustomDateRange] = useState(false);
  const pageSize = 10;

  const [showNotesModal, setShowNotesModal] = useState(false);
  const [selectedNotes, setSelectedNotes] = useState<string>("");

  // Modal handlers
  const handleOpenNotes = (notes: string) => {
    setSelectedNotes(notes || "No notes available");
    setShowNotesModal(true);
  };
  const handleCloseNotes = () => setShowNotesModal(false);

  // Load role & userId
  useEffect(() => {
    setUserRole(sessionStorage.getItem("role"));
    setUserId(sessionStorage.getItem("id"));
  }, []);

  // Toggle custom date range visibility
  useEffect(() => {
    setShowCustomDateRange(filters.date === "custom");
  }, [filters.date]);

  // Stat cards configuration
  const STAT_CARDS = useMemo(
    () => [
      { key: "totalCalls", icon: <BiPhoneCall size={24} />, label: "Total Calls", colorClass: "missed" },
      { key: "completedCalls", icon: <BiCheckCircle size={24} />, label: "Picked", colorClass: "interested" },
      { key: "interestedLeads", icon: <FaRegStar size={24} />, label: "Interested", colorClass: "totalCalls" },
      { key: "missedCalls", icon: <BiXCircle size={24} />, label: "Not Picked", colorClass: "notInterested" },
    ],
    []
  );

  // Table columns
  const TABLE_COLUMNS = useMemo(() => {
    const baseColumns = [
      { key: "call_time", label: "Date & Time", icon: <BiCalendarEvent className="me-1" /> },
      { key: "sender_name", label: "Contact", icon: <BiUser className="me-1" /> },
      { key: "sender_mobile", label: "Phone", icon: <BiPhoneCall className="me-1" /> },
      { key: "call_duration", label: "Duration" },
      { key: "call_status", label: "Status" },
      { key: "lead_outcome", label: "Outcome" },
      { key: "notes", label: "Notes" },
    ];

    if (userRole === "admin" || userRole === "supervisor") {
      baseColumns.splice(3, 0, { key: "telecaller_name", label: "Telecaller" });
    }
    return baseColumns;
  }, [userRole]);

  // Fetch call logs
  useEffect(() => {
    const fetchData = async () => {
      if (!userRole) return;
      setLoading(true);
      try {
        let logs: CallLog[] = [];
        let agg = { totalCalls: 0, completedCalls: 0, missedCalls: 0, interestedLeads: 0 };

        if (userRole === "admin" || userRole === "supervisor") {
          const res: any = await fetchCallHistory();
          logs = res.logs || [];
          agg = {
            totalCalls: Number(res.totals?.total_calls || logs.length),
            completedCalls: Number(res.totals?.completed_calls || logs.filter((l) => l.call_status === "Completed").length),
            missedCalls: Number(res.totals?.not_picked || logs.filter((l) => ["Missed", "Not Picked"].includes(l.call_status || "")).length),
            interestedLeads: Number(res.totals?.interested_leads || logs.filter((l) => ["Interested"].includes(l.lead_outcome || "")).length),
          };
        } else if (userRole === "telecaller" && userId) {
          const res: any = await getCallLogsByTelecaller(Number(userId));
          logs = res.data?.logs || [];
          agg = {
            totalCalls: Number(res.data?.totals?.total_calls || logs.length),
            completedCalls: Number(res.data?.totals?.completed_calls || logs.filter((l) => l.call_status === "Completed").length),
            missedCalls: Number(res.data?.totals?.not_picked || logs.filter((l) => ["Missed", "Not Picked"].includes(l.call_status || "")).length),
            interestedLeads: Number(res.data?.totals?.interested_leads || logs.filter((l) => ["Interested"].includes(l.lead_outcome || "")).length),
          };
        }

        setCallLogs(logs);
        setTotals(agg);
      } catch {
        setCallLogs([]);
        setTotals({ totalCalls: 0, completedCalls: 0, missedCalls: 0, interestedLeads: 0 });
      }
      setLoading(false);
    };
    fetchData();
  }, [userRole, userId]);

  // Fetch statuses and lead outcomes
  useEffect(() => {
    (async () => {
      try {
        const [callStatuses, leadOutcomes] = await Promise.all([
          LookupService.getCallStatuses(),
          LookupService.getLeadOutcomes(),
        ]);
        setStatuses([
          ...callStatuses,
          ...leadOutcomes.map((o: any) => ({ ...o, color: o.color || "#374151", bgcolor: o.bgcolor || "#F3F4F6" })),
        ]);
      } catch {
        setStatuses([]);
      }
    })();
  }, []);

  // Telecallers for filter
  const telecallers = useMemo(
    () => (userRole === "admin" || userRole === "supervisor" ? uniqueList(callLogs, "telecaller_name") : []),
    [callLogs, userRole]
  );

  // Status color mapping
  const getStatus = useCallback(
    (name?: string) =>
      statuses.find((s) => s.name === name) || { name: name || "Unknown", color: "#374151", bgcolor: "#F3F4F6" },
    [statuses]
  );

  // Filter handlers
  const updateFilter = (id: keyof typeof filters, value: string) => {
    setFilters((prev) => ({ ...prev, [id]: value }));
    if (id === "date" && value !== "custom") {
      setFilters((prev) => ({ ...prev, fromDate: "", toDate: "" }));
    }
  };
  
  const clearFilters = () => setFilters({ 
    search: "", 
    status: "all", 
    date: "all", 
    telecaller: "all",
    fromDate: "",
    toDate: ""
  });

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return callLogs.filter((log) => {
      const searchVal = filters.search.trim().toLowerCase();
      const textFields = [log.sender_name, log.sender_mobile, log.telecaller_name, log.notes].map((f) => f?.toLowerCase() || "");
      if (searchVal && !textFields.some((f) => f.includes(searchVal))) return false;
      if (filters.status !== "all" && log.call_status !== filters.status && log.lead_outcome !== filters.status) return false;
      if ((userRole === "admin" || userRole === "supervisor") && filters.telecaller !== "all" && log.telecaller_name !== filters.telecaller) return false;
      
      // Date filtering logic
      if (filters.date !== "all") {
        const callDate = new Date(log.call_time);
        const today = new Date();
        
        if (filters.date === "today") { 
          const t = new Date(today); 
          t.setHours(0, 0, 0, 0); 
          if (callDate < t) return false; 
        }
        if (filters.date === "last7") { 
          const t = new Date(today); 
          t.setDate(t.getDate() - 7); 
          if (callDate < t) return false; 
        }
        if (filters.date === "last30") { 
          const t = new Date(today); 
          t.setDate(t.getDate() - 30); 
          if (callDate < t) return false; 
        }
        if (filters.date === "custom") {
          // Custom date range filtering
          if (filters.fromDate) {
            const fromDate = new Date(filters.fromDate);
            fromDate.setHours(0, 0, 0, 0);
            if (callDate < fromDate) return false;
          }
          if (filters.toDate) {
            const toDate = new Date(filters.toDate);
            toDate.setHours(23, 59, 59, 999);
            if (callDate > toDate) return false;
          }
        }
      }
      return true;
    });
  }, [callLogs, filters, userRole]);

  // Aggregated stats after filters - FIXED
  const statAgg = useMemo(() => {
    // If no filters are applied, use the original totals
    if (Object.values(filters).every((v) => v === "" || v === "all")) {
      return totals;
    }
    
    // Calculate stats from filtered logs
    return {
      totalCalls: filteredLogs.length,
      completedCalls: filteredLogs.filter((l) => l.call_status === "Completed").length,
      missedCalls: filteredLogs.filter((l) => ["Missed", "Not Picked"].includes(l.call_status || "")).length,
      interestedLeads: filteredLogs.filter((l) => l.lead_outcome === "Interested").length,
    };
  }, [totals, filteredLogs, filters]);

  const totalPages = Math.ceil(filteredLogs.length / pageSize);
  const paginatedLogs = useMemo(
    () => filteredLogs.slice((currentPage - 1) * pageSize, (currentPage - 1) * pageSize + pageSize),
    [filteredLogs, currentPage]
  );

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-50">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2">Loading call history...</p>
        </div>
      </div>
    );

  return (
    <div className={`container-fluid ${styles.container}`}>
      {/* Heading */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className={`fw-bold ${styles.heading}`}>Call History</h3>
        <div className={styles.resultsCount}>
          {filteredLogs.length} {filteredLogs.length === 1 ? "record" : "records"} found
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row mb-4">
        {STAT_CARDS.map(({ key, icon, label, colorClass }) => (
          <div className="col-md-3 col-sm-6 mb-3" key={key}>
            <div className={`card h-100 ${styles.statCard}`}>
              <div className="card-body d-flex align-items-center">
                <div className={`rounded-circle p-3 me-3 ${styles.statIcon} ${styles[colorClass]}`}>{icon}</div>
                <div>
                  <h6 className="card-title text-muted">{label}</h6>
                  <h4 className="mb-0">{statAgg[key as keyof typeof statAgg]}</h4>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body">
          <h6 className="card-title mb-3">
            <BiFilter className="me-2" />Filters
          </h6>
          <div className="row">
            <div className="col-md-4 mb-3">
              <div className="input-group">
                <span className="input-group-text">
                  <BiSearch />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by name, phone, or notes..."
                  value={filters.search}
                  onChange={(e) => updateFilter("search", e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-2 mb-3">
              <select className="form-select" value={filters.status} onChange={(e) => updateFilter("status", e.target.value)}>
                <option value="all">All Statuses</option>
                {statuses.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-2 mb-3">
              <select className="form-select" value={filters.date} onChange={(e) => updateFilter("date", e.target.value)}>
                {DATE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {(userRole === "admin" || userRole === "supervisor") && (
              <div className="col-md-2 mb-3">
                <select className="form-select" value={filters.telecaller} onChange={(e) => updateFilter("telecaller", e.target.value)}>
                  <option value="all">All Telecallers</option>
                  {telecallers.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="col-md-2 mb-3 d-flex align-items-end">
              <button className="btn btn-outline-secondary w-100" onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          </div>

          {/* Custom Date Range */}
          {showCustomDateRange && (
            <div className="row mt-3">
              <div className="col-md-6 mb-3">
                <label htmlFor="fromDate" className="form-label">From Date</label>
                <input
                  type="date"
                  className="form-control"
                  id="fromDate"
                  value={filters.fromDate}
                  onChange={(e) => updateFilter("fromDate", e.target.value)}
                  max={filters.toDate || new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="toDate" className="form-label">To Date</label>
                <input
                  type="date"
                  className="form-control"
                  id="toDate"
                  value={filters.toDate}
                  onChange={(e) => updateFilter("toDate", e.target.value)}
                  min={filters.fromDate}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Call Logs Table */}
      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className={`table table-hover ${styles.callTable}`}>
              <thead className={styles.tableHeader}>
                <tr>
                  {TABLE_COLUMNS.map((col) => (
                    <th key={col.key}>
                      {col.icon}
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.length > 0 ? (
                  paginatedLogs.map((log) => {
                    const stat = getStatus(log.call_status);
                    return (
                      <tr key={log.id} className={styles.tableRow}>
                        <td>
                          <small className="text-muted">
                            {new Date(log.call_time).toLocaleDateString("en-IN", {
                              year: "numeric",
                              month: "short",
                              day: "2-digit",
                              timeZone: "Asia/Kolkata",
                            })}
                          </small>
                          <br />
                          <small className="fw-semibold">
                            {new Date(log.call_time).toLocaleTimeString("en-IN", {
                              timeZone: "Asia/Kolkata",
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            })}
                          </small>
                        </td>
                        <td>
                          <div className="d-flex flex-column">
                            <span className="fw-semibold">{log.sender_name}</span>
                            {log.category && (
                              <small className="text-muted">
                                <MdOutlineCategory className="me-1" />
                                {log.category}
                              </small>
                            )}
                          </div>
                        </td>
                        <td>{log.sender_mobile}</td>
                        {(userRole === "admin" || userRole === "supervisor") && <td>{log.telecaller_name}</td>}
                        <td>{formatDuration(log.call_duration)}</td>
                        <td>
                          <span className={styles.statusBadge} style={{ color: stat.color, backgroundColor: stat.bgcolor }}>
                            {stat.name}
                          </span>
                        </td>
                        <td>{log.lead_outcome || "N/A"}</td>
                        <td>
                        <Button
                          variant="link"
                          className={styles.notesButton}
                          onClick={() => handleOpenNotes(log.notes)}
                        >
                          <span className={styles.buttonContent}>
                            <FaStickyNote className={styles.notesIcon} />
                            View Notes
                          </span>
                        </Button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={TABLE_COLUMNS.length} className="text-center py-4">
                      No call records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {filteredLogs.length > 0 && (
              <PaginationComponent 
                currentPage={currentPage} 
                totalPages={totalPages} 
                onPageChange={setCurrentPage} 
                maxVisiblePages={5} 
              />
            )}
          </div>
        </div>
      </div>

      {/* Notes Modal */}
      <CustomModal
        show={showNotesModal}
        onHide={handleCloseNotes}
        title="Notes"
        footer={<Button variant="secondary" onClick={handleCloseNotes}>Close</Button>}
      >
        {selectedNotes}
      </CustomModal>
    </div>
  );
};

export default CallHistory;