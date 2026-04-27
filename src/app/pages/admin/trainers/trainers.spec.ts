import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { provideNzIcons } from 'ng-zorro-antd/icon';

import { Trainers } from './trainers';
import { TrainersService } from '../../../contexts/trainers';
import { icons } from '../../../icons-provider';
import '../../../../test/setup-tests';

describe('Trainers', () => {
  let component: Trainers;
  let fixture: ComponentFixture<Trainers>;

  const trainersServiceMock = {
    getAllTrainersAdmin: vi.fn().mockResolvedValue([]),
    updateTrainer: vi.fn(),
    createTrainer: vi.fn(),
  };

  beforeEach(() => {
    trainersServiceMock.getAllTrainersAdmin.mockClear();
    trainersServiceMock.getAllTrainersAdmin.mockResolvedValue([]);
    trainersServiceMock.updateTrainer.mockClear();
    trainersServiceMock.createTrainer.mockClear();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Trainers],
      providers: [
        { provide: TrainersService, useValue: trainersServiceMock },
        provideNzIcons(icons),
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(Trainers);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
