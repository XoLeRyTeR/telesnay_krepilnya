import { EnvironmentProviders, Provider, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

interface RenderOptions {
  imports?: unknown[];
  providers?: Array<Provider | EnvironmentProviders>;
  detectChanges?: boolean;
}

interface RenderResult<T> {
  fixture: ComponentFixture<T>;
  component: T;
  nativeElement: HTMLElement;
}

export async function renderWithProviders<T>(
  componentType: Type<T>,
  options: RenderOptions = {},
): Promise<RenderResult<T>> {
  await TestBed.configureTestingModule({
    imports: [componentType, ...(options.imports ?? [])],
    providers: [...(options.providers ?? [])],
  }).compileComponents();

  const fixture = TestBed.createComponent(componentType);

  if (options.detectChanges !== false) {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  return {
    fixture,
    component: fixture.componentInstance,
    nativeElement: fixture.nativeElement as HTMLElement,
  };
}
