# Pharmacy POS module

Full counter workflow, not a toy list.

| Area | Behavior |
|------|----------|
| Products | SKU, barcode, reorder level, controlled flag |
| Purchase / GRN | Supplier PO → receive |
| Stock | Batches with expiry; **FEFO** pick |
| Dispense | Rx queue → dispatch number → timeline event |
| Reports | Near-expiry, controlled register |

Security: controlled drugs require online-authoritative path; offline banner warns; no insecure PHI cache.
