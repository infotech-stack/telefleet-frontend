import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Table, Card, Spinner, Tab, Tabs, Badge } from 'react-bootstrap';
import { FiBarChart2, FiMessageSquare, FiFilter, FiCalendar, FiUser, FiRefreshCw, FiTrendingUp, FiSearch } from 'react-icons/fi';
import styles from './Reports.module.css';
import { fetchAnalyticsData, type OverallData, type DetailedData } from '../../services/adminAnalysticsService';
import { getMessages, type TelecallerMessage } from '../../services/messageService';

interface ReportResponse {
  overall: OverallData;
  detailed: DetailedData[];
  telecallers: string[];
}

const SupervisorReports: React.FC = () => {
  const [dateRange, setDateRange] = useState<'today' | 'custom'>('today');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedTelecaller, setSelectedTelecaller] = useState('');
  const [loading, setLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState<ReportResponse | null>(null);
  const [messages, setMessages] = useState<TelecallerMessage[]>([]);
  const [searchMessage, setSearchMessage] = useState('');

  const fetchReports = async () => {
    try {
      setLoading(true);
      const filters = {
        dateRange,
        dateFrom: dateRange === 'custom' ? fromDate || undefined : undefined,
        dateTo: dateRange === 'custom' ? toDate || undefined : undefined,
        telecaller: selectedTelecaller || undefined,
      };
      const res = await fetchAnalyticsData(filters);
      setData(res);
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      setMessagesLoading(true);
      const messagesData = await getMessages();
      setMessages(messagesData);
    } catch (err) {
      console.error('Error fetching messages:', err);
    } finally {
      setMessagesLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchReports();
    } else if (activeTab === 'messages') {
      fetchMessages();
    }
  }, [activeTab, dateRange, fromDate, toDate, selectedTelecaller]);

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const formatDateTime = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const clearFilters = () => {
    setDateRange('today');
    setFromDate('');
    setToDate('');
    setSelectedTelecaller('');
  };

  // Filter messages based on search input
  const filteredMessages = messages.filter(message => 
    message.message.toLowerCase().includes(searchMessage.toLowerCase()) ||
    message.telecaller_name.toLowerCase().includes(searchMessage.toLowerCase())
  );

  return (
    <div className={`${styles.supervisorReports} py-4`}>
      <Container fluid>
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center">
              <div>
                <h2 className={`${styles.header} fw-bold mb-1`}>
                  <FiBarChart2 className="me-2" /> Reports and Analytics
                </h2>
                <p className="text-muted mb-0">Monitor telecaller performance and communications in real-time</p>
              </div>
              <div className="d-flex mt-3 mt-md-0">
                {activeTab === 'overview' && (
                  <button 
                    className={`${styles.refreshBtn} me-2`}
                    onClick={fetchReports}
                    aria-label="Refresh reports"
                  >
                    <FiRefreshCw size={16} />
                  </button>
                )}
                {activeTab === 'messages' && (
                  <button 
                    className={`${styles.refreshBtn}`}
                    onClick={fetchMessages}
                    aria-label="Refresh messages"
                  >
                    <FiRefreshCw size={16} />
                  </button>
                )}
              </div>
            </div>
          </Col>
        </Row>

        {/* Tabs */}
        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k || 'overview')}
          className={`${styles.customTabs} mb-4`}
          mountOnEnter
          unmountOnExit
        >
          <Tab eventKey="overview" title={
            <span className="d-flex align-items-center">
              <FiBarChart2 className="me-1" /> Overview
            </span>
          }>
            {/* Filters */}
            <Card className={`${styles.filterCard} mb-4 border-0`}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="mb-0 d-flex align-items-center text-primary">
                    <FiFilter className="me-2" /> Filter Reports
                  </h6>
                  <button 
                    className={styles.clearFiltersBtn}
                    type="button"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                </div>
                
                <Row className={`gy-3 ${styles.filtersRow}`}>
                  <Col xl={3} lg={6} md={6}>
                    <div className={styles.filterGroup}>
                      <label className={styles.filterLabel}>
                        <FiCalendar className="me-1" /> Date Range
                      </label>
                      <Form.Select
                        aria-label="Select Date Range"
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value as 'today' | 'custom')}
                        className={styles.filterSelect}
                      >
                        <option value="today">Today</option>
                        <option value="custom">Custom Range</option>
                      </Form.Select>
                    </div>
                  </Col>
                  
                  {dateRange === 'custom' && (
                    <>
                      <Col xl={3} lg={6} md={6}>
                        <div className={styles.filterGroup}>
                          <label className={styles.filterLabel}>From Date</label>
                          <Form.Control
                            type="date"
                            aria-label="From Date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            className={styles.filterInput}
                          />
                        </div>
                      </Col>
                      <Col xl={3} lg={6} md={6}>
                        <div className={styles.filterGroup}>
                          <label className={styles.filterLabel}>To Date</label>
                          <Form.Control
                            type="date"
                            aria-label="To Date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            className={styles.filterInput}
                          />
                        </div>
                      </Col>
                    </>
                  )}
                  
                  <Col xl={3} lg={6} md={6}>
                    <div className={styles.filterGroup}>
                      <label className={styles.filterLabel}>
                        <FiUser className="me-1" /> Telecaller
                      </label>
                      <Form.Select
                        aria-label="Select Telecaller"
                        value={selectedTelecaller}
                        onChange={(e) => setSelectedTelecaller(e.target.value)}
                        className={styles.filterSelect}
                      >
                        <option value="">All Telecallers</option>
                        {data?.telecallers.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            {/* Summary Cards */}
            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-2">Loading performance data...</p>
              </div>
            ) : data ? (
              <>
                <Row className="mb-4 g-4">
                  <Col xl={3} lg={6} md={6} sm={6} xs={12}>
                    <Card className={`${styles.summaryCard} h-100 border-0`}>
                      <Card.Body className="p-4">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <h6 className={`${styles.cardTitle} mb-2`}>Assigned Leads</h6>
                            <h3 className={`${styles.cardValue} mb-0`}>{data.overall.total_leads}</h3>
                          </div>
                          <div className={`${styles.cardIconWrapper}`}>
                            <FiUser className={`${styles.cardIcon}`} />
                          </div>
                        </div>
                       
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col xl={3} lg={6} md={6} sm={6} xs={12}>
                    <Card className={`${styles.summaryCard} h-100 border-0`}>
                      <Card.Body className="p-4">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <h6 className={`${styles.cardTitle} mb-2`}>Total Calls</h6>
                            <h3 className={`${styles.cardValue} mb-0`}>{data.overall.called}</h3>
                          </div>
                          <div className={`${styles.cardIconWrapper}`}>
                            <FiBarChart2 className={`${styles.cardIcon}`} />
                          </div>
                        </div>
                      
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col xl={3} lg={6} md={6} sm={6} xs={12}>
                    <Card className={`${styles.summaryCard} h-100 border-0`}>
                      <Card.Body className="p-4">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <h6 className={`${styles.cardTitle} mb-2`}>Interested</h6>
                            <h3 className={`${styles.cardValue} mb-0`}>{data.overall.interested}</h3>
                          </div>
                          <div className={`${styles.cardIconWrapper}`}>
                            <FiTrendingUp className={`${styles.cardIcon}`} />
                          </div>
                        </div>
                       
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col xl={3} lg={6} md={6} sm={6} xs={12}>
                    <Card className={`${styles.summaryCard} h-100 border-0`}>
                      <Card.Body className="p-4">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <h6 className={`${styles.cardTitle} mb-2`}>Conversion Rate</h6>
                            <h3 className={`${styles.cardValue} mb-0`}>{data.overall.conversion_rate}%</h3>
                          </div>
                          <div className={`${styles.cardIconWrapper}`}>
                            <FiBarChart2 className={`${styles.cardIcon}`} />
                          </div>
                        </div>
                      
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                {/* Detailed Table */}
                <Card className={`${styles.tableCard} border-0`}>
                  <Card.Header className={`${styles.tableHeader} py-3 d-flex justify-content-between align-items-center`}>
                    <h5 className="mb-0 d-flex align-items-center">
                      Performance Details
                      <Badge bg="primary" className="ms-2">
                        {data.detailed.length} records
                      </Badge>
                    </h5>
                  </Card.Header>
                  <div className="table-responsive">
                    <Table hover className={`${styles.dataTable} mb-0`}>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Telecaller</th>
                          <th>Assigned</th>
                          <th>Called</th>
                          <th>Picked</th>
                          <th>Not Picked</th>
                          <th>Interested</th>
                          <th>Not Interested</th>
                         
                        </tr>
                      </thead>
                      <tbody>
                        {data.detailed.map((item, i) => (
                          <tr key={i} className={styles.tableRow}>
                            <td data-label="Date" className="fw-medium">{formatDate(item.lead_date)}</td>
                            <td data-label="Telecaller">
                              <div className="d-flex align-items-center">
                                <div className={`${styles.avatar} me-2`}>
                                  {item?.telecaller?.charAt(0).toUpperCase()}
                                </div>
                                {item.telecaller}
                              </div>
                            </td>
                            <td data-label="Assigned">{item.total_leads}</td>
                            <td data-label="Called">{item.called}</td>
                            <td data-label="Picked" className="text-primary fw-semibold">{item.picked}</td>
                            <td data-label="Not Picked">{item.not_picked}</td>
                            <td data-label="Interested" className="text-success fw-semibold">{item.interested}</td>
                            <td data-label="Not Interested" className="text-danger">{item.not_interested}</td>
                           
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </Card>
              </>
            ) : (
              <div className={styles.noData}>
                <FiBarChart2 size={64} className={styles.noDataIcon} />
                <h5>No performance data available</h5>
                <p>Try adjusting your filters or check back later.</p>
                <button className="btn btn-primary mt-2" onClick={fetchReports}>
                  Try Again
                </button>
              </div>
            )}
          </Tab>

          <Tab
            eventKey="messages"
            title={
              <span className="d-flex align-items-center">
                <FiMessageSquare className="me-1" /> Messages
              </span>
            }
          >
            <Card className="mb-4 border-0">
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="mb-0 d-flex align-items-center text-primary">
                    <FiFilter className="me-2" /> Filter Messages
                  </h6>
                </div>
                <Row>
                  <Col md={6}>
                    <div className="input-group">
                      <span className="input-group-text">
                        <FiSearch size={16} />
                      </span>
                      <Form.Control
                        type="text"
                        placeholder="Search messages or telecallers..."
                        value={searchMessage}
                        onChange={(e) => setSearchMessage(e.target.value)}
                      />
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            {messagesLoading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-2">Loading messages...</p>
              </div>
            ) : filteredMessages.length > 0 ? (
              <Row>
                {filteredMessages.map((message) => (
                  <Col lg={6} xl={4} key={message.id} className="mb-4">
                    <Card className="h-100 border-0 message-card">
                      <Card.Body className="p-4">
                        <div className="d-flex align-items-start mb-3">
                          <div className={`${styles.avatar} ${styles.avatarPrimary} me-3`}>
                            {message.telecaller_name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-grow-1">
                            <h6 className="mb-0">{message.telecaller_name}</h6>
                            <small className="text-muted">{formatDateTime(message.created_at)}</small>
                          </div>
                        </div>
                        <p className="mb-0 text-dark" style={{ lineHeight: '1.6' }}>
                          {message.message}
                        </p>
                      </Card.Body>
                  
                    </Card>
                  </Col>
                ))}
              </Row>
            ) : (
              <div className={styles.noMessages}>
                <FiMessageSquare size={64} className={styles.noMessagesIcon} />
                <h5>No messages found</h5>
                <p>{searchMessage ? 'Try a different search term' : 'Telecallers haven\'t sent any messages yet.'}</p>
              </div>
            )}
          </Tab>
        </Tabs>
      </Container>
    </div>
  );
};

export default SupervisorReports;