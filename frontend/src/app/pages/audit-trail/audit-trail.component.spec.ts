import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuditTrailComponent } from './audit-trail.component';

describe('AuditTrailComponent', () => {
  async function render(totalRecords: number): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(AuditTrailComponent);
    fixture.detectChanges();
    const entry = {
      id: 1,
      tableName: 'Accidents',
      referenceCode: 'ACC-0001',
      oldData: '{}',
      newData: '{"Title":"Leak"}',
      actionType: 'Insert',
      module: 'Accident',
      createdBy: 'demo',
      createdDate: '2026-06-01T10:00:00',
    };
    TestBed.inject(HttpTestingController)
      .expectOne((r) => r.url.endsWith('/audit-trail'))
      .flush({ result: [entry], pageIndex: 1, pageSize: 200, totalRecords });
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('says when older entries are not loaded', async () => {
    const page = await render(531);
    expect(page.textContent).toContain('only the newest 1 of 531 are loaded');
  });

  it('says nothing when every entry is loaded', async () => {
    const page = await render(1);
    expect(page.textContent).not.toContain('are loaded');
  });

  it('labels every filter control', async () => {
    const page = await render(1);
    const controls = [...page.querySelectorAll<HTMLInputElement>('.filter-field input, .filter-field select')];
    expect(controls.length).toBe(5);
    expect(controls.every((c) => c.labels?.length === 1)).toBe(true);
  });
});
