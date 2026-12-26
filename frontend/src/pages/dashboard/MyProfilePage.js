import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { updateProfile } from "../../store/slices/authSlice";
import { pushToast } from "../../store/slices/uiSlice";
import { authService } from "../../services/estoraApi";
import { extractApiError } from "../../services/apiClient";

export default function MyProfilePage() {
  useDocumentTitle("My Profile", "Manage your ESTORA personal details, search preferences, and security.");

  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const [form, setForm] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone: user?.phone || "",
    city: user?.profile?.city || "",
    preferred_listing_type: user?.profile?.preferred_listing_type || "any",
    preferred_min_budget: user?.profile?.preferred_min_budget || "",
    preferred_max_budget: user?.profile?.preferred_max_budget || "",
    preferred_bedrooms: user?.profile?.preferred_bedrooms ?? "",
    bio: user?.profile?.bio || "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [passForm, setPassForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [passSaving, setPassSaving] = useState(false);
  const [passError, setPassError] = useState("");

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== "" && v !== null && v !== undefined) {
          payload.append(k, v);
        }
      });
      if (avatarFile) {
        payload.append("avatar", avatarFile);
      }
      const res = await dispatch(updateProfile(payload));
      if (updateProfile.fulfilled.match(res)) {
        dispatch(
          pushToast({
            type: "success",
            title: "Profile updated",
            message: "Your personal details and preferences have been saved.",
          })
        );
      } else {
        dispatch(
          pushToast({
            type: "error",
            title: "Update failed",
            message: res.payload || "Could not update profile.",
          })
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassError("");
    setPassSaving(true);
    try {
      await authService.changePassword(passForm);
      setPassForm({ current_password: "", new_password: "", confirm_password: "" });
      dispatch(
        pushToast({
          type: "success",
          title: "Password updated",
          message: "Your password has been rotated.",
        })
      );
    } catch (err) {
      setPassError(extractApiError(err, "Unable to update password."));
    } finally {
      setPassSaving(false);
    }
  };

  return (
    <div>
      <div className="pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>My Profile &amp; Preferences</h1>
        <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
          Account: {user?.email} ({user?.role})
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <form onSubmit={handleProfileSubmit} className="estora-surface p-4 p-md-5">
            <h2 className="h4 mb-4">Identity &amp; Acquisition Preferences</h2>
            <div className="row g-3">
              <div className="col-sm-6">
                <label htmlFor="prof-first" className="estora-field-label">First Name</label>
                <input
                  id="prof-first"
                  value={form.first_name}
                  onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                  className="estora-input"
                />
              </div>
              <div className="col-sm-6">
                <label htmlFor="prof-last" className="estora-field-label">Last Name</label>
                <input
                  id="prof-last"
                  value={form.last_name}
                  onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                  className="estora-input"
                />
              </div>

              <div className="col-sm-6">
                <label htmlFor="prof-phone" className="estora-field-label">Phone</label>
                <input
                  id="prof-phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="estora-input"
                />
              </div>
              <div className="col-sm-6">
                <label htmlFor="prof-city" className="estora-field-label">Primary City</label>
                <input
                  id="prof-city"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="estora-input"
                />
              </div>

              <div className="col-sm-6">
                <label htmlFor="prof-listing-type" className="estora-field-label">Interest</label>
                <select
                  id="prof-listing-type"
                  value={form.preferred_listing_type}
                  onChange={(e) => setForm({ ...form, preferred_listing_type: e.target.value })}
                  className="estora-select"
                >
                  <option value="any">Buy or Lease</option>
                  <option value="sale">Acquisition (Sale)</option>
                  <option value="rent">Private Lease (Rent)</option>
                </select>
              </div>
              <div className="col-sm-6">
                <label htmlFor="prof-beds" className="estora-field-label">Minimum Bedrooms</label>
                <input
                  id="prof-beds"
                  type="number"
                  min="1"
                  max="12"
                  value={form.preferred_bedrooms}
                  onChange={(e) => setForm({ ...form, preferred_bedrooms: e.target.value })}
                  className="estora-input tabular-nums"
                />
              </div>

              <div className="col-sm-6">
                <label htmlFor="prof-min-budget" className="estora-field-label">Min Budget (₹)</label>
                <input
                  id="prof-min-budget"
                  type="number"
                  value={form.preferred_min_budget}
                  onChange={(e) => setForm({ ...form, preferred_min_budget: e.target.value })}
                  className="estora-input tabular-nums"
                />
              </div>
              <div className="col-sm-6">
                <label htmlFor="prof-max-budget" className="estora-field-label">Max Budget (₹)</label>
                <input
                  id="prof-max-budget"
                  type="number"
                  value={form.preferred_max_budget}
                  onChange={(e) => setForm({ ...form, preferred_max_budget: e.target.value })}
                  className="estora-input tabular-nums"
                />
              </div>

              <div className="col-12">
                <label htmlFor="prof-avatar" className="estora-field-label">Profile Portrait (JPG/PNG/WebP)</label>
                <input
                  id="prof-avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                  className="estora-input"
                />
              </div>

              <div className="col-12">
                <label htmlFor="prof-bio" className="estora-field-label">Architectural Notes</label>
                <textarea
                  id="prof-bio"
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Preferred architectural style, orientation, or timeline…"
                  className="estora-textarea"
                />
              </div>

              <div className="col-12 pt-2">
                <button type="submit" disabled={saving} className="estora-btn estora-btn-primary">
                  {saving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="col-lg-5">
          <form onSubmit={handlePasswordSubmit} className="estora-surface p-4 p-md-5">
            <h2 className="h4 mb-4">Change Password</h2>
            {passError && (
              <div className="p-3 mb-3" role="alert" style={{ backgroundColor: "var(--status-sold-bg)", color: "var(--status-sold-fg)", borderRadius: "var(--radius-xs)", fontSize: "0.88rem" }}>
                {passError}
              </div>
            )}
            <div className="d-flex flex-column gap-3">
              <div>
                <label htmlFor="curr-pass" className="estora-field-label">Current Password</label>
                <input
                  id="curr-pass"
                  type="password"
                  required
                  value={passForm.current_password}
                  onChange={(e) => setPassForm({ ...passForm, current_password: e.target.value })}
                  className="estora-input"
                />
              </div>
              <div>
                <label htmlFor="new-pass" className="estora-field-label">New Password</label>
                <input
                  id="new-pass"
                  type="password"
                  required
                  value={passForm.new_password}
                  onChange={(e) => setPassForm({ ...passForm, new_password: e.target.value })}
                  className="estora-input"
                />
              </div>
              <div>
                <label htmlFor="conf-pass" className="estora-field-label">Confirm New Password</label>
                <input
                  id="conf-pass"
                  type="password"
                  required
                  value={passForm.confirm_password}
                  onChange={(e) => setPassForm({ ...passForm, confirm_password: e.target.value })}
                  className="estora-input"
                />
              </div>
              <button type="submit" disabled={passSaving} className="estora-btn estora-btn-outline mt-2">
                {passSaving ? "Updating…" : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
