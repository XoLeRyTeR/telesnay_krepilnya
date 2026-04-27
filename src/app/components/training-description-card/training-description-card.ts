import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';

@Component({
  selector: 'app-training-description-card',
  imports: [NzAvatarModule],
  templateUrl: './training-description-card.html',
  styleUrl: './training-description-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrainingDescriptionCard {
  readonly time = input.required<string>();
  readonly durationMinutes = input.required<number>();
  readonly trainerFullName = input.required<string>();
  readonly description = input.required<string>();
}
