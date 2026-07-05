import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiService } from '../core/services/api.service';
import { ChainVerification } from '../core/models/models';
import { StatusPillComponent } from '../shared/status-pill/status-pill.component';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, StatusPillComponent],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.css',
})
export class ShellComponent implements OnInit {
  navItems: NavItem[] = [
    { path: '/overview', label: 'Overview', icon: 'grid' },
    { path: '/users', label: 'Users', icon: 'user' },
    { path: '/provisioning', label: 'Provisioning', icon: 'inbox' },
    { path: '/conflicts', label: 'SoD Conflicts', icon: 'alert' },
    { path: '/controls-matrix', label: 'Controls Matrix', icon: 'grid-2' },
    { path: '/audit-log', label: 'Audit Log', icon: 'link' },
  ];

  chain: ChainVerification | null = null;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.refreshChainStatus();
  }

  refreshChainStatus(): void {
    this.api.verifyAuditChain().subscribe((result) => (this.chain = result));
  }
}
