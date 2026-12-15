<div align="center">

# ⚡ Disposable Micro-Apps

### *Ephemeral Software That Appears for One Decision, Reveals What You Actually Value, and Disappears Into a 1-Page Verdict Receipt*

[![Open Standard](https://img.shields.io/badge/Schema-.microapp%20v1.0-22d3ee?style=for-the-badge)](./SPECIFICATION.md)
[![Zero Accounts](https://img.shields.io/badge/Auth-Zero%20Login%20%2F%20Local--First-34d399?style=for-the-badge)](#-the-psychology-behind-ephemeral-software)
[![Built For Humans](https://img.shields.io/badge/Psychology-Anti--Paralysis%20UX-f59e0b?style=for-the-badge)](./PHILOSOPHY.md)

**Stop learning 50-button apps for 10-minute decisions. Stop reading walls of chatbot pros-and-cons.**  
**Describe a crossroads → Get a tactile interactive decision instrument → Lock your verdict → Burn the clutter.**

[Read the Philosophy](./PHILOSOPHY.md) · [Explore `.microapp` Schema](./SPECIFICATION.md) · [Browse Templates](./templates) · [Launch Canvas Studio](./platform)

</div>

---

## 🧠 The Psychology Behind Ephemeral Software

Traditional software is built to **trap your attention** (accounts, workspaces, 80 menu buttons, recurring subscriptions). Meanwhile, standard AI chatbots give you **dead walls of text** that make high-stakes choices feel even heavier.

Humans actually need three psychological things when facing a tough decision:

1. **Zero Blank-Page Anxiety:** Don't make users "build an app" from scratch—give them an instant tactile instrument tailored to *this exact crossroads*.
2. **Truth Discovery via Tactile Sliders:** People lie to themselves on static spreadsheets. When you physically drag *"Monthly Cost"* vs. *"Peace of Mind"* and watch Option A flip to Option B in real time, **you discover what your true tie-breaker is**.
3. **Closure Without Clutter:** Once you decide, you don't want another abandoned Notion page. You lock your **1-Page Verdict Receipt** (including your 10-10-10 Regret Check & Gut vs. Math alignment) and **burn the temporary workspace**.

---

## 🔄 How the Ephemeral Lifecycle Works

```mermaid
flowchart LR
    A[Messy Thought Dump or Crossroads] --> B[Zero-Setup Materializer]
    B --> C[Tactile Micro-App Canvas]
    C --> D[Live Priority Sliders + Tie-Breaker Alert]
    C --> E[Gut vs Math + 10-10-10 Regret Check]
    C --> F[Partner / Co-Decider Alignment Export]
    D & E & F --> G[Lock Verdict & Burn App]
    G --> H[Permanent 1-Page Verdict Receipt]
```

---

## 📦 What Ships in This Repository

| Component | Purpose |
| :--- | :--- |
| **`/templates`** | 5 psychology-backed `.microapp.json` decision instruments (*Apartment Hunt, Job Offer Crossroads, Cofounder Equity Split, Build vs. Buy, Major Purchase Regret Test*). |
| **`SPECIFICATION.md`** | Open `.microapp.json` schema so any AI or tool can materialize clean disposable interfaces. |
| **`PHILOSOPHY.md`** | Design manifesto explaining anti-paralysis UX, sensitivity flip alerts, and self-destructing software. |
| **`/platform`** | **Ephemeral Canvas Studio** — zero-backend interactive web platform that compiles messy thoughts into live Micro-Apps, runs Gut vs. Math checks, detects flip points, and prints Verdict Receipts. |

---

## 🚀 Run the Platform Locally

```bash
cd platform
npm install
npm run dev
```

No login, no database, no tracking. Everything stays in your browser until you export your 1-Page Verdict Receipt.
