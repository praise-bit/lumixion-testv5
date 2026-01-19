# Lumixion Vesting Assessment — Submission (React + Solidity)

## Overview
This submission implements the assessment using the provided monorepo structure.  
Only the React application was modified, as permitted in the instructions.  
The Solidity contract was updated to address security and logic issues in the original implementation.

---

## Project Structure (Relevant Parts)

apps/
└─ react-app/
└─ src/
└─ App.tsx ← DApp implementation
contracts/
└─ TokenVesting.sol ← Updated vesting contract

yaml


> All other folders were preserved to maintain repository integrity.

---

## Part 1 — Smart Contract Changes (TokenVesting.sol)

### Issues Identified
- Missing input validation in constructor
- No guard for zero-address beneficiary
- Unsafe ETH transfer (`transfer` instead of `call`)
- No checks for unreleasable funds
- No events for release / funding transparency

### Fixes Implemented
- Added constructor validation (`_duration > 0`, non-zero beneficiary)
- Switched ETH transfer to `call` for safety & compatibility
- Added `releasableAmount()` for cleaner state reads
- Added guards to prevent zero-amount releases
- Added `EtherFunded` and `EtherReleased` events
- Improved vesting math and naming for clarity
- Preserved ETH-based vesting as required

### Result
Contract now behaves predictably across:
- pre-vesting period
- linear vesting phase
- post-vesting completion

---

## Part 2 — DApp Implementation (React App)

### Functional Requirements Covered
✔ Connect MetaMask  
✔ Detect unsupported network  
✔ Read & display:
- Beneficiary address
- Total vested
- Released
- Claimable  
✔ Release vested ETH  
✔ Handle user rejection & revert cases  
✔ Handle loading & non-claimable scenarios  

### UX Notes
UI kept intentionally minimal as requested:
> *“Correctness over UI polish”*

### Tech Details
Contract reads/writes implemented using:
- `ethers.js`
- `BrowserProvider`
- Signer-based write flow

---

## Part 3 — Written Technical Questions

**1. Why is `call` preferred over `transfer`?**  
Because `transfer` enforces a fixed 2300 gas stipend which can break on upgraded opcodes or proxy flows.  
`call` forwards gas and returns a success flag, making it safer and more future-proof.

**2. How would you secure this contract behind a proxy?**  
Storage layout must be stable. Proxiable patterns require immutable variables to move into initializer functions and events must remain upgrade-safe. Admin controls must be separated from user logic.

**3. Why are frontend-only validations dangerous?**  
Frontends can be bypassed entirely; malicious clients can call the contract directly. Validation must be enforced on-chain to prevent unauthorized or invalid actions.

**4. How can users be protected from malicious UIs?**  
Clear signing prompts, verified contract addresses, and wallet-provided transaction previewing limit UI manipulation. Audits, open-source UIs, and signed builds provide additional transparency.

**5. What would you audit first in a vesting contract?**  
Access controls, release math, timestamp boundaries, reentrancy surfaces, and withdrawal paths. Vesting math inconsistencies often lead to stuck funds or premature release.

---

## Assumptions & Trade-offs

- Assumed ETH-only vesting as specified
- Assumed network = Sepolia for testing
- UI intentionally minimal per instructions
- No graph indexing or UX polish since it was optional

---

## Setup Instructions (Reviewer)

From repo root:

```bash
npm install
npm run dev
Loom Walkthrough
A short video walkthrough demonstrating:

Contract changes

DApp flow

Reasoning and decisions

Loom link included separately with submission.

Final Notes

This submission was built as requested:

inside the provided monorepo

without restructuring

without removing modules

prioritizing correctness, clarity, and security

yaml

