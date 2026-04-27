import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActionLogsService } from '../../../contexts/action-logs';
import { Logs } from './logs';

describe('Logs', () => {
  let component: Logs;
  let fixture: ComponentFixture<Logs>;

  beforeEach(async () => {
    const actionLogsServiceStub: Pick<ActionLogsService, 'getAllLogs'> = {
      getAllLogs: async () => [],
    };

    await TestBed.configureTestingModule({
      imports: [Logs],
      providers: [{ provide: ActionLogsService, useValue: actionLogsServiceStub }],
    })
    .compileComponents();

    fixture = TestBed.createComponent(Logs);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
