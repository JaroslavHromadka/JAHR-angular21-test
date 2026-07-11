import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm',
  imports: [],
  templateUrl: './confirm.html',
  styleUrl: './confirm.scss',
})
export class Confirm {
  public header = input<string>();
  public title = input<string>();

  public result = output<boolean>();

  public confirm() {
    this.result.emit(true);
  }

  public close() {
    this.result.emit(false);
  }
}
