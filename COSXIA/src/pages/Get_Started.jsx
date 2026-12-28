import React from "react";
import { motion } from "framer-motion";
import {
  Mail,
  ArrowUpRight,
  Code2,
  Brain,
  ShieldCheck,
  Database,
  Globe,
} from "lucide-react";

const developers = [
  {
    name: "Sanchari Ray",
    role: "UI / UX & Frontend",
    contribution:
      "Designed and developed the NOVA frontend, user interface, responsive layouts, and interactive user experience.",
    email: "sanchariray71@gmail.com",
    icon: Code2,
  },
  {
    name: "Subhadeep Biswas",
    role: "Frontend Developer",
    contribution:
      "Worked on AI integration, backend architecture, vulnerability analysis, and system development.",
    email: "subhadeepbiswas205@gmail.com",
    icon: Brain,
  },
  {
    name: "Spedorio",
    role: "AI / Backend / Database",
    contribution:
      "Contributed to cybersecurity research, vulnerability analysis, security concepts, and project development.",
    email: "spedoriobusiness@gmail.com",
    icon: ShieldCheck,
  },
  {
    name: "Jeet Chakraborty",
    role: "Backend & Database",
    contribution:
      "Contributed to database design, backend development, data management, and system integration.",
    email: "jeetchakrabortyx9@gmail.com",
    icon: Database,
  },
  {
    name: "Abir Sanyal",
    role: "Research",
    contribution:
      "Contributed to web development, project implementation, testing, and overall application development.",
    email: "abirsanyal99@gmail.com",
    icon: Globe,
  },
];

const Get_Started = () => {
  return (
    <div className="min-h-screen w-full bg-white text-black font-nova">
      <div className="mx-auto grid max-w-[1440px] gap-16 px-6 py-24 sm:px-10 lg:grid-cols-[0.85fr_1.15fr] lg:px-16">
        {/* Sticky Left Panel */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="inline-flex items-center gap-2 rounded-full bg-black px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-white">
            <ShieldCheck size={13} />
            COSXIA Team
          </div>

          <h1 className="mt-8 text-5xl font-semibold leading-[0.95] tracking-[-0.05em] sm:text-6xl">
            Meet the
            <br />
            <span className="text-black/30">Developers.</span>
          </h1>

          <p className="mt-6 max-w-[400px] text-sm leading-7 text-black/55 sm:text-base">
            NOVA combines software engineering, artificial intelligence,
            cybersecurity, and research to help developers write safer code.
          </p>

          <div className="mt-10 border-t border-black/10 pt-6 text-[11px] uppercase tracking-[0.18em] text-black/40">
            Detect · Explain · Secure
          </div>
        </aside>

        {/* Scrollable Right Column */}
        <div className="space-y-5">
          {developers.map((dev, index) => {
            const Icon = dev.icon;
            return (
              <motion.article
                key={dev.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="rounded-3xl border border-black/10 bg-[#fafafa] p-7 transition-all hover:border-black/25 hover:bg-white hover:shadow-[0_18px_40px_rgba(0,0,0,0.05)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-white">
                      <Icon size={20} strokeWidth={1.7} />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold tracking-[-0.02em]">
                        {dev.name}
                      </h2>
                      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-black/45">
                        {dev.role}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-black/25">
                    0{index + 1}
                  </span>
                </div>

                <p className="mt-5 text-sm leading-6 text-black/60">
                  {dev.contribution}
                </p>

                <a
                  href={`mailto:${dev.email}`}
                  className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-black/60 transition-colors hover:text-black"
                >
                  <Mail size={13} />
                  {dev.email}
                  <ArrowUpRight size={13} />
                </a>
              </motion.article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Get_Started;