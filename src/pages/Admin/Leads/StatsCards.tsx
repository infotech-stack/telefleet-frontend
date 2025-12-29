// StatsCards.tsx
import { BiUser,  BiTransfer, BiHistory } from "react-icons/bi";
import styles from "./Leads.module.css";

// interface StatsCardsProps {
//   stats: {
//     total: number;
//     assigned: number;
//     converted: number;
//     reassigned: number;
//   };
//   activeTab: "new" | "converted" | "reassigned";
// }

const StatsCards = ({ stats, activeTab }: { stats: any, activeTab: string }) => {
  return (
    <div className={styles.statsContainer}>
   
      
      <div className={`${styles.statCard} ${activeTab === "new" ? styles.activeStat : ""}`}>
        <div className={styles.statIcon}>
          <BiUser />
        </div>
        <div className={styles.statContent}>
          <div className={styles.statValue}>{stats.assigned}</div>
          <div className={styles.statLabel}>Assigned Leads</div>
          <div className={styles.statSubtext}>Currently assigned to telecallers</div>
        </div>
      </div>
      
      <div className={`${styles.statCard} ${activeTab === "converted" ? styles.activeStat : ""}`}>
        <div className={styles.statIcon}>
          <BiHistory />
        </div>
        <div className={styles.statContent}>
          <div className={styles.statValue}>{stats.converted}</div>
          <div className={styles.statLabel}>Converted Leads</div>
          <div className={styles.statSubtext}>Successfully converted</div>
        </div>
      </div>

      <div className={`${styles.statCard} ${activeTab === "reassigned" ? styles.activeStat : ""}`}>
        <div className={styles.statIcon}>
          <BiTransfer />
        </div>
        <div className={styles.statContent}>
          <div className={styles.statValue}>{stats.reassigned}</div>
          <div className={styles.statLabel}>Reassigned Leads</div>
          <div className={styles.statSubtext}>Transferred between telecallers</div>
        </div>
      </div>
    </div>
  );
};

export default StatsCards;