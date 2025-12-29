// LeadsList.tsx (Fixed TypeScript Errors with Date Filter and Count Display)
import { useState, useEffect, useMemo } from "react";
import { Form, Button, Badge } from "react-bootstrap";
import { BiRefresh } from "react-icons/bi";
import PaginationComponent from "../../../components/pagination";
import { getAllLeads, reassignLead } from "../../../services/leadService";
import type { Lead, LeadStatus } from "../../../types/leadTypes";
import styles from "./Leads.module.css";
import LeadTable from "./LeadTable";
import StatsCards from "./StatsCards";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { FaFileExcel } from "react-icons/fa";
import { IoSearch } from "react-icons/io5";


const ITEMS_PER_PAGE = 10;

// Define the correct type for lead statistics
interface LeadStatistics {
  total: number;
  assigned: number;
  converted: number;
  reassigned: number;
  not_picked?: number;
  pending?: number;
}

// Define types for date filters
interface DateFilters {
  singleDate: string;
  startDate: string;
  endDate: string;
  filterType: "none" | "single" | "range";
}

const LeadsList: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState<LeadStatus>("assigned");

  const [leadStats, setLeadStats] = useState<LeadStatistics>({
    total: 0,
    assigned: 0,
    converted: 0,
    reassigned: 0,
  });

  const [search, setSearch] = useState("");
  const [filterTelecaller, setFilterTelecaller] = useState("");
  const [reassigningLeadId, setReassigningLeadId] = useState<string | null>(null);
  
  // Date filter state
  const [dateFilters, setDateFilters] = useState<DateFilters>({
    singleDate: "",
    startDate: "",
    endDate: "",
    filterType: "none"
  });

  // Filtered leads count state
  const [, setFilteredCount] = useState(0);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const response = await getAllLeads();

      if (response.success && response.data) {
        // The data is nested under response.data.data based on your API response
        const data = response.data.data;

        // Extract leads and counts from the response
        const combinedLeads: Lead[] = [
          ...(data.assigned?.leads || []),
          ...(data.completed?.leads || []),
          ...(data.reassigned?.leads || []),
          ...(data.not_picked?.leads || []),
          ...(data.pending?.leads || []),
        ];
        
        // ✅ Sort by query_time descending (latest first)
        const sortedLeads = combinedLeads.sort((a, b) => {
          return new Date(b.query_time).getTime() - new Date(a.query_time).getTime();
        });

        setLeads(sortedLeads);
        
        setLeadStats({
          total: data.total_leads || 0,
          assigned: data.assigned?.count || 0,
          converted: data.completed?.count || 0,
          reassigned: data.reassigned?.count || 0,
          not_picked: data.not_picked?.count || 0,
          pending: data.pending?.count || 0,
        });
      } else {
        setError(response.message || "Failed to load leads");
      }
    } catch (err: any) {
      console.error("Error fetching leads:", err);
      setError(err.message || "Failed to load leads. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleReassignLead = async (leadId: string, telecallerName: string) => {
    setReassigningLeadId(leadId);
    try {
      // Call API to reassign lead
      const response = await reassignLead(leadId, telecallerName);
      
      if (response.success) {
        // Update local state to reflect the change
        setLeads(prevLeads => 
          prevLeads.map(lead => 
            lead.unique_query_id === leadId 
              ? { 
                  ...lead, 
                  username: telecallerName, 
                  final_status: "reassigned",
                  previous_telecaller: lead.username || undefined
                } as Lead
              : lead
          )
        );
        
        // Update stats
        setLeadStats(prev => ({
          ...prev,
          reassigned: prev.reassigned + 1,
          assigned: activeTab === "assigned" ? prev.assigned - 1 : prev.assigned,
          converted: activeTab === "completed" ? prev.converted - 1 : prev.converted
        }));
      } else {
        setError(response.message || "Failed to reassign lead");
      }
    } catch (err: any) {
      console.error("Error reassigning lead:", err);
      setError(err.message || "Failed to reassign lead. Please try again.");
    } finally {
      setReassigningLeadId(null);
    }
  };

  // Handle date filter changes
  const handleDateFilterChange = (field: keyof DateFilters, value: string) => {
    setDateFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Reset all date filters
  const resetDateFilters = () => {
    setDateFilters({
      singleDate: "",
      startDate: "",
      endDate: "",
      filterType: "none"
    });
  };

  const telecallerNames = useMemo(
    () => {
      const names = Array.from(
        new Set(leads.map(l => l.username).filter((name): name is string => name !== null && name !== undefined))
      );
      return names;
    },
    [leads]
  );

  const filteredLeadsByTab = useMemo(() => {
    switch (activeTab) {
      case "assigned":
        return leads.filter(lead => 
          lead.final_status !== "completed" && lead.final_status !== "reassigned" && lead.username
        );
      case "completed":
        return leads.filter(lead => lead.final_status === "completed");
      case "reassigned":
        return leads.filter(lead => lead.final_status === "reassigned");
      default:
        return leads;
    }
  }, [leads, activeTab]);

  // Filter leads by date
  const filterLeadsByDate = (leads: Lead[]) => {
    const { filterType, singleDate, startDate, endDate } = dateFilters;
    
    if (filterType === "none") return leads;
    
    return leads.filter(lead => {
      const leadDate = new Date(lead.query_time);
      leadDate.setHours(0, 0, 0, 0); // Normalize time to midnight for accurate comparison
      
      if (filterType === "single" && singleDate) {
        const filterDate = new Date(singleDate);
        filterDate.setHours(0, 0, 0, 0);
        return leadDate.getTime() === filterDate.getTime();
      }
      
      if (filterType === "range" && startDate && endDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999); // End of day
        
        return leadDate >= start && leadDate <= end;
      }
      
      return true;
    });
  };

  const filteredLeads = useMemo(() => {
    // First filter by tab, then by date, then by search and telecaller
    const tabFiltered = filteredLeadsByTab;
    const dateFiltered = filterLeadsByDate(tabFiltered);
    
    const finalFiltered = dateFiltered.filter(lead => {
      const matchesSearch = search === "" ||
        (lead.sender_name?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (lead.query_product_name?.toLowerCase() || '').includes(search.toLowerCase());

      const matchesTelecaller = filterTelecaller === "" || lead.username === filterTelecaller;

      return matchesSearch && matchesTelecaller;
    });
    
    // Update filtered count
    setFilteredCount(finalFiltered.length);
    
    return finalFiltered;
  }, [filteredLeadsByTab, search, filterTelecaller, dateFilters]);

  const totalPages = Math.ceil(filteredLeads.length / ITEMS_PER_PAGE);
  const currentLeads = useMemo(
    () => filteredLeads.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE),
    [filteredLeads, currentPage]
  );

  // Get date filter description for display
  // const getDateFilterDescription = () => {
  //   const { filterType, singleDate, startDate, endDate } = dateFilters;
    
  //   if (filterType === "none") return null;
    
  //   if (filterType === "single" && singleDate) {
  //     return `Date: ${new Date(singleDate).toLocaleDateString()}`;
  //   }
    
  //   if (filterType === "range" && startDate && endDate) {
  //     return `Date Range: ${new Date(startDate).toLocaleDateString()} to ${new Date(endDate).toLocaleDateString()}`;
  //   }
    
  //   return null;
  // };

  // Export filtered leads to Excel
  const exportToExcel = () => {
    if (filteredLeads.length === 0) {
    alert("No leads to export!");
    return;
  }

  // Define the fields (columns) you want in Excel
  const exportData = filteredLeads.map((lead) => ({
    ID: lead.id,
    Status: lead.status,
    Subject: lead.subject,
    Username: lead.username,
    Query_Time: new Date(lead.query_time).toLocaleString(),
    Query_Type: lead.query_type,
    Sender_Name: lead.sender_name,
    Sender_City: lead.sender_city,
    Sender_State: lead.sender_state,
    Sender_Email: lead.sender_email,
    Sender_Mobile: lead.sender_mobile,
    Query_Product: lead.query_product_name,
    Query_Message: lead.query_message?.replace(/<br>/g, "\n") || "",
    Final_Status: lead.final_status,
    Unique_Query_ID: lead.unique_query_id,
    Receiver_Catalog: lead.receiver_catalog,
  }));

  // Convert to worksheet
  const ws = XLSX.utils.json_to_sheet(exportData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Leads");

  // Generate Excel file
  const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([wbout], { type: "application/octet-stream" });

  // Save file
  const filename = `Leads_Export_${new Date().toISOString().slice(0, 10)}.xlsx`;
  saveAs(blob, filename);
};

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={`d-flex justify-content-between align-items-center ${styles.header}`}>
      <h3 className={styles.heading}>Leads Management</h3>
  
       <div className={`d-flex align-items-center gap-2 ${styles.headerActions}`}>
        <div className={styles.searchWrap}>
          <IoSearch className={styles.searchIcon} />
          <Form.Control
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads..."
            className={styles.searchInput}
          />
        </div>

        <Button
          variant="light"
          onClick={fetchLeads}
          className={styles.refreshBtn}
        >
          <BiRefresh className="me-1" /> Refresh
        </Button>

        <Button
          variant="success"
          onClick={exportToExcel}
          className={styles.exportBtn}
        >
          <FaFileExcel className="me-1" /> Export
        </Button>
       </div>
      </div>


      {/* Stats */}
      <StatsCards stats={leadStats} activeTab={activeTab} />

      {/* Table Card */}
      <div className={styles.tableCard}>
{/* Table Header */}
<div className={styles.tableHeader}>
  <h5 className={styles.tableTitle}>
    {activeTab === "assigned"
      ? "Assigned Leads"
      : activeTab === "completed"
      ? "Converted Leads"
      : "Reassigned Leads"}{" "}
    Table
  </h5>

  {/* Right side filters */}
  <div className={styles.headerFilters}>
    {/* Date Filter Controls */}
    <div className={styles.dateFilterGroup}>
      <Form.Select
        value={dateFilters.filterType}
        onChange={(e) =>
          handleDateFilterChange(
            "filterType",
            e.target.value as "none" | "single" | "range"
          )
        }
        className={styles.filterSelect}
      >
        <option value="none">No Date Filter</option>
        <option value="single">Single Date</option>
        <option value="range">Date Range</option>
      </Form.Select>

      {dateFilters.filterType === "single" && (
        <Form.Control
          type="date"
          value={dateFilters.singleDate}
          onChange={(e) =>
            handleDateFilterChange("singleDate", e.target.value)
          }
          className={styles.filterSelect}
        />
      )}

      {dateFilters.filterType === "range" && (
        <>
          <Form.Control
            type="date"
            value={dateFilters.startDate}
            onChange={(e) =>
              handleDateFilterChange("startDate", e.target.value)
            }
            className={styles.filterSelect}
            placeholder="Start Date"
          />
          <span className={styles.toText}>to</span>
          <Form.Control
            type="date"
            value={dateFilters.endDate}
            onChange={(e) =>
              handleDateFilterChange("endDate", e.target.value)
            }
            className={styles.filterSelect}
            placeholder="End Date"
          />
        </>
      )}

      {dateFilters.filterType !== "none" && (
        <Button
          variant="outline-secondary"
          onClick={resetDateFilters}
          size="sm"
          className={styles.clearBtn}
        >
          Clear
        </Button>
      )}
    </div>

    {/* Telecaller Filter */}
    <Form.Select
      value={filterTelecaller}
      onChange={(e) => setFilterTelecaller(e.target.value)}
      className={styles.filterSelect}
    >
      <option value="">All Telecallers</option>
      {telecallerNames.map((t) => (
        <option key={t} value={t}>
          {t}
        </option>
      ))}
    </Form.Select>
  </div>
</div>


        {/* Tabs */}
        <div className={`${styles.tabsContainer} mt-3`}>
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === "assigned" ? styles.activeTab : ""}`}
              onClick={() => {
                setActiveTab("assigned");
                setCurrentPage(1);
              }}
            >
              Assigned Leads{" "}
              <Badge bg="primary" className={styles.badge}>
                {leadStats.assigned}
              </Badge>
            </button>
            <button
              className={`${styles.tab} ${activeTab === "completed" ? styles.activeTab : ""}`}
              onClick={() => {
                setActiveTab("completed");
                setCurrentPage(1);
              }}
            >
              Converted Leads{" "}
              <Badge bg="success" className={styles.badge}>
                {leadStats.converted}
              </Badge>
            </button>
            <button
              className={`${styles.tab} ${activeTab === "reassigned" ? styles.activeTab : ""}`}
              onClick={() => {
                setActiveTab("reassigned");
                setCurrentPage(1);
              }}
            >
              Reassigned Leads{" "}
              <Badge bg="warning" className={styles.badge}>
                {leadStats.reassigned}
              </Badge>
            </button>
          </div>
        </div>

        {/* Lead Table */}
        <LeadTable
          leads={currentLeads}
          loading={loading}
          error={error}
          activeTab={activeTab}
          onReassignLead={handleReassignLead}
          reassigningLeadId={reassigningLeadId}
          telecallerNames={telecallerNames}
        />

        {/* Pagination */}
        {filteredLeads.length > 0 && (
          <div className={`d-flex justify-content-center mt-3 ${styles.paginationWrap}`}>
            <PaginationComponent
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadsList;