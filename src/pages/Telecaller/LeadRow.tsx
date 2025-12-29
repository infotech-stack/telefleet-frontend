import { useEffect, useState } from "react";
import { 
  FiPhone, 
  FiMapPin, 
  FiTag, 
  FiMessageSquare, 
  FiChevronDown, 
  FiChevronUp,
  FiGlobe,
  FiCalendar,
} from "react-icons/fi";

import styles from "./AssignedLeads.module.css";
import type { Lead } from "../../types/leadTypes";
import LookupService from "../../services/lookupService";
import type { LeadStatus } from "../../types/lutTypes";


// LeadRow Component
interface LeadRowProps {
  lead: Lead;
  onSelectLead: (lead: Lead) => void;
}

const LeadRow = ({ lead, onSelectLead }: LeadRowProps) => {
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState<LeadStatus | null>(null);
  const [, setStatuses] = useState<LeadStatus[]>([]);
  const toggleExpand = () => setExpanded(!expanded);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ✅ Load all statuses (lead, call, outcomes) once
  useEffect(() => {
    Promise.all([
      LookupService.getLeadStatuses(),
      LookupService.getCallStatuses(),
      LookupService.getLeadOutcomes()
    ])
      .then(([leadStatuses, callStatuses, leadOutcomes]) => {
        const mergedStatuses: LeadStatus[] = [
          ...leadStatuses,
          ...callStatuses,
          ...leadOutcomes.map((o: any) => ({
            ...o,
            color: o.color || "#374151",
            bgcolor: o.bgcolor || "#F3F4F6"
          }))
        ];
        setStatuses(mergedStatuses);

        // ✅ Resolve the current lead's final_status
        if (lead.final_status) {
          const resolved = mergedStatuses.find(s => s.name === lead.final_status);
          setStatus(resolved || null);
        }
      })
      .catch(() => setStatuses([]));
  }, [lead.final_status]);

  return (
    <>
      <tr className={styles.leadRow}   onClick={toggleExpand}>
        <td>
          <div className={styles.leadNameCell}>
            <div className={styles.avatar}>
              {lead.sender_name ? lead.sender_name.charAt(0).toUpperCase() : "—"}
            </div>
            <div className={styles.nameInfo}>
              <span className={styles.name}>{lead.sender_name || "—"}</span>
              {lead.sender_email && (
                <span className={styles.email}>{lead.sender_email}</span>
              )}
            </div>
          </div>
        </td>

        <td>
          <div className={styles.contactCell}>
            {lead.sender_mobile ? (
              <a href={`tel:${lead.sender_mobile}`} className={styles.phoneLink}>
                {lead.sender_mobile}
              </a>
            ) : (
              "—"
            )}
          </div>
        </td>

        <td>
          <div className={styles.categoryCell}>
            {lead.query_mcat_name || "—"}
          </div>
        </td>

        <td>
          <div className={styles.timeCell}>
            <FiCalendar className={styles.smallIcon} />
            {lead.query_time ? formatDate(lead.query_time) : "Not Available"}
          </div>
        </td>

        {/* ✅ Status badge (dynamic) */}
        <td>
          <span
            className={styles.statusBadge}
            style={{
              backgroundColor: status?.bgcolor || "#F3F4F6",
              color: status?.color || "#374151",
              border: `1px solid ${status?.bgcolor || "#E5E7EB"}`
            }}
          >
            {status?.name || "Unknown"}
          </span>
        </td>

        <td>
          <div className={styles.actionButtons}>
            <button 
              onClick={toggleExpand}
              className={styles.expandBtn}
              aria-label={expanded ? "Collapse details" : "Expand details"}
            >
              {expanded ? <FiChevronUp /> : <FiChevronDown />}
            </button>
            <button 
              onClick={() => onSelectLead(lead)}
              className={styles.updateBtn}
              aria-label="Update lead status"
            >
              <FiMessageSquare />
            </button>
          </div>
        </td>
      </tr>
      
      {expanded && (
        <tr className={styles.detailsRow}>
          <td colSpan={6}>
            <div className={styles.leadDetails}>
              <div className={styles.detailsGrid}>
                <div className={styles.detailSection}>
                  <h4>
                    <FiPhone className={styles.icon} />
                    Contact Information
                  </h4>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Phone:</span>
                    <span className={styles.detailValue}>
                      {lead.sender_mobile || "Not provided"}
                    </span>
                  </div>
                  {lead.sender_email && (
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Email:</span>
                      <span className={styles.detailValue}>
                        <a href={`mailto:${lead.sender_email}`} className={styles.emailLink}>
                          {lead.sender_email}
                        </a>
                      </span>
                    </div>
                  )}
                </div>
                
                <div className={styles.detailSection}>
                  <h4>
                    <FiMapPin className={styles.icon} />
                    Address
                  </h4>
                  <div className={styles.detailItem}>
                    <span className={styles.detailValue}>
                      {lead.sender_address || "Not provided"}
                      {lead.sender_city && `, ${lead.sender_city}`}
                      {lead.sender_state && `, ${lead.sender_state}`}
                      {lead.sender_pincode && ` - ${lead.sender_pincode}`}
                      {lead.sender_country_iso && `, ${lead.sender_country_iso}`}
                    </span>
                  </div>
                </div>
                
                <div className={styles.detailSection}>
                  <h4>
                    <FiTag className={styles.icon} />
                    Product Details
                  </h4>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Product:</span>
                    <span className={styles.detailValue}>
                      {lead.query_product_name || "No product specified"}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Type:</span>
                    <span className={styles.detailValue}>
                      {lead.query_type || "—"}
                    </span>
                  </div>
                </div>
                
                <div className={styles.detailSection}>
                  <h4>
                    <FiGlobe className={styles.icon} />
                    Catalog
                  </h4>
                  {lead.receiver_catalog ? (
                    <a 
                      href={lead.receiver_catalog} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className={styles.catalogLink}
                    >
                      View Catalog
                    </a>
                  ) : (
                    <span className={styles.detailValue}>No catalog available</span>
                  )}
                </div>
              </div>
              
              {lead.query_message && (
                <div className={styles.messageSection}>
                  <h4>Message</h4>
                  <div 
                    className={styles.messageContent}
                    dangerouslySetInnerHTML={{ __html: lead.query_message }} 
                  />
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
};
export default LeadRow;
