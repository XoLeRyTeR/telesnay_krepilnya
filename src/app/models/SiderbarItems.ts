export type MenuItem = {
  label: string;
  link: string;
  icon: string;
};

export const SIDEBAR_MENU_USER: readonly MenuItem[] = [
  { label: 'Главная', link: '/user/main', icon: 'home' },
  { label: 'Выбор тренеров', link: '/user/trainers', icon: 'team' },
  { label: 'Календарь', link: '/user/calendar', icon: 'calendar' }
];

export const SIDEBAR_MENU_TRAINER: readonly MenuItem[] = [
  { label: 'Клиенты', link: '/trainer/main', icon: 'team' },
  { label: 'Запросы', link: '/trainer/requests', icon: 'file-text' },
  { label: 'Календарь', link: '/trainer/calendar', icon: 'calendar' }
];

export const SIDEBAR_MENU_ADMIN: readonly MenuItem[] = [
  { label: 'Логи', link: '/admin/main', icon: 'dashboard' },
  { label: 'Пользователи', link: '/admin/users', icon: 'team' },
  { label: 'Тренера', link: '/admin/trainers', icon: 'team' },
  { label: 'Настройки', link: '/admin/settings', icon: 'setting' }
];