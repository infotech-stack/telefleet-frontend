import React, { useState, useEffect, useMemo } from "react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { 
  FiFilter, FiRefreshCw, FiTrendingUp, FiUsers, 
  FiPhone, FiCheck, FiX,
  FiBarChart2, FiCalendar, FiUser, FiMessageSquare, 
  FiChevronDown, FiChevronUp, FiSearch, FiPieChart
} from "react-icons/fi";
import styles from "./AnalyticsDashboard.module.css";
import { fetchAnalyticsData, type OverallData,
  type DetailedData, type FilterState } from "../../services/adminAnalysticsService";
import PaginationComponent from "../../components/pagination";
import { getMessages, type TelecallerMessage } from "../../services/messageService";

const ROWS_PER_PAGE = 7;
const MESSAGES_PER_PAGE = 5;

// Custom tooltip
const CustomTooltip = ({ active, payload, label }: any) =>
  active && payload?.length ? (
    <div className={styles.customTooltip}>
      <p className={styles.tooltipLabel}>{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} style={{ color: entry.color }}>
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  ) : null;

// Custom label for pie chart
const renderCustomizedLabel = ({
  cx, cy, midAngle, innerRadius, outerRadius, percent
}: any) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const AnalyticsDashboard: React.FC = () => {
  const [filters, setFilters] = useState<FilterState>({
    dateRange: "week",
    dateFrom: "",
    dateTo: "",
    telecaller: null,
  });
  const [overall, setOverall] = useState<OverallData | null>(null);
  const [detailed, setDetailed] = useState<DetailedData[]>([]);
  const [telecallers, setTelecallers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [allTelecallers, setAllTelecallers] = useState<string[]>([]);
  // Message states
  const [messages, setMessages] = useState<TelecallerMessage[]>([]);
  const [showMessageSection, setShowMessageSection] = useState(false);
  const [messageLoading, setMessageLoading] = useState(false);
  const [messageSearch, setMessageSearch] = useState("");
  const [messageCurrentPage, setMessageCurrentPage] = useState(1);

  // Fetch analytics data
const loadData = async () => {
  try {
    setLoading(true);
    const data = await fetchAnalyticsData(filters);

    setOverall(data.overall || null);
    setDetailed(data.detailed || []);

    // ✅ Fix: telecallers comes from data, not data.overall
    if (data.telecallers) {
      setAllTelecallers(data.telecallers);
    }

    const uniqueTcs = Array.from(
      new Set(data.detailed?.map((d: DetailedData) => d.telecaller).filter(Boolean))
    ) as string[];

    setTelecallers(uniqueTcs);
  } catch (err) {
    console.error("Dashboard Load Error:", err);
  } finally {
    setLoading(false);
  }
};


  // Fetch messages
  const loadMessages = async () => {
    try {
      setMessageLoading(true);
      const messageData = await getMessages();
      setMessages(messageData);
    } catch (err) {
      console.error("Message Load Error:", err);
    } finally {
      setMessageLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    loadMessages();
  }, [filters]);

  // Filter messages by search term
  const filteredMessages = useMemo(() => {
    if (!messageSearch) return messages;
    
    return messages.filter(msg => 
      msg.telecaller_name.toLowerCase().includes(messageSearch.toLowerCase()) ||
      msg.message.toLowerCase().includes(messageSearch.toLowerCase())
    );
  }, [messages, messageSearch]);

  // Paginate messages
  const messagePages = Math.ceil(filteredMessages.length / MESSAGES_PER_PAGE);
  const paginatedMessages = filteredMessages.slice(
    (messageCurrentPage - 1) * MESSAGES_PER_PAGE,
    messageCurrentPage * MESSAGES_PER_PAGE
  );

  // Totals and rates
  const totals = overall || {
    total_leads: 0,
    called: 0,
    picked: 0,
    not_picked: 0,
    interested: 0,
    not_interested: 0,
    conversion_rate: 0,
  };

  // Combined data for pick and interest rates donut chart

  const combinedRateData = useMemo(() => {
    const pickRate = totals.called ? (totals.picked / totals.called) * 100 : 0;
    const interestRate = totals.picked ? (totals.interested / totals.picked) * 100 : 0;
    
    // Ensure we don't exceed 100% total
    const remaining = Math.max(0, 100 - pickRate - interestRate);
    
    return [
      { name: 'Pick Rate', value: pickRate, color: '#3b82f6' },
      { name: 'Interest Rate', value: interestRate, color: '#10b981' },
      { name: 'Remaining', value: remaining, color: '#e5e7eb' },
    ];
  }, [totals.called, totals.picked, totals.interested]);

  const telecallerData = telecallers.length > 0
    ? telecallers.map(tc => {
        const items = detailed.filter(d => d.telecaller === tc);
        const sums = items.reduce((sum, d) => ({
          totalLeads: sum.totalLeads + d.total_leads,
          called: sum.called + d.called,
          picked: sum.picked + d.picked,
          interested: sum.interested + d.interested,
          not_interested: sum.not_interested + d.not_interested,
          not_picked: sum.not_picked + d.not_picked,
        }), { 
          totalLeads: 0, 
          called: 0, 
          picked: 0, 
          interested: 0, 
          not_interested: 0, 
          not_picked: 0 
        });
        
        return {
          name: tc,
          ...sums,
          pickRate: sums.called ? (sums.picked / sums.called) * 100 : 0,
          interestRate: sums.picked ? (sums.interested / sums.picked) * 100 : 0,
        };
      })
    : [{ 
        name: "No Data", 
        totalLeads: 0, 
        called: 0, 
        picked: 0, 
        interested: 0, 
        not_interested: 0, 
        not_picked: 0, 
        pickRate: 0, 
        interestRate: 0 
      }];

  // Filter handlers
  const handleFilterChange = (f: keyof FilterState, v: any) => {
    setFilters(prev => ({ ...prev, [f]: v }));
    
    // Reset to page 1 when filters change
    if (f !== "telecaller") {
      setCurrentPage(1);
    }
  };

  const resetFilters = () => {
    setFilters({ dateRange: "week", dateFrom: "", dateTo: "", telecaller: null });
    setCurrentPage(1);
  };

  // Handle custom date range validation
  useEffect(() => {
    if (filters.dateRange === "custom") {
      const fromDate = new Date(filters.dateFrom);
      const toDate = new Date(filters.dateTo);
      
      if (filters.dateFrom && filters.dateTo && fromDate > toDate) {
        alert("End date must be after start date");
        setFilters(prev => ({ ...prev, dateTo: filters.dateFrom }));
      }
    }
  }, [filters.dateFrom, filters.dateTo, filters.dateRange]);

  const totalPages = Math.ceil(detailed.length / ROWS_PER_PAGE);
  const paginatedData = detailed.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  // Format date for display in table
  const formatDateForDisplay = (dateString: string | null) => {
    if (!dateString) return "-";
    
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
    } catch (e) {
      return "-";
    }
  };

  // Format message timestamp
  const formatMessageTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return isNaN(date.getTime()) ? "" : date.toLocaleString();
    } catch (e) {
      return "";
    }
  };

  return (
    <div className={styles.dashboard}>
      {/* Header */}
      <div className={styles.header}>
        <h3 className={`fw-bold ${styles.heading}`}>Analytics Dashboard</h3>
        <p>Lead tracking and performance insights</p>
      </div>

      {/* Filters */}
      <div className={styles.filtersCard}>
        <div className={styles.cardHeader}>
          <FiFilter className={styles.filterIcon} />
          <h5>Filters</h5>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.filterGrid}>
            <div className={styles.filterGroup}>
              <label><FiCalendar className={styles.inputIcon} /> Date Range</label>
              <select 
                value={filters.dateRange || ""} 
                onChange={e => handleFilterChange("dateRange", e.target.value || null)}
              >
                <option value="">All Time</option>
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            
            {filters.dateRange === "custom" && (
              <>
                <div className={styles.filterGroup}>
                  <label>From</label>
                  <div className={styles.inputWithIcon}>
                    <FiCalendar className={styles.inputIcon} />
                    <input 
                      type="date" 
                      value={filters.dateFrom} 
                      onChange={e => handleFilterChange("dateFrom", e.target.value)} 
                      max={filters.dateTo || undefined}
                    />
                  </div>
                </div>
                <div className={styles.filterGroup}>
                  <label>To</label>
                  <div className={styles.inputWithIcon}>
                    <FiCalendar className={styles.inputIcon} />
                    <input 
                      type="date" 
                      value={filters.dateTo} 
                      onChange={e => handleFilterChange("dateTo", e.target.value)} 
                      min={filters.dateFrom || undefined}
                    />
                  </div>
                </div>
              </>
            )}
