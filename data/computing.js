/* =====================================================================
   computing.js — the text for computing.html.

   This is a JavaScript file laid out like JSON: keep the "quotes", and put
   a comma between items. (Unlike strict JSON, comments like this one and a
   trailing comma after the last item are allowed.) See README.md for every
   field.
   ===================================================================== */
window.PAGE = {
  "title": "Computing",
  "kicker": "Sector 04 · Engineering",
  "intro": "Making research software run faster, scale further, and use the hardware it's given.",
  "image": "rotate",
  "sections": [
    {
      "id": "role",
      "label": "Performance Tuning Analyst",
      "type": "text",
      "paragraphs": [
        "Since May 2024 I’ve been a Performance Tuning Analyst at Princeton University, where I work with researchers to profile their codes, find the bottlenecks, and make them faster on our clusters.",
        "Typical work: profiling CPU and GPU codes, improving parallel scaling, porting to accelerators, and teaching good performance habits.",
        "The rest of this page is a placeholder for now — I’ll add more content soon."
      ]
    },
    {
      "id": "at-a-glance",
      "label": "At a Glance",
      "type": "stats",
      "intro": "Placeholder readouts — swap in real numbers.",
      "items": [
        {
          "label": "Codes tuned",
          "value": "00+",
          "note": "Research groups helped"
        },
        {
          "label": "Typical speedup",
          "value": "0×–0×"
        },
        {
          "label": "Core-hours saved",
          "value": "0.0 M",
          "note": "Per year, estimated"
        },
        {
          "label": "Workshops taught",
          "value": "00"
        }
      ]
    },
    {
      "id": "what-i-do",
      "label": "What I Do",
      "type": "cards",
      "items": [
        {
          "meta": "Diagnose",
          "title": "Profiling & analysis",
          "text": "Placeholder: find where time and memory actually go, on CPUs and GPUs."
        },
        {
          "meta": "Scale",
          "title": "Parallel scaling",
          "text": "Placeholder: MPI and threading fixes so codes use more of the machine efficiently."
        },
        {
          "meta": "Accelerate",
          "title": "GPU porting",
          "text": "Placeholder: moving hot loops to accelerators and keeping them fed."
        },
        {
          "meta": "Teach",
          "title": "Consulting & training",
          "text": "Workshops and user groups for Princeton researchers, from introductory MPI to colormaps for figures."
        }
      ]
    },
    {
      "id": "systems",
      "label": "Systems",
      "type": "cards",
      "intro": "The machines I work on. Placeholder — one card per cluster.",
      "items": [
        {
          "meta": "CPU cluster",
          "title": "Cluster name",
          "text": "Placeholder: nodes, cores per node, interconnect.",
          "tags": [
            "Slurm",
            "InfiniBand"
          ]
        },
        {
          "meta": "GPU cluster",
          "title": "Cluster name",
          "text": "Placeholder: GPU model and count.",
          "tags": [
            "CUDA",
            "NVLink"
          ]
        }
      ]
    },
    {
      "id": "toolkit",
      "label": "Toolkit",
      "type": "cards",
      "items": [
        {
          "title": "Languages",
          "tags": [
            "Python",
            "C++",
            "Rust",
            "C",
            "Fortran"
          ]
        },
        {
          "title": "Parallel models",
          "tags": [
            "MPI",
            "OpenMP",
            "CUDA",
            "HIP"
          ]
        },
        {
          "title": "Profilers",
          "tags": [
            "Nsight",
            "VTune",
            "perf",
            "HPCToolkit"
          ]
        },
        {
          "title": "Libraries",
          "tags": [
            "BLAS/LAPACK",
            "FFTW",
            "HDF5",
            "PETSc"
          ]
        }
      ]
    },
    {
      "id": "case-studies",
      "label": "Case Studies",
      "type": "cards",
      "intro": "Example numbers — replace with real (shareable) results.",
      "items": [
        {
          "meta": "Hydro code · GPU port",
          "title": "Placeholder case study",
          "before": "38 h",
          "after": "9 h",
          "gain": "4.2×",
          "text": "Placeholder: what was slow, what you changed, and why it worked."
        },
        {
          "meta": "MPI scaling",
          "title": "Another case study",
          "before": "64 nodes",
          "after": "512 nodes",
          "gain": "8× scale",
          "text": "Placeholder: e.g. fixing a communication bottleneck to unlock strong scaling."
        }
      ]
    },
    {
      "id": "training",
      "label": "Training & Talks",
      "type": "timeline",
      "items": [
        {
          "when": "Sep – Nov 2026",
          "title": "PrincetonPy: Python User Group",
          "where": "Princeton Research Computing",
          "text": "A monthly [Python user group](https://researchcomputing.princeton.edu/learn/user-groups/python) that I run with Mattie Niznik."
        },
        {
          "when": "2024 – 2026",
          "title": "Mentor, Princeton Open Hackathon",
          "where": "Princeton University, with NVIDIA and OpenACC",
          "text": "Mentoring research teams as they port, accelerate, and optimize scientific codes for GPUs. Previously a participant in 2021 and 2022."
        },
        {
          "when": "Oct 20, 2026",
          "title": "Introduction to Parallel Programming with MPI",
          "where": "Fall Break Parallel Programming & GPU Bootcamp, Princeton Research Computing",
          "text": "Hands-on introduction to distributed-memory parallel computing: environment management, point-to-point and collective communication. [Slides](https://researchcomputing.princeton.edu/document/7026) from the [bootcamp](https://researchcomputing.princeton.edu/fall-break-2026-parallel-programming-gpu-bootcamp)."
        },
        {
          "when": "Oct 15, 2026",
          "title": "How to Make Your Figures Pop: Colormaps",
          "where": "Princeton Research Computing",
          "text": "Workshop co-taught with Carolina Roe-Raymond on choosing colormaps for research figures."
        },
        {
          "when": "Jan 20, 2026",
          "title": "Click, Clack, Hack! Introduction to Mechanical Keyboards",
          "where": "Princeton Research Computing with GradFUTURES",
          "text": "Hands-on workshop on switch types, custom builds, and open-source keyboard firmware (QMK)."
        },
        {
          "when": "Oct 9, 2025",
          "title": "How to Make Your Figures Pop: Colormaps",
          "where": "Princeton Research Computing with GradFUTURES",
          "text": "First run of the colormaps workshop, co-taught with Carolina Roe-Raymond."
        },
        {
          "when": "Sep 25, 2025",
          "title": "NumPy Done Right: Speed, Efficiency, and Best Practices (Part 2)",
          "where": "Princeton Research Computing with GradFUTURES",
          "text": "Writing fast, efficient NumPy code for scientific computing, data analysis, and machine learning."
        },
        {
          "when": "Sep 23, 2025",
          "title": "Introduction to Numerical Computing in Python with NumPy (Part 1)",
          "where": "Princeton Research Computing with GradFUTURES",
          "text": "The NumPy array and how it differs from Python lists, with emphasis on vectorization and broadcasting."
        }
      ]
    },
    {
      "id": "open-source",
      "label": "Open Source",
      "type": "cards",
      "items": [
        // export:begin open-source (written by new_CV tools/export_site.py; edits here are overwritten)
        {
          "meta": "Contribution",
          "title": "Athena++",
          "href": "https://github.com/PrincetonUniversity/athena",
          "text": "Open-source MHD code. I wrote its general equation-of-state module and an exact Riemann solver for general equations of state.",
          "tags": ["C++", "MHD", "AMR"]
        },
        {
          "meta": "Author",
          "title": "helmeos",
          "href": "https://github.com/msbc/helmeos",
          "text": "A Python port of Frank Timmes’ Helmholtz equation of state for stellar matter: read the tables and interpolate pressure, energy, and entropy. Installable from PyPI and conda-forge.",
          "tags": ["Python", "NumPy", "PyPI", "conda-forge"]
        },
        {
          "meta": "Contributor",
          "title": "llm-personas",
          "href": "https://github.com/niznik-dev/llm-personas",
          "text": "Reusable personas and roles for LLM-assisted code review, research critique, and brainstorming, designed to counter sycophancy and make model behavior more predictable.",
          "tags": ["Python", "LLMs"]
        },
        {
          "meta": "Reviewer",
          "title": "Princeton RC agent kit",
          "href": "https://github.com/PrincetonUniversity/princeton-rc-agent-kit",
          "text": "Project instructions that help AI coding assistants (Claude Code, Codex, Copilot) work well on Princeton Research Computing clusters: Slurm, storage, modules, and Python.",
          "tags": ["Slurm", "AI assistants"]
        },
        {
          "meta": "Author",
          "title": "glaux",
          "href": "https://github.com/PrincetonUniversity/glaux",
          "text": "A small, repeatable benchmark suite for sizing up a new cluster and comparing compiler and MPI toolchains. It builds Athena++ and AthenaK with each toolchain, runs fixed-work MHD problems on CPUs and GPUs, and reports zone-cycles per second and scaling efficiency. Tested on Princeton Research Computing clusters; built mostly with Claude Code.",
          "tags": ["Python", "MPI", "GPUs", "Benchmarking"]
        },
        {
          "meta": "Author",
          "title": "streamline",
          "href": "https://github.com/PrincetonUniversity/streamline",
          "text": "A block-structured C++20 hydrodynamics solver, largely inspired by Athena++, with MPI parallelism, HDF5 output, optional Python bindings, CI, and a regression-test harness. Built with heavy AI assistance (ChatGPT); the repository requires human review of every AI-assisted pull request.",
          "tags": ["C++20", "MPI", "HDF5", "AI-assisted"]
        },
        {
          "meta": "Author",
          "title": "isoferr",
          "href": "https://github.com/msbc/isoferr",
          "text": "A vector-first isometric map editor written in Rust (wgpu and egui): a five-crate workspace with about 30,000 lines, 270 tests, and CI that treats rustfmt and clippy warnings as errors. A personal project, built mostly with Claude Code.",
          "tags": ["Rust", "wgpu", "egui"]
        },
        // export:end open-source
      ]
    },
    {
      "id": "teaching-materials",
      "label": "Teaching Materials",
      "type": "cards",
      "intro": "Source code and exercises from my workshops, on GitHub.",
      "items": [
        // export:begin teaching-materials (written by new_CV tools/export_site.py; edits here are overwritten)
        {
          "meta": "Lecture + exercises",
          "title": "Introduction to MPI",
          "href": "https://github.com/msbc/mpi_lecture",
          "text": "Slides and hands-on exercises in C and Fortran from the Fall Break Bootcamp. The slides are generated from a single Python spec (Keynote, Beamer, PowerPoint, or LibreOffice), and CI builds and checks every exercise with GCC, Clang, and Intel compilers.",
          "tags": ["MPI", "C", "Fortran", "CI"]
        },
        {
          "meta": "Examples",
          "title": "EmbarrassinglyParallel",
          "href": "https://github.com/msbc/EmbarrassinglyParallel",
          "text": "Ways to parallelize tasks that need no communication: Slurm job arrays, Python’s multiprocessing (a reusable parmap), and mpi4py across nodes.",
          "tags": ["Slurm", "Python", "mpi4py"]
        },
        {
          "meta": "Examples",
          "title": "Hello Interoperability",
          "href": "https://github.com/msbc/hello_interoperability",
          "text": "A small project on calling other languages from Python, starting with C++ via pybind11.",
          "tags": ["Python", "C++", "pybind11"]
        },
        // export:end teaching-materials
      ]
    }
  ]
};
