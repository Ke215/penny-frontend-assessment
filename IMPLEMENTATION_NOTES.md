# Implementation Notes

> Fill this in as part of your submission. 1–2 pages, bullet points are fine. Delete these
> instructions before submitting.

## 1. What I changed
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
- The application uses a list-detail structure with AppComponent coordinating the selected Change Request and current user.
- CrListComponent loads the Change Requests available to the current user from CrApiService. It stores the result in a ViewState that represents loading, loaded, empty, and error states. The visibleRows getter applies the selected status filter before the rows are rendered in the table.
- CrDetailComponent loads the selected Change Request using its id input. The component exposes the loaded detail, calculated diff rows, and chronologically sorted approval timeline to the template. It also manages action-related state through submitting, actionError, and rejectControl.
- AppComponent connects the list and detail views. It stores the currently selected Change Request ID and updates the detail panel when the user selects another request. It also handles user switching and refreshes the list and detail views after a successful Approve or Reject action.
- SessionService stores the currently acting user. The selected user's policies are used by the detail component to determine whether Approve and Reject actions are allowed.
- Data flows from the provided mock CrApiService into the component state. The templates then render the appropriate loading, empty, error, list, or detail UI based on that state. After a successful Approve or Reject action, the API returns the updated Change Request, the detail state is updated, and a change event notifies the parent so the list can be refreshed as well.

## 3. Invariants I keep
| Invariant | How / where |
|---|---|
| A read-only user cannot approve a Change Request. | `canApprove` in `CrDetailComponent` checks both `PENDING_APPROVAL` status and `canApprovePolicy(this.session.user)`. The template disables the Approve action when `canApprove` is false. |
| A read-only user cannot reject a Change Request. | `canReject` checks both the CR status and the current user's approval policy. The Reject controls are only available when `canReject` is true. |
| Approve and Reject are only allowed for a `PENDING_APPROVAL` request. | Both `canApprove` and `canReject` require `this.detail?.status === 'PENDING_APPROVAL'`. |
| A rejection cannot be submitted without a reason. | `rejectControl` uses `Validators.required`, and `reject()` checks `rejectControl.invalid` before calling the API. |
| Duplicate actions cannot be submitted while an API request is in progress. | `submitting` is set to `true` before Approve/Reject API calls. Both methods return early when `submitting` is already true, and the template disables actions while submitting. |
| A failed Approve or Reject request does not incorrectly change the CR status. | The component updates `state.data` only after a successful API response. API failures are handled in `catch` and stored in `actionError`. |
| The approval timeline is always displayed from oldest to newest. | The `timeline` getter creates a copy of the audit entries and sorts them by the `at` timestamp before rendering. |
| The list always reflects the active status filter. | `visibleRows` returns all rows for `ALL`; otherwise it filters rows by `row.status === this.statusFilter`. |
| Empty, loading, and error states do not produce blank screens. | The list and detail templates explicitly render loading, empty, filtered-empty, error, and no-selection messages. |
| The list and detail remain consistent after a successful action. | `CrDetailComponent` emits the `changed` event after successful Approve/Reject actions, and `AppComponent` reloads the panes so the list receives the updated CR state. |

## 4. Testing strategy
- Used **pure unit tests** for `computeDiff()` because its behavior is independent of the DOM. These tests verify added, removed, unchanged, and quantity-only changed line items.
- Used **Angular component/DOM tests** for `CrListComponent` and `CrDetailComponent` because the assessment focuses on rendered behavior. These tests verify what the user actually sees and whether actions are enabled, disabled, or hidden correctly.
- List tests cover normal rendering, empty data, status filtering, and the filtered-empty state when no Change Requests match the selected status.
- Detail tests cover chronological timeline rendering, read-only permissions, rejection validation, successful Approve and Reject flows, API failure handling, and prevention of duplicate actions during a slow request.
- Edge cases were prioritized where incorrect behavior could affect the reviewer workflow, especially permission checks, invalid rejection attempts, slow responses, duplicate actions, and failed API calls.
- Given the assessment time budget, I focused on the main user flows and high-risk edge cases rather than maximizing code coverage. I did not add exhaustive tests for every template text or internal helper where the same behavior was already covered through component or DOM tests.

## 5. Assumptions
- I treated `PENDING_APPROVAL` as the only status where Approve and Reject actions are allowed. Other statuses such as `DRAFT`, `APPROVED`, `REJECTED`, or `APPLIED` are treated as read-only in the reviewer UI.
- I assumed the same approval policies used by `canApprovePolicy()` also control whether a user can reject a Change Request, since both actions are part of the approval workflow.
- I kept the provided mock `CrApiService` as the source of truth and did not modify its contract. After a successful Approve or Reject action, the updated Change Request returned by the API is used to refresh the UI.
- When the acting user changes, I clear the previously selected Change Request because the new user may not have permission to access the same request.
- I kept the initially selected `CR-1` behavior provided by the starter application rather than changing the initial screen to an empty detail view.
- When a status filter returns no matching Change Requests, I display a dedicated filtered-empty message rather than an empty table.
- I interpreted chronological timeline order as oldest to newest, based on the assessment requirement.

## 6. Where I used AI
- I used AI to help interpret the assessment requirements and understand the existing Angular codebase.
- I worked with AI while implementing parts of the code, including filtering, timeline ordering, Approve/Reject flows, permission handling, validation, state synchronization, and error/slow-response handling.
- AI also helped suggest and structure test cases for normal flows and edge cases.
- I used AI to review and improve the wording of `IMPLEMENTATION_NOTES.md`.
- I tested the implemented changes in the application UI and with the Jest test suite, and reviewed the final code to understand how each part works.

## 7. What I'd improve with more time
- Improve the overall UI styling and visual hierarchy, including clearer status badges, action buttons, spacing, and feedback messages.
- Add clearer visual feedback while Approve or Reject actions are processing, such as a loading indicator in addition to disabling the buttons.
- Improve the initial detail experience by showing a clear selection state instead of automatically selecting `CR-1`.
- Add more user feedback after successful actions, such as a confirmation message after a Change Request is approved or rejected.
- Add additional tests for user switching, selection changes, and more combinations of status and permissions.
- If the product scope were expanded beyond the reviewer workflow, I would consider adding editing capabilities for `DRAFT` Change Requests before they are submitted for approval.