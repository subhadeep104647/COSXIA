import React from "react";
import { motion } from "framer-motion";
import { Mail, ArrowUpRight } from "lucide-react";
import Logo from "../components/header/Logo";

const developers = [
  {
    name: "Sanchari Ray",
    role: "",
    contribution:"",
    email: "sanchariray71@gmail.com",
    image: "/images/team/sanchari-ray.jpg",
  },
  {
    name: "Subhadeep Biswas",
    role: "UI / Frontend Developer / DataSet Analyser",
    contribution:
      "Built responsive UI components and frontend workflows while analyzing and structuring vulnerability datasets for model training and evaluation.",
    email: "subhadeepbiswas205@gmail.com",
    image: "/images/team/subhadeep-biswas.jpg",
  },
  {
    name: "Spedorio",
    role: "AI / Backend / Database",
    contribution:
      "Contributed to cybersecurity research, vulnerability analysis, security concepts, and project development.",
    email: "spedoriobusiness@gmail.com",
    image: "/images/team/spedorio.jpg",
  },
  {
    name: "Jeet Chakraborty",
    role: "",
    contribution:
      "",
    email: "jeetchakrabortyx9@gmail.com",
    image: "/images/team/jeet-chakraborty.jpg",
  },
  {
    name: "Abir Sanyal",
    role: "Research",
    contribution:
      "Contributed to web development, project implementation, testing, and overall application development.",
    email: "abirsanyal99@gmail.com",
    image: "/images/team/abir-sanyal.jpg",
  },
];

const getInitials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const Get_Started = () => {
  return (
    <div className="min-h-screen w-full overflow-hidden bg-white px-10 font-['Montserrat'] text-black">
      <div className="mt-5">
        <h2 className="font-nova text-[clamp(20px,3vw,35px)] font-semibold bg-gradient-to-r from-button via-purple-500 to-nav bg-clip-text text-transparent text-4xl">
          Team COSXIA
        </h2>
        <h3 className="font-nova text-lg font-medium">
          Meet the cosxia developer team
        </h3>
      </div>

      {/* Hero */}
      <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {developers.map((dev, index) => (
          <motion.article
            key={dev.name}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.06 }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/60 bg-white/60 p-7 text-black shadow-[inset_0_1px_0_0_rgba(255,255,255,0.8),0_12px_32px_rgba(0,0,0,0.08)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-black/15 hover:bg-white/75 hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_20px_48px_rgba(0,0,0,0.12)]"
          >
            <div>
              <div className="flex items-center gap-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-black/10 bg-white/80 shadow-sm">
                  {dev.image ? (
                    <img
                      src={dev.image}
                      alt={dev.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : null}
                  <span className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center font-mono text-xs font-semibold text-black/60">
                    {getInitials(dev.name)}
                  </span>
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-xl font-semibold tracking-[-0.02em] text-black">
                    {dev.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-black/60">
                    {dev.role}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-6 text-black/70">
                {dev.contribution}
              </p>
            </div>

            <a
              href={`mailto:${dev.email}`}
              className="mt-7 flex items-center gap-2.5 border-t border-black/10 pt-4 text-xs text-black/65 transition-colors hover:text-black"
            >
              <Mail size={14} className="shrink-0 text-black" />
              <span className="flex-1 truncate font-mono">{dev.email}</span>
              <ArrowUpRight size={14} className="shrink-0" />
            </a>
          </motion.article>
        ))}
      </div>
    </div>
  );
};

export default Get_Started;