import { useState, useMemo, useEffect } from 'react';
import { ProjectRecord, ProjectField, RecordFilter } from '@hisab/shared';
import { appStorage, isDemoUser } from '@/lib/storage';



// Initial realistic records for Durga Puja 2026 and other demo projects
const INITIAL_RECORDS: Record<string, ProjectRecord[]> = {
  prj_durga_puja_2026: [
    {
      id: 'rec_dp_1',
      projectId: 'prj_durga_puja_2026',
      createdAt: '2026-10-10T09:00:00Z',
      updatedAt: '2026-10-10T09:00:00Z',
      data: {
        fld_dp_expense: 'Main Gate Pandal & Decoration',
        fld_dp_amount: 8500,
        fld_dp_date: '2026-10-10',
        fld_dp_cat: 'Decoration & Flowers',
        fld_dp_vendor: 'XYZ Tent & Decorators',
        fld_dp_bill: 'INV-102',
        fld_dp_paidby: 'Rahul',
        fld_dp_method: 'UPI',
        fld_dp_transport: 'Tata Ace (WB-02-4421)',
        fld_dp_notes: 'Entrance arch fabric, bamboo framework and fairy lighting',
      },
    },
    {
      id: 'rec_dp_2',
      projectId: 'prj_durga_puja_2026',
      createdAt: '2026-10-11T11:30:00Z',
      updatedAt: '2026-10-11T11:30:00Z',
      data: {
        fld_dp_expense: 'Gobindobhog Rice for Bhog',
        fld_dp_amount: 12400,
        fld_dp_date: '2026-10-11',
        fld_dp_cat: 'Bhog / Catering',
        fld_dp_vendor: 'Annapurna Grocery Store',
        fld_dp_bill: 'BILL-882',
        fld_dp_paidby: 'Amit',
        fld_dp_method: 'Cash',
        fld_dp_transport: 'Hand Cart',
        fld_dp_notes: '5 sacks of 25kg premium Gobindobhog rice for Ashtami bhog',
      },
    },
    {
      id: 'rec_dp_3',
      projectId: 'prj_durga_puja_2026',
      createdAt: '2026-10-10T14:00:00Z',
      updatedAt: '2026-10-10T14:00:00Z',
      data: {
        fld_dp_expense: 'Sound System & Stage Lighting',
        fld_dp_amount: 35000,
        fld_dp_date: '2026-10-10',
        fld_dp_cat: 'Sound & Lighting',
        fld_dp_vendor: 'Kolkata Audio Works',
        fld_dp_bill: 'KAW-419',
        fld_dp_paidby: 'Subhas',
        fld_dp_method: 'Bank / Cheque',
        fld_dp_transport: 'Mahindra Bolero Pickup',
        fld_dp_notes: '4 line array speakers, 4 subwoofers, mic kit and 62.5kVA generator setup',
      },
    },
    {
      id: 'rec_dp_4',
      projectId: 'prj_durga_puja_2026',
      createdAt: '2026-10-12T07:15:00Z',
      updatedAt: '2026-10-12T07:15:00Z',
      data: {
        fld_dp_expense: 'Fresh Lotus & Marigold Garlands',
        fld_dp_amount: 6200,
        fld_dp_date: '2026-10-12',
        fld_dp_cat: 'Decoration & Flowers',
        fld_dp_vendor: 'Howrah Flower Wholesale',
        fld_dp_bill: '',
        fld_dp_paidby: 'Rahul',
        fld_dp_method: 'UPI',
        fld_dp_transport: 'Auto Rickshaw',
        fld_dp_notes: '108 lotus flowers for Sandhi Puja + 50 marigold garlands',
      },
    },
    {
      id: 'rec_dp_5',
      projectId: 'prj_durga_puja_2026',
      createdAt: '2026-10-15T16:00:00Z',
      updatedAt: '2026-10-15T16:00:00Z',
      data: {
        fld_dp_expense: 'Head Priest Dakshina & Samagri',
        fld_dp_amount: 15000,
        fld_dp_date: '2026-10-15',
        fld_dp_cat: 'Puja Samagri & Priest',
        fld_dp_vendor: 'Pandit Ramkrishna Shastri',
        fld_dp_bill: '',
        fld_dp_paidby: 'Committee',
        fld_dp_method: 'Cash',
        fld_dp_transport: '',
        fld_dp_notes: 'Complete 5-day rituals honorarium and pure ghee samagri',
      },
    },
  ],
  prj_goa_trip_2026: [
    {
      id: 'rec_gt_1',
      projectId: 'prj_goa_trip_2026',
      createdAt: '2026-11-22T10:00:00Z',
      updatedAt: '2026-11-22T10:00:00Z',
      data: {
        fld_gt_item: 'Beach Villa Booking (5 nights)',
        fld_gt_amount: 28000,
        fld_gt_date: '2026-11-22',
        fld_gt_cat: 'Villa / Stay',
        fld_gt_paidby: 'Ramesh',
        fld_gt_method: 'Card',
        fld_gt_notes: '4BHK private pool villa in Anjuna',
      },
    },
    {
      id: 'rec_gt_2',
      projectId: 'prj_goa_trip_2026',
      createdAt: '2026-11-23T12:00:00Z',
      updatedAt: '2026-11-23T12:00:00Z',
      data: {
        fld_gt_item: 'Scooter Rentals & Petrol',
        fld_gt_amount: 6500,
        fld_gt_date: '2026-11-23',
        fld_gt_cat: 'Scooter & Fuel',
        fld_gt_paidby: 'Vikram',
        fld_gt_method: 'UPI',
        fld_gt_notes: '3 Honda Activas for 5 days + full tank fuel',
      },
    },
    {
      id: 'rec_gt_3',
      projectId: 'prj_goa_trip_2026',
      createdAt: '2026-11-24T20:30:00Z',
      updatedAt: '2026-11-24T20:30:00Z',
      data: {
        fld_gt_item: 'Beach Shack Dinner & Seafood',
        fld_gt_amount: 8000,
        fld_gt_date: '2026-11-24',
        fld_gt_cat: 'Dining & Drinks',
        fld_gt_paidby: 'Ramesh',
        fld_gt_method: 'Card',
        fld_gt_notes: 'Curlies Anjuna sunset dinner',
      },
    },
  ],
  prj_household_monthly: [
    {
      id: 'rec_hh_1',
      projectId: 'prj_household_monthly',
      createdAt: '2026-10-02T08:00:00Z',
      updatedAt: '2026-10-02T08:00:00Z',
      data: {
        fld_hh_item: 'Monthly Grocery & Staples',
        fld_hh_amount: 8450,
        fld_hh_date: '2026-10-02',
        fld_hh_cat: 'Groceries',
        fld_hh_paidby: 'Self',
        fld_hh_method: 'UPI',
        fld_hh_notes: 'Atta, rice, oil, pulses, spices, cleaning supplies from DMart',
      },
    },
    {
      id: 'rec_hh_2',
      projectId: 'prj_household_monthly',
      createdAt: '2026-10-05T09:00:00Z',
      updatedAt: '2026-10-05T09:00:00Z',
      data: {
        fld_hh_item: 'Electricity & Broadband Bill',
        fld_hh_amount: 4280,
        fld_hh_date: '2026-10-05',
        fld_hh_cat: 'Utilities & Bills',
        fld_hh_paidby: 'Self',
        fld_hh_method: 'UPI',
        fld_hh_notes: 'Electricity ₹3,280 + Airtel fiber ₹1,000',
      },
    },
    {
      id: 'rec_hh_3',
      projectId: 'prj_household_monthly',
      createdAt: '2026-10-07T10:00:00Z',
      updatedAt: '2026-10-07T10:00:00Z',
      data: {
        fld_hh_item: 'House Help Monthly Salary',
        fld_hh_amount: 5500,
        fld_hh_date: '2026-10-07',
        fld_hh_cat: 'Domestic Help / Maid',
        fld_hh_paidby: 'Self',
        fld_hh_method: 'Cash',
        fld_hh_notes: 'October monthly salary for cleaning and cooking',
      },
    },
  ],
};

export type RecordSortField = 'date' | 'amount' | 'title';

export function useRecords(projectId: string, fields: ProjectField[]) {
  const [records, setRecords] = useState<ProjectRecord[]>(() => {
    const activeUser = appStorage.getActiveUser();
    const stored = appStorage.getUserItem<ProjectRecord[]>(`records_${projectId}`, activeUser?.email);
    if (stored && Array.isArray(stored)) {
      return stored;
    }
    return isDemoUser(activeUser) ? (INITIAL_RECORDS[projectId] || []) : [];
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<RecordFilter[]>([]);
  const [sortField, setSortField] = useState<RecordSortField>('date');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  useEffect(() => {
    const activeUser = appStorage.getActiveUser();
    appStorage.setUserItem(`records_${projectId}`, records, activeUser?.email);
  }, [projectId, records]);

  // Primary amount field for sum calculations
  const primaryAmountField = useMemo(() => {
    return fields.find((f) => f.isPrimaryAmount && !f.isArchived) || fields.find((f) => f.type === 'currency' && !f.isArchived);
  }, [fields]);

  // Primary title field
  const primaryTitleField = useMemo(() => {
    return fields.find((f) => f.isPrimaryTitle && !f.isArchived) || fields.find((f) => f.type === 'text' && !f.isArchived);
  }, [fields]);

  // Total project spend calculated dynamically from records
  const totalExpense = useMemo(() => {
    if (!primaryAmountField) return 0;
    return records.reduce((sum, r) => {
      const val = parseFloat((r.data ?? r.values ?? {})[primaryAmountField.id] || 0);
      return sum + (isNaN(val) ? 0 : val);
    }, 0);
  }, [records, primaryAmountField]);

  // Evaluate a single dynamic filter against a record
  const matchesFilter = (recData: Record<string, any>, filter: RecordFilter): boolean => {
    const rawVal = recData[filter.fieldId];
    const isEmpty = rawVal === undefined || rawVal === null || String(rawVal).trim() === '';

    switch (filter.operator) {
      case 'is_empty':
        return isEmpty;
      case 'is_not_empty':
        return !isEmpty;
      case 'equals': {
        if (typeof rawVal === 'boolean' || typeof filter.value === 'boolean') {
          return Boolean(rawVal) === Boolean(filter.value);
        }
        return String(rawVal ?? '').toLowerCase() === String(filter.value ?? '').toLowerCase();
      }
      case 'not_equals':
        return String(rawVal ?? '').toLowerCase() !== String(filter.value ?? '').toLowerCase();
      case 'contains':
        return String(rawVal ?? '').toLowerCase().includes(String(filter.value ?? '').toLowerCase());
      case 'greater_than': {
        const num = parseFloat(rawVal);
        const target = parseFloat(filter.value);
        return !isNaN(num) && !isNaN(target) && num >= target;
      }
      case 'less_than': {
        const num = parseFloat(rawVal);
        const target = parseFloat(filter.value);
        return !isNaN(num) && !isNaN(target) && num <= target;
      }
      case 'between': {
        const field = fields.find((f) => f.id === filter.fieldId);
        if (field?.type === 'date') {
          const valStr = String(rawVal ?? '');
          if (!valStr) return false;
          const fromOk = !filter.value || valStr >= String(filter.value);
          const toOk = !filter.secondaryValue || valStr <= String(filter.secondaryValue);
          return fromOk && toOk;
        }
        const num = parseFloat(rawVal);
        if (isNaN(num)) return false;
        const minOk = filter.value === '' || filter.value === undefined || num >= parseFloat(filter.value);
        const maxOk = filter.secondaryValue === '' || filter.secondaryValue === undefined || num <= parseFloat(filter.secondaryValue);
        return minOk && maxOk;
      }
      default:
        return true;
    }
  };

  // Filtered & sorted records
  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return records
      .filter((rec) => {
        const recData = rec.data ?? rec.values ?? {};
        if (query) {
          const matchesQuery = Object.values(recData).some((v) => {
            if (v === undefined || v === null) return false;
            return String(v).toLowerCase().includes(query);
          });
          if (!matchesQuery) return false;
        }

        for (const filter of filters) {
          if (!matchesFilter(recData, filter)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const aData = a.data ?? a.values ?? {};
        const bData = b.data ?? b.values ?? {};
        if (sortField === 'date') {
          const dateField = fields.find((f) => f.type === 'date' && !f.isArchived);
          const aDate = dateField ? (aData[dateField.id] || a.createdAt) : a.createdAt;
          const bDate = dateField ? (bData[dateField.id] || b.createdAt) : b.createdAt;
          const cmp = new Date(bDate).getTime() - new Date(aDate).getTime();
          return sortOrder === 'desc' ? cmp : -cmp;
        }

        if (sortField === 'amount' && primaryAmountField) {
          const aAmt = parseFloat(aData[primaryAmountField.id] || 0);
          const bAmt = parseFloat(bData[primaryAmountField.id] || 0);
          return sortOrder === 'desc' ? bAmt - aAmt : aAmt - bAmt;
        }

        if (sortField === 'title' && primaryTitleField) {
          const aTitle = String(aData[primaryTitleField.id] || '');
          const bTitle = String(bData[primaryTitleField.id] || '');
          const cmp = aTitle.localeCompare(bTitle);
          return sortOrder === 'desc' ? -cmp : cmp;
        }

        return 0;
      });
  }, [records, searchQuery, filters, sortField, sortOrder, fields, primaryAmountField, primaryTitleField]);

  const filteredTotalExpense = useMemo(() => {
    if (!primaryAmountField) return 0;
    return filteredRecords.reduce((sum, r) => {
      const val = parseFloat((r.data ?? r.values ?? {})[primaryAmountField.id] || 0);
      return sum + (isNaN(val) ? 0 : val);
    }, 0);
  }, [filteredRecords, primaryAmountField]);

  const addFilter = (filter: RecordFilter) => {
    setFilters((prev) => [...prev, filter]);
  };

  const removeFilter = (index: number) => {
    setFilters((prev) => prev.filter((_, idx) => idx !== index));
  };

  const clearFilters = () => {
    setFilters([]);
  };

  const addRecord = (data: Record<string, any>) => {
    const newRecord: ProjectRecord = {
      id: `rec_${Date.now()}`,
      projectId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      data,
    };
    setRecords((prev) => [newRecord, ...prev]);
    return newRecord;
  };

  const updateRecord = (id: string, data: Record<string, any>) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              data,
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );
  };

  const deleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  return {
    records,
    filteredRecords,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    addFilter,
    removeFilter,
    clearFilters,
    sortField,
    setSortField,
    sortOrder,
    setSortOrder,
    totalExpense,
    filteredTotalExpense,
    primaryAmountField,
    primaryTitleField,
    addRecord,
    updateRecord,
    deleteRecord,
  };
}
