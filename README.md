# DevOps Copilot 

**AI-assisted Kubernetes diagnostics and operations dashboard**

DevOps Copilot is a modern, Portainer-inspired dashboard that helps operators **monitor, troubleshoot, and reason about Kubernetes clusters** using high-signal views and AI-ready diagnostics.

It is designed to answer one question first:

> **Is my cluster healthy right now, and what should I fix first?**

---

## Key Features

###  Kubernetes Diagnostics

* Cluster **Health Score (0–100)** with clear states (Healthy / Degraded / Critical)
* Critical & warning alerts surfaced immediately
* CPU, memory, pod capacity, and node readiness in one view

### Cluster & Workload Visibility

* Multi-cluster support (Production, Staging, etc.)
* Deployment-centric troubleshooting (ready vs desired replicas)
* Pod, Service, Deployment, and Ingress health summaries

### ⚡ Event-Driven Troubleshooting

* Kubernetes events elevated to **first-class signals**
* Clear visibility into:

  * `CrashLoopBackOff`
  * Readiness probe failures
  * Scheduling failures (CPU / affinity)
* Event sequencing to support fast root-cause analysis

###  Secure Cluster Onboarding

* Add clusters via **kubeconfig** (recommended)
* Token + Endpoint support for restricted environments
* Read-only access by default
* No credential logging

###  AI-Ready by Design

* Structured health signals
* Machine-readable events
* Designed for future AI recommendations & RCA

---

## 🖥️ Screenshots

> **Cluster Dashboard** – High-signal overview of deployments, nodes, and events

> **Kubernetes Diagnostics** – Health scoring, alerts, and workload breakdown

> **Recent Events** – Actionable Kubernetes events, not raw logs

---

##  High-Level Architecture
```
Frontend (React)
   │
   ├── Dashboard UI
   ├── Cluster Views
   └── Diagnostics Screens

Backend (FastAPI)
   │
   ├── Kubernetes Python Client
   ├── Cluster Health Engine
   └── Events & Metrics Aggregation

AI Layer (Optional)
   │
   ├── OpenAI / Ollama
   ├── Prompt-based reasoning
   └── Recommendations Engine
```

---

##  Getting Started

### Prerequisites

* Kubernetes cluster (local or cloud)
* Kubeconfig with read-only permissions
* Node.js (for frontend)
* Python 3.10+ (for backend)

### Clone the Repository

```bash
git clone https://github.com/yourusername/devops-copilot.git
cd devops-copilot
```

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Access the UI at:

```
http://localhost:3000
```

---

##  Security Model

* Read-only Kubernetes access by default
* No write operations without explicit user action
* Credentials stored securely
* Designed for **assistive operations**, not autonomous changes

---

##  Roadmap

* AI-generated root-cause analysis
* Actionable remediation suggestions
* Namespace-level diagnostics
* Historical incident timelines
* RBAC-aware user access
* Optional write-mode with safeguards

---


---

## 🙌 Author

Built by a DevOps engineer, for DevOps engineers.

If you’ve ever stared at a broken cluster at 2 AM — this tool is for you.

---

⭐ If you find this project interesting, consider starring the repo!
