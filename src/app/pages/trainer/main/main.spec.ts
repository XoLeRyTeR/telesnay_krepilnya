import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Main } from './main';
import { UserService } from '../../../contexts/user';

const userServiceMock: Pick<UserService, 'getAllClients'> = {
  getAllClients: async () => [],
};

describe('Main', () => {
  let component: Main;
  let fixture: ComponentFixture<Main>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Main],
      providers: [{ provide: UserService, useValue: userServiceMock }],
    })
      .compileComponents();

    fixture = TestBed.createComponent(Main);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
