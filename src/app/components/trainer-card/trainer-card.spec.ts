import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';

import { TrainerCard } from './trainer-card';
import { icons } from '../../icons-provider';
import '../../../test/setup-tests';

describe('TrainerCard', () => {
  let component: TrainerCard;
  let fixture: ComponentFixture<TrainerCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrainerCard],
      providers: [provideNzIcons(icons)],
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrainerCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
