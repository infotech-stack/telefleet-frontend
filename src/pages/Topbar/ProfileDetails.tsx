import { useEffect, useState, type JSX } from 'react';
import { FaUser, FaEnvelope, FaCalendarAlt, FaPowerOff, FaCrown, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { Container, Row, Col, Card, Badge, Button, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AuthService from '../../services/authService';
import { getUserById } from '../../services/userService';
import ConfirmationModal from '../../components/ConfirmationModal'; // ✅ use confirmation modal
import styles from './ProfileDetails.module.css';
import type { User } from '../../types/userTypes';
import LookupService from '../../services/lookupService';

const ProfileDetails = () => {
  const [user, setUser] = useState<User | null>(null);
  const [roleName, setRoleName] = useState('');
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false); // ✅ state for modal
  const navigate = useNavigate();

  // 🔹 Logout handler
  const handleLogout = async () => {
    try {
      await AuthService.logout();
      navigate('/');
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  // 🔹 Load user + LUT data
 useEffect(() => {
  const userId = sessionStorage.getItem('id');
  if (!userId) return setLoading(false);

  getUserById(userId)
    .then(async res => {
      const u = res.data;
      setUser(u);

      const roleName = await LookupService.findRoleName(u.role_id);
      setRoleName(roleName);
    })
    .catch(err => console.error('User load failed', err))
    .finally(() => setLoading(false));
}, []);


  // 🔹 Status icon
  const getStatusIcon = () =>
    user?.is_active ? (
      <FaCheckCircle className="text-success" size={20} />
    ) : (
      <FaTimesCircle className="text-danger" size={20} />
    );

  if (loading)
    return (
      <Container className={`d-flex justify-content-center align-items-center ${styles.loadingContainer}`}>
        <Spinner animation="border" variant="primary" />
      </Container>
    );

  if (!user)
    return (
      <Container className={`d-flex justify-content-center align-items-center ${styles.loadingContainer}`}>
        <Card className={`text-center p-4 ${styles.notFoundCard}`}>
          <h4>User not found</h4>
          <Button variant="primary" onClick={() => navigate('/')} className="mt-3">
            Return to Home
          </Button>
        </Card>
      </Container>
    );

  const formattedDate = new Date(user.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <Container className={`mx-auto" ${styles.container}`}>
      <Row className="justify-content-center">
        <Col xl={8} lg={10}>
          <Card className={styles.profileCard}>
            <Card.Body className={`${styles.profileCardBody} p-4 p-md-5`}>
              {/* Header */}
              <div
                className={`d-flex flex-column flex-md-row justify-content-between 
                align-items-start align-items-md-center mb-4 ${styles.profileHeader}`}
              >
                <div>
                  <h2 className={`fw-bold mb-1 ${styles.profileTitle}`}>Profile Details</h2>
                  <p className={`text-muted mb-0 ${styles.profileSubtitle}`}>Your account information</p>
                </div>
                <Button
                  variant="outline-danger"
                  onClick={() => setShowConfirm(true)} // ✅ open modal
                  className={`d-flex align-items-center ${styles.logoutButton}`}
                >
                  <FaPowerOff className="me-2" /> Logout
                </Button>
              </div>

              {/* Info cards */}
              <Row className="g-4">
                <InfoCard icon={<FaUser size={20} />} label="User Name" value={user.username} color="primary" />
                <InfoCard icon={<FaEnvelope size={20} />} label="Email" value={user.email} color="warning" />
                <InfoCard
                  icon={getStatusIcon()}
                  label="Status"
                  value={user.is_active ? 'Active' : 'Inactive'}
                  badgeColor={user.is_active ? 'success' : 'danger'}
                />
                <InfoCard icon={<FaCrown size={20} />} label="Role" value={roleName} badgeColor="info" />
              </Row>

              {/* Meta */}
              <Card className={`mt-4 ${styles.metaCard}`}>
                <Card.Body className="p-4">
                  <div className="d-flex align-items-center">
                    <div className={`${styles.iconWrapper} bg-secondary  bg-opacity-10 text-secondary me-3`}>
                      <FaCalendarAlt size={18} />
                    </div>
                    <div>
                      <h6 className={`text-muted text-uppercase mb-1 ${styles.metaLabel}`}>Member Since</h6>
                      <p className={`mb-0 fw-medium ${styles.metaValue}`}>{formattedDate}</p>
                    </div>
                  </div>
                </Card.Body>
              </Card>

              {/* Footer */}
              <div className={`mt-4  text-muted ${styles.footerNote}`}>
                <small>*This view is read-only. For changes, contact your administrator.</small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* ✅ Confirmation Modal */}
      <ConfirmationModal
        show={showConfirm}
        onHide={() => setShowConfirm(false)}
        onConfirm={() => {
          setShowConfirm(false);
          handleLogout();
        }}
        title="Confirm Logout"
        message="Are you sure you want to logout?"
        confirmText="Logout"
        confirmVariant="danger"
      />
    </Container>
  );
};

// 🔹 Reusable InfoCard
const InfoCard = ({
  icon,
  label,
  value,
  color,
  badgeColor
}: {
  icon: JSX.Element;
  label: string;
  value: string;
  color?: string;
  badgeColor?: string;
}) => {
  const iconColor = color || badgeColor || 'secondary'; // fallback color
  return (
    <Col md={6}>
      <Card className={`${styles.infoCard} h-100`}>
        <Card.Body className="p-4">
          <div className="d-flex align-items-center">
            {/* 🔹 Light background + colored icon */}
            <div className={`${styles.iconWrapper} bg-${iconColor} bg-opacity-10 text-${iconColor} me-4`}>{icon}</div>
            <div>
              <h6 className={`mb-1 ${styles.infoLabel}`}>{label}</h6>
              {badgeColor ? (
                <Badge pill bg={badgeColor} className={`text-uppercase ${styles.statusBadge}`}>
                  {value}
                </Badge>
              ) : (
                <h5 className={`mb-0 ${styles.infoValue}`}>{value}</h5>
              )}
            </div>
          </div>
        </Card.Body>
      </Card>
    </Col>
  );
};

export default ProfileDetails;
