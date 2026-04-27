  import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-request-card',
  imports: [NzAvatarModule, NzButtonModule, NzIconModule],
  templateUrl: './request-card.html',
  styleUrl: './request-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestCard {
  readonly requestId = input.required<number>();
  readonly fullName = input.required<string>();
  readonly createdAt = input.required<string>();
  readonly email = input.required<string>();
  readonly phone = input.required<string>();
  readonly message = input.required<string>();

  readonly approved = output<number>();
  readonly rejected = output<number>();

  onApprove(): void {
    this.approved.emit(this.requestId());
  }

  onReject(): void {
    this.rejected.emit(this.requestId());
  }
}
