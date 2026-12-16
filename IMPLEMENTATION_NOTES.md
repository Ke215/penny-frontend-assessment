# Implementation Notes

> Fill this in as part of your submission. 1–2 pages, bullet points are fine. Delete these
> instructions before submitting.

## 1. What I changed
<!-- Grouped by task: bugs fixed and features implemented (component + template). -->
Task 1: 
- Updated the computeDiff() logic to classify a line item as changed when either its quantity or unit price differs from the baseline. 
- Updated the Change Request detail page so the Approve action depends on both the Change Request status and the current user's permissions.

Task 2:
- Implemented the status filter in cr-list.component.ts by updating the visibleRows getter.

Task 3:
- Updated the Change Request approval timeline to display audit entries in chronological order, from oldest to newest.
- Updated the Reject action so it respects both the Change Request status and the current user's permissions.
- Added required validation to the rejection reason field using Angular's `Validators.required`.
- Implemented the Approve and Reject actions using the provided `CrApiService`. 
- Added a `changed` output event to the Change Request detail component so the parent component is notified after a successful Approve or Reject action.

Task 4:
- Updated the Change Request detail component to respond when the selected Change Request ID changes.
- Updated the user-switching behavior so the currently selected Change Request is cleared when the acting user changes.
- Added UI state when selected status filter has no matching results.
- Added a no-selection UI state when switching users. 


## 2. Component & state model
<!-- The screens, the view-state each component exposes, and how data flows from the mock API into the
template. -->

-

## 3. Invariants I keep
<!-- Which properties the UI guarantees, and where in the component/template each is enforced. -->

| Invariant | How / where |
|---|---|

## 4. Testing strategy
<!-- What you tested (component/DOM vs pure) and why; what you deliberately skipped given the budget. -->

-

## 5. Assumptions
<!-- Where the requirements left room for interpretation, the calls you made and why. -->

-

## 6. Where I used AI
-

## 7. What I'd improve with more time
-
