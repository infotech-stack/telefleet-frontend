import { useEffect, useState } from "react";
import { FiPhone, FiMapPin, FiTag, FiCheckCircle, FiX, FiClock, FiEdit2, FiUser, FiInfo, FiPhoneCall, FiTrendingUp,  FiLoader, FiCircle, FiCheck, FiEdit } from "react-icons/fi";
import CustomModal from "../../components/Modal";
import styles from "./Custom.module.css";
import LookupService from "../../services/lookupService";
import { createCallLog } from "../../services/callLogService";
import type { Lead } from "../../types/leadTypes";
import type { LeadStatus } from "../../types/lutTypes";

interface LeadDetailsModalProps {
  lead?: Lead | null;   // ✅ accept full Lead type
  show: boolean;
  onHide: () => void;
  onSave: (
    statusName: string,
    notes: string,
    callDuration: string,
    outcomeName: string | null
  ) => void;
   leadStatuses: LeadStatus[];
}

const LeadDetailsModal = ({ lead, show, onHide, onSave }: LeadDetailsModalProps) => {
  const [selectedCallStatusId, setSelectedCallStatusId] = useState<number | null>(null);
  const [selectedOutcomeId, setSelectedOutcomeId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [callDuration, setCallDuration] = useState(""); // "HH:MM:SS"

  const [callStatuses, setCallStatuses] = useState<any[]>([]);
  const [leadOutcomes, setLeadOutcomes] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [statuses, outcomes] = await Promise.all([
          LookupService.getCallStatuses(),
          LookupService.getLeadOutcomes()
        ]);
        setCallStatuses(statuses || []);
        setLeadOutcomes(outcomes || []);
      } catch (err) {
        console.error("Failed to load LUT data:", err);
      }
    })();
  }, []);

  const resetForm = () => {
    setSelectedCallStatusId(null);
    setSelectedOutcomeId(null);
    setNotes("");
    setCallDuration("");
  };

  const handleClose = () => {
    resetForm();
    onHide();
  };

  if (!lead) return null;

  const leadId = (lead as any)?.lead_id ?? (lead as any)?.id ?? null;
  const telecallerId = Number(sessionStorage.getItem("id")) || null; // adjust if you store telecaller id differently



const handleSave = async () => {
  if (!leadId) {
    alert("Missing lead id.");
    return;
  }
  if (!telecallerId) {
    alert("Telecaller not identified (session).");
    return;
  }
  if (!selectedCallStatusId) {
    alert("Please select a call status.");
    return;
  }

  setIsSaving(true);

  const payload = {
    leadId,
    telecallerId,
    callStatusId: selectedCallStatusId,
    leadOutcomeId: selectedOutcomeId || null,
    callDuration: callDuration || null,
    notes: notes || null,
  };

  try {
   await createCallLog(payload);


    // call onSave with user-facing names (not ids)
    const statusName = (callStatuses.find(s => s.id === selectedCallStatusId) || {}).name || "";
    const outcomeName = (leadOutcomes.find(o => o.id === selectedOutcomeId) || {}).name || null;

    onSave(statusName, notes, callDuration, outcomeName);

    resetForm();
    onHide();
  } catch (err) {
    console.error("Error saving call log:", err);
    alert("Failed to save call log. See console for details.");
  } finally {
    setIsSaving(false);
  }
};


  return (
 
    <CustomModal show={show} onHide={handleClose} title="Update Lead Status" size="lg">
      <div className={styles.modalHeader}>
        <div className={styles.leadTitle}>
          <FiUser className={styles.titleIcon} />
          <h2>{lead.sender_name || "Unknown Lead"}</h2>
        </div>
        <p className={styles.leadSubtitle}>Update call details and status</p>
      </div>

      <div className={styles.modalContent}>
        {/* Lead Information Section */}
        <div className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <FiInfo className={styles.sectionIcon} />
            <h3 className={styles.sectionTitle}>Lead Information</h3>
          </div>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <div className={styles.infoIconContainer}>
                <FiPhone className={styles.infoIcon} />
              </div>
              <div className={styles.infoContent}>
                <p className={styles.infoLabel}>Phone</p>
                <p className={styles.infoValue}>{lead.sender_mobile || "Not provided"}</p>
              </div>
            </div>

            <div className={styles.infoItem}>
              <div className={styles.infoIconContainer}>
                <FiMapPin className={styles.infoIcon} />
              </div>
              <div className={styles.infoContent}>
                <p className={styles.infoLabel}>Address</p>
                <p className={styles.infoValue}>{lead.sender_address || "Not provided"}</p>
              </div>
            </div>

            <div className={styles.infoItem}>
              <div className={styles.infoIconContainer}>
                <FiTag className={styles.infoIcon} />
              </div>
              <div className={styles.infoContent}>
                <p className={styles.infoLabel}>Category</p>
                <p className={styles.infoValue}>{lead.query_mcat_name || "No category"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Call Status Section */}
        <div className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <FiPhoneCall className={styles.sectionIcon} />
            <h3 className={styles.sectionTitle}>Call Status</h3>
          </div>
          <div className={styles.statusOptions}>
            {callStatuses.map((s: any) => {
              const active = selectedCallStatusId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`${styles.statusOption} ${active ? styles.activeStatus : ""}`}
                  onClick={() => setSelectedCallStatusId(s.id)}
                  style={{
                    backgroundColor: active ? s.bgcolor || "#3B82F6" : "white",
                    color: active ? s.color || "white" : "#64748B",
                    border: active ? `1px solid ${s.color || "#3B82F6"}` : "1px solid #E2E8F0"
                  }}
                >
                  {active ? <FiCheckCircle className={styles.statusIcon} /> : <FiCircle className={styles.statusIcon} />}
                  <span>{s.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Call Details Section */}
        <div className={styles.callDetailsGrid}>
          <div className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <FiClock className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>Call Duration</h3>
            </div>
            <div className={styles.inputWithIcon}>
              <FiClock className={styles.inputIcon} />
              <input
                type="text"
                placeholder="HH:MM:SS"
                value={callDuration}
                onChange={(e) => setCallDuration(e.target.value)}
                className={styles.inputField}
              />
            </div>
          </div>

          <div className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <FiTrendingUp className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>Lead Outcome</h3>
            </div>
            <div className={styles.interestOptions}>
              {leadOutcomes.map((opt: any) => {
                const active = selectedOutcomeId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`${styles.interestBtn} ${active ? styles.activeInterest : ""}`}
                    onClick={() => setSelectedOutcomeId(opt.id)}
                  >
                    {active && <FiCheck className={styles.interestCheck} />}
                    {opt.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Notes Section */}
        <div className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <FiEdit className={styles.sectionIcon} />
            <h3 className={styles.sectionTitle}>Notes</h3>
          </div>
          <div className={styles.textareaContainer}>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter call notes, follow-up details, or other relevant information..."
              className={styles.notesTextarea}
              rows={4}
            />
            <FiEdit2 className={styles.textareaIcon} />
          </div>
        </div>
      </div>

      <div className={styles.modalActions}>
        <button onClick={handleClose} className={styles.cancelBtn} disabled={isSaving}>
          <FiX className={styles.btnIcon} />
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={!selectedCallStatusId || isSaving}
          className={styles.saveBtn}
        >
          {isSaving ? (
            <>
              <FiLoader className={`${styles.btnIcon} ${styles.spinning}`} />
              Saving...
            </>
          ) : (
            <>
              <FiCheck className={styles.btnIcon} />
              Save Changes
            </>
          )}
        </button>
      </div>
    </CustomModal>
  
  );
};

export default LeadDetailsModal;