<div className={styles.filterGroup}>
  <label><FiUser className={styles.inputIcon} /> Telecaller</label>
  <div className={styles.inputWithIcon}>
    <FiUser className={styles.inputIcon} />
    <select 
      value={filters.telecaller || ""} 
      onChange={e => handleFilterChange("telecaller", e.target.value || null)}
    >
      <option value="">All</option>
      {allTelecallers.map((tc: string) => (
        <option key={tc} value={tc}>{tc}</option>
      ))}
    </select>
  </div>
</div>
            
            <div className={styles.filterActions}>
              <button className={styles.applyButton} onClick={loadData}>
                <FiFilter className={styles.buttonIcon} />
                Apply
              </button>
              <button className={styles.resetButton} onClick={resetFilters}>
                <FiRefreshCw className={styles.buttonIcon} />
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading && <div className={styles.loading}>Loading data...</div>}

      {/* Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
            <FiUsers />
          </div>
          <div className={styles.statContent}>
            <h3>{totals.total_leads}</h3>
            <p>Total Leads</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
            <FiPhone />
          </div>
          <div className={styles.statContent}>
            <h3>{totals.called}</h3>
            <p>Called</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
            <FiCheck />
          </div>
          <div className={styles.statContent}>
            <h3>{totals.picked}</h3>
            <p>Picked</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
            <FiTrendingUp />
          </div>
          <div className={styles.statContent}>
            <h3>{totals.interested}</h3>
            <p>Interested</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
            <FiBarChart2 />
          </div>
          <div className={styles.statContent}>
            <h3>{totals.conversion_rate.toFixed(1)}%</h3>
            <p>Conversion</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <FiPieChart className={styles.chartIcon} />
            <h5>Pick & Interest Rates</h5>
          </div>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={combinedRateData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {combinedRateData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [`${Number(value).toFixed(1)}%`, ""]}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <FiUsers className={styles.chartIcon} />
            <h5>Telecaller Performance</h5>
          </div>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={telecallerData} 
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="called" name="Called" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="picked" name="Picked" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="interested" name="Interested" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="totalLeads" name="Total Leads" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Telecaller Messages Section */}
      <div className={styles.messagesCard}>
        <div 
          className={styles.cardHeader} 
          onClick={() => setShowMessageSection(!showMessageSection)}
          style={{ cursor: 'pointer' }}
        >
          <div className={styles.cardHeaderTitle}>
            <FiMessageSquare className={styles.filterIcon} />
            <h5>Telecaller Messages</h5>
            <span className={styles.messageCount}>{messages.length} messages</span>
          </div>
          {showMessageSection ? <FiChevronUp /> : <FiChevronDown />}
        </div>
        
        {showMessageSection && (
          <div className={styles.cardBody}>
            {/* Message Search */}
            <div className={styles.messageSearch}>
              <div className={styles.inputWithIcon}>
                <FiSearch className={styles.inputIcon} />
                <input
                  type="text"
                  placeholder="Search messages..."
                  value={messageSearch}
                  onChange={(e) => setMessageSearch(e.target.value)}
                />
              </div>
            </div>
            
            {/* Messages List */}
            <div className={styles.messagesList}>
              {messageLoading ? (
                <div className={styles.loading}>Loading messages...</div>
              ) : paginatedMessages.length > 0 ? (
                paginatedMessages.map((msg) => (
                  <div key={msg.id} className={styles.messageItem}>
                    <div className={styles.messageHeader}>
                      <span className={styles.telecallerName}>{msg.telecaller_name}</span>
                      <span className={styles.messageTime}>{formatMessageTime(msg.created_at)}</span>
                    </div>
                    <div className={styles.messageContent}>
                      {msg.message}
                    </div>
                  </div>
                ))
              ) : (
                <div className={styles.noData}>
                  <FiMessageSquare className={styles.noDataIcon} />
                  <p>No messages found</p>
                </div>
              )}
            </div>
            
            {/* Message Pagination */}
            {messagePages > 1 && (
              <div className={styles.messagePagination}>
                <PaginationComponent
                  currentPage={messageCurrentPage}
                  totalPages={messagePages}
                  onPageChange={setMessageCurrentPage}
                  maxVisiblePages={5}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detailed Table */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3>Detailed Report</h3>
          <span className={styles.recordCount}>{detailed.length} records</span>
        </div>
        
        {detailed.length > 0 ? (
          <div className={styles.tableContainer}>
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Telecaller</th>
                  <th>Total Leads</th>
                  <th>Called</th>
                  <th>Picked</th>
                  <th>Not Picked</th>
                  <th>Interested</th>
                  <th>Not Interested</th>
                  <th>Pick %</th>
                  <th>Interest %</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((d, idx) => {
                  const pickRate = d.called ? ((d.picked / d.called) * 100).toFixed(1) : "0.0";
                  const interestRate = d.picked ? ((d.interested / d.picked) * 100).toFixed(1) : "0.0";
                  
                  return (
                    <tr key={idx}>
                      <td>{formatDateForDisplay(d.lead_date)}</td>
                      <td>{d.telecaller || "Unassigned"}</td>
                      <td>{d.total_leads}</td>
                      <td>{d.called}</td>
                      <td>{d.picked}</td>
                      <td>{d.not_picked}</td>
                      <td>{d.interested}</td>
                      <td>{d.not_interested}</td>
                      <td>
                        <span className={d.called ? styles.rateValue : styles.mutedText}>
                          {pickRate}%
                        </span>
                      </td>
                      <td>
                        <span className={d.picked ? styles.rateValue : styles.mutedText}>
                          {interestRate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {totalPages > 1 && (
              <div className={styles.paginationContainer}>
                <PaginationComponent
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  maxVisiblePages={5}
                />
              </div>
            )}
          </div>
        ) : (
          <div className={styles.noData}>
            <FiX className={styles.noDataIcon} />
            <p>No detailed data available for the selected filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;