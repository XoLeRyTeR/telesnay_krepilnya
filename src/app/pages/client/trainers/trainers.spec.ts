import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { Trainers } from './trainers';
import { TrainersService } from '../../../contexts/trainers';
import { UserService } from '../../../contexts/user';
import '../../../../test/setup-tests';

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

describe('Trainers', () => {
  let component: Trainers;
  let fixture: ComponentFixture<Trainers>;

  const trainersServiceMock = {
    getAllTrainers: vi.fn(),
  };

  const userServiceMock = {
    createTrainerRequest: vi.fn(),
  };

  beforeEach(() => {
    trainersServiceMock.getAllTrainers.mockReset();
    userServiceMock.createTrainerRequest.mockReset();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Trainers],
      providers: [
        { provide: TrainersService, useValue: trainersServiceMock },
        { provide: UserService, useValue: userServiceMock },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(Trainers);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display loading state while trainers are loading', () => {
    const deferred = createDeferred<unknown[]>();
    trainersServiceMock.getAllTrainers.mockReturnValue(deferred.promise);

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-loading')).toBeTruthy();
  });

  it('should display empty state when trainers list is empty', async () => {
    trainersServiceMock.getAllTrainers.mockResolvedValue([]);

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-empty')).toBeTruthy();
  });
});
