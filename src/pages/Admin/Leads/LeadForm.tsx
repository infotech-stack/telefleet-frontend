import React from "react";
import { Form, Row, Col } from "react-bootstrap";
import styles from "./Leads.module.css";

const LeadForm: React.FC = () => {
  return (
    <div className={styles.formContainer}>
      <Form>
        <Row className={styles.mb3}>
          <Col md={6}>
            <Form.Group controlId="leadName">
              <Form.Label className={styles.formLabel}>Lead Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter lead name"
                className={styles.formControl}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="category">
              <Form.Label className={styles.formLabel}>Category</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., Real Estate"
                className={styles.formControl}
              />
            </Form.Group>
          </Col>
        </Row>

        <Row className={styles.mb3}>
          <Col md={6}>
            <Form.Group controlId="phone1">
              <Form.Label className={styles.formLabel}>Phone Number 1</Form.Label>
              <Form.Control
                type="tel"
                placeholder="Enter primary phone"
                className={styles.formControl}
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group controlId="phone2">
              <Form.Label className={styles.formLabel}>Phone Number 2</Form.Label>
              <Form.Control
                type="tel"
                placeholder="Enter secondary phone"
                className={styles.formControl}
              />
            </Form.Group>
          </Col>
        </Row>

        <Form.Group controlId="street" className={styles.mb3}>
          <Form.Label className={styles.formLabel}>Street Address</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter street address"
            className={styles.formControl}
          />
        </Form.Group>

        <Form.Group controlId="website" className={styles.mb3}>
          <Form.Label className={styles.formLabel}>Website</Form.Label>
          <Form.Control
            type="url"
            placeholder="https://example.com"
            className={styles.formControl}
          />
        </Form.Group>

        <Form.Group controlId="review" className={styles.mb3}>
          <Form.Label className={styles.formLabel}>Review</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            placeholder="Write your review..."
            className={styles.formControl}
          />
        </Form.Group>
      </Form>
    </div>
  );
};

export default LeadForm;
