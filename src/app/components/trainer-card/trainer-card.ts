import { Component, Input, output } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';

@Component({
  selector: 'app-trainer-card',
  imports: [NzIconModule, NzButtonModule],
  templateUrl: './trainer-card.html',
  styleUrl: './trainer-card.css',
})
export class TrainerCard {
  @Input() photo: string = '';
  @Input() grade: number = 0;
  @Input() name: string = '';
  @Input() special: string = '';
  @Input() experience: number = 0;
  @Input() about: string = '';

  readonly detailsRequested = output<void>();
}
