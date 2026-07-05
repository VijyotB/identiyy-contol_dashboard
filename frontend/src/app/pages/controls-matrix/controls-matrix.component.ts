import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { SodRule } from '../../core/models/models';
import { StatusPillComponent } from '../../shared/status-pill/status-pill.component';
import { severityToTone } from '../../shared/pill-utils';

@Component({
  selector: 'app-controls-matrix',
  standalone: true,
  imports: [CommonModule, StatusPillComponent],
  templateUrl: './controls-matrix.component.html',
  styleUrl: './controls-matrix.component.css',
})
export class ControlsMatrixComponent implements OnInit {
  rules: SodRule[] = [];
  loading = true;
  severityToTone = severityToTone;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getSodRules().subscribe((rules) => {
      this.rules = rules;
      this.loading = false;
    });
  }
}
