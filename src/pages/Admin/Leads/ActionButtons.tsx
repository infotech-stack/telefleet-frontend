import { FiUpload, FiPlus, FiShuffle } from "react-icons/fi";
import styles from "./Leads.module.css";
import { useRef, useState } from "react";


type Props = {
  onUpload: (file: File) => void;
  onAddLead: () => void;
};

const ActionButtons = ({ onAddLead }: Props) => {
  const [message] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file input change and upload immediately
  // const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
  //   if (event.target.files && event.target.files[0]) {
  //     const selectedFile = event.target.files[0]; // ✅ pick first file
  //     onUpload(selectedFile);

  //     try {
  //       const res = await uploadLeads(selectedFile);
  //       alert(res.message || "Leads uploaded successfully!");
  //       setMessage(res.message || "Upload successful");

  //       // reset file input
  //       if (fileInputRef.current) fileInputRef.current.value = "";
  //     } catch (err: any) {
  //       alert(err.response?.data?.error || "Upload failed");
  //       setMessage("Upload failed");
  //     }
  //   }
  // };

  // Trigger file select dialog
  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // Handle auto assign
  // const handleAutoAssign = async () => {
  //   try {
  //     const res = await autoAssignLeads();
  //     alert(res.message || "Leads auto-assigned successfully!");
  //     setMessage(res.message || "Auto-assign successful");
  //   } catch (err: any) {
  //     alert(err.response?.data?.error || "Auto-assign failed");
  //     setMessage("Auto-assign failed");
  //   }
  // };

  return (
    <div className={styles.actionButtons}>
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        // onChange={handleFileChange}
        accept=".csv,.xlsx"
      />

      <button
        onClick={triggerFileSelect}
        className={`${styles.button} ${styles.uploadButton}`}
      >
        <FiUpload className={styles.icon} />
        Upload File
      </button>

      <button
        onClick={onAddLead}
        className={`${styles.button} ${styles.addButton}`}
      >
        <FiPlus className={styles.icon} />
        Add Lead
      </button>

      <button
        // onClick={handleAutoAssign}
        className={`${styles.button} ${styles.autoAssignButton}`}
      >
        <FiShuffle className={styles.icon} />
        Auto Assign
      </button>

      {message && <p>{message}</p>}
    </div>
  );
};

export default ActionButtons;
