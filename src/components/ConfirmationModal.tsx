import React from "react";
import { Modal, Button } from "react-bootstrap";


interface ConfirmationModalProps {
  show: boolean;
  onHide: () => void;
  onConfirm: () => void;
  title: string;
  message: any;
  confirmText?: string;
  confirmVariant?: string;
  className?: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  show,
  onHide,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  confirmVariant = "danger",
  className = ""
}) => {
  return (
    <Modal 
      show={show} 
      onHide={onHide} 
      centered
      className={`confirmation-modal ${className}`}
      backdropClassName="confirmation-modal-backdrop"
    >
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{message}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cancel
        </Button>
        <Button variant={confirmVariant} onClick={onConfirm}>
          {confirmText}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ConfirmationModal;