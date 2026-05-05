import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SidebarStateService {
  private _open = new BehaviorSubject<boolean>(typeof window !== 'undefined' && window.innerWidth >= 1024);
  private _collapsed = new BehaviorSubject<boolean>(false);

  open$ = this._open.asObservable();
  collapsed$ = this._collapsed.asObservable();

  get isOpen(): boolean { return this._open.value; }
  get isCollapsed(): boolean { return this._collapsed.value; }

  toggle(): void { this._open.next(!this._open.value); }
  open(): void { this._open.next(true); }
  close(): void { this._open.next(false); }

  toggleCollapse(): void { this._collapsed.next(!this._collapsed.value); }
  setOpenForScreenSize(): void { this._open.next(window.innerWidth >= 1024); }
}
