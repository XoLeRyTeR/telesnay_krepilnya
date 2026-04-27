import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import { vi } from 'vitest';

import { Main } from './main';
import { UserService } from '../../../contexts/user';
import { icons } from '../../../icons-provider';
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

describe('Main', () => {
  let component: Main;
  let fixture: ComponentFixture<Main>;

  const userServiceMock = {
    getCurrentUserMainInfo: vi.fn(),
    extendSubscription: vi.fn(),
  };

  beforeEach(() => {
    userServiceMock.getCurrentUserMainInfo.mockReset();
    userServiceMock.extendSubscription.mockReset();
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Main],
      providers: [
        { provide: UserService, useValue: userServiceMock },
        provideNzIcons(icons),
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(Main);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show loading state while user info is loading', () => {
    const deferred = createDeferred<unknown>();
    userServiceMock.getCurrentUserMainInfo.mockReturnValue(deferred.promise);

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-loading')).toBeTruthy();
  });

  it('should render error state when user info request fails', async () => {
    userServiceMock.getCurrentUserMainInfo.mockRejectedValue(new Error('Network'));

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Не удалось загрузить данные пользователя');
  });
});
