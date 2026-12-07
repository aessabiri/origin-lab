import React, { useEffect } from 'react';
import { X, Scale, Dna, Bone, Cpu, ShieldCheck } from 'lucide-react';
import { useStore } from '../store.js';

const CREDIT_SECTIONS = [
  {
    title: 'Macromolecular & Protein Structures',
    Icon: Dna,
    accent: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10',
    items: [
      {
        name: 'AlphaFold Protein Structure Database (EMBL-EBI / Google DeepMind)',
        license: 'CC-BY-4.0',
        detail:
          'Verified DB entries AF-P68871-F1 (Hemoglobin β / HBB), AF-P68133-F1 (Actin), AF-P25705-F1 (ATP Synthase), AF-P02452-F1 (Collagen I), and AF-Q15858-F1 (NaV1.7 / SCN9A). Citations: Jumper et al., Nature 596 (2021); Varadi et al., Nucleic Acids Research (2024).',
      },
      {
        name: 'RCSB Protein Data Bank (Cryo-EM Structures)',
        license: 'CC0 1.0',
        detail:
          'Public-domain Cryo-EM structural meshes for the 80S Ribosome, F1Fo ATP Synthase, NaV Sodium Channel, and Nuclear Pore Complex.',
      },
      {
        name: 'NIH/NLM PubChem 3D Conformers, NIST ASD & Chemistry WebBook (SRD 69)',
        license: 'CC0 / Public Domain',
        detail:
          '18 MMFF94s quantum-minimized 3D molecular conformers (including full 24-atom α-D-Glucose CID 5793 & AMP CID 6083), authentic NIST 380–750 nm optical emission spectra, and NIST WebBook FTIR vibrational bands (4000–500 cm⁻¹) & ΔHvap / pKa tables.',
      },
      {
        name: 'NASA 3D Resources (OSIRIS-REx Asteroid 101955 Bennu)',
        license: 'Public Domain',
        detail:
          'Laser-altimetry 3D shape model of near-Earth asteroid 101955 Bennu (1999 RQ36) used in Solar System & Hadean Earth bombardment scenes.',
      },
    ],
  },
  {
    title: 'Clinical 3D Osteology & Organ Systems',
    Icon: Bone,
    accent: 'text-rose-300 border-rose-500/30 bg-rose-500/10',
    items: [
      {
        name: 'NIH HuBMAP Human Reference Atlas (HRA v1.2–v1.4 Clinical 3D Organs)',
        license: 'CC-BY 4.0',
        detail:
          'Draco-compressed Clinical 3D Reference Organs: Heart (v1.3, 4 valves & papillary muscles), Lungs (v1.2, 67 bronchopulmonary segments), Liver (v1.2, lobes & impressions), Allen Human Brain (v1.4, 283 neuroanatomical regions), and Left/Right Kidneys & Vasculature (v1.2).',
      },
      {
        name: 'LUMC AnatomyTOOL (Human Skeletal CT Dataset)',
        license: 'CC-BY-SA 4.0',
        detail:
          'Leiden University Medical Center clinical osteology mesh (lumc_skeleton.glb) rendered through Origin Lab’s custom Three.js WebGL engine.',
      },
      {
        name: 'BodyParts3D (DBCLS) & Z-Anatomy Open Source Atlas',
        license: 'CC-BY-SA 4.0 / 2.1 JP',
        detail:
          'Cardiovascular, nervous, visceral, lymphatic, and articular meshes derived from BodyParts3D (Database Center for Life Science) and Z-Anatomy (Gauthier Kervyn).',
      },
      {
        name: 'University of Washington (Brainder) & University of Dundee (CAHID)',
        license: 'CC-BY 4.0 / CC-BY-SA',
        detail:
          'Cortical white-matter reconstructions (Brainder) and Cranial Nerves & Foramina (CAHID). Anatomical text definitions adapted from Wikipedia (CC-BY-SA 3.0).',
      },
    ],
  },
  {
    title: 'Core Open-Source Web & Graphics Engine',
    Icon: Cpu,
    accent: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10',
    items: [
      {
        name: 'React 18, Three.js, Vite, Zustand, Tailwind CSS & Vitest',
        license: 'MIT',
        detail:
          'Zero-bloat raw Three.js + GLSL shader architecture with Draco 3D mesh decoding (Apache-2.0) and Lucide icons (ISC).',
      },
    ],
  },
];

const CreditsModal = () => {
  const isOpen = useStore((s) => s.isCreditsModalOpen);
  const setIsOpen = useStore((s) => s.setIsCreditsModalOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4 font-mono"
      onClick={() => setIsOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Scientific Credits and Open Licenses"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl bg-[#050914] border border-cyan-500/35 shadow-[0_0_60px_rgba(34,211,238,0.2)] p-6 space-y-5 custom-scrollbar"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-400">
              <Scale className="w-3.5 h-3.5" />
              <span>ORIGIN LAB // SCIENTIFIC ATTRIBUTION & IP LEDGER</span>
            </div>
            <h2 className="text-xl font-display font-black text-white tracking-wide mt-1">
              Scientific Credits & Open-Source Licenses
            </h2>
            <p className="text-[11px] font-sans text-slate-400 mt-0.5">
              Origin Lab stands on open science. All macromolecular, clinical osteology, and engine attributions are documented below and in <code className="text-cyan-300">CREDITS.md</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Close Scientific Credits"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {CREDIT_SECTIONS.map(({ title, Icon, accent, items }) => (
            <section
              key={title}
              className="rounded-2xl bg-[#080e1c] border border-white/10 p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <span className={`p-1.5 rounded-lg border ${accent}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">{title}</h3>
              </div>
              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-xl bg-[#050914] border border-white/[0.06] p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-100">{item.name}</span>
                      <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200">
                        {item.license}
                      </span>
                    </div>
                    <p className="text-[11px] font-sans text-slate-400 leading-relaxed mt-1">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="rounded-2xl bg-emerald-950/25 border border-emerald-400/30 p-3.5 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
          <p className="text-[11px] font-sans text-emerald-100/90 leading-relaxed">
            <strong className="font-mono text-emerald-200 uppercase text-[10px] tracking-wider">
              Commercial-Clean Runtime IP Audit:
            </strong>{' '}
            All AlphaFold DB &amp; NIH HuBMAP HRA clinical kidney models are <code>CC-BY-4.0</code>, PubChem 3D / NIST ASD / NASA Bennu assets are <code>CC0 / Public Domain</code>, and upstream <code>CC-BY-NC</code> kidney nodes (<code>Kidney.l</code>, <code>Kidney.r</code>) are excluded at runtime — <strong>0 runtime CC-BY-NC meshes</strong>. See <code>CREDITS.md</code>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreditsModal;
