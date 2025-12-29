// LeadTable.tsx (Modified for Reassign Tab)
import { useState, useMemo } from "react";
import { Spinner, Button, Form } from "react-bootstrap";
import {
  BiErrorCircle,
  BiPhone,
  BiMap,
  BiTime,
  BiCategory,
  BiMessageDetail,
  BiLinkExternal,
  BiUser,
  BiTransfer
} from "react-icons/bi";
import styles from "./Leads.module.css";
import type { Lead, LeadStatus } from "../../../types/leadTypes";
import CustomModal from "../../../components/Modal";

interface LeadTableProps {
  leads: Lead[];
  loading: boolean;
  error: string | null;
  activeTab: LeadStatus;
  onReassignLead: (leadId: string, telecaller: string) => void;
  reassigningLeadId: string | null;
  telecallerNames: string[];
}

const LeadTable: React.FC<LeadTableProps> = ({ 
  leads, 
  loading, 
  error, 
  onReassignLead,
  reassigningLeadId,
  telecallerNames
}) => {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [reassignTelecaller, setReassignTelecaller] = useState("");
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [selectedLeadForReassign, setSelectedLeadForReassign] = useState<Lead | null>(null);

  const handleReassign = () => {
    if (selectedLeadForReassign && reassignTelecaller) {
      onReassignLead(selectedLeadForReassign.unique_query_id, reassignTelecaller);
      setShowReassignModal(false);
      setReassignTelecaller("");
      setSelectedLeadForReassign(null);
    }
  };

  const openReassignModal = (lead: Lead) => {
    setSelectedLeadForReassign(lead);
    setReassignTelecaller(lead.username || "");
    setShowReassignModal(true);
  };

  const getStatusBadge = (lead: Lead) => {
    switch (lead.final_status) {
      case "completed":
        return <span className={`${styles.statusBadge} ${styles.convertedBadge}`}>Converted</span>;
      case "reassigned":
        return <span className={`${styles.statusBadge} ${styles.reassignedBadge}`}>Reassigned</span>;
      default:
        return lead.username 
          ? <span className={`${styles.statusBadge} ${styles.assignedBadge}`}>Assigned</span>
          : <span className={`${styles.statusBadge} ${styles.newBadge}`}>New</span>;
    }
  };

  // Check if reassign button should be shown for a lead
  const shouldShowReassignButton = (lead: Lead) => {
    // Only show reassign button for converted or completed leads
    return lead.final_status === "completed" || lead.final_status === "converted";
  };

  // Check if any lead in the list should show the reassign button
  const shouldShowActionColumn = useMemo(() => {
    return leads.some(lead => shouldShowReassignButton(lead));
  }, [leads]);

  // Table rows
  const tableRows = useMemo(
    () =>
      leads.map((lead: Lead) => (
        <tr
          key={lead.unique_query_id}
          onClick={() => setSelectedLead(lead)}
          className={`
            ${styles.tableRow}
            ${lead.final_status === "completed" ? styles.convertedLead : ""}
            ${lead.final_status === "reassigned" ? styles.reassignedLead : ""}
          `}
        >
          <td>{lead.sender_name || "-"}</td>
          <td>{lead.query_product_name || "-"}</td>
          <td>{lead.query_time ? new Date(lead.query_time).toISOString().split("T")[0] : "-"}</td>
          <td>
            {lead.username || "Unassigned"}
            {lead.previous_telecaller && lead.previous_telecaller !== lead.username && (
              <div className={styles.previousTelecaller}>
                Previously: {lead.previous_telecaller}
              </div>
            )}
          </td>
          <td>{lead.sender_mobile || "-"}</td>
          <td>{getStatusBadge(lead)}</td>
          {shouldShowActionColumn && (
            <td>
              {shouldShowReassignButton(lead) && (
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    openReassignModal(lead);
                  }}
                  disabled={reassigningLeadId === lead.unique_query_id}
                  className={styles.reassignBtn}
                >
                  {reassigningLeadId === lead.unique_query_id ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-1" />
                      Reassigning...
                    </>
                  ) : (
                    <>
                      <BiTransfer className="me-1" />
                      Reassign
                    </>
                  )}
                </Button>
              )}
            </td>
          )}
        </tr>
      )),
    [leads, reassigningLeadId, shouldShowActionColumn]
  );

  return (
    <div className={styles.tableWrap}>
      {loading ? (
        <div className={styles.centerContent}>
          <Spinner animation="border" variant="primary" />
        </div>
      ) : error ? (
        <div className={`${styles.centerContent} ${styles.errorText}`}>{error}</div>
      ) : leads.length === 0 ? (
        <div className={`${styles.centerContent} ${styles.emptyState}`}>
          <BiErrorCircle className={styles.emptyIcon} />
          <div className={styles.emptyTitle}>No leads found</div>
          <div className={styles.emptyDesc}>Try adjusting your search or filters</div>
        </div>
      ) : (
        <div className={styles.tableResponsive}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Lead Name</th>
                <th>Product</th>
                <th>Date</th>
                <th>Assigned To</th>
                <th>Phone</th>
                <th>Status</th>
                {shouldShowActionColumn && <th>Action</th>}
              </tr>
            </thead>
            <tbody>{tableRows}</tbody>
          </table>
        </div>
      )}

      {/* Lead Details Modal */}
      <CustomModal
        show={!!selectedLead}
        onHide={() => setSelectedLead(null)}
        size="lg"
        title="Lead Details"
        footer={
          <Button variant="secondary" onClick={() => setSelectedLead(null)}>
            Close
          </Button>
        }
      >
        {selectedLead && (
          <div className={styles.modalContent}>
            {/* Header */}
            <div className={`${styles.headerSection} row`}>
              <div className="col-12 col-md-8">
                <h4 className={styles.leadTitle}>{selectedLead.subject || "Lead Details"}</h4>
                <p className={styles.leadSubtitle}>From: {selectedLead.sender_name}</p>
              </div>
              <div className="col-12 col-md-4 text-md-end mt-2 mt-md-0">
                {getStatusBadge(selectedLead)}
              </div>
            </div>

            {/* Details */}
            <div className="row mt-3">
              {/* Product Details */}
              <div className="col-12 col-md-12 col-lg-6 mb-3">
                <div className={styles.detailCard}>
                  <div className={styles.sectionHeader}>
                    <BiCategory className={styles.sectionIcon} />
                    <h6 className={styles.sectionTitle}>Product Details</h6>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Category</span>
                    <span className={styles.infoValue}>{selectedLead.query_mcat_name || "-"}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Product</span>
                    <span className={styles.infoValue}>{selectedLead.query_product_name || "-"}</span>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="col-12 col-md-12 col-lg-6 mb-3">
                <div className={styles.detailCard}>
                  <div className={styles.sectionHeader}>
                    <BiPhone className={styles.sectionIcon} />
                    <h6 className={styles.sectionTitle}>Contact Information</h6>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Phone</span>
                    <span className={styles.infoValue}>
                      {selectedLead.sender_mobile ? (
                        <a href={`tel:${selectedLead.sender_mobile}`} className={styles.contactLink}>
                          {selectedLead.sender_mobile}
                          {selectedLead.sender_mobile_alt && ` / ${selectedLead.sender_mobile_alt}`}
                        </a>
                      ) : "-"}
                    </span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Email</span>
                    <span className={styles.infoValue}>
                      {selectedLead.sender_email ? (
                        <a href={`mailto:${selectedLead.sender_email}`} className={styles.contactLink}>
                          {selectedLead.sender_email}
                          {selectedLead.sender_email_alt && ` / ${selectedLead.sender_email_alt}`}
                        </a>
                      ) : "-"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Message */}
              <div className="col-12 col-lg-12 mb-3">
                <div className={styles.detailCardWide}>
                  <div className={styles.sectionHeader}>
                    <BiMessageDetail className={styles.sectionIcon} />
                    <h6 className={styles.sectionTitle}>Message</h6>
                  </div>
                  <div
                    className={styles.messageBox}
                    dangerouslySetInnerHTML={{ __html: selectedLead.query_message || "-" }}
                  />
                </div>
              </div>

              {/* Company & Address */}
              <div className="col-12 col-md-12 col-lg-6 mb-3">
                <div className={styles.detailCard}>
                  <div className={styles.sectionHeader}>
                    <BiMap className={styles.sectionIcon} />
                    <h6 className={styles.sectionTitle}>Company & Address</h6>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Company</span>
                    <span className={styles.infoValue}>{selectedLead.sender_company || "-"}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Address</span>
                    <span className={styles.infoValue}>
                      {[
                        selectedLead.sender_address,
                        selectedLead.sender_city,
                        selectedLead.sender_state,
                        selectedLead.sender_pincode,
                        selectedLead.sender_country_iso,
                      ]
                        .filter(Boolean)
                        .join(", ") || "-"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="col-12 col-md-12 col-lg-6 mb-3">
                <div className={styles.detailCard}>
                  <div className={styles.sectionHeader}>
                    <BiTime className={styles.sectionIcon} />
                    <h6 className={styles.sectionTitle}>Timeline</h6>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Inquiry Time</span>
                    <span className={styles.infoValue}>
                      {selectedLead.query_time ? new Date(selectedLead.query_time).toLocaleString() : "-"}
                    </span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Call Duration</span>
                    <span className={styles.infoValue}>{selectedLead.call_duration || "0"} seconds</span>
                  </div>
                </div>
              </div>

              {/* Telecaller */}
              <div className="col-12 col-md-12 col-lg-6 mb-3">
                <div className={styles.detailCard}>
                  <div className={styles.sectionHeader}>
                    <BiUser className={styles.sectionIcon} />
                    <h6 className={styles.sectionTitle}>Assigned Telecaller</h6>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Telecaller</span>
                    <span className={styles.infoValue}>{selectedLead.username || "Not Assigned"}</span>
                  </div>
                  {selectedLead.previous_telecaller && (
                    <div className={styles.infoItem}>
                      <span className={styles.infoLabel}>Previous Telecaller</span>
                      <span className={styles.infoValue}>{selectedLead.previous_telecaller}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Catalog */}
              {selectedLead.receiver_catalog && (
                <div className="col-12 col-md-12 col-lg-6 mb-3">
                  <div className={styles.detailCard}>
                    <div className={styles.sectionHeader}>
                      <BiLinkExternal className={styles.sectionIcon} />
                      <h6 className={styles.sectionTitle}>Catalog</h6>
                    </div>
                    <Button
                      variant="outline-primary"
                      as="a"
                      href={selectedLead.receiver_catalog}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.catalogBtn}
                    >
                      View Catalog <BiLinkExternal />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </CustomModal>

      {/* Reassign Modal */}
      <CustomModal 
        show={showReassignModal} 
        onHide={() => setShowReassignModal(false)} 
        title="Reassign Lead"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowReassignModal(false)}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              onClick={handleReassign}
              disabled={!reassignTelecaller}
              className={styles.confirmBtn}
            >
              Reassign
            </Button>
          </>
        }
      >
        <p>Select a telecaller to reassign this lead to:</p>
        <Form.Select
          value={reassignTelecaller}
          onChange={(e) => setReassignTelecaller(e.target.value)}
          className={styles.modalSelect}
        >
          <option value="">Select Telecaller</option>
          {telecallerNames.map((t: string) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Form.Select>
      </CustomModal>
    </div>
  );
};

export default LeadTable;