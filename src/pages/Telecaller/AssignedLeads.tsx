// src/components/TelecallerLeads.tsx
import { useEffect, useState, useMemo } from "react"; 
import {
  FaUserTie,
  FaPhoneAlt,
  FaTags,
  FaClock,
  FaClipboardList,
  FaTools,
  FaFilter,
} from "react-icons/fa";
import { getLeadsForCurrentTelecaller } from "../../services/leadService";
import type { Lead } from "../../types/leadTypes";
import LeadStatsCards from "./LeadStatsCards";
import LeadDetailsModal from "./LeadDetailsModal";
import styles from "./AssignedLeads.module.css";
import LeadRow from "./LeadRow";
import type { LeadStatus } from "../../types/lutTypes";
import LookupService from "../../services/lookupService";
import PaginationComponent from "../../components/pagination";
import { FiFilter, FiSearch, FiX } from "react-icons/fi";
import { MdTouchApp } from "react-icons/md";

// Main TelecallerLeads Component
const TelecallerLeads = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [showDateRange, setShowDateRange] = useState(false);
  const [leadStatuses, setLeadStatuses] = useState<LeadStatus[]>([]);
  const [leadsData, setLeadsData] = useState<{leads: Lead[], counts: any}>({
    leads: [],
    counts: {}
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const pageSize = 10; // rows per page

  // Date filter options
  const DATE_OPTIONS = [
    { value: "all", label: "All Dates" },
    { value: "today", label: "Today" },
    { value: "last7", label: "Last 7 Days" },
    { value: "last30", label: "Last 30 Days" },
    { value: "custom", label: "Custom Range" },
  ];

  // Fetch leads
  useEffect(() => {
    const fetchLeads = async () => {
      try {
        setLoading(true);
        const data = await getLeadsForCurrentTelecaller();
        
        // ✅ Sort leads by query_time (newest first)
        const sortedLeads = (data.leads || []).sort(
          (a: Lead, b: Lead) => 
            new Date(b.query_time).getTime() - new Date(a.query_time).getTime()
        );

        setLeadsData(data);
        setLeads(sortedLeads);
        setFilteredLeads(sortedLeads);
      } catch (error) {
        console.error("Failed to fetch leads:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeads();
  }, []);

  // Fetch statuses
  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const statuses = await LookupService.getLeadStatuses();
        setLeadStatuses(statuses);
      } catch (err) {
        console.error("Failed to load lead statuses", err);
        setLeadStatuses([]);
      }
    };
    fetchStatuses();
  }, []);

  // Toggle date range visibility
  useEffect(() => {
    setShowDateRange(dateFilter === "custom");
  }, [dateFilter]);

  // Calculate dynamic counts based on filtered leads
  const dynamicCounts = useMemo(() => {
    if (searchTerm || statusFilter !== "all" || dateFilter !== "all") {
      // Calculate from filtered leads when filters are applied
      return {
        total_leads: filteredLeads.length,
        completed: filteredLeads.filter(l => l.status === "completed").length,
        assigned: filteredLeads.filter(l => l.status === "assigned" || l.status === "new").length,
        reassigned: filteredLeads.filter(l => l.status === "reassigned").length
      };
    } else {
      // Use backend counts when no filters are applied
      return leadsData.counts;
    }
  }, [filteredLeads, searchTerm, statusFilter, dateFilter, leadsData.counts]);

  // ✅ Apply filter + search + date filter together
  useEffect(() => {
    let results = [...leads];

    // Apply status filter
    if (statusFilter !== "all") {
      results = results.filter(
        (lead) => lead.status?.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    // Apply date filter
    if (dateFilter !== "all") {
      const today = new Date();
      
      if (dateFilter === "today") {
        const todayStart = new Date(today);
        todayStart.setHours(0, 0, 0, 0);
        results = results.filter(lead => new Date(lead.query_time) >= todayStart);
      }
      else if (dateFilter === "last7") {
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(today.getDate() - 7);
        results = results.filter(lead => new Date(lead.query_time) >= sevenDaysAgo);
      }
      else if (dateFilter === "last30") {
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(today.getDate() - 30);
        results = results.filter(lead => new Date(lead.query_time) >= thirtyDaysAgo);
      }
      else if (dateFilter === "custom") {
        if (fromDate) {
          const from = new Date(fromDate);
          from.setHours(0, 0, 0, 0);
          results = results.filter(lead => new Date(lead.query_time) >= from);
        }
        if (toDate) {
          const to = new Date(toDate);
          to.setHours(23, 59, 59, 999);
          results = results.filter(lead => new Date(lead.query_time) <= to);
        }
      }
    }

    // Apply search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      results = results.filter((lead) =>
        (lead.sender_name && lead.sender_name.toLowerCase().includes(term)) ||
        (lead.sender_mobile && lead.sender_mobile.includes(term)) ||
        (lead.sender_email && lead.sender_email.toLowerCase().includes(term)) ||
        (lead.query_mcat_name && lead.query_mcat_name.toLowerCase().includes(term)) ||
        (lead.query_product_name && lead.query_product_name.toLowerCase().includes(term))
      );
    }

    setFilteredLeads(results);
    setCurrentPage(1); // reset to first page on new filter/search
  }, [searchTerm, statusFilter, dateFilter, fromDate, toDate, leads]);

  const handleSaveStatus = (status: string, notes: string) => {
    if (!selectedLead || !status) return;
    console.log("Updating lead", selectedLead.id, "to", status, "with notes:", notes);
    // TODO: Call API to update lead status
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setDateFilter("all");
    setFromDate("");
    setToDate("");
    setMobileFiltersOpen(false);
  };

  // Counts - using dynamicCounts which updates based on filters
  const totalLeads = dynamicCounts.total_leads ? parseInt(dynamicCounts.total_leads) : filteredLeads.length;
  const completedCount = dynamicCounts.completed ? parseInt(dynamicCounts.completed) : filteredLeads.filter(l => l.status === "completed").length;
  const pendingCount = dynamicCounts.assigned ? parseInt(dynamicCounts.assigned) : filteredLeads.filter(l => l.status === "assigned" || l.status === "new").length;
  const reassignedCount = dynamicCounts.reassigned ? parseInt(dynamicCounts.reassigned) : filteredLeads.filter(l => l.status === "reassigned").length;

  // Check if any filters are active
  const isFilterActive = Boolean(searchTerm || statusFilter !== "all" || dateFilter !== "all");

  // Pagination
  const totalPages = Math.ceil(filteredLeads.length / pageSize);
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className={styles.container}>
      <div className={styles.headerSection}>
        <div className={styles.headerContent}>
          <h1 className={styles.mainHeading}>Assigned Leads</h1>
          <p className={styles.subHeading}>Manage and update your lead follow-ups</p>
          {isFilterActive && (
            <div className={styles.filterIndicator}>
              <FaFilter className={styles.filterIcon} />
              Showing filtered results
            </div>
          )}
        </div>
      </div>

      <LeadStatsCards
        totalLeads={totalLeads}
        reassigned={reassignedCount}
        completedCount={completedCount}
        pendingCount={pendingCount}
        isFiltered={isFilterActive}
      />

      <div className={styles.filtersCard}>
        <div className={styles.filtersHeader}>
          <h4>
            <FiFilter className={styles.headerIcon} />
            Filters
          </h4>
          <button 
            className={styles.mobileFilterToggle}
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
          >
            {mobileFiltersOpen ? <FiX /> : <MdTouchApp />}
          </button>
        </div>
        
        <div className={`${styles.filtersBody} ${mobileFiltersOpen ? styles.mobileFiltersOpen : ''}`}>
          <div className={styles.filtersGrid}>
            {/* Search Box */}
            <div className={styles.searchBox}>
              <FiSearch className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by name, phone, email or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Status Filter */}
            <div className={styles.filterGroup}>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={styles.filterSelect}
              >
                <option value="all">All Statuses</option>
                {leadStatuses.map((status) => (
                  <option key={status.id} value={status.name.toLowerCase()}>
                    {status.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Filter */}
            <div className={styles.filterGroup}>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className={styles.filterSelect}
              >
                {DATE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear Filters Button */}
            <div className={styles.filterGroup}>
              <button className={styles.clearFiltersBtn} onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          </div>

          {/* Custom Date Range */}
          {showDateRange && (
            <div className={styles.dateRangeContainer}>
              <div className={styles.dateInputGroup}>
                <label htmlFor="fromDate" className={styles.dateLabel}>From Date</label>
                <input
                  type="date"
                  className={styles.dateInput}
                  id="fromDate"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  max={toDate || new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className={styles.dateInputGroup}>
                <label htmlFor="toDate" className={styles.dateLabel}>To Date</label>
                <input
                  type="date"
                  className={styles.dateInput}
                  id="toDate"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  min={fromDate}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className={styles.loadingState}>
          <div className={styles.spinner}></div>
          <p>Loading leads...</p>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIllustration}>
            <FaUserTie />
          </div>
          <h3>No leads found</h3>
          <p>{searchTerm || statusFilter !== "all" || dateFilter !== "all"
            ? "Try adjusting your search or filter criteria" 
            : "You don't have any leads assigned yet"}</p>
        </div>
      ) : (
        <>
          <div className={styles.tableContainer}>
            <table className={styles.leadsTable}>
              <thead>
                <tr>
                  <th><FaUserTie className={styles.headerIcon} /> Lead Name</th>
                  <th><FaPhoneAlt className={styles.headerIcon} /> Contact</th>
                  <th><FaTags className={styles.headerIcon} /> Category</th>
                  <th><FaClock className={styles.headerIcon} /> Last Contact</th>
                  <th><FaClipboardList className={styles.headerIcon} /> Status</th>
                  <th><FaTools className={styles.headerIcon} /> Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLeads.map((lead) => (
                  <LeadRow
                    key={lead.id}
                    lead={lead}
                    onSelectLead={setSelectedLead}
                  />
                ))}
              </tbody>
            </table>
          </div>
          
          <PaginationComponent 
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            maxVisiblePages={5}
          />
        </>
      )}

      <LeadDetailsModal
        lead={selectedLead}
        show={!!selectedLead}
        onHide={() => setSelectedLead(null)}
        onSave={handleSaveStatus}
        leadStatuses={leadStatuses}
      />
    </div>
  );
};

export default TelecallerLeads;