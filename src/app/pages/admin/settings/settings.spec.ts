import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { provideNzIcons } from 'ng-zorro-antd/icon';

import { Settings } from './settings';
import { TariffsService } from '../../../contexts/tariffs';
import { icons } from '../../../icons-provider';
import '../../../../test/setup-tests';

describe('Settings', () => {
  let component: Settings;
  let fixture: ComponentFixture<Settings>;

  const tariffsServiceMock = {
    getTariffs: vi.fn().mockResolvedValue({
      threeMonthsPrice: 5000,
      sixMonthsPrice: 9000,
      twelveMonthsPrice: 16000,
    }),
    updateTariffs: vi.fn(),
  };

  beforeEach(() => {
    tariffsServiceMock.getTariffs.mockClear();
    tariffsServiceMock.getTariffs.mockResolvedValue({
      threeMonthsPrice: 5000,
      sixMonthsPrice: 9000,
      twelveMonthsPrice: 16000,
    });
    tariffsServiceMock.updateTariffs.mockClear();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Settings],
      providers: [
        { provide: TariffsService, useValue: tariffsServiceMock },
        provideNzIcons(icons),
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(Settings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
