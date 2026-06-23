import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-ecosystem',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './ecosystem.component.html'
})
export class EcosystemComponent {
  systems = [
    {
      id: 'sds',
      name: 'Scrap Data System',
      description: 'Scrap and NG transaction management system.',
      badge: 'SDS',
      badgeColor: 'bg-white border border-gray-200 text-gray-800',
      linkColor: 'text-gray-900',
      icon: 'sds'
    },
    {
      id: 'mmds',
      name: 'Technician Manpower',
      description: 'Technician Work Recording and Manpower Management',
      badge: 'MMDS',
      badgeColor: 'bg-white border border-gray-200 text-gray-800',
      linkColor: 'text-gray-900',
      icon: 'mmds'
    },
    {
      id: 'idm',
      name: 'Indirect Material',
      description: 'Material requisition and factory stock management.',
      badge: 'IDM',
      badgeColor: 'bg-white border border-gray-200 text-gray-800',
      linkColor: 'text-gray-900',
      icon: 'idm'
    },
    {
      id: 'mm',
      name: 'Machine Monitor',
      description: 'Real-time dashboard for operational overview.',
      badge: 'MM',
      badgeColor: 'bg-white border border-gray-200 text-gray-800',
      linkColor: 'text-gray-900',
      icon: 'mm'
    },
    {
      id: 'smc',
      name: 'Status Machine',
      description: 'View the total production volume of the machinery',
      badge: 'SMC',
      badgeColor: 'bg-white border border-gray-200 text-gray-800',
      linkColor: 'text-gray-900',
      icon: 'smc'
    },
    {
      id: 'cdb',
      name: 'Cost Dashboard',
      description: 'The Cost Department manages and analyzes',
      badge: 'CDB',
      badgeColor: 'bg-white border border-gray-200 text-gray-800',
      linkColor: 'text-gray-900',
      icon: 'cdb'
    }
  ];
}
