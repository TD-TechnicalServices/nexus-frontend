export const TECHNOLOGY_FOCUS_CONTENT = [
  {
    id: "QCO",
    code: "QCO",
    title: "Quantum Computing",
    summary: "Hardware, control, and software stacks that underpin quantum computation.",
    groups: [
      {
        id: "QCOHW",
        code: "QCOHW",
        label: "Hardware (QCOHW)",
        description: "Core hardware layers for quantum processors.",
        items: [
          {
            id: "QCOHWQPL",
            code: "QCOHWQPL",
            label: "Quantum Plane (QCOHWQPL)",
            details: ["Gates", "Connectivity", "Modules", "Interconnects"],
          },
          {
            id: "QCOHWCOP",
            code: "QCOHWCOP",
            label: "Control Plane (QCOHWCOP)",
            details: ["DAC Processor", "Integration", "Heat Mgmt"],
          },
        ],
      },
      {
        id: "QCOSW",
        code: "QCOSW",
        label: "Software (QCOSW)",
        description: "Software abstractions and orchestration layers.",
        items: [
          { id: "QCOSWCLO", code: "QCOSWCLO", label: "Control Logic (QCOSWCLO)" },
          { id: "QCOSWQCO", code: "QCOSWQCO", label: "Quantum Control (QCOSWQCO)" },
          { id: "QCOSWDEC", code: "QCOSWDEC", label: "Decoder (QCOSWDEC)" },
        ],
      },
      {
        id: "QCOARC",
        code: "QCOARC",
        label: "Architecture (QCOARC)",
        description: "Architectural blueprints and tooling.",
        items: [
          { id: "QCOARCMSF", code: "QCOARCMSF", label: "MSF (QCOARCMSF)" },
          { id: "QCOARCQRA", code: "QCOARCQRA", label: "QRAM Loader (QCOARCQRA)" },
          { id: "QCOARCQEC", code: "QCOARCQEC", label: "QECC (QCOARCQEC)" },
        ],
      },
      {
        id: "QCOFRA",
        code: "QCOFRA",
        label: "Framework",
        description: "Frameworks that enable quantum application development.",
        items: [
          { id: "QCOFRALAN", code: "QCOFRALAN", label: "Language (QCOFRALAN)" },
          { id: "QCOFRACOM", code: "QCOFRACOM", label: "Compiler (QCOFRACOM)" },
          { id: "QCOFRARUN", code: "QCOFRARUN", label: "Runtime (QCOFRARUN)" },
        ],
      },
      {
        id: "QCOPLA",
        code: "QCOPLA",
        label: "Platforms",
        description: "Deployment paradigms for quantum platforms.",
        items: [
          { id: "QCOFTQ", code: "QCOFTQ", label: "FTQC (QCOFTQ)" },
          { id: "QCONIS", code: "QCONIS", label: "NISQ (QCONIS)" },
          { id: "QCOFQQ", code: "QCOFQQ", label: "FQQC (QCOFQQ)" },
        ],
      },
    ],
  },
  {
    id: "QVC",
    code: "QVC",
    title: "Quantum Value Chain",
    summary: "Upstream suppliers and advanced manufacturing enablers for quantum hardware.",
    groups: [
      { id: "QVCCRY", code: "QVCCRY", label: "Cryogenics (QVCCRY)", items: [] },
      { id: "QVCANA", code: "QVCANA", label: "Advanced Nanofab (QVCANA)", items: [] },
      { id: "QVCAMI", code: "QVCAMI", label: "Advanced Microfab (QVCAMI)", items: [] },
      {
        id: "QVCPHO",
        code: "QVCPHO",
        label: "Photonics (QVCPHO)",
        items: [
          { id: "QVCBOP", code: "QVCBOP", label: "Bulk Optics (QVCBOP)" },
          { id: "QVCSOI", code: "QVCSOI", label: "Silicon on Insulator (QVCSOI)" },
          { id: "QVCSIN", code: "QVCSIN", label: "Silicon Nitride (QVCSIN)" },
          { id: "QVCLNI", code: "QVCLNI", label: "Lithium Niobate (QVCLNI)" },
        ],
      },
      { id: "QVCWIR", code: "QVCWIR", label: "Wires (QVCWIR)", items: [] },
    ],
  },
  {
    id: "QSY",
    code: "QSY",
    title: "Quantum Systems",
    summary: "Platforms and modalities that implement quantum processing units.",
    groups: [
      {
        id: "QSYSCI",
        code: "QSYSCI",
        label: "Superconducting Circuits (QSYSCI)",
        items: [
          { id: "QSYSCITFRE", code: "QSYSCITFRE", label: "Tunable Frequency (QSYSCITFRE)" },
          { id: "QSYSCIFFR", code: "QSYSCIFFR", label: "Fixed Frequency (QSYSCIFFR)" },
          { id: "QSYSCIPAR", code: "QSYSCIPAR", label: "Parametric (QSYSCIPAR)" },
        ],
      },
      {
        id: "QSYTIO",
        code: "QSYTIO",
        label: "Trapped Ions (QSYTIO)",
        items: [
          { id: "QSYTIOHLA", code: "QSYTIOHLA", label: "Hyperfine & Lasers (QSYTIOHLA)" },
          { id: "QSYTIOOLA", code: "QSYTIOOLA", label: "Optical & Lasers (QSYTIOOLA)" },
          { id: "QSYTIOHNF", code: "QSYTIOHNF", label: "Hyperfine & NF Micro (QSYTIOHNF)" },
          { id: "QSYTIOGFM", code: "QSYTIOGFM", label: "Hyperfine & GF Micro (QSYTIOGFM)" },
        ],
      },
      { id: "QSYANN", code: "QSYANN", label: "Annealing (QSYANN)", items: [] },
      { id: "QSYSSP", code: "QSYSSP", label: "Silicon Spin (QSYSSP)", items: [] },
      { id: "QSYNAT", code: "QSYNAT", label: "Neutral Atom (QSYNAT)", items: [] },
      { id: "QSYPHO", code: "QSYPHO", label: "Photonic (QSYPHO)", items: [] },
      {
        id: "QSYCCE",
        code: "QSYCCE",
        label: "Color Centers (QSYCCE)",
        items: [
          { id: "QSYCCENVD", code: "QSYCCENVD", label: "NV Diamonds (QSYCCENVD)" },
        ],
      },
      { id: "QSYAVA", code: "QSYAVA", label: "Atomic Vapors (QSYAVA)", items: [] },
    ],
  },
  {
    id: "QAL",
    code: "QAL",
    title: "Quantum Algorithms",
    summary: "Algorithmic techniques for optimisation, simulation, and analytics.",
    groups: [
      {
        id: "QALALG",
        code: "QALALG",
        label: "Algebraic (QALALG)",
        items: [
          { id: "QALALGQFT", code: "QALALGQFT", label: "QFT (QALALGQFT)" },
        ],
      },
      {
        id: "QALSIM",
        code: "QALSIM",
        label: "Simulation (QALSIM)",
        items: [
          { id: "QALSIMHSI", code: "QALSIMHSI", label: "Hamiltonian Simulation (QALSIMHSI)" },
          { id: "QALSIMVQE", code: "QALSIMVQE", label: "VQE (QALSIMVQE)" },
          { id: "QALSIMVQS", code: "QALSIMVQS", label: "VQS (QALSIMVQS)" },
          { id: "QALSIMAQS", code: "QALSIMAQS", label: "Analogue Quantum Simulation (QALSIMAQS)" },
        ],
      },
      {
        id: "QALLAL",
        code: "QALLAL",
        label: "Linear Algebra (QALLAL)",
        items: [
          { id: "QALLALLSY", code: "QALLALLSY", label: "Linear Systems (QALLALLSY)" },
          { id: "QALLALPDE", code: "QALLALPDE", label: "PDE (QALLALPDE)" },
          { id: "QALLALQNN", code: "QALLALQNN", label: "QNN (QALLALQNN)" },
          { id: "QALLALQCB", code: "QALLALQCB", label: "QCBN (QALLALQCB)" },
          { id: "QALLALQNL", code: "QALLALQNL", label: "QNLP (QALLALQNL)" },
        ],
      },
      {
        id: "QALOPT",
        code: "QALOPT",
        label: "Optimisation (QALOPT)",
        items: [
          { id: "QALOPTAAM", code: "QALOPTAAM", label: "Amplitude Amplification (QALOPTAAM)" },
          { id: "QALOPTQAO", code: "QALOPTQAO", label: "QAOA (QALOPTQAO)" },
          { id: "QALOPTQWA", code: "QALOPTQWA", label: "Quantum Walks (QALOPTQWA)" },
          { id: "QALOPTQAN", code: "QALOPTQAN", label: "Quantum Annealing (QALOPTQAN)" },
          { id: "QALOPTQIN", code: "QALOPTQIN", label: "Quantum Inspired (QALOPTQIN)" },
        ],
      },
    ],
  },
  {
    id: "QNE",
    code: "QNE",
    title: "Quantum Communication",
    summary: "Devices, networks, and protocols for distributing quantum information.",
    groups: [
      {
        id: "QNEDEV",
        code: "QNEDEV",
        label: "Device (QNEDEV)",
        items: [
          {
            id: "QNEDEVNOD",
            code: "QNEDEVNOD",
            label: "Nodes (QNEDEVNOD)",
            details: ["Quantum memory", "Entanglement sources", "Prepare & measure"],
          },
          {
            id: "QNEDEVPAC",
            code: "QNEDEVPAC",
            label: "Package (QNEDEVPAC)",
            details: ["Space Qualified", "Low SWaP"],
          },
          {
            id: "QNEDEVCHA",
            code: "QNEDEVCHA",
            label: "Channel (QNEDEVCHA)",
            details: ["Fibre", "Free Space"],
          },
        ],
      },
      {
        id: "QNENET",
        code: "QNENET",
        label: "Networks (QNENET)",
        items: [
          {
            id: "QNENETTLA",
            code: "QNENETTLA",
            label: "Transport Layer (QNENETTLA)",
            details: ["Key Management", "Qubit Transfer"],
          },
          {
            id: "QNENETNLA",
            code: "QNENETNLA",
            label: "Network Layer (QNENETNLA)",
            details: ["Trusted Nodes", "Quantum Repeaters"],
          },
          {
            id: "QNENETLLA",
            code: "QNENETLLA",
            label: "Link Layer (QNENETLLA)",
            details: ["P&M QKD", "Entanglement"],
          },
        ],
      },
      { id: "QNEPRO", code: "QNEPRO", label: "Protocols (QNEPRO)", items: [] },
      { id: "QNEQIA", code: "QNEQIA", label: "QIA (QNEQIA)", items: [] },
      { id: "QNEPVE", code: "QNEPVE", label: "Position Verification (QNEPVE)", items: [] },
      { id: "QNEOTP", code: "QNEOTP", label: "One-Time Programs (QNEOTP)", items: [] },
      { id: "QNEBQC", code: "QNEBQC", label: "Blind QC Cloud (QNEBQC)", items: [] },
      { id: "QNESCS", code: "QNESCS", label: "Secure Clock Sync (QNESCS)", items: [] },
      { id: "QNELEL", code: "QNELEL", label: "Leader Election (QNELEL)", items: [] },
      { id: "QNEDFT", code: "QNEDFT", label: "Distributed FTQC (QNEDFT)", items: [] },
    ],
  },
  {
    id: "QSE",
    code: "QSE",
    title: "Quantum Sensing",
    summary: "Platforms and signal chains for quantum-enhanced sensing.",
    groups: [
      {
        id: "QSEQPR",
        code: "QSEQPR",
        label: "Q Probe (QSEQPR)",
        items: [
          { id: "QSEQPRDPR", code: "QSEQPRDPR", label: "Diamond Probe (QSEQPRDPR)" },
          { id: "QSEQPRSTC", code: "QSEQPRSTC", label: "SPAD & TCSPC (QSEQPRSTC)" },
          { id: "QSEQPRQIL", code: "QSEQPRQIL", label: "Q Illumination (QSEQPRQIL)" },
          { id: "QSEQPRVCE", code: "QSEQPRVCE", label: "Vapour Cell (QSEQPRVCE)" },
          { id: "QSEQPRICE", code: "QSEQPRICE", label: "Ion Cell (QSEQPRICE)" },
          { id: "QSEQPRCAC", code: "QSEQPRCAC", label: "Cold Atom Cell (QSEQPRCAC)" },
          { id: "QSEQPRAIN", code: "QSEQPRAIN", label: "Atom Interferometer (QSEQPRAIN)" },
          { id: "QSEQPRFIN", code: "QSEQPRFIN", label: "Further Innovation (QSEQPRFIN)" },
        ],
      },
      {
        id: "QSESPR",
        code: "QSESPR",
        label: "Signal Processing (QSESPR)",
        items: [
          { id: "QSESPRUIN", code: "QSESPRUIN", label: "User Interface (QSESPRUIN)" },
          { id: "QSESPRCIM", code: "QSESPRCIM", label: "Computational Imaging (QSESPRCIM)" },
          { id: "QSESPRSEX", code: "QSESPRSEX", label: "Signal Extraction (QSESPRSEX)" },
          { id: "QSESPRASE", code: "QSESPRASE", label: "Automatic Setup (QSESPRASE)" },
        ],
      },
      {
        id: "QSEDMO",
        code: "QSEDMO",
        label: "Device Modality (QSEDMO)",
        items: [
          { id: "QSEDMOMFI", code: "QSEDMOMFI", label: "Magnetic Field (QSEDMOMFI)" },
          { id: "QSEDMOFIM", code: "QSEDMOFIM", label: "Fluorescence Imaging (QSEDMOFIM)" },
          { id: "QSEDMOIIM", code: "QSEDMOIIM", label: "IR Imaging (QSEDMOIIM)" },
          { id: "QSEDMOGTS", code: "QSEDMOGTS", label: "GHz/THz Sensing (QSEDMOGTS)" },
          { id: "QSEDMOQLI", code: "QSEDMOQLI", label: "Quantum Lidar (QSEDMOQLI)" },
          { id: "QSEDMOQER", code: "QSEDMOQER", label: "Quantum Enhanced Radar (QSEDMOQER)" },
          { id: "QSEDMOTIM", code: "QSEDMOTIM", label: "Time (QSEDMOTIM)" },
          { id: "QSEDMOISE", code: "QSEDMOISE", label: "Inertial Sensing (QSEDMOISE)" },
          { id: "QSEDMOGRA", code: "QSEDMOGRA", label: "Gravity (QSEDMOGRA)" },
          { id: "QSEDMOGGR", code: "QSEDMOGGR", label: "Gravity Gradients (QSEDMOGGR)" },
          { id: "QSEDMOQIN", code: "QSEDMOQIN", label: "Quantum Inspired (QSEDMOQIN)" },
        ],
      },
    ],
  },
  {
    id: "QSA",
    code: "QSA",
    title: "Quantum Cryptography",
    summary: "Security primitives, protocols, and devices for the quantum era.",
    groups: [
      { id: "QSAQKD", code: "QSAQKD", label: "Quantum Key Distribution (QSAQKD)", items: [] },
      {
        id: "QSAMQC",
        code: "QSAMQC",
        label: "Mistrustful Quantum Cryptography (QSAMQC)",
        items: [
          { id: "QSAMQCQCF", code: "QSAMQCQCF", label: "Quantum Coin Flipping (QSAMQCQCF)" },
          { id: "QSAMQCQCO", code: "QSAMQCQCO", label: "Quantum Commitment (QSAMQCQCO)" },
        ],
      },
      { id: "QSABSS", code: "QSABSS", label: "Bounded & Noisy Quantum Storage Model (QSABSS)", items: [] },
      { id: "QSAPBQ", code: "QSAPBQ", label: "Position-Based Quantum Cryptography (QSAPBQ)", items: [] },
      { id: "QSADQC", code: "QSADQC", label: "Device-Independent Quantum Cryptography (QSADQC)", items: [] },
      { id: "QSAPQC", code: "QSAPQC", label: "PQC (QSAPQC)", items: [] },
      { id: "QSAQRN", code: "QSAQRN", label: "QRNG (QSAQRN)", items: [] },
      { id: "QSAY2Q", code: "QSAY2Q", label: "Y2Q (QSAY2Q)", items: [] },
    ],
  },
  {
    id: "QEC",
    code: "QEC",
    title: "Quantum Ecosystem",
    summary: "Stakeholders and assets that make up the broader quantum ecosystem.",
    groups: [
      { id: "QECQVE", code: "QECQVE", label: "Vendor (QECQVE)", items: [] },
      { id: "QECINV", code: "QECINV", label: "Investor (QECINV)", items: [] },
      { id: "QECUSE", code: "QECUSE", label: "User (QECUSE)", items: [] },
      { id: "QECCOU", code: "QECCOU", label: "Country (QECCOU)", items: [] },
      { id: "QECIND", code: "QECIND", label: "Industry (QECIND)", items: [] },
      { id: "QECUCA", code: "QECUCA", label: "Use Case (QECUCA)", items: [] },
      { id: "QECPAT", code: "QECPAT", label: "Patents (QECPAT)", items: [] },
    ],
  },
];

export const TECHNOLOGY_FOCUS_LOOKUP = TECHNOLOGY_FOCUS_CONTENT.reduce((acc, category) => {
  acc[category.id] = category;
  return acc;
}, {});

export const TECHNOLOGY_GROUP_LOOKUP = TECHNOLOGY_FOCUS_CONTENT.reduce((acc, category) => {
  category.groups.forEach((group) => {
    acc[category.id + ":" + group.id] = {
      ...group,
      categoryId: category.id,
      categoryTitle: category.title,
    };
  });
  return acc;
}, {});

export const TECHNOLOGY_ITEM_LOOKUP = TECHNOLOGY_FOCUS_CONTENT.reduce((acc, category) => {
  category.groups.forEach((group) => {
    (group.items || []).forEach((item) => {
      acc[item.id] = {
        ...item,
        groupId: group.id,
        groupLabel: group.label,
        categoryId: category.id,
        categoryTitle: category.title,
      };
    });
  });
  return acc;
}, {});
