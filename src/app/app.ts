import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import {
  SIDEBAR_MENU_ADMIN,
  SIDEBAR_MENU_TRAINER,
  SIDEBAR_MENU_USER,
  type MenuItem
} from './models/SiderbarItems';
import { AuthService } from './contexts/auth';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet, NzIconModule, NzLayoutModule, NzMenuModule, NzDropDownModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})


export class App {
  isCollapsed = false;
  hideLayout = false;
  menuItems: readonly MenuItem[] = SIDEBAR_MENU_USER;
  
  private router = inject(Router);
  private auth = inject(AuthService);

  get headerDisplayName(): string {
    return this.auth.user?.displayName ?? 'Клиент';
  }

  constructor() {
    this.updateLayoutState();

    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => this.updateLayoutState());
  }

  private updateLayoutState() {
    let currentRoute = this.router.routerState.root;
    while (currentRoute.firstChild) {
      currentRoute = currentRoute.firstChild;
    }

    this.hideLayout = currentRoute.snapshot.data['hideLayout'] === true;
    this.updateSidebarByUrl(this.router.url);
  }

  private updateSidebarByUrl(url: string) {
    if (url.startsWith('/admin')) {
      this.menuItems = SIDEBAR_MENU_ADMIN;
      return;
    }

    if (url.startsWith('/trainer')) {
      this.menuItems = SIDEBAR_MENU_TRAINER;
      return;
    }

    this.menuItems = SIDEBAR_MENU_USER;
  }

  async logout(): Promise<void> {
    this.auth.logout();
    await this.router.navigate(['/login']);
  }
}

