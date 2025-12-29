// src/components/TelecallerDashboard.tsx
import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, } from "recharts";
import {
  FiArrowUpRight,
  FiPlay,
  FiUser,
  FiBarChart2,
  FiXCircle,
  FiClock as FiClockIcon
} from "react-icons/fi";
import { IoIosCall, IoIosRefresh } from "react-icons/io";
import { MdStarRate, MdOutlineCategory } from "react-icons/md";
import { ImUsers } from "react-icons/im";
import { FaCheckCircle, FaRegClock } from "react-icons/fa";
import { BsGraphUp, BsPhone } from "react-icons/bs";
import styles from "./TelecallerDashboard.module.css";
import { fetchTelecallerDashboardStats, type TelecallerDashboard as TelecallerDashboardType } from "../../services/dashboardService";
import { Link } from "react-router-dom";

interface CallDistributionData {
  name: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean | any;
  payload?: any[] | any;
  label?: string | any;
}

const TelecallerDashboard = () => {
  const [dashboardData, setDashboardData] = useState<TelecallerDashboardType | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ✅ Fetch API Data
  const fetchData = async () => {
    setRefreshing(true);
    try {
      const getRoleId = (): number => {
        const roleIdStr = sessionStorage.getItem("id");
        return roleIdStr ? parseInt(roleIdStr, 10) : 0;
      };

      const roleId = getRoleId();
      const data = await fetchTelecallerDashboardStats(roleId);
      setDashboardData(data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p className={styles.loadingText}>Loading dashboard data...</p>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorIcon}>
          <FiXCircle size={32} />
        </div>
        <p className={styles.errorText}>Failed to load dashboard data.</p>
        <button className={styles.retryButton} onClick={fetchData}>
          Try Again
        </button>
      </div>
    );
  }

  const { today, recent_calls, overall, is_active } = dashboardData;

  // ✅ Prepare chart data dynamically
  const callDistributionData: CallDistributionData[] = [
    { name: "Connected", value: today.completed_calls, color: "#10b981" },
    { name: "Missed", value: today.not_picked_calls, color: "#ef4444" },
    { name: "No Answer", value: today.total_calls - (today.completed_calls + today.not_picked_calls), color: "#f59e0b" }
  ];

  // ✅ Tooltip for Recharts
// ✅ Tooltip for Recharts - Fixed version
const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.customTooltip}>
        <p className={styles.tooltipLabel}>{payload[0].name}</p>
        <p className={styles.tooltipValue}>
          {payload[0].value} call{payload[0].value !== 1 ? 's' : ''}
        </p>
        <p className={styles.tooltipPercentage}>
          {((payload[0].value / today.total_calls) * 100).toFixed(1)}%
        </p>
      </div>
    );
  }
  return null;
};

  const getUserName = (): string => {
    return sessionStorage.getItem("username") || "Telecaller User";
  };

  const parseDuration = (d: string | null) => d ? d.split(":").map(Number).reduce((s, v, i) => s + v * [3600, 60, 1][i], 0) : null;

  const formatDuration = (s: number | null) => s == null ? "-" : `${s >= 3600 ? Math.floor(s/3600)+"h " : ""}${Math.floor((s%3600)/60)}m ${s%60}s`;

  const getOutcomeColor = (outcome: string): string => {
    switch (outcome.toLowerCase()) {
      case "interested": return styles.outcomePositive;
      case "not interested": return styles.outcomeNegative;
      case "call back": return styles.outcomeNeutral;
      default: return "";
    }
  };

  return (
    <div className={styles.dashboardContainer}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={styles.pageTitle}>Telecaller Dashboard</h1>
          <p className={styles.telecallerName}>
            Welcome back, <strong>{getUserName()}</strong>
          </p>
        </div>
        <div className={styles.headerActions}>
          <button 
            className={`${styles.iconButton} ${styles.refreshButton}`} 
            onClick={fetchData}
            disabled={refreshing}
          >
            <IoIosRefresh size={18} className={refreshing ? styles.spinning : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <Link to="/telecaller/leads" className={styles.primaryBtn}>
            <FiPlay size={16} />
            Start Calling
          </Link>
        </div>
      </header>

      {/* Summary Cards */}
      <section className={styles.summaryGrid}>
        <article className={styles.summaryCard}>
          <div className={styles.cardContent}>
            <div className={styles.cardInfo}>
              <p className={styles.cardTitle}>Today's Calls</p>
              <p className={styles.cardValue}>{today.total_calls}</p>
              <span className={`${styles.trendBadge} ${styles.trendPositive}`}>
                <FiArrowUpRight size={12} /> Compared to yesterday
              </span>
            </div>
            <div className={`${styles.cardIcon} ${styles.iconBlue}`}>
              <IoIosCall className={styles.iconSvg} />
            </div>
          </div>
        </article>

        <article className={styles.summaryCard}>
          <div className={styles.cardContent}>
            <div className={styles.cardInfo}>
              <p className={styles.cardTitle}>Leads Assigned</p>
              <p className={styles.cardValue}>{today.assigned_leads}</p>
              <span className={`${styles.trendBadge} ${styles.trendNeutral}`}>
                Current workload
              </span>
            </div>
            <div className={`${styles.cardIcon} ${styles.iconPurple}`}>
              <ImUsers className={styles.iconSvg} />
            </div>
          </div>
        </article>

        <article className={styles.summaryCard}>
          <div className={styles.cardContent}>
            <div className={styles.cardInfo}>
              <p className={styles.cardTitle}>Conversion Rate</p>
              <p className={styles.cardValue}>{today.conversion_rate}%</p>
              <span className={`${styles.trendBadge} ${styles.trendPositive}`}>
                <BsGraphUp size={12} /> Progressing
              </span>
            </div>
            <div className={`${styles.cardIcon} ${styles.iconOrange}`}>
              <MdStarRate className={styles.iconSvg} />
            </div>
          </div>
        </article>

        <article className={styles.summaryCard}>
          <div className={styles.cardContent}>
            <div className={styles.cardInfo}>
              <p className={styles.cardTitle}>Status</p>
              <p className={styles.cardValue}>{is_active ? "Active" : "Inactive"}</p>
              <span className={`${styles.trendBadge} ${styles.trendNeutral}`}>
                <FaRegClock size={12} /> Last active: few min ago
              </span>
            </div>
            <div
              className={`${styles.cardIcon} ${
                is_active ? styles.iconGreen : styles.iconGray
              }`}
            >
              <FaCheckCircle className={styles.iconSvg} />
            </div>
          </div>
        </article>
      </section>

      {/* Main Content */}
      <main className={styles.mainContent}>
        {/* Top Row: Call Distribution + Statistics */}
        <section className={styles.topRow}>
        <div className={styles.chartCard}>
        <header className={styles.cardHeader}>
          <h3 className={styles.chartTitle}>Your Call Distribution</h3>
        </header>
        <div className={styles.chartContainer}>
          {today.total_calls > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={callDistributionData.filter(d => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => (
                      window.innerWidth > 768 ? `${name}: ${value}` : `${value}`
                    )}
                    labelLine={false}
                  >
                    {callDistributionData
                      .filter(d => d.value > 0)
                      .map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                  </Pie>

                  {/* Center Label */}
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ fontSize: "14px", fontWeight: "600", fill: "#374151" }}
                  >
                    {today.total_calls} Calls
                  </text>

                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Mobile Legend - Shows on small screens only */}
              <div className={styles.mobileLegend}>
                {callDistributionData
                  .filter(d => d.value > 0)
                  .map((entry, index) => (
                    <div key={index} className={styles.legendItem}>
                      <div 
                        className={styles.legendColor} 
                        style={{ backgroundColor: entry.color }}
                      ></div>
                      <span className={styles.legendLabel}>
                        {entry.name}: {entry.value}
                      </span>
                    </div>
                  ))}
              </div>
            </>
          ) : (
            <div className={styles.noDataContainer}>
              <BsPhone size={32} className={styles.noDataIcon} />
              <p className={styles.noDataText}>No calls yet today</p>
            </div>
          )}
        </div>
      </div>

          {/* Statistics Panel */}
          <aside className={styles.statisticsPanel}>
            <header className={styles.cardHeader}>
              <h3 className={styles.chartTitle}>Your Statistics</h3>
            </header>
            <div className={styles.statisticsGridCompact}>
              <div className={styles.statRow}>
                <div className={styles.statCardCompact}>
                  <div className={styles.statIconWrapper} style={{ backgroundColor: "#dbeafe", color: "#2563eb" }}>
                    <IoIosCall size={16} />
                  </div>
                  <div className={styles.statContentCompact}>
                    <p className={styles.statNumber}>{overall.total_calls}</p>
                    <p className={styles.statLabel}>Total Calls</p>
                  </div>
                </div>

                <div className={styles.statCardCompact}>
                  <div className={styles.statIconWrapper} style={{ backgroundColor: "#d1fae5", color: "#059669" }}>
                    <FaCheckCircle size={16} />
                  </div>
                  <div className={styles.statContentCompact}>
                    <p className={styles.statNumber}>{overall.completed_calls}</p>
                    <p className={styles.statLabel}>Connected</p>
                  </div>
                </div>
              </div>

              <div className={styles.statRow}>
                <div className={styles.statCardCompact}>
                  <div className={styles.statIconWrapper} style={{ backgroundColor: "#fee2e2", color: "#dc2626" }}>
                    <FiBarChart2 size={16} />
                  </div>
                  <div className={styles.statContentCompact}>
                    <p className={styles.statNumber}>{overall.not_picked_calls}</p>
                    <p className={styles.statLabel}>Missed</p>
                  </div>
                </div>

                <div className={styles.statCardCompact}>
                  <div className={styles.statIconWrapper} style={{ backgroundColor: "#fef3c7", color: "#b45309" }}>
                    <MdStarRate size={16} />
                  </div>
                  <div className={styles.statContentCompact}>
                    <p className={styles.statNumber}>{overall.interested}</p>
                    <p className={styles.statLabel}>Interested</p>
                  </div>
                </div>
              </div>

              <div className={styles.statRow}>
                <div className={styles.statCardCompact}>
                  <div className={styles.statIconWrapper} style={{ backgroundColor: "#fee2e2", color: "#dc2626" }}>
                    <FiXCircle size={16} />
                  </div>
                  <div className={styles.statContentCompact}>
                    <p className={styles.statNumber}>{overall.not_interested}</p>
                    <p className={styles.statLabel}>Not Interested</p>
                  </div>
                </div>

                <div className={styles.statCardCompact}>
                  <div className={styles.statIconWrapper} style={{ backgroundColor: "#e0e7ff", color: "#6366f1" }}>
                    <ImUsers size={16} />
                  </div>
                  <div className={styles.statContentCompact}>
                    <p className={styles.statNumber}>{overall.overall_leads}</p>
                    <p className={styles.statLabel}>Total Leads</p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </section>

        {/* Recent Calls */}
        <section className={styles.fullWidthTableCard}>
          <header className={styles.cardHeader}>
            <h3 className={styles.chartTitle}>Your Recent Calls</h3>
            <div className={styles.tableActions}>
              <Link to="/telecaller/callhistory">
                <button className={styles.viewAllBtn}>
                  View All Calls
                </button>
              </Link>
            </div>
          </header>
          <div className={styles.tableWrapper}>
            <table className={styles.performanceTable}>
              <thead>
                <tr>
                  <th>Lead Name</th>
                  <th className={styles.hideOnMobile}>Category</th>
                  <th>Time</th>
                  <th className={styles.hideOnMobile}>Duration</th>
                  <th>Outcome</th>
                 
                </tr>
              </thead>
              <tbody>
                {recent_calls && recent_calls.length > 0 ? (
                  recent_calls.map((call) => (
                    <tr key={call.id}>
                      <td>
                        <div className={styles.leadNameWrapper}>
                          <div className={styles.avatar}>
                            <FiUser size={14} />
                          </div>
                          <span>{call.lead_name}</span>
                        </div>
                      </td>
                      <td className={styles.hideOnMobile}>
                        <div className={styles.categoryTag}>
                          <MdOutlineCategory size={12} />
                          {call.lead_category}
                        </div>
                      </td>
                      <td>
                        <div className={styles.timeCell}>
                          <FiClockIcon size={12} />
                          {new Date(call.call_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className={styles.hideOnMobile}>{formatDuration(parseDuration(call.call_duration))}</td>
                      <td>
                        <span className={`${styles.outcomeBadge} ${getOutcomeColor(call.lead_outcome)}`}>
                          {call.lead_outcome}
                        </span>
                      </td>
                   
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className={styles.noCallsCell}>
                      <div className={styles.noCallsWrapper}>
                        <BsPhone size={24} />
                        <span>No recent calls</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

export default TelecallerDashboard;