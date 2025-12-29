import type { ReactNode } from "react";
import { Modal } from "react-bootstrap";
import { IoMdCloseCircle } from "react-icons/io";
import styles from "./component.module.css";

interface CustomModalProps {
  show: boolean;
  onHide: () => void;
  title?: string | any;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "lg" | "xl";
}

const CustomModal = ({
  show,
  onHide,
  title,
  children,
  footer,
  size = "lg",
}: CustomModalProps) => {
  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      size={size}
      contentClassName={styles.modalContent}
      dialogClassName={styles.modalDialog}
      backdrop="static"
    >
      {title && (
        <Modal.Header className={styles.modalHeader}>
          <Modal.Title className={styles.modalTitle}>{title}</Modal.Title>
          <IoMdCloseCircle
            className={styles.closeIcon}
            onClick={onHide}
            size={28}
            title="Close"
          />
        </Modal.Header>
      )}
      <Modal.Body className={styles.modalBody}>{children}</Modal.Body>
      {footer && <Modal.Footer className={styles.modalFooter}>{footer}</Modal.Footer>}
    </Modal>
  );
};

export default CustomModal;
