import React from "react";
import { Form, Button, Alert, Row, Col, Spinner, Card } from "react-bootstrap";
import {
FaCheck,
  FaUserTie, FaUsers, FaPhone

} from "react-icons/fa";
import styles from "./UserForm.module.css";
import { useAddUserForm } from "../../../hooks/useAddUserForm";
import type { User } from "../../../types/userTypes";

const roleIcons = {
  admin: <FaUserTie className={styles.adminIcon} />,
  supervisor: <FaUsers className={styles.supervisorIcon} />,
  telecaller: <FaPhone className={styles.telecallerIcon} />,
};

const UserAddForm: React.FC<{ 
  user?: User | null;
  onUserAdded?: (user: User) => void; 
  onViewUsers?: () => void 
}> = ({
  user,
  onUserAdded,
  onViewUsers
}) => {
const {
  
  availableRoles,
  selectedRoleId,
  setSelectedRoleId,
  formData,
  handleChange,
  handleSubmit,
  validated,
  success,
  isLoading,
  isEditMode,
} = useAddUserForm(roleIcons, onUserAdded ?? (() => {}), user);

  return (
    <>
         
    <div className={`${styles.cardBg}`}>


   

      {success && (
        <Alert variant="success" className="mb-4">
          <FaCheck className="me-2" />
          User {isEditMode ? 'updated' : 'added'} successfully!
        </Alert>
      )}

      <Form noValidate validated={validated} onSubmit={handleSubmit}>
        <Row className="mb-3">
          <Col md>
            <Form.Group controlId="username">
              <Form.Label className="fw-semibold pb-1">Username <span className="text-danger">*</span></Form.Label>
              <Form.Control
                required
                name="username"
                value={formData.username}
                onChange={handleChange}
                type="text"
                placeholder="Enter username"
                className="py-2 mb-3"
              />
              <Form.Control.Feedback type="invalid">Username is required</Form.Control.Feedback>
            </Form.Group>
          </Col>
          <Col md>
            <Form.Group controlId="email">
              <Form.Label className="fw-semibold pb-1">Email <span className="text-danger">*</span></Form.Label>
              <Form.Control
                required
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email"
                className="py-2  "
              />
              <Form.Control.Feedback type="invalid">Valid email is required</Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

        <Row className="mb-3">
          <Col md>
            <Form.Group controlId="password">
              <Form.Label className="fw-semibold pb-1">
                 {isEditMode ? (
                "New Password"
              ) : (
                <>
                   Password <span className="text-danger">*</span>
                </>
              )}
          
              </Form.Label>
              <Form.Control
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                minLength={isEditMode ? 0 : 6}
                placeholder={isEditMode ? "Leave blank to keep current" : "Enter password"}
                className="py-2  mb-3"
                required={!isEditMode}
              />
              {!isEditMode && (
                <Form.Control.Feedback type="invalid">
                  Password must be at least 6 characters
                </Form.Control.Feedback>
              )}
            </Form.Group>
          </Col>
          <Col md>
            <Form.Group controlId="confirmPassword">
              <Form.Label className="fw-semibold pb-1">
              {isEditMode ? (
                "Confirm New Password"
              ) : (
                <>
                  Confirm Password <span className="text-danger">*</span>
                </>
              )}
            </Form.Label>
              <Form.Control
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                isInvalid={validated && formData.password !== formData.confirmPassword}
                placeholder={isEditMode ? "Leave blank to keep current" : "Confirm password"}
                className="py-2  "
                required={!isEditMode}
              />
              <Form.Control.Feedback type="invalid">
                {isEditMode ? "New passwords must match" : "Passwords must match"}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

        <Form.Group className="mb-4">
          <Form.Label className="fw-semibold pb-1">User Role <span className="text-danger">*</span></Form.Label>
          <Row>
            {availableRoles.map((role) => (
              <Col xs={12} sm={4} key={role.id} className="mb-3">
                <Card
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`p-3 position-relative ${styles.roleCard} ${selectedRoleId === role.id ? styles.selectedRoleCard : ""}`}
                >
                  {selectedRoleId === role.id && (
                    <div className={styles.selectedCheckmark}>✓</div>
                  )}
                  <div className="d-flex align-items-center">
                    <div className={`me-3 ${styles.roleIconContainer}`}>
                      {role.icon}
                    </div>
                    <div>
                      <div className={`fw-semibold text-capitalize ${styles.roleTitle}`}>{role.name}</div>
                  
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
          {validated && !selectedRoleId && (
            <div className="text-danger mt-1">Please select a user role.</div>
          )}
        </Form.Group>

        <div className="d-flex justify-content-center">

            <Button variant="secondary" onClick={onViewUsers } className="me-3">
        Cancel
        </Button>

          <Button
            type="submit"
            disabled={isLoading}
            className={`px-4 py-2  btn-success`}
          >
            {isLoading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                {isEditMode ? 'Updating...' : 'Adding...'}
              </>
            ) : (
              isEditMode ? 'Update User' : 'Add User'
            )}
          </Button>

         
        </div>
      </Form>
    </div>
    </>
  );
};

export default UserAddForm;