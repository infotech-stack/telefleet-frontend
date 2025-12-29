import React from "react";
import { Card } from "react-bootstrap";
import { FaHeadset, FaUserTie, FaCrown } from "react-icons/fa";
import styles from "./UserForm.module.css";

interface UserStats {

  admins: number;
  supervisors: number;
  telecallers: number;
}

interface Props {
  stats: UserStats;
}

const UserStatsCards: React.FC<Props> = ({ stats }) => {
  const statItems = [
   
    { 
      title: "Telecallers", 
      value: stats.telecallers, 
      colorClass: styles.telecallerCard,
      icon: <FaHeadset />
    },
    { 
      title: "Supervisors", 
      value: stats.supervisors, 
      colorClass: styles.supervisorCard,
      icon: <FaUserTie />
    },
    { 
      title: "Admins", 
      value: stats.admins, 
      colorClass: styles.adminCard,
      icon: <FaCrown />
    }
  ];

  return (
    <div className="row mb-3">
      {statItems.map((stat, idx) => (
        <div className="col-md-4 col-sm-12 mb-3" key={idx}>
          <Card className={`${styles.statCardWithIcon} ${stat.colorClass}`}>
            <div className={styles.cornerAccent}></div>
            <div className={styles.statHeader}>
              <div className={`${styles.statIcon}`}>
                {stat.icon}
              </div>
              <div>
                <div className={styles.statLabel}>{stat.title}</div>
              </div>
            </div>
            <div className={styles.statValueLarge}>{stat.value}</div>
          </Card>
        </div>
      ))}
    </div>
  );
};

export default UserStatsCards;