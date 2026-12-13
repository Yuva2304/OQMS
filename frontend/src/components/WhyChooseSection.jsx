import { Award, Clock, BarChart3, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

function WhyChooseSection() {
  const features = [
    {
      icon: Award,
      color: "#4f46e5",
      bg: "rgba(79, 70, 229, 0.1)",
      title: "Curated Quizzes",
      text: "Structured multi-choice assessments built for clarity and depth.",
    },
    {
      icon: Clock,
      color: "#0ea5e9",
      bg: "rgba(14, 165, 233, 0.1)",
      title: "Live Timed Mode",
      text: "Real-time countdown timers with automatic submission on timeout.",
    },
    {
      icon: BarChart3,
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.1)",
      title: "Instant Analytics",
      text: "Immediate scorecards, attempt history, and downloadable PDF reports.",
    },
    {
      icon: ShieldCheck,
      color: "#f59e0b",
      bg: "rgba(245, 158, 11, 0.1)",
      title: "Role-Based Access",
      text: "JWT-secured authentication separating student and admin workflows.",
    },
  ];

  return (
    <section className="py-5 bg-white border-top border-bottom">
      <div className="container py-4">
        <div className="text-center mb-5">
          <span className="qh-badge qh-badge-primary mb-2">Platform Features</span>
          <h2 className="fw-bold qh-heading">Everything you need for online assessments</h2>
          <p className="text-muted mx-auto" style={{ maxWidth: 560 }}>
            Designed for speed, reliability, and effortless quiz management.
          </p>
        </div>

        <div className="row g-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                className="col-md-6 col-lg-3"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="qh-card qh-card-hover p-4 h-100">
                  <div
                    className="rounded-3 d-inline-flex align-items-center justify-content-center mb-3"
                    style={{
                      width: 52,
                      height: 52,
                      backgroundColor: feature.bg,
                      color: feature.color,
                    }}
                  >
                    <Icon size={26} />
                  </div>
                  <h5 className="fw-bold mb-2">{feature.title}</h5>
                  <p className="text-muted small mb-0">{feature.text}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseSection;
