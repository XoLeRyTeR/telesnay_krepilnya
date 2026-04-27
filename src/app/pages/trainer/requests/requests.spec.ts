import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Requests } from './requests';
import { TrainersService } from '../../../contexts/trainers';

const trainersServiceMock: Pick<TrainersService, 'getProcessingRequestsForTrainer'> = {
  getProcessingRequestsForTrainer: async () => [],
};

describe('Requests', () => {
  let component: Requests;
  let fixture: ComponentFixture<Requests>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Requests],
      providers: [{ provide: TrainersService, useValue: trainersServiceMock }],
    })
      .compileComponents();

    fixture = TestBed.createComponent(Requests);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
