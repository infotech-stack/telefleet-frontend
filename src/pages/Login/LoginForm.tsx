import { useState, useRef, type FormEvent} from "react";
import { IoIosLock } from "react-icons/io";
import { FaUser } from "react-icons/fa";
import { RiLockPasswordFill } from "react-icons/ri";
import styles from "./LoginForm.module.css";
import AuthService from "../../services/authService";
import { useNavigate } from "react-router-dom";

const LoginForm = () => {
  // Manage form inputs, validation, loading state, and error display
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [validated, setValidated] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();

  // Update formData on input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Handle form submission; validate and call login service
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const form = formRef.current;
    setValidated(true);

    if (form && form.checkValidity() === false) {
      e.stopPropagation();
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await AuthService.login(formData.username, formData.password);
      navigate(`/${res.role}/dashboard`); //redirect to role based dashboard
    } catch (err: any) {
      console.error("Login failed", err);
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.loginContainer}>
        <div className={styles.leftPane}>
          <header className={styles.header}>
            <h2 className={styles.heading}>Welcome Back</h2>
            <p className={styles.subheading}>Please enter your credentials</p>
          </header>

          <form
            ref={formRef}
            noValidate
            className={`${styles.form} ${validated ? "was-validated" : ""}`}
            onSubmit={handleSubmit}
          >
            {error && <div className="alert alert-danger">{error}</div>}

            <div className={styles.inputGroup}>
              <div className={styles.inputWrapper}>
                <span className={styles.inputIconWrap}>
                  <FaUser className={styles.inputIcon} />
                </span>
                <input
                  type="text"
                  name="username"
                  placeholder="Username"
                  className={`${styles.inputField} form-control`}
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
                <div className="invalid-feedback">Username is required.</div>
              </div>

              <div className={styles.inputWrapper}>
                <span className={styles.inputIconWrap}>
                  <RiLockPasswordFill className={styles.inputIcon} />
                </span>
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  className={`${styles.inputField} form-control`}
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <div className="invalid-feedback">Password is required.</div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`${styles.loginButton} mt-5`}
            >
              {isSubmitting ? <span className={styles.spinner} /> : "LOGIN"}
            </button>
          </form>
        </div>

        <aside className={styles.rightPane}>
          <div className={styles.lockIcon}>
            <IoIosLock size={74} />
          </div>
          <h3 className={styles.rightPaneTitle}>Secure Login</h3>
          <p className={styles.rightPaneText}>Your security is our priority</p>
        </aside>
      </div>
    </div>
  );
};

export default LoginForm;
