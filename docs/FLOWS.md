# Flows

## Doctor day

1. Dept login → command board  
2. Photo-confirm patient → express log (templates)  
3. Optional 3D chart (dental pilot)  
4. Refer to another dept or accept facility transfer  
5. Done & next

## Nurse (paired)

1. Dept login shows lead doctor  
2. Confirm identity photo → check-in / in-chair  
3. Intake vitals notes → handoff

## Pharmacy POS

1. Pending Rx queue  
2. FEFO batch pick → dispense = sale  
3. Controlled SKUs flagged; offline controlled blocked by policy  
4. PO receive / GRN updates stock

## Patient

1. Portal home → history (360) → lifestyle edits (clinician verifies)

## Transfer

1. Sending facility drafts transfer with clinical summary  
2. Receiving facility accepts → patient `currentFacilityId` updates · audit
