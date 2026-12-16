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

Task 5:
-Added component and DOM tests to verify the behavior implemented in the Change Request list and detail views.

- **List rendering test:** verifies that the list renders the expected number of Change Requests available to the current user's organization.
- **Empty list test:** verifies that when an organization has no Change Requests, the empty-state message is displayed and the table is not rendered.
- **Status filter test:** verifies that selecting a status such as `DRAFT` filters the rendered table and displays only Change Requests with that status.
- **Filtered empty-state test:** verifies that when the selected status has no matching Change Requests, no rows are rendered and the user sees the message `No change requests match this status.`
- **Read-only permission test:** verifies that a read-only viewer can access the Change Request detail but is not offered the Reject action. This complements the existing test that confirms the Approve action is disabled for a read-only viewer.
- **Chronological timeline test:** verifies that audit entries are rendered in the correct order from oldest to newest, such as `CREATE → SUBMIT → SEND_FOR_APPROVAL`.
- **Reject validation test:** verifies that an empty rejection reason keeps the form invalid and prevents the Reject API from being called.
- **Approve success test:** verifies that a successful approval updates the Change Request status to `APPROVED` and that the updated status is rendered in the UI.
- **Approval failure test:** simulates an API failure and verifies that the Change Request remains `PENDING_APPROVAL`, the error is displayed, and the submitting state is reset.
- **Duplicate approval prevention test:** simulates a slow API response and verifies that the Approve action is disabled while submitting and that a second approval request is not sent.
- **Reject success test:** verifies that providing a valid rejection reason successfully changes the Change Request status to `REJECTED` and renders the rejection information in the detail view.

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
