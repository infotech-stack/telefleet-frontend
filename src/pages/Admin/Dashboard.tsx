// src/pages/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Table, Button, Spinner } from 'react-bootstrap';
import { 
  FaPhone, FaUsers, FaTasks, FaChartLine, 
  FaFileExcel, FaChevronRight 
} from 'react-icons/fa';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';
import styles from './Dashboard.module.css';
import { dashboardDetails } from '../../services/dashboardService';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await dashboardDetails();
        if (res.success) {
          setDashboardData(res.data);
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{height:"80vh"}}>
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (!dashboardData) {
    return <p className="text-center mt-5">No data available</p>;
  }

  // === Extract Data ===
  const { summary, donut, monthly, recent_calls } = dashboardData;

  const statsData = [
    { id: 1, title: 'Calls Made', value: summary.total_calls, icon: <FaPhone size={20} />, progress: summary.total_calls * 10, color: 'calls' },
    { id: 2, title: 'Leads', value: summary.total_leads, icon: <FaUsers size={20} />, progress: summary.total_leads * 10 / 20, color: 'leads' },
    { id: 3, title: 'Telecallers', value: summary.total_telecallers, icon: <FaTasks size={20} />, progress: summary.total_telecallers * 20, color: 'followups' },
    { id: 4, title: 'Conversion Rate', value: `${summary.conversion_rate}%`, icon: <FaChartLine size={20} />, progress: summary.conversion_rate, color: 'conversion' }
  ];

const leadStatusData = [
  { name: 'Picked', value: donut.picked, color: '#07b00dff' },        // Green → success/completed
  { name: 'Not Picked', value: donut.not_picked, color: '#F44336' }, // Red → missed/failed
  { name: 'Interested', value: donut.interested, color: '#2196F3' }, // Blue → positive intent
  { name: 'Not Interested', value: donut.not_interested, color: '#FFC107' } // Amber → neutral/declined
];

  const COLORS = leadStatusData.map(item => item.color);

  // inside component
const exportToExcel = () => {
  if (!dashboardData) return;

  const wb = XLSX.utils.book_new();

  // ✅ Summary (Stats Cards)
  const summaryData = [
    { Metric: "Total Calls", Value: dashboardData.summary.total_calls },
    { Metric: "Total Leads", Value: dashboardData.summary.total_leads },
    { Metric: "Total Users", Value: dashboardData.summary.total_telecallers},
    { Metric: "Conversion Rate", Value: dashboardData.summary.conversion_rate + "%" },
  ];
  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, summarySheet, "Summary");

  // ✅ Donut (Lead Status)
  const donutData = Object.keys(dashboardData.donut).map(key => ({
    Status: key,
    Value: dashboardData.donut[key],
  }));
  const donutSheet = XLSX.utils.json_to_sheet(donutData);
  XLSX.utils.book_append_sheet(wb, donutSheet, "Lead Status");

  // ✅ Monthly Calls
  const monthlySheet = XLSX.utils.json_to_sheet(dashboardData.monthly);
  XLSX.utils.book_append_sheet(wb, monthlySheet, "Monthly Calls");

  // ✅ Recent Calls
  const recentSheet = XLSX.utils.json_to_sheet(
    dashboardData.recent_calls.map((c: any, i: number) => ({
      S_No: i + 1,
      Telecaller: c.telecaller_name,
      Lead: c.sender_name,
      Status: c.call_status,
      Outcome: c.lead_outcome || "-",
      Date: new Date(c.call_time).toLocaleString(),
    }))
  );
  XLSX.utils.book_append_sheet(wb, recentSheet, "Recent Calls");

  // ✅ Save File
  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const data = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(data, "dashboard_data.xlsx");
};
const getRoleName = () => {
  const role = sessionStorage.getItem("role");
  return role ?? "User"; // fallback
};
const capitalizeFirst = (str: string): string => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

  return (
    <div className={styles.dashboard}>

      {/* Page Header */}
      <Card className={styles.cardContainer}>
        <div className={styles.pageHeader}>
          <div>
          <h1 className={styles.pageTitle}> {capitalizeFirst(getRoleName())} Dashboard</h1>
            <p className={styles.pageSubtitle}>Track call performance and team productivity in real-time</p>
          </div>
          <div className={styles.exportButtons}>
            <Button variant="outline-success" className={styles.btnExcel}  onClick={exportToExcel}>
              <FaFileExcel className="me-2" /> Export Excel
            </Button>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <Row className="g-4">
        {statsData.map((stat) => (
         <Col key={stat.id} xs={12} sm={12} md={6} lg={6} xl={3}>
            <Card className={styles.statCard}>
              <Card.Body>
                <div className={styles.statHeader}>
                  <div className={`${styles.statIcon} ${styles[stat.color]}`}>{stat.icon}</div>
                  <div className={styles.statLabel}>{stat.title}</div>
                </div>
                <div className={styles.statValue}>{stat.value}</div>
                <div className={styles.statProgress}>
                  <div 
                    className={`${styles.statProgressBar} ${styles[stat.color]}`} 
                    style={{ width: `${stat.progress > 100 ? 100 : stat.progress}%` }} 
                  />
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Charts */}
      <Row className="g-4">
        <Col xs={12} lg={6}>
          <Card className={styles.chartCard}>
            <Card.Body>
              <div className={styles.chartHeader}>
                <h3 className={styles.chartTitle}>Lead Status</h3>
                  <Link to="/admin/leads" className={styles.viewAllLink}>
      View All <FaChevronRight size={12} />
    </Link>
              </div>
              <div className={styles.donutChart}>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={leadStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      paddingAngle={2}
                    >
                      {leadStatusData.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend layout="horizontal" verticalAlign="bottom" align="center" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card className={styles.chartCard}>
            <Card.Body>
              <div className={styles.chartHeader}>
                <h3 className={styles.chartTitle}>Monthly Calls</h3>
                  <Link to="/admin/leads" className={styles.viewAllLink}>
                     View All <FaChevronRight size={12} />
                   </Link>
              </div>
              <div className={styles.barChartContainer}>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthly} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="total_calls" name="Total Calls" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
                    <Bar dataKey="interested" name="Interested" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Calls Table */}
      <Card className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3 className={styles.tableTitle}>Recent Calls</h3>
                 <Link to="/admin/call" className={styles.viewAllLink}>
      View All <FaChevronRight size={12} />
    </Link>
        </div>
        <div className={styles.tableResponsive}>
          <Table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>Telecaller</th>
                <th>Lead</th>
                <th>Status</th>
                <th>Outcome</th>
                <th>Date</th>
                <th>Subject</th>
              </tr>
            </thead>
          <tbody>
            {recent_calls.map((call: any, index: number) => (
                <tr key={index}>
                <td data-label="#"> {index + 1}</td>
                <td data-label="Telecaller">{call.telecaller_name}</td>
                <td data-label="Lead">{call.sender_name}</td>
                <td data-label="Status">{call.call_status}</td>
                <td data-label="Outcome">{call.lead_outcome || "-"}</td>
                <td data-label="Date">
                  {new Date(call.call_time).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    year: "numeric",
                    month: "short",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })}
                 </td>
                 <td data-label="Subject">{call.subject}</td>
            </tr>
            ))}
          </tbody>
          </Table>
        </div>
      </Card>

    </div>
  );
};

export default Dashboard;
