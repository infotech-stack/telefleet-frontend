// src/components/LeadStatsCards.tsx
import { FaUsers, FaCheckCircle, FaClock, FaExchangeAlt } from "react-icons/fa"; 
import styles from "./AssignedLeads.module.css";

interface LeadStatsCardsProps {
  totalLeads: number;
  completedCount: number;
  pendingCount: number;
  reassigned?: number;
  isFiltered?: boolean;
}

const LeadStatsCards = ({
  totalLeads,
  completedCount,
  pendingCount,
  reassigned = 0,
  isFiltered = false
}: LeadStatsCardsProps) => {
  return (
    <div className={styles.statsRow}>
      {/* Total Leads */}
      <div className={styles.statCard}>
        <div
          className={styles.statIconWrapper}
          style={{ backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}
        >
          <FaUsers />
        </div>
        <div className={styles.statContent}>
          <h3>{isFiltered ? "Filtered Leads" : "Total Leads"}</h3>
          <p>{isFiltered ? "Matching your criteria" : "All assigned leads"}</p>
          <strong>{totalLeads}</strong>
        </div>
      </div>

      {/* Completed */}
      <div className={styles.statCard}>
        <div
          className={styles.statIconWrapper}
          style={{ backgroundColor: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}
        >
          <FaCheckCircle />
        </div>
        <div className={styles.statContent}>
          <h3>Completed</h3>
          <p>Successful conversions</p>
          <strong>{completedCount}</strong>
        </div>
      </div>

      {/* Pending */}
      <div className={styles.statCard}>
        <div
          className={styles.statIconWrapper}
          style={{ backgroundColor: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}
        >
          <FaClock />
        </div>
        <div className={styles.statContent}>
          <h3>Pending</h3>
          <p>Requires follow-up</p>
          <strong>{pendingCount}</strong>
        </div>
      </div>

      {/* Reassigned */}
      <div className={styles.statCard}>
        <div
          className={styles.statIconWrapper}
          style={{ backgroundColor: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}
        >
          <FaExchangeAlt />
        </div>
        <div className={styles.statContent}>
          <h3>Reassigned</h3>
          <p>These leads were reassigned</p>
          <strong>{reassigned}</strong>
        </div>
      </div>
    </div>
  );
};

export default LeadStatsCards;
