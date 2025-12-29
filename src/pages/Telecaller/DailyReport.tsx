import React, { useState, useEffect } from 'react';
import { 
  FaPhone, FaPhoneSlash, FaUsers, FaCommentDots, FaPaperPlane, FaChartBar,
  FaChartPie, FaClock, FaHeart, FaCheckCircle, FaTrash, FaEnvelope,
  FaTimes, FaInfoCircle
} from 'react-icons/fa';
import { Alert,Row, Col } from 'react-bootstrap';
import styles from './DailyReport.module.css';
import { fetchTelecallerReportStats, type TelecallerReport } from '../../services/telecallerReportService';
import { 
  sendMessage, 
  getMyMessages, 
  deleteMessage, 
  type TelecallerMessage,
  type SendMessagePayload 
} from '../../services/messageService';
import { FaArrowTrendDown, FaArrowTrendUp, FaCalendarDays, FaTriangleExclamation } from 'react-icons/fa6';

const DailyReport: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'charts' | 'messages'>('overview');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<TelecallerMessage[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [alert, setAlert] = useState<{type: 'success' | 'danger' | 'info', message: string} | null>(null);

  const [currentTime, setCurrentTime] = useState(new Date());
  const [reportData, setReportData] = useState<TelecallerReport | null>(null);

  const userId = sessionStorage.getItem("id"); 
  const today = new Date().toISOString().split("T")[0];

  // Fetch telecaller report
  useEffect(() => {
    if (!userId) return;
    const loadData = async () => {
      try {
        const data = await fetchTelecallerReportStats(Number(userId), today);
        setReportData(data);
      } catch (error) {
        console.error("Failed to load telecaller report:", error);
        showAlert('danger', 'Failed to load report data');
      }
    };
    loadData();
  }, [userId, today]);

  // Fetch messages when messages tab is active
  useEffect(() => {
    if (activeTab === 'messages' && userId) {
      loadMessages();
    }
  }, [activeTab, userId]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Clear alert after 5 seconds
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  const showAlert = (type: 'success' | 'danger' | 'info', message: string) => {
    setAlert({ type, message });
  };

  const loadMessages = async () => {
    setIsLoadingMessages(true);
    try {
      const userMessages = await getMyMessages();
      setMessages(userMessages);
    } catch (error: any) {
      console.error('Error loading messages:', error);
      showAlert('danger', error.message || 'Failed to load messages');
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const calculatePercentage = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    
    setIsSending(true);
    
    try {
      const payload: SendMessagePayload = {
        message: message.trim()
      };
      
      const response = await sendMessage(payload);
      
      if (response.success) {
        setMessage('');
        showAlert('success', 'Message sent successfully!');
        
        // Reload messages if we're on the messages tab
        if (activeTab === 'messages') {
          loadMessages();
        }
      } else {
        showAlert('danger', response.message || 'Failed to send message');
      }
    } catch (error: any) {
      console.error('Error sending message:', error);
      showAlert('danger', error.message || 'An error occurred while sending the message');
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteMessage = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    
    try {
      await deleteMessage(id);
      showAlert('success', 'Message deleted successfully');
      
      // Update messages list by removing the deleted message
      setMessages(messages.filter(msg => msg.id !== id));
    } catch (error: any) {
      console.error('Error deleting message:', error);
      showAlert('danger', error.message || 'Failed to delete message');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!reportData) {
    return <div className={styles.loading}>Loading daily report...</div>;
  }

  const { today: todayStats, last7Summary, monthSummary, last7DailySeries } = reportData;

  const StatCard: React.FC<{
    title: string;
    value: number;
    change: number;
    icon: React.ReactNode;
    colorClass: string;
  }> = ({ title, value, change, icon, colorClass }) => (
    <Col md={6} lg={4} className="mb-4">
      <div className={`${styles.statCard} ${styles[colorClass]}`}>
        <div className={styles.statContent}>
          <div className={styles.statInfo}>
            <p className={styles.statTitle}>{title}</p>
            <p className={styles.statValue}>{value}</p>
            <div className={styles.changeIndicator}>
              {change >= 0 ? (
                <FaArrowTrendUp className={styles.trendUp} />
              ) : (
                <FaArrowTrendDown className={styles.trendDown} />
              )}
              <span className={change >= 0 ? styles.changePositive : styles.changeNegative}>
                {Math.abs(change).toFixed(1)}%
              </span>
              <span className={styles.changeText}>vs last 7d avg</span>
            </div>
          </div>
          <div className={`${styles.iconContainer} ${styles[`${colorClass}Icon`]}`}>
            {icon}
          </div>
        </div>
      </div>
    </Col>
  );

  const DonutChart: React.FC = () => {
    const total = todayStats.completed + todayStats.notPicked;
    const answeredPercentage = total > 0 ? (todayStats.completed / total) * 100 : 0;
    const circumference = 2 * Math.PI * 45;
    const answeredStroke = (answeredPercentage / 100) * circumference;

    return (
      <div className={styles.donutContainer}>
        <svg className={styles.donutSvg} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="#EF4444" strokeWidth="8" />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="#10b981"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - answeredStroke}
            strokeLinecap="round"
          />
        </svg>
        <div className={styles.donutCenter}>
          <div className={styles.donutTotal}>{total}</div>
          <div className={styles.donutLabel}>Total Calls</div>
        </div>
      </div>
    );
  };

const BarChart: React.FC = () => {
  const maxValue = Math.max(...last7DailySeries.map(d => d.totalCalls), 1); // avoid divide by zero
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className={styles.barChart}>
      {last7DailySeries.map((item, index) => {
        const noCalls = item.totalCalls === 0;

        return (
          <div key={index} className={styles.barGroup}>
            <div className={styles.barContainer}>
              {noCalls ? (
                <div className={styles.noCallsLabel}>No calls</div>
              ) : (
                <>
                  <div
                    className={`${styles.bar} ${styles.barTotal}`}
                    style={{ height: `${(item.totalCalls / maxValue) * 180}px` }}
                    title={`Total: ${item.totalCalls}`}
                  />
                  <div
                    className={`${styles.bar} ${styles.barAnswered}`}
                    style={{ height: `${(item.completed / maxValue) * 180}px` }}
                    title={`Completed: ${item.completed}`}
                  />
                </>
              )}
            </div>
            <span className={styles.barLabel}>
              {item.date === today ? 'Today' : item.date.slice(5)}
            </span>
          </div>
        );
      })}
    </div>
  );
};


  return (
    <div className={styles.dashboard}>
      <div  className="px-md-4">
        {/* Alert Notification */}
        {alert && (
          <Alert 
            variant={alert.type} 
            className={styles.alertNotification}
            dismissible
            onClose={() => setAlert(null)}
          >
            <div className="d-flex align-items-center">
              {alert.type === 'success' && <FaCheckCircle className="me-2" />}
              {alert.type === 'danger' && <FaTimes className="me-2" />}
              {alert.type === 'info' && <FaInfoCircle className="me-2" />}
              {alert.message}
            </div>
          </Alert>
        )}

        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <div className={styles.headerInfo}>
              <h1 className={styles.title}>
            
                Daily Reports & Analytics
              </h1>
              <p className={styles.timeInfo}>
                <FaClock className={styles.clockIcon} />
                {currentTime.toLocaleString('en-US', { 
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                  hour: '2-digit', minute: '2-digit'
                })}
              </p>
            </div>
            <div className={styles.headerActions}>
              <div className={styles.tabGroup}>
                <button onClick={() => setActiveTab('overview')}
                  className={`${styles.tabButton} ${activeTab === 'overview' ? styles.tabActive : ''}`}>
                  <FaChartPie className={styles.tabIcon} /> Overview
                </button>
                <button onClick={() => setActiveTab('charts')}
                  className={`${styles.tabButton} ${activeTab === 'charts' ? styles.tabActive : ''}`}>
                  <FaChartBar className={styles.tabIcon} /> Charts
                </button>
                <button onClick={() => setActiveTab('messages')}
                  className={`${styles.tabButton} ${activeTab === 'messages' ? styles.tabActive : ''}`}>
                  <FaEnvelope className={styles.tabIcon} /> Messages
                </button>
              </div>
            </div>
          </div>
        </div>

        {activeTab === 'overview' && (
          <>
            {/* Stats Cards */}
            <Row className={styles.statsGrid}>
              <StatCard title="Total Calls" value={todayStats.totalCalls}
                change={calculatePercentage(todayStats.totalCalls, last7Summary.totalCalls / 7)}
                icon={<FaPhone />} colorClass="blue" />
              <StatCard title="Completed" value={todayStats.completed}
                change={calculatePercentage(todayStats.completed, last7Summary.completed / 7)}
                icon={<FaCheckCircle />} colorClass="green" />
              <StatCard title="Not Picked" value={todayStats.notPicked}
                change={calculatePercentage(todayStats.notPicked, last7Summary.notPicked / 7)}
                icon={<FaPhoneSlash />} colorClass="red" />
              <StatCard title="Interested" value={todayStats.interested}
                change={calculatePercentage(todayStats.interested, last7Summary.interested / 7)}
                icon={<FaHeart />} colorClass="pink" />
              <StatCard title="Not Interested" value={todayStats.notInterested}
                change={calculatePercentage(todayStats.notInterested, last7Summary.notInterested / 7)}
                icon={<FaTriangleExclamation />} colorClass="yellow" />
              <StatCard title="Assigned Leads" value={todayStats.assignedLeads}
                change={0} icon={<FaUsers />} colorClass="purple" />
            </Row>

            {/* Charts */}
            <Row className="mt-4">
              <Col md={6} className="mb-4">
                <div className={styles.chartCard}>
                  <h3 className={styles.chartTitle}>
                    <FaChartPie className={styles.chartTitleIcon} /> Call Distribution
                  </h3>
                  <DonutChart />
                  <div className={styles.legend}>
                    <div className={styles.legendItem}>
                      <div className={`${styles.legendDot} ${styles.legendGreen}`}></div>
                      <span className={styles.legendText}>Completed ({todayStats.completed})</span>
                    </div>
                    <div className={styles.legendItem}>
                      <div className={`${styles.legendDot} ${styles.legendRed}`}></div>
                      <span className={styles.legendText}>Not Picked ({todayStats.notPicked})</span>
                    </div>
                  </div>
                </div>
              </Col>
              <Col md={6} className="mb-4">
                <div className={styles.chartCard}>
                  <h3 className={styles.chartTitle}>
                    <FaChartBar className={styles.chartTitleIcon} /> Weekly Performance
                  </h3>
                  <BarChart />
                </div>
              </Col>
            </Row>
          </>
        )}

        {activeTab === 'charts' && (
          <Row>
            <Col md={6} className="mb-4">
              <div className={styles.chartCard}>
                <h3 className={styles.chartTitle}>
                  <FaChartPie className={styles.chartTitleIcon} /> Interest Ratio
                </h3>
                <div className={styles.ratioChart}>
                  <div className={styles.ratioItem}>
                    <span className={styles.ratioLabel}>Interested</span>
                    <span className={styles.ratioValue}>{todayStats.interested}</span>
                  </div>
                  <div className={styles.progressBar}>
                    <div className={styles.progressFill}
                      style={{ width: `${(todayStats.interested / (todayStats.interested + todayStats.notInterested || 1)) * 100}%` }}></div>
                  </div>
                  <div className={styles.ratioItem}>
                    <span className={styles.ratioLabel}>Not Interested</span>
                    <span className={styles.ratioValue}>{todayStats.notInterested}</span>
                  </div>
                  <div className={styles.progressBar}>
                    <div className={styles.progressFillRed}
                      style={{ width: `${(todayStats.notInterested / (todayStats.interested + todayStats.notInterested || 1)) * 100}%` }}></div>
                  </div>
                </div>
              </div>
            </Col>
            <Col md={6} className="mb-4">
              <div className={styles.trendCard}>
                <h3 className={styles.chartTitle}>
                  <FaCalendarDays className={styles.chartTitleIcon} /> Monthly Summary
                </h3>
                <div className={styles.trendsList}>
                  <div className={styles.trendItem}>
                    <span className={styles.trendLabel}>Total Calls</span>
                    <span className={styles.trendValue}>{monthSummary.totalCallsThisMonth}</span>
                  </div>
                  <div className={styles.trendItem}>
                    <span className={styles.trendLabel}>Best Day</span>
                    <span className={styles.trendValue}>
                      <span className={styles.bestDayCount}>{monthSummary.bestDayCalls} calls</span>
                      {" on "}
                      <span className={styles.bestDayDate}>
                        {new Date(monthSummary.bestDay).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    </span>
                  </div>
                  <div className={styles.trendItem}>
                    <span className={styles.trendLabel}>Total Leads</span>
                    <span className={styles.trendValue}>{monthSummary.totalLeadsThisMonth}</span>
                  </div>
                  <div className={styles.trendItem}>
                    <span className={styles.trendLabel}>Avg Conversion Rate</span>
                    <span className={styles.trendValue}>{monthSummary.avgConversionRateThisMonthPct}%</span>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        )}

        {activeTab === 'messages' && (
          <div className={styles.messagesPanel}>
            <h3 className={styles.messagesPanelTitle}>
              <FaEnvelope className={styles.messagesPanelIcon} /> My Messages
            </h3>
            
            {isLoadingMessages ? (
              <div className={styles.loading}>Loading messages...</div>
            ) : messages.length === 0 ? (
              <div className={styles.noMessages}>
                <FaCommentDots className={styles.noMessagesIcon} />
                <p>You haven't sent any messages yet.</p>
              </div>
            ) : (
              <div className={styles.messagesList}>
                {messages.map((msg) => (
                  <div key={msg.id} className={styles.messageItem}>
                    <div className={styles.messageContent}>
                      <p className={styles.messageText}>{msg.message}</p>
                      <div className={styles.messageMeta}>
                        <span className={styles.messageDate}>{formatDate(msg.created_at)}</span>
                      </div>
                    </div>
                    <div className={styles.messageActions}>
                      <button
                        onClick={() => handleDeleteMessage(msg.id)}
                        className={styles.deleteButton}
                        title="Delete message"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Message Panel */}
        <div className={styles.messagePanel}>
          <h3 className={styles.messagePanelTitle}>
            <FaCommentDots className={styles.messagePanelIcon} /> Send Message to Admin
          </h3>
          <div className={styles.messageInputGroup}>
            <input 
              type="text" 
              value={message} 
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message here..." 
              className={styles.messageInput} 
              disabled={isSending}
              onKeyUp={(e) => {
                if (e.key === 'Enter' && !isSending) {
                  handleSendMessage();
                }
              }}
            />
            <button 
              onClick={handleSendMessage} 
              className={styles.sendButton} 
              disabled={!message.trim() || isSending}
            >
              {isSending ? 'Sending...' : <FaPaperPlane />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyReport;