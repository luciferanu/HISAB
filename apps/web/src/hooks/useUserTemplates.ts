import { useState, useEffect } from 'react';
import { UserTemplate, ProjectField } from '@hisab/shared';

const STORAGE_KEY = 'hisab_user_templates';

const DEFAULT_USER_TEMPLATES: UserTemplate[] = [
  {
    id: 'usr_tpl_freelance',
    name: 'Freelance Client Billing',
    description: 'Track client billable expenses, hourly milestones, invoices and reimbursement',
    category: 'Business',
    icon: '💼',
    createdAt: '2026-10-01T10:00:00Z',
    fields: [
      { name: 'Milestone / Expense', key: 'milestone', type: 'text', required: true, order: 0, isPrimaryTitle: true, isVisible: true },
      { name: 'Amount', key: 'amount', type: 'currency', required: true, order: 1, isPrimaryAmount: true, isVisible: true, currencySymbol: '₹' },
      { name: 'Date', key: 'date', type: 'date', required: true, order: 2, isVisible: true },
      { name: 'Client Name', key: 'client', type: 'text', required: true, order: 3, isVisible: true },
      { name: 'Status', key: 'status', type: 'dropdown', required: false, order: 4, isVisible: true, options: [
        { id: 'opt_draft', label: 'Draft' },
        { id: 'opt_invoiced', label: 'Invoiced' },
        { id: 'opt_paid', label: 'Paid' },
      ]},
      { name: 'Invoice Ref', key: 'invoice_ref', type: 'text', required: false, order: 5, isVisible: true },
      { name: 'Notes', key: 'notes', type: 'longtext', required: false, order: 6, isVisible: true },
    ],
  },
];

export function useUserTemplates() {
  const [userTemplates, setUserTemplates] = useState<UserTemplate[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {}
    return DEFAULT_USER_TEMPLATES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userTemplates));
    } catch {}
  }, [userTemplates]);

  const saveUserTemplate = (
    name: string,
    description: string,
    category: string,
    icon: string,
    fields: Omit<ProjectField, 'id'>[]
  ): UserTemplate => {
    const newTemplate: UserTemplate = {
      id: `usr_tpl_${Date.now()}`,
      name,
      description,
      category,
      icon,
      fields,
      createdAt: new Date().toISOString(),
    };
    setUserTemplates((prev) => [newTemplate, ...prev]);
    return newTemplate;
  };

  const deleteUserTemplate = (id: string) => {
    setUserTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  return {
    userTemplates,
    saveUserTemplate,
    deleteUserTemplate,
  };
}
