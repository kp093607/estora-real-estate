import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Send } from "lucide-react";
import { enquiryService } from "../../services/estoraApi";
import { extractApiError } from "../../services/apiClient";
import { pushToast } from "../../store/slices/uiSlice";

export default function EnquiryForm({
  propertyId = null,
  assignedAgentId = null,
  defaultType = "viewing",
  heading = "Arrange a Private Consultation",
  submitLabel = "Send Enquiry",
}) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    enquiry_type: defaultType,
    preferred_visit_date: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        full_name: prev.full_name || user.full_name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        property: propertyId || null,
        assigned_agent: assignedAgentId || null,
        preferred_visit_date: form.preferred_visit_date || null,
      };
      await enquiryService.create(payload);
      setSubmitted(true);
      setForm((prev) => ({ ...prev, message: "", preferred_visit_date: "" }));
      dispatch(
        pushToast({
          type: "success",
          title: "Enquiry received",
          message: "An ESTORA advisor will respond with viewing details.",
        })
      );
    } catch (err) {
      setError(extractApiError(err, "Unable to send enquiry. Please verify all fields."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="estora-surface p-4 p-md-5" noValidate>
      <h3 className="mb-3" style={{ fontSize: "1.6rem" }}>
        {heading}
      </h3>

      {submitted && (
        <div
          className="p-3 mb-4"
          role="status"
          aria-live="polite"
          style={{
            borderRadius: "var(--radius-xs)",
            backgroundColor: "var(--status-available-bg)",
            color: "var(--status-available-fg)",
            fontSize: "0.9rem",
          }}
        >
          Your enquiry has been logged. Track its live status anytime inside your ESTORA dashboard.
        </div>
      )}

      {error && (
        <div
          className="p-3 mb-4"
          role="alert"
          style={{
            borderRadius: "var(--radius-xs)",
            backgroundColor: "var(--status-sold-bg)",
            color: "var(--status-sold-fg)",
            fontSize: "0.9rem",
          }}
        >
          {error}
        </div>
      )}

      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="enq-full-name" className="estora-field-label">
            Full Name
          </label>
          <input
            id="enq-full-name"
            name="full_name"
            type="text"
            required
            autoComplete="name"
            value={form.full_name}
            onChange={handleChange}
            placeholder="Ananya Rao…"
            className="estora-input"
          />
        </div>

        <div className="col-md-6">
          <label htmlFor="enq-email" className="estora-field-label">
            Email Address
          </label>
          <input
            id="enq-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            spellCheck={false}
            value={form.email}
            onChange={handleChange}
            placeholder="name@domain.com…"
            className="estora-input"
          />
        </div>

        <div className="col-md-6">
          <label htmlFor="enq-phone" className="estora-field-label">
            Phone Number
          </label>
          <input
            id="enq-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 98400 00000…"
            className="estora-input"
          />
        </div>

        <div className="col-md-6">
          <label htmlFor="enq-type" className="estora-field-label">
            Consultation Focus
          </label>
          <select
            id="enq-type"
            name="enquiry_type"
            value={form.enquiry_type}
            onChange={handleChange}
            className="estora-select"
          >
            <option value="viewing">Private Viewing</option>
            <option value="pricing">Pricing & Floor Plans</option>
            <option value="agent_contact">Advisor Consultation</option>
            <option value="general">General Enquiry</option>
          </select>
        </div>

        <div className="col-12">
          <label htmlFor="enq-visit-date" className="estora-field-label">
            Preferred Visit Date (Optional)
          </label>
          <input
            id="enq-visit-date"
            name="preferred_visit_date"
            type="date"
            value={form.preferred_visit_date}
            onChange={handleChange}
            className="estora-input"
          />
        </div>

        <div className="col-12">
          <label htmlFor="enq-message" className="estora-field-label">
            Notes & Requirements
          </label>
          <textarea
            id="enq-message"
            name="message"
            rows={4}
            required
            value={form.message}
            onChange={handleChange}
            placeholder="Share your preferred timing, layout priorities, or portfolio goals…"
            className="estora-textarea"
          />
        </div>

        <div className="col-12 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="estora-btn estora-btn-primary w-100"
          >
            <Send size={15} aria-hidden="true" />
            {submitting ? "Submitting…" : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
