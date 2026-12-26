import useDocumentTitle from "../../hooks/useDocumentTitle";
import EnquiryForm from "../../components/forms/EnquiryForm";
import { MapPin, Phone, Mail } from "lucide-react";

const OFFICES = [
  { city: "Chennai Flagship", address: "14 Boat Club Avenue, R.A. Puram, Chennai 600028", phone: "+91 44 4812 9000" },
  { city: "Mumbai Studio", address: "Level 18, Worli Sea Face, Mumbai 400018", phone: "+91 22 4901 3400" },
  { city: "Bangalore Atelier", address: "21 Sankey Tank Crescent, Sadashivanagar, Bengaluru 560080", phone: "+91 80 4112 7600" },
  { city: "Dubai Advisory", address: "Index Tower Studio 14, DIFC, Dubai", phone: "+971 4 388 9200" },
];

export default function ContactPage() {
  useDocumentTitle("Contact", "Arrange a private viewing or speak with ESTORA regional property advisors.");

  return (
    <div style={{ paddingTop: "calc(var(--nav-height) + 3rem)", paddingBottom: "5rem" }}>
      <div className="estora-container">
        <div className="row g-5">
          <div className="col-lg-5">
            <h1 className="mb-3" style={{ fontSize: "clamp(2.4rem, 4.4vw, 3.6rem)" }}>
              Private Advisory &amp; Site Viewings
            </h1>
            <p className="mb-4" style={{ fontSize: "1.02rem" }}>
              Reach our regional principals directly for private walkthroughs, schematic floor plans,
              or portfolio disposition consultations.
            </p>

            <div className="d-flex flex-column gap-3 mb-4">
              {OFFICES.map((office) => (
                <div key={office.city} className="estora-surface p-3">
                  <div className="fw-medium mb-1 d-flex align-items-center gap-2">
                    <MapPin size={15} style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
                    {office.city}
                  </div>
                  <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                    {office.address}
                  </div>
                  <div className="mt-1 tabular-nums d-flex align-items-center gap-2" style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                    <Phone size={13} aria-hidden="true" />
                    {office.phone}
                  </div>
                </div>
              ))}
            </div>

            <div className="d-flex align-items-center gap-2" style={{ fontSize: "0.94rem" }}>
              <Mail size={16} aria-hidden="true" />
              <a href="mailto:atelier@estora.in">atelier@estora.in</a>
            </div>
          </div>

          <div className="col-lg-7">
            <EnquiryForm defaultType="general" heading="Send an Advisory Message" />
          </div>
        </div>
      </div>
    </div>
  );
}
