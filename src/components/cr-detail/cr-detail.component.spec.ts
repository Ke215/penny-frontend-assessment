import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrDetailComponent } from './cr-detail.component';
import { SessionService } from '../../session/session.service';
import { users } from '../../api/fixtures';
import { ReqUser } from '../../models/cr.models';
import { CrApiService } from '../../api/cr-api.service';

const flush = () => new Promise((r) => setTimeout(r, 0));

async function render(user: ReqUser, id: string): Promise<ComponentFixture<CrDetailComponent>> {
	TestBed.configureTestingModule({
		imports: [CrDetailComponent],
		providers: [{ provide: SessionService, useValue: { user } }],
	});
	await TestBed.compileComponents();
	const fixture = TestBed.createComponent(CrDetailComponent);
	fixture.componentInstance.id = id;
	fixture.detectChanges(); // ngOnInit -> load()
	await flush(); // let the mock API resolve
	fixture.detectChanges(); // render the loaded state
	return fixture;
}

describe('CrDetailComponent', () => {
	it('loads and renders the change request title', async () => {
		const fixture = await render(users.approver, 'CR-1');
		expect(fixture.nativeElement.querySelector('.cr-detail__header h2').textContent).toContain('Add 1 unit of SKU-A');
	});

	it('disables Approve for a read-only viewer on a pending CR', async () => {
		const fixture = await render(users.viewer, 'CR-1'); // viewer: cr_r_o only; CR-1 is PENDING_APPROVAL
		const approveBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.cr-actions__approve');
		expect(approveBtn.disabled).toBe(true);
	});
	it('does not offer Reject to a read-only viewer', async () => {
		const fixture = await render(users.viewer, 'CR-1');

		const rejectSection = fixture.nativeElement.querySelector('.cr-actions__reject');

		expect(rejectSection).toBeNull();
	});
	it('does not reject when the rejection reason is empty', async () => {
		const fixture = await render(users.approver, 'CR-1');

		const api = TestBed.inject(CrApiService);
		const rejectSpy = jest.spyOn(api, 'reject');

		await fixture.componentInstance.reject();
		fixture.detectChanges();

		expect(rejectSpy).not.toHaveBeenCalled();
		expect(fixture.componentInstance.rejectControl.invalid).toBe(true);

		const error = fixture.nativeElement.querySelector('.cr-actions__reason-error');

		expect(error.textContent).toContain('Please enter a reason');
	});
	it('keeps the CR unchanged and shows an error when approval fails', async () => {
		const fixture = await render(users.approver, 'CR-1');

		const api = TestBed.inject(CrApiService);
		api.failNext = true;

		await fixture.componentInstance.approve();
		fixture.detectChanges();

		expect(fixture.componentInstance.detail?.status).toBe('PENDING_APPROVAL');

		expect(fixture.componentInstance.submitting).toBe(false);

		const error = fixture.nativeElement.querySelector('.cr-actions__error');

		expect(error.textContent).toContain('Network error');
	});
	it('prevents duplicate approval while a request is submitting', async () => {
		const fixture = await render(users.approver, 'CR-1');

		const api = TestBed.inject(CrApiService);
		api.latencyMs = 50;

		const approveSpy = jest.spyOn(api, 'approve');

		const firstRequest = fixture.componentInstance.approve();

		fixture.detectChanges();

		const approveButton: HTMLButtonElement = fixture.nativeElement.querySelector('.cr-actions__approve');

		expect(approveButton.disabled).toBe(true);

		const secondRequest = fixture.componentInstance.approve();

		expect(approveSpy).toHaveBeenCalledTimes(1);

		await Promise.all([firstRequest, secondRequest]);
	});
	it('renders the approval timeline in chronological order', async () => {
		const fixture = await render(users.approver, 'CR-1');

		const text = fixture.nativeElement.textContent;

		const createIndex = text.indexOf('CREATE');
		const submitIndex = text.indexOf('SUBMIT');
		const approvalIndex = text.indexOf('SEND_FOR_APPROVAL');

		expect(createIndex).toBeGreaterThan(-1);
		expect(submitIndex).toBeGreaterThan(createIndex);
		expect(approvalIndex).toBeGreaterThan(submitIndex);
	});
	it('does not reject when the rejection reason is empty', async () => {
		const fixture = await render(users.approver, 'CR-1');

		const api = TestBed.inject(CrApiService);
		const rejectSpy = jest.spyOn(api, 'reject');

		await fixture.componentInstance.reject();
		fixture.detectChanges();

		expect(fixture.componentInstance.rejectControl.invalid).toBe(true);
		expect(rejectSpy).not.toHaveBeenCalled();
	});
	it('updates the CR to approved after a successful approval', async () => {
		const fixture = await render(users.approver, 'CR-1');

		await fixture.componentInstance.approve();
		fixture.detectChanges();

		expect(fixture.componentInstance.detail?.status).toBe('APPROVED');
		expect(fixture.nativeElement.textContent).toContain('APPROVED');
	});
	it('keeps the CR unchanged and shows an error when approval fails', async () => {
		const fixture = await render(users.approver, 'CR-1');

		const api = TestBed.inject(CrApiService);
		api.failNext = true;

		await fixture.componentInstance.approve();
		fixture.detectChanges();

		expect(fixture.componentInstance.detail?.status).toBe('PENDING_APPROVAL');

		expect(fixture.componentInstance.submitting).toBe(false);

		expect(fixture.nativeElement.textContent).toContain('Network error');
	});
	it('prevents duplicate approval while an action is submitting', async () => {
		const fixture = await render(users.approver, 'CR-1');

		const api = TestBed.inject(CrApiService);
		api.latencyMs = 50;

		const approveSpy = jest.spyOn(api, 'approve');

		const firstRequest = fixture.componentInstance.approve();

		fixture.detectChanges();

		expect(fixture.componentInstance.submitting).toBe(true);

		const approveButton: HTMLButtonElement = fixture.nativeElement.querySelector('.cr-actions__approve');

		expect(approveButton.disabled).toBe(true);

		const secondRequest = fixture.componentInstance.approve();

		expect(approveSpy).toHaveBeenCalledTimes(1);

		await Promise.all([firstRequest, secondRequest]);

		fixture.detectChanges();

		expect(fixture.componentInstance.submitting).toBe(false);
	});
	it('rejects the CR when a valid reason is provided', async () => {
		const fixture = await render(users.approver, 'CR-1');

		fixture.componentInstance.rejectControl.setValue('The requested change is not approved');

		await fixture.componentInstance.reject();
		fixture.detectChanges();

		expect(fixture.componentInstance.detail?.status).toBe('REJECTED');

		expect(fixture.nativeElement.textContent).toContain('REJECTED');

		expect(fixture.nativeElement.textContent).toContain('The requested change is not approved');
	});
});
