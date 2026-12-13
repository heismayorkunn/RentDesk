
import { useState } from "react";
import {
  LayoutDashboard,
  Building2,
  Users,
  Wallet,
  Receipt,
  Wrench,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  MoreHorizontal,
  MapPin,
  ChevronDown,
  Home,
  Menu,
  X,
  CheckCircle2,
  BedDouble,
  ArrowLeft,
  DoorOpen,
  Settings2,
  Phone,
  Mail,
  CalendarDays,
  UserPlus,
  ClipboardList,
  Clock3,
  MessageCircle,
  TrendingDown,
  AlertCircle,
  BarChart3,
} from "lucide-react";

import locationData from "./nigeria_locations.json";
import "./App.css";

const initialProperties = [
  {
    id: 1,
    name: "The Residence",
    location: "Maitama, Abuja",
    state: "FCT",
    lga: "Abuja Municipal Area Council",
    units: 12,
    occupied: 10,
    type: "Apartment",
    rent: 850000,
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=700",
  },
  {
    id: 2,
    name: "Greenwood Apartments",
    location: "Gwarinpa, Abuja",
    state: "FCT",
    lga: "Abuja Municipal Area Council",
    units: 8,
    occupied: 7,
    type: "Apartment",
    rent: 650000,
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=700",
  },
  {
    id: 3,
    name: "Skyline Estate",
    location: "Jabi, Abuja",
    state: "FCT",
    lga: "Abuja Municipal Area Council",
    units: 16,
    occupied: 14,
    type: "Estate",
    rent: 1200000,
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=700",
  },
];

const emptyPropertyForm = {
  name: "",
  type: "Apartment",
  state: "",
  lga: "",
  city: "",
  area: "",
  street: "",
  units: "1",
  rent: "",
};

const emptyUnitForm = {
  name: "",
  type: "1 Bedroom Apartment",
  rent: "",
  status: "Vacant",
};

const emptyExpenseForm = {
  propertyId: "",
  unitId: "",
  category: "Repairs & maintenance",
  amount: "",
  expenseDate: new Date().toISOString().split("T")[0],
  vendor: "",
  paymentMethod: "Bank Transfer",
  notes: "",
};

const emptyMaintenanceForm = {
  title: "",
  propertyId: "",
  unitId: "",
  category: "Plumbing",
  priority: "Medium",
  description: "",
  reportedDate: new Date().toISOString().split("T")[0],
  assignedTo: "",
  estimatedCost: "",
  actualCost: "",
  status: "Pending",
};

const emptyTenantForm = {
  fullName: "",
  phone: "",
  email: "",
  propertyId: "",
  unitId: "",
  leaseStart: "",
  leaseEnd: "",
  rent: "",
  paymentFrequency: "Annually",
  emergencyContact: "",
};

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const makeUnits = (count, occupied, rent, propertyId) =>
  Array.from({ length: Math.max(0, Number(count) || 0) }, (_, index) => ({
    id: `${propertyId}-unit-${index + 1}`,
    name: `Unit ${String(index + 1).padStart(2, "0")}`,
    type: "Apartment",
    rent: Number(rent) || 0,
    status: index < (Number(occupied) || 0) ? "Occupied" : "Vacant",
  }));

const normalizeProperty = (property) => {
  if (Array.isArray(property.units)) {
    return {
      ...property,
      units: property.units,
    };
  }

  return {
    ...property,
    units: makeUnits(
      property.units,
      property.occupied,
      property.rent,
      property.id
    ),
  };
};

const getTenantStatus = (tenant) => {
  if (tenant.status === "Pending") return "Pending";
  if (tenant.status === "Expired") return "Expired";

  if (tenant.leaseEnd) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endDate = new Date(`${tenant.leaseEnd}T00:00:00`);

    if (endDate < today) return "Expired";
  }

  return "Active";
};

const formatDate = (date) => {
  if (!date) return "Not set";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const addMonthsToDate = (date, months) => {
  const result = new Date(`${date}T00:00:00`);
  const originalDay = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(originalDay, lastDay));
  return result;
};

const toDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getRentCycleMonths = (frequency) => ({
  Monthly: 1,
  Quarterly: 3,
  Biannually: 6,
  Annually: 12,
}[frequency] || 12);

function App() {
  const [properties, setProperties] = useState(() => {
    try {
      const saved = localStorage.getItem("rentdesk-properties");
      const records = saved ? JSON.parse(saved) : initialProperties;
      return records.map(normalizeProperty);
    } catch {
      return initialProperties.map(normalizeProperty);
    }
  });

  const [tenants, setTenants] = useState(() => {
    try {
      const saved = localStorage.getItem("rentdesk-tenants");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [payments, setPayments] = useState(() => {
  try {
    const saved = localStorage.getItem("rentdesk-payments");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
});

const [maintenanceRequests, setMaintenanceRequests] = useState(() => {
  try {
    const saved = localStorage.getItem("rentdesk-maintenance");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
});
const [expenses, setExpenses] = useState(() => {
  try {
    const saved = localStorage.getItem("rentdesk-expenses");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
});
const [expenseModalOpen, setExpenseModalOpen] = useState(false);
const [expenseForm, setExpenseForm] = useState(emptyExpenseForm);
const [editingExpenseId, setEditingExpenseId] = useState(null);
const [expenseSearch, setExpenseSearch] = useState("");
const [expenseCategoryFilter, setExpenseCategoryFilter] = useState("All");
const [leaseSearch, setLeaseSearch] = useState("");
const [leaseFilter, setLeaseFilter] = useState("All");
const [maintenanceModalOpen, setMaintenanceModalOpen] = useState(false);
const [maintenanceForm, setMaintenanceForm] = useState(emptyMaintenanceForm);
const [maintenanceStatusFilter, setMaintenanceStatusFilter] = useState("All");
const [maintenanceSearch, setMaintenanceSearch] = useState("");
const [reminderSearch, setReminderSearch] = useState("");
const [reminderFilter, setReminderFilter] = useState("All");
const [reminderSentRecords, setReminderSentRecords] = useState(() => {
  try {
    const saved = localStorage.getItem("rentdesk-reminders-sent");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
});
const [reminderHistory, setReminderHistory] = useState(() => {
  try {
    const saved = localStorage.getItem("rentdesk-reminder-history");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
});

const [paymentModalOpen, setPaymentModalOpen] = useState(false);

const [paymentForm, setPaymentForm] = useState({
  tenantId: "",
  amount: "",
  paymentDate: new Date().toISOString().split("T")[0],
  paymentMethod: "Bank Transfer",
  reference: "",
  notes: "",
});

  const getTenantPayments = (tenantId) =>
    payments.filter((payment) => String(payment.tenantId) === String(tenantId));

  const getTenantTotalPaid = (tenantId) =>
    getTenantPayments(tenantId).reduce(
      (total, payment) => total + Number(payment.amount || 0), 0
    );

  const getTenantBalance = (tenant) =>
    Math.max(Number(tenant.rent || 0) - getTenantTotalPaid(tenant.id), 0);

  const getPaymentStatus = (tenant) => {
    const paid = getTenantTotalPaid(tenant.id);
    const agreedRent = Number(tenant.rent || 0);
    if (paid <= 0) return "Unpaid";
    if (paid < agreedRent) return "Partially Paid";
    return "Paid";
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [tenantModalOpen, setTenantModalOpen] = useState(false);

  const [form, setForm] = useState(emptyPropertyForm);
  const [unitForm, setUnitForm] = useState(emptyUnitForm);
  const [tenantForm, setTenantForm] = useState(emptyTenantForm);

  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [selectedTenantId, setSelectedTenantId] = useState(null);

  const [successMessage, setSuccessMessage] = useState("");
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [previousPage, setPreviousPage] = useState("dashboard");
  const [tenantSearch, setTenantSearch] = useState("");
  const [tenantFilter, setTenantFilter] = useState("All");
  const [reportRange, setReportRange] = useState("6");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigateToPage = (page) => {
    setSelectedPropertyId(null);
    setSelectedTenantId(null);
    setCurrentPage(page);
    setSidebarOpen(false);
  };

  const openProperty = (propertyId) => {
    setPreviousPage(currentPage);
    setSelectedPropertyId(propertyId);
  };

  const closeProperty = () => {
    setSelectedPropertyId(null);
    setCurrentPage(previousPage);
  };

  const selectedProperty =
    properties.find((property) => property.id === selectedPropertyId) || null;

  const selectedTenant =
    tenants.find((tenant) => tenant.id === selectedTenantId) || null;

  const selectedState = locationData.states.find(
    (state) => state.name === form.state
  );

  const availableLgas = selectedState?.lgas || [];

  const selectedLga = availableLgas.find(
    (lga) => lga.name === form.lga
  );

  const availableAreas = selectedLga?.areas || [];

  const saveProperties = (updatedProperties) => {
    setProperties(updatedProperties);

    try {
      localStorage.setItem(
        "rentdesk-properties",
        JSON.stringify(updatedProperties)
      );
    } catch (error) {
      console.error("Could not save properties:", error);
      setSuccessMessage("Your property changes could not be saved.");
    }
  };

  const saveTenants = (updatedTenants) => {
    setTenants(updatedTenants);
    try {
      localStorage.setItem("rentdesk-tenants", JSON.stringify(updatedTenants));
    } catch (error) {
      console.error("Could not save tenants:", error);
      setSuccessMessage("Your tenant records could not be saved.");
    }
  };

  const savePayments = (updatedPayments) => {
    setPayments(updatedPayments);
    try {
      localStorage.setItem("rentdesk-payments", JSON.stringify(updatedPayments));
    } catch (error) {
      console.error("Could not save payments:", error);
      setSuccessMessage("Your payment records could not be saved.");
    }
  };

  const openPaymentModal = (tenantId = "") => {
    setPaymentForm({
      tenantId: tenantId ? String(tenantId) : "",
      amount: "",
      paymentDate: new Date().toISOString().split("T")[0],
      paymentMethod: "Bank Transfer",
      reference: "",
      notes: "",
    });
    setPaymentModalOpen(true);
  };

  const closePaymentModal = () => setPaymentModalOpen(false);

  const updatePaymentForm = (field, value) => {
    setPaymentForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleRecordPayment = (event) => {
    event.preventDefault();

    if (!paymentForm.tenantId || !paymentForm.amount || !paymentForm.paymentDate || !paymentForm.paymentMethod) {
      showSuccess("Please complete all required payment details.");
      return;
    }

    const amount = Number(paymentForm.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      showSuccess("Please enter a valid payment amount.");
      return;
    }

    const tenant = tenants.find((item) => String(item.id) === String(paymentForm.tenantId));
    if (!tenant) {
      showSuccess("Please select a valid tenant.");
      return;
    }

    const property = properties.find((item) => String(item.id) === String(tenant.propertyId));
    const unit = property?.units?.find((item) => String(item.id) === String(tenant.unitId));

    const newPayment = {
      id: `PAY-${Date.now()}`,
      tenantId: tenant.id,
      tenantName: tenant.fullName,
      propertyId: tenant.propertyId,
      propertyName: property?.name || tenant.propertyName || "Unknown Property",
      unitId: tenant.unitId,
      unitName: unit?.name || tenant.unitName || "Unknown Unit",
      amount,
      paymentDate: paymentForm.paymentDate,
      paymentMethod: paymentForm.paymentMethod,
      reference: paymentForm.reference.trim(),
      notes: paymentForm.notes.trim(),
      createdAt: new Date().toISOString(),
    };

    savePayments([newPayment, ...payments]);
    closePaymentModal();
    showSuccess(`Payment of ${formatMoney(amount)} recorded for ${tenant.fullName}.`);
  };

  const showSuccess = (message) => {
    setSuccessMessage(message);
    window.setTimeout(() => setSuccessMessage(""), 4000);
  };

  const updateForm = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  // EXPENSE MANAGEMENT

  const saveExpenses = (updatedExpenses) => {
    setExpenses(updatedExpenses);
    try {
      localStorage.setItem("rentdesk-expenses", JSON.stringify(updatedExpenses));
    } catch (error) {
      console.error("Could not save expenses:", error);
      showSuccess("Your expense records could not be saved.");
    }
  };

  const openExpenseModal = (expense = null) => {
    if (expense) {
      setEditingExpenseId(expense.id);
      setExpenseForm({
        propertyId: String(expense.propertyId || ""),
        unitId: String(expense.unitId || ""),
        category: expense.category || "Other",
        amount: String(expense.amount || ""),
        expenseDate: expense.expenseDate || new Date().toISOString().split("T")[0],
        vendor: expense.vendor || "",
        paymentMethod: expense.paymentMethod || "Bank Transfer",
        notes: expense.notes || "",
      });
    } else {
      setEditingExpenseId(null);
      setExpenseForm({ ...emptyExpenseForm, propertyId: properties[0] ? String(properties[0].id) : "" });
    }
    setExpenseModalOpen(true);
  };

  const closeExpenseModal = () => {
    setExpenseModalOpen(false);
    setEditingExpenseId(null);
    setExpenseForm(emptyExpenseForm);
  };

  const updateExpenseForm = (field, value) => {
    setExpenseForm((current) => ({
      ...current,
      [field]: value,
      ...(field === "propertyId" ? { unitId: "" } : {}),
    }));
  };

  const selectedExpenseProperty = properties.find(
    (property) => String(property.id) === String(expenseForm.propertyId)
  );

  const handleSaveExpense = (event) => {
    event.preventDefault();
    const amount = Number(expenseForm.amount);
    const property = properties.find((item) => String(item.id) === String(expenseForm.propertyId));
    const unit = property?.units?.find((item) => String(item.id) === String(expenseForm.unitId));
    if (!property || !expenseForm.category || !expenseForm.expenseDate || !Number.isFinite(amount) || amount <= 0) {
      showSuccess("Please enter a property, category, valid amount and expense date.");
      return;
    }
    const expenseData = {
      propertyId: property.id,
      propertyName: property.name,
      unitId: unit?.id || "",
      unitName: unit?.name || "Whole property",
      category: expenseForm.category,
      amount,
      expenseDate: expenseForm.expenseDate,
      vendor: expenseForm.vendor.trim(),
      paymentMethod: expenseForm.paymentMethod,
      notes: expenseForm.notes.trim(),
      updatedAt: new Date().toISOString(),
    };
    if (editingExpenseId) {
      saveExpenses(expenses.map((item) => item.id === editingExpenseId ? { ...item, ...expenseData } : item));
      showSuccess("Expense record updated.");
    } else {
      saveExpenses([{ id: `EXP-${Date.now()}`, ...expenseData, createdAt: new Date().toISOString() }, ...expenses]);
      showSuccess("Expense recorded successfully.");
    }
    closeExpenseModal();
  };

  const deleteExpense = (expenseId) => {
    if (!window.confirm("Delete this expense record? This action cannot be undone.")) return;
    saveExpenses(expenses.filter((expense) => expense.id !== expenseId));
    showSuccess("Expense record deleted.");
  };

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const totalExpenses = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const monthlyExpenses = expenses
    .filter((expense) => String(expense.expenseDate || "").slice(0, 7) === currentMonthKey)
    .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const filteredExpenses = expenses.filter((expense) => {
    const search = expenseSearch.toLowerCase();
    const matchesSearch = [expense.propertyName, expense.unitName, expense.category, expense.vendor, expense.notes]
      .some((value) => String(value || "").toLowerCase().includes(search));
    const matchesCategory = expenseCategoryFilter === "All" || expense.category === expenseCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  // LEASE EXPIRY MANAGEMENT
  const getLeaseExpiryDetails = (tenant) => {
    if (!tenant.leaseEnd) return { status: "No end date", daysRemaining: null };
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    const endDate = new Date(`${tenant.leaseEnd}T00:00:00`);
    const daysRemaining = Math.ceil((endDate.getTime() - todayDate.getTime()) / 86400000);
    if (daysRemaining < 0 || tenant.status === "Expired") return { status: "Expired", daysRemaining };
    if (daysRemaining <= 30) return { status: "Within 30 days", daysRemaining };
    if (daysRemaining <= 60) return { status: "31–60 days", daysRemaining };
    if (daysRemaining <= 90) return { status: "61–90 days", daysRemaining };
    return { status: "Active", daysRemaining };
  };

  const leaseRecords = tenants.map((tenant) => ({
    ...tenant,
    ...getLeaseExpiryDetails(tenant),
    renewalIntent: tenant.renewalIntent || "Undecided",
  }));
  const filteredLeaseRecords = leaseRecords.filter((tenant) => {
    const search = leaseSearch.toLowerCase();
    const matchesSearch = [tenant.fullName, tenant.phone, tenant.propertyName, tenant.unitName]
      .some((value) => String(value || "").toLowerCase().includes(search));
    const matchesFilter = leaseFilter === "All" || tenant.status === leaseFilter;
    return matchesSearch && matchesFilter;
  });
  const leaseExpiredCount = leaseRecords.filter((tenant) => tenant.status === "Expired").length;
  const lease30Count = leaseRecords.filter((tenant) => tenant.status === "Within 30 days").length;
  const lease60Count = leaseRecords.filter((tenant) => tenant.status === "31–60 days").length;
  const lease90Count = leaseRecords.filter((tenant) => tenant.status === "61–90 days").length;

  const updateRenewalIntent = (tenantId, renewalIntent) => {
    const updatedTenants = tenants.map((tenant) =>
      String(tenant.id) === String(tenantId) ? { ...tenant, renewalIntent } : tenant
    );
    saveTenants(updatedTenants);
    showSuccess("Tenant renewal intention updated.");
  };

  // MAINTENANCE MANAGEMENT

  const saveMaintenanceRequests = (updatedRequests) => {
    setMaintenanceRequests(updatedRequests);
    try {
      localStorage.setItem("rentdesk-maintenance", JSON.stringify(updatedRequests));
    } catch (error) {
      console.error("Could not save maintenance requests:", error);
      showSuccess("Your maintenance request could not be saved.");
    }
  };

  const openMaintenanceModal = () => {
    setMaintenanceForm(emptyMaintenanceForm);
    setMaintenanceModalOpen(true);
  };

  const closeMaintenanceModal = () => {
    setMaintenanceModalOpen(false);
    setMaintenanceForm(emptyMaintenanceForm);
  };

  const updateMaintenanceForm = (field, value) => {
    setMaintenanceForm((current) => ({
      ...current,
      [field]: value,
      ...(field === "propertyId" ? { unitId: "" } : {}),
    }));
  };

  const selectedMaintenanceProperty = properties.find(
    (property) => String(property.id) === String(maintenanceForm.propertyId)
  );

  const handleAddMaintenanceRequest = (event) => {
    event.preventDefault();

    if (
      !maintenanceForm.title.trim() ||
      !maintenanceForm.propertyId ||
      !maintenanceForm.description.trim() ||
      !maintenanceForm.reportedDate
    ) {
      showSuccess("Please complete all required maintenance details.");
      return;
    }

    const property = properties.find(
      (item) => String(item.id) === String(maintenanceForm.propertyId)
    );
    const unit = property?.units.find(
      (item) => String(item.id) === String(maintenanceForm.unitId)
    );

    if (!property) {
      showSuccess("Please select a valid property.");
      return;
    }

    const estimatedCost = maintenanceForm.estimatedCost ? Number(maintenanceForm.estimatedCost) : 0;
    const actualCost = maintenanceForm.actualCost ? Number(maintenanceForm.actualCost) : 0;
    if (!Number.isFinite(estimatedCost) || estimatedCost < 0 || !Number.isFinite(actualCost) || actualCost < 0) {
      showSuccess("Please enter valid maintenance costs.");
      return;
    }

    const newRequest = {
      id: `MNT-${Date.now()}`,
      title: maintenanceForm.title.trim(),
      propertyId: property.id,
      propertyName: property.name,
      unitId: unit?.id || "",
      unitName: unit?.name || "Whole property",
      category: maintenanceForm.category,
      priority: maintenanceForm.priority,
      description: maintenanceForm.description.trim(),
      reportedDate: maintenanceForm.reportedDate,
      assignedTo: maintenanceForm.assignedTo.trim(),
      estimatedCost,
      actualCost,
      status: maintenanceForm.status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    saveMaintenanceRequests([newRequest, ...maintenanceRequests]);
    closeMaintenanceModal();
    showSuccess(`Maintenance request "${newRequest.title}" was created.`);
  };

  const updateMaintenanceStatus = (requestId, status) => {
    const updatedRequests = maintenanceRequests.map((request) =>
      request.id === requestId
        ? { ...request, status, updatedAt: new Date().toISOString() }
        : request
    );
    saveMaintenanceRequests(updatedRequests);
    showSuccess("Maintenance request status updated.");
  };

  const maintenanceOpenCount = maintenanceRequests.filter(
    (request) => request.status === "Pending" || request.status === "In Progress"
  ).length;
  const maintenancePendingCount = maintenanceRequests.filter((request) => request.status === "Pending").length;
  const maintenanceInProgressCount = maintenanceRequests.filter((request) => request.status === "In Progress").length;
  const maintenanceCompletedCount = maintenanceRequests.filter((request) => request.status === "Completed").length;

  const filteredMaintenanceRequests = maintenanceRequests.filter((request) => {
    const search = maintenanceSearch.toLowerCase();
    const matchesSearch =
      request.title.toLowerCase().includes(search) ||
      request.propertyName.toLowerCase().includes(search) ||
      request.unitName.toLowerCase().includes(search) ||
      request.category.toLowerCase().includes(search) ||
      request.id.toLowerCase().includes(search);
    const matchesStatus = maintenanceStatusFilter === "All" || request.status === maintenanceStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // PROPERTY MANAGEMENT

  const openPropertyModal = () => {
    setForm(emptyPropertyForm);
    setSuccessMessage("");
    setModalOpen(true);
  };

  const closePropertyModal = () => {
    setModalOpen(false);
    setForm(emptyPropertyForm);
  };

  const handleAddProperty = (event) => {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.state ||
      !form.lga ||
      !form.city.trim() ||
      !form.street.trim() ||
      Number(form.units) < 1 ||
      Number(form.rent) <= 0
    ) {
      return;
    }

    const propertyId = Date.now();

    const newProperty = {
      id: propertyId,
      name: form.name.trim(),
      type: form.type,
      state: form.state,
      lga: form.lga,
      city: form.city.trim(),
      area: form.area.trim(),
      street: form.street.trim(),
      location: [form.area, form.city, form.state]
        .filter(Boolean)
        .join(", "),
      units: makeUnits(
        Number(form.units),
        0,
        Number(form.rent),
        propertyId
      ),
      rent: Number(form.rent),
      image:
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=700",
    };

    saveProperties([newProperty, ...properties]);
    setModalOpen(false);
    setForm(emptyPropertyForm);
    showSuccess(`${newProperty.name} was added successfully.`);
  };

  // UNIT MANAGEMENT

  const openUnitModal = () => {
    setUnitForm({
      ...emptyUnitForm,
      rent: String(selectedProperty?.rent || ""),
    });
    setUnitModalOpen(true);
  };

  const closeUnitModal = () => {
    setUnitModalOpen(false);
    setUnitForm(emptyUnitForm);
  };

  const handleAddUnit = (event) => {
    event.preventDefault();

    if (
      !selectedProperty ||
      !unitForm.name.trim() ||
      Number(unitForm.rent) <= 0
    ) {
      return;
    }

    const newUnit = {
      id: `${selectedProperty.id}-${Date.now()}`,
      name: unitForm.name.trim(),
      type: unitForm.type,
      rent: Number(unitForm.rent),
      status: unitForm.status,
    };

    const updatedProperties = properties.map((property) =>
      property.id === selectedProperty.id
        ? {
            ...property,
            units: [...property.units, newUnit],
          }
        : property
    );

    saveProperties(updatedProperties);
    closeUnitModal();
    showSuccess(`${newUnit.name} was added successfully.`);
  };

  const updateUnitStatus = (propertyId, unitId, status) => {
    const assignedTenant = tenants.find(
      (tenant) =>
        String(tenant.propertyId) === String(propertyId) &&
        String(tenant.unitId) === String(unitId) &&
        getTenantStatus(tenant) === "Active"
    );

    if (assignedTenant && status === "Vacant") {
      showSuccess(
        "This unit has an active tenant. End the tenancy before marking it vacant."
      );
      return;
    }

    const updatedProperties = properties.map((property) =>
      property.id === propertyId
        ? {
            ...property,
            units: property.units.map((unit) =>
              unit.id === unitId ? { ...unit, status } : unit
            ),
          }
        : property
    );

    saveProperties(updatedProperties);
    showSuccess("Unit status updated successfully.");
  };

  // TENANT MANAGEMENT

  const openTenantModal = () => {
    setTenantForm(emptyTenantForm);
    setTenantModalOpen(true);
    setSelectedTenantId(null);
  };

  const closeTenantModal = () => {
    setTenantModalOpen(false);
    setTenantForm(emptyTenantForm);
  };

  const selectedTenantProperty = properties.find(
    (property) => String(property.id) === String(tenantForm.propertyId)
  );

  const availableTenantUnits =
    selectedTenantProperty?.units.filter((unit) => {
      const alreadyAssigned = tenants.some(
        (tenant) =>
          String(tenant.propertyId) === String(tenantForm.propertyId) &&
          String(tenant.unitId) === String(unit.id) &&
          getTenantStatus(tenant) === "Active"
      );

      return unit.status === "Vacant" && !alreadyAssigned;
    }) || [];

  const updateTenantForm = (field, value) => {
    setTenantForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleAddTenant = (event) => {
    event.preventDefault();

    if (
      !tenantForm.fullName.trim() ||
      !tenantForm.phone.trim() ||
      !tenantForm.propertyId ||
      !tenantForm.unitId ||
      !tenantForm.leaseStart ||
      !tenantForm.leaseEnd ||
      Number(tenantForm.rent) <= 0
    ) {
      return;
    }

    const startDate = new Date(`${tenantForm.leaseStart}T00:00:00`);
    const endDate = new Date(`${tenantForm.leaseEnd}T00:00:00`);

    if (endDate <= startDate) {
      showSuccess("Lease end date must be after the lease start date.");
      return;
    }

    const property = properties.find(
      (item) => String(item.id) === String(tenantForm.propertyId)
    );

    const unit = property?.units.find(
      (item) => String(item.id) === String(tenantForm.unitId)
    );

    if (!property || !unit || unit.status !== "Vacant") {
      showSuccess("This unit is no longer available. Please select another.");
      return;
    }

    const alreadyAssigned = tenants.some(
      (tenant) =>
        String(tenant.propertyId) === String(property.id) &&
        String(tenant.unitId) === String(unit.id) &&
        getTenantStatus(tenant) === "Active"
    );

    if (alreadyAssigned) {
      showSuccess("This unit already has an active tenant.");
      return;
    }

    const newTenant = {
      id: Date.now(),
      fullName: tenantForm.fullName.trim(),
      phone: tenantForm.phone.trim(),
      email: tenantForm.email.trim(),
      emergencyContact: tenantForm.emergencyContact.trim(),
      propertyId: property.id,
      propertyName: property.name,
      unitId: unit.id,
      unitName: unit.name,
      unitType: unit.type,
      leaseStart: tenantForm.leaseStart,
      leaseEnd: tenantForm.leaseEnd,
      rent: Number(tenantForm.rent),
      paymentFrequency: tenantForm.paymentFrequency,
      status: "Active",
      createdAt: new Date().toISOString(),
    };

    const updatedProperties = properties.map((item) =>
      item.id === property.id
        ? {
            ...item,
            units: item.units.map((currentUnit) =>
              currentUnit.id === unit.id
                ? { ...currentUnit, status: "Occupied" }
                : currentUnit
            ),
          }
        : item
    );

    saveProperties(updatedProperties);
    saveTenants([newTenant, ...tenants]);

    closeTenantModal();
    setCurrentPage("tenants");
    showSuccess(`${newTenant.fullName} was added and assigned successfully.`);
  };

  const endTenancy = (tenantId) => {
    const tenant = tenants.find((item) => item.id === tenantId);

    if (!tenant) return;

    const updatedTenants = tenants.map((item) =>
      item.id === tenantId
        ? { ...item, status: "Expired" }
        : item
    );

    const updatedProperties = properties.map((property) =>
      String(property.id) === String(tenant.propertyId)
        ? {
            ...property,
            units: property.units.map((unit) =>
              String(unit.id) === String(tenant.unitId)
                ? { ...unit, status: "Vacant" }
                : unit
            ),
          }
        : property
    );

    saveTenants(updatedTenants);
    saveProperties(updatedProperties);
    setSelectedTenantId(null);

    showSuccess(`Tenancy for ${tenant.fullName} has been ended.`);
  };

  const totalUnits = properties.reduce(
    (total, property) => total + property.units.length,
    0
  );

  const occupiedUnits = properties.reduce(
    (total, property) =>
      total +
      property.units.filter((unit) => unit.status === "Occupied").length,
    0
  );

  const vacantUnits = properties.reduce(
    (total, property) =>
      total +
      property.units.filter((unit) => unit.status === "Vacant").length,
    0
  );

  const maintenanceUnits = properties.reduce(
    (total, property) =>
      total +
      property.units.filter((unit) => unit.status === "Maintenance").length,
    0
  );

  const occupancyRate =
    totalUnits > 0
      ? Math.round((occupiedUnits / totalUnits) * 100)
      : 0;

  const propertyOccupied = selectedProperty
    ? selectedProperty.units.filter((unit) => unit.status === "Occupied").length
    : 0;

  const propertyVacant = selectedProperty
    ? selectedProperty.units.filter((unit) => unit.status === "Vacant").length
    : 0;

  const propertyMaintenance = selectedProperty
    ? selectedProperty.units.filter((unit) => unit.status === "Maintenance").length
    : 0;

  const propertyOccupancy = selectedProperty?.units.length
    ? Math.round(
        (propertyOccupied / selectedProperty.units.length) * 100
      )
    : 0;

  const activeTenants = tenants.filter(
    (tenant) => getTenantStatus(tenant) === "Active"
  );

  const expiredTenants = tenants.filter(
    (tenant) => getTenantStatus(tenant) === "Expired"
  );

  const pendingTenants = tenants.filter(
    (tenant) => getTenantStatus(tenant) === "Pending"
  );

  const totalPaymentsCollected = payments.reduce(
    (total, payment) => total + Number(payment.amount || 0), 0
  );
  const totalOutstanding = activeTenants.reduce(
    (total, tenant) => total + getTenantBalance(tenant), 0
  );

  // REPORTS & ANALYTICS: figures are calculated from saved payment, expense,
  // property, unit and tenant records. Monthly totals use the dates entered
  // on each transaction rather than the date the record was created.
  const reportMonthCount = Number(reportRange) || 6;
  const reportMonthlyData = Array.from({ length: reportMonthCount }, (_, index) => {
    const monthDate = new Date();
    monthDate.setDate(1);
    monthDate.setHours(0, 0, 0, 0);
    monthDate.setMonth(monthDate.getMonth() - (reportMonthCount - index - 1));
    const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, "0")}`;
    const collected = payments
      .filter((payment) => String(payment.paymentDate || "").slice(0, 7) === monthKey)
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    const spent = expenses
      .filter((expense) => String(expense.expenseDate || "").slice(0, 7) === monthKey)
      .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    return {
      key: monthKey,
      label: monthDate.toLocaleDateString("en-NG", { month: "short", year: "2-digit" }),
      collected,
      expenses: spent,
      net: collected - spent,
    };
  });
  const reportChartMax = Math.max(
    1,
    ...reportMonthlyData.flatMap((month) => [month.collected, month.expenses])
  );
  const reportNetIncome = totalPaymentsCollected - totalExpenses;
  const reportPropertyData = properties.map((property) => {
    const propertyPayments = payments
      .filter((payment) => String(payment.propertyId) === String(property.id))
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    const propertyExpenses = expenses
      .filter((expense) => String(expense.propertyId) === String(property.id))
      .reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    const propertyOccupiedUnits = property.units.filter((unit) => unit.status === "Occupied").length;
    const propertyTotalUnits = property.units.length;
    return {
      ...property,
      collected: propertyPayments,
      expenses: propertyExpenses,
      net: propertyPayments - propertyExpenses,
      occupancy: propertyTotalUnits ? Math.round((propertyOccupiedUnits / propertyTotalUnits) * 100) : 0,
      occupiedUnits: propertyOccupiedUnits,
      totalUnits: propertyTotalUnits,
    };
  });
  const paidTenants = activeTenants.filter((tenant) => getPaymentStatus(tenant) === "Paid");
  const partiallyPaidTenants = activeTenants.filter((tenant) => getPaymentStatus(tenant) === "Partially Paid");
  const unpaidTenants = activeTenants.filter((tenant) => getPaymentStatus(tenant) === "Unpaid");

  // RENT REMINDERS: calculate the current rent cycle from each tenant's lease start and frequency.
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const rentReminders = activeTenants
    .filter((tenant) => tenant.leaseStart)
    .map((tenant) => {
      const cycleMonths = getRentCycleMonths(tenant.paymentFrequency);
      const leaseStart = new Date(`${tenant.leaseStart}T00:00:00`);
      let periodIndex = 0;
      let cycleStart = new Date(leaseStart);
      let nextDueDate = addMonthsToDate(tenant.leaseStart, cycleMonths);

      // Keep every due date anchored to the original lease date (including month-end leases).
      while (nextDueDate <= today) {
        periodIndex += 1;
        cycleStart = addMonthsToDate(tenant.leaseStart, periodIndex * cycleMonths);
        nextDueDate = addMonthsToDate(tenant.leaseStart, (periodIndex + 1) * cycleMonths);
      }

      const dueDate = toDateKey(cycleStart);
      const nextDueDateKey = toDateKey(nextDueDate);
      const cyclePayments = getTenantPayments(tenant.id).filter((payment) => {
        if (!payment.paymentDate) return false;
        return payment.paymentDate >= dueDate && payment.paymentDate < nextDueDateKey;
      });
      const amountPaid = cyclePayments.reduce((total, payment) => total + Number(payment.amount || 0), 0);
      const rentAmount = Number(tenant.rent || 0);
      const balance = Math.max(rentAmount - amountPaid, 0);
      const due = new Date(`${dueDate}T00:00:00`);
      const reminderKey = `${tenant.id}-${dueDate}`;
      let status = "Upcoming";

      if (balance <= 0 && rentAmount > 0) status = "Paid";
      else if (due.getTime() === today.getTime()) status = "Due Today";
      else if (due < today) status = "Overdue";

      return {
        id: reminderKey,
        tenantId: tenant.id,
        tenantName: tenant.fullName,
        phone: tenant.phone,
        email: tenant.email,
        propertyName: tenant.propertyName,
        unitName: tenant.unitName,
        rentAmount,
        amountPaid,
        balance,
        paymentFrequency: tenant.paymentFrequency || "Annually",
        dueDate,
        nextDueDate: nextDueDateKey,
        status,
        reminderSent: reminderSentRecords.includes(reminderKey),
      };
    });

  const filteredRentReminders = rentReminders.filter((reminder) => {
    const search = reminderSearch.toLowerCase();
    const matchesSearch = [reminder.tenantName, reminder.phone, reminder.propertyName, reminder.unitName]
      .some((value) => String(value || "").toLowerCase().includes(search));
    const matchesFilter = reminderFilter === "All" || reminder.status === reminderFilter;
    return matchesSearch && matchesFilter;
  });

  const reminderDueCount = rentReminders.filter((item) => item.status === "Due Today").length;
  const reminderOverdueCount = rentReminders.filter((item) => item.status === "Overdue").length;
  const reminderUpcomingCount = rentReminders.filter((item) => item.status === "Upcoming").length;
  const reminderPaidCount = rentReminders.filter((item) => item.status === "Paid").length;

  const addReminderHistoryEntry = (reminder, channel, action) => {
    const entry = {
      id: `RH-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      reminderId: reminder.id,
      tenantId: reminder.tenantId,
      tenantName: reminder.tenantName,
      propertyName: reminder.propertyName,
      unitName: reminder.unitName,
      channel,
      action,
      balance: reminder.balance,
      dueDate: reminder.dueDate,
      createdAt: new Date().toISOString(),
    };
    const updated = [entry, ...reminderHistory];
    setReminderHistory(updated);
    try {
      localStorage.setItem("rentdesk-reminder-history", JSON.stringify(updated));
    } catch (error) {
      console.error("Could not save reminder history:", error);
    }
  };

  const markReminderAsSent = (reminder) => {
    const reminderId = reminder.id;
    const updated = reminderSentRecords.includes(reminderId)
      ? reminderSentRecords
      : [...reminderSentRecords, reminderId];
    setReminderSentRecords(updated);
    try {
      localStorage.setItem("rentdesk-reminders-sent", JSON.stringify(updated));
      addReminderHistoryEntry(reminder, "WhatsApp", "Marked as sent");
      showSuccess("Reminder activity saved to history.");
    } catch (error) {
      console.error("Could not save reminder status:", error);
      showSuccess("Reminder status could not be saved.");
    }
  };

  const getWhatsAppReminderLink = (reminder) => {
    let phone = String(reminder.phone || "").replace(/\D/g, "");
    if (phone.startsWith("0")) phone = `234${phone.slice(1)}`;
    if (!phone) return "";

    const message = [
      `Hello ${reminder.tenantName || "there"},`,
      "This is a friendly rent payment reminder from RentDesk.",
      `Property: ${reminder.propertyName || "N/A"}`,
      `Unit: ${reminder.unitName || "N/A"}`,
      `Rent amount: ${formatMoney(reminder.rentAmount)}`,
      `Amount paid: ${formatMoney(reminder.amountPaid)}`,
      `Outstanding balance: ${formatMoney(reminder.balance)}`,
      `Due date: ${formatDate(reminder.dueDate)}`,
      reminder.status === "Overdue"
        ? "Our records show this rent is overdue. Kindly let us know when payment can be expected."
        : "Kindly make payment by the due date, or contact us if you have already paid.",
      "Thank you.",
    ].join("\n");

    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  const filteredTenants = tenants.filter((tenant) => {
    const search = tenantSearch.toLowerCase();

    const matchesSearch =
      tenant.fullName.toLowerCase().includes(search) ||
      tenant.phone.toLowerCase().includes(search) ||
      tenant.propertyName.toLowerCase().includes(search) ||
      tenant.unitName.toLowerCase().includes(search);

    const status = getTenantStatus(tenant);
    const matchesFilter =
      tenantFilter === "All" || status === tenantFilter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Home size={22} />
          </div>
          <span>
            Rent<span className="brand-accent">Desk</span>
          </span>
        </div>

        <div className="workspace">
          <span className="workspace-label">WORKSPACE</span>
          <div className="workspace-card">
            <div className="workspace-avatar">R</div>
            <div>
              <strong>My Workspace</strong>
              <small>Property management</small>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>

        <nav className="navigation">
          <span className="nav-label">MAIN MENU</span>

          <button
            className={`nav-item ${
              currentPage === "dashboard" && !selectedProperty ? "active" : ""
            }`}
            type="button"
            onClick={() => navigateToPage("dashboard")}
          >
            <LayoutDashboard size={19} /> Dashboard
          </button>

          <button
            className={`nav-item ${
              currentPage === "properties" || selectedProperty ? "active" : ""
            }`}
            type="button"
            onClick={() => navigateToPage("properties")}
          >
            <Building2 size={19} /> Properties
          </button>

          <button
            className={`nav-item ${
              currentPage === "tenants" ? "active" : ""
            }`}
            type="button"
            onClick={() => navigateToPage("tenants")}
          >
            <Users size={19} /> Tenants
          </button>

          <button
            className={`nav-item ${
              currentPage === "payments" ? "active" : ""
            }`}
            type="button"
            onClick={() => navigateToPage("payments")}
          >
            <Wallet size={19} /> Payments
          </button>

          <button
            className={`nav-item ${
              currentPage === "transactions" ? "active" : ""
            }`}
            type="button"
            onClick={() => navigateToPage("transactions")}
          >
            <Receipt size={19} /> Transactions
          </button>

          <button
            className={`nav-item ${currentPage === "reports" ? "active" : ""}`}
            type="button"
            onClick={() => navigateToPage("reports")}
          >
            <BarChart3 size={19} /> Reports & analytics
          </button>

          <button
            className={`nav-item ${currentPage === "expenses" ? "active" : ""}`}
            type="button"
            onClick={() => navigateToPage("expenses")}
          >
            <TrendingDown size={19} /> Expenses
          </button>

          <button
            className={`nav-item ${currentPage === "leases" ? "active" : ""}`}
            type="button"
            onClick={() => navigateToPage("leases")}
          >
            <CalendarDays size={19} /> Lease expiry
          </button>

          <button
            className={`nav-item ${
              currentPage === "maintenance" ? "active" : ""
            }`}
            type="button"
            onClick={() => navigateToPage("maintenance")}
          >
            <Wrench size={19} /> Maintenance
          </button>

          <span className="nav-label second-label">MANAGEMENT</span>

          <button
            className={`nav-item ${
              currentPage === "reminders" ? "active" : ""
            }`}
            type="button"
            onClick={() => navigateToPage("reminders")}
          >
            <Bell size={19} /> Rent reminders
            <span className="nav-count">4</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">?</div>
            <strong>Need some help?</strong>
            <p>Visit our help centre for assistance.</p>
            <button type="button">Visit help centre</button>
          </div>

          <div className="profile">
            <div className="profile-avatar">II</div>
            <div className="profile-details">
              <strong>Isaiah Igoh</strong>
              <small>Administrator</small>
            </div>
            <MoreHorizontal size={20} />
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="mobile-menu-button"
              type="button"
              aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((open) => !open)}
            >
              {sidebarOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
            <span>Workspace</span>
            <span className="breadcrumb-divider">/</span>
            <strong>
              {selectedProperty
                ? selectedProperty.name
                : selectedTenant
                ? selectedTenant.fullName
                : {
                    dashboard: "Dashboard",
                    properties: "Properties",
                    tenants: "Tenants",
                    payments: "Payments",
                    transactions: "Transactions",
                    reports: "Reports & analytics",
                    maintenance: "Maintenance",
                    reminders: "Rent reminders",
                  }[currentPage]}
            </strong>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
              <kbd>⌘ K</kbd>
            </div>

            <button className="notification-button" type="button">
              <Bell size={19} />
              <span></span>
            </button>

            <div className="topbar-avatar">II</div>
          </div>
        </header>

        <div className="dashboard-container">
          {successMessage && (
            <div className="success-banner">
              <CheckCircle2 size={18} />
              {successMessage}
            </div>
          )}

          {/* PROPERTY DETAILS */}

          {selectedProperty ? (
            <>
              <section className="welcome-section property-detail-welcome">
                <div>
                  <button
                    className="back-button"
                    type="button"
                    onClick={closeProperty}
                  >
                    <ArrowLeft size={17} />
                    {previousPage === "dashboard"
                      ? "Back to dashboard"
                      : "Back to properties"}
                  </button>

                  <p className="date-label">PROPERTY MANAGEMENT</p>
                  <h1>{selectedProperty.name}</h1>
                  <p className="welcome-subtitle">
                    <MapPin size={15} /> {selectedProperty.location}
                  </p>
                </div>

                <button
                  className="primary-button"
                  type="button"
                  onClick={openUnitModal}
                >
                  <Plus size={18} /> Add unit
                </button>
              </section>

              <section className="property-detail-banner">
                <img
                  src={selectedProperty.image}
                  alt={selectedProperty.name}
                />
                <div className="property-detail-overlay">
                  <span className="property-detail-tag">
                    {selectedProperty.type}
                  </span>
                  <h2>{selectedProperty.name}</h2>
                  <p>
                    <MapPin size={15} />{" "}
                    {[
                      selectedProperty.street,
                      selectedProperty.area,
                      selectedProperty.city,
                      selectedProperty.state,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              </section>

              <section className="stats-grid detail-stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total units</span>
                    <div className="stat-icon blue">
                      <BedDouble size={20} />
                    </div>
                  </div>
                  <h2>{selectedProperty.units.length}</h2>
                  <p>Registered units</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Occupied</span>
                    <div className="stat-icon green">
                      <Users size={20} />
                    </div>
                  </div>
                  <h2>{propertyOccupied}</h2>
                  <p>{propertyOccupancy}% occupancy</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Vacant</span>
                    <div className="stat-icon orange">
                      <Home size={20} />
                    </div>
                  </div>
                  <h2>{propertyVacant}</h2>
                  <p>Available units</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Maintenance</span>
                    <div className="stat-icon purple">
                      <Wrench size={20} />
                    </div>
                  </div>
                  <h2>{propertyMaintenance}</h2>
                  <p>Units under maintenance</p>
                </div>
              </section>

              <section className="panel unit-management-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Units in this property</h3>
                    <p>Manage individual units and their occupancy status</p>
                  </div>

                  <button
                    className="text-button"
                    type="button"
                    onClick={openUnitModal}
                  >
                    Add unit <Plus size={16} />
                  </button>
                </div>

                {selectedProperty.units.length === 0 ? (
                  <div className="empty-units">
                    <div className="empty-units-icon">
                      <DoorOpen size={28} />
                    </div>
                    <h3>No units added yet</h3>
                    <p>
                      Start by adding the apartments, rooms or spaces in this
                      property.
                    </p>
                    <button
                      className="primary-button"
                      type="button"
                      onClick={openUnitModal}
                    >
                      <Plus size={17} /> Add your first unit
                    </button>
                  </div>
                ) : (
                  <div className="unit-grid">
                    {selectedProperty.units.map((unit) => {
                      const unitTenant = tenants.find(
                        (tenant) =>
                          String(tenant.propertyId) ===
                            String(selectedProperty.id) &&
                          String(tenant.unitId) === String(unit.id) &&
                          getTenantStatus(tenant) === "Active"
                      );

                      return (
                        <div className="unit-card" key={unit.id}>
                          <div className="unit-card-top">
                            <div className="unit-icon">
                              <DoorOpen size={20} />
                            </div>
                            <span
                              className={`status-badge ${unit.status.toLowerCase()}`}
                            >
                              {unit.status}
                            </span>
                          </div>

                          <h4>{unit.name}</h4>
                          <p className="unit-type">{unit.type}</p>

                          {unitTenant && (
                            <p className="unit-type">
                              Tenant: {unitTenant.fullName}
                            </p>
                          )}

                          <div className="unit-rent">
                            <strong>{formatMoney(unit.rent)}</strong>
                            <span>per year</span>
                          </div>

                          <div className="unit-status-control">
                            <label htmlFor={`status-${unit.id}`}>
                              <Settings2 size={14} /> Update status
                            </label>
                            <select
                              id={`status-${unit.id}`}
                              value={unit.status}
                              onChange={(event) =>
                                updateUnitStatus(
                                  selectedProperty.id,
                                  unit.id,
                                  event.target.value
                                )
                              }
                            >
                              <option value="Vacant">Vacant</option>
                              <option value="Occupied">Occupied</option>
                              <option value="Maintenance">Maintenance</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="panel property-information-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Property information</h3>
                    <p>Basic details about this property</p>
                  </div>
                </div>

                <div className="property-information-grid">
                  <div>
                    <span>Property type</span>
                    <strong>{selectedProperty.type}</strong>
                  </div>
                  <div>
                    <span>State</span>
                    <strong>{selectedProperty.state}</strong>
                  </div>
                  <div>
                    <span>LGA / Area Council</span>
                    <strong>{selectedProperty.lga}</strong>
                  </div>
                  <div>
                    <span>Indicative rent per unit</span>
                    <strong>{formatMoney(selectedProperty.rent)}</strong>
                  </div>
                </div>
              </section>
            </>

          /* TENANT DETAILS */

          ) : selectedTenant ? (
            <>
              <section className="welcome-section">
                <div>
                  <button
                    className="back-button"
                    type="button"
                    onClick={() => setSelectedTenantId(null)}
                  >
                    <ArrowLeft size={17} /> Back to tenants
                  </button>
                  <p className="date-label">TENANT PROFILE</p>
                  <h1>{selectedTenant.fullName}</h1>
                  <p className="welcome-subtitle">
                    Tenant information and lease details.
                  </p>
                </div>
              </section>

              <section className="stats-grid detail-stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Tenancy status</span>
                    <div className="stat-icon green">
                      <CheckCircle2 size={20} />
                    </div>
                  </div>
                  <h2 style={{ fontSize: "22px" }}>
                    {getTenantStatus(selectedTenant)}
                  </h2>
                  <p>Current tenancy record</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Agreed rent</span>
                    <div className="stat-icon blue">
                      <Wallet size={20} />
                    </div>
                  </div>
                  <h2 style={{ fontSize: "22px" }}>
                    {formatMoney(selectedTenant.rent)}
                  </h2>
                  <p>{selectedTenant.paymentFrequency} payment frequency</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Lease start</span>
                    <div className="stat-icon purple">
                      <CalendarDays size={20} />
                    </div>
                  </div>
                  <h2 style={{ fontSize: "20px" }}>
                    {formatDate(selectedTenant.leaseStart)}
                  </h2>
                  <p>Lease commencement</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Lease end</span>
                    <div className="stat-icon orange">
                      <CalendarDays size={20} />
                    </div>
                  </div>
                  <h2 style={{ fontSize: "20px" }}>
                    {formatDate(selectedTenant.leaseEnd)}
                  </h2>
                  <p>Lease expiry date</p>
                </div>
              </section>

              <section className="panel property-information-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Personal information</h3>
                    <p>Contact details for this tenant</p>
                  </div>
                </div>

                <div className="property-information-grid">
                  <div>
                    <span>Full name</span>
                    <strong>{selectedTenant.fullName}</strong>
                  </div>
                  <div>
                    <span>Phone number</span>
                    <strong>{selectedTenant.phone}</strong>
                  </div>
                  <div>
                    <span>Email address</span>
                    <strong>{selectedTenant.email || "Not provided"}</strong>
                  </div>
                  <div>
                    <span>Emergency contact</span>
                    <strong>
                      {selectedTenant.emergencyContact || "Not provided"}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="panel property-information-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Rental information</h3>
                    <p>Property, unit and lease information</p>
                  </div>
                </div>

                <div className="property-information-grid">
                  <div>
                    <span>Property</span>
                    <strong>{selectedTenant.propertyName}</strong>
                  </div>
                  <div>
                    <span>Unit</span>
                    <strong>{selectedTenant.unitName}</strong>
                  </div>
                  <div>
                    <span>Unit type</span>
                    <strong>{selectedTenant.unitType}</strong>
                  </div>
                  <div>
                    <span>Payment frequency</span>
                    <strong>{selectedTenant.paymentFrequency}</strong>
                  </div>
                </div>

                {getTenantStatus(selectedTenant) === "Active" && (
                  <div style={{ marginTop: "24px" }}>
                    <button
                      className="cancel-button"
                      type="button"
                      onClick={() => endTenancy(selectedTenant.id)}
                    >
                      End tenancy
                    </button>
                  </div>
                )}
              </section>

              <section className="panel property-information-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Payment overview</h3>
                    <p>Recorded payments against this tenant's agreed rent</p>
                  </div>
                  {getTenantStatus(selectedTenant) === "Active" && (
                    <button className="primary-button" type="button" onClick={() => openPaymentModal(selectedTenant.id)}>
                      <Plus size={17} /> Record payment
                    </button>
                  )}
                </div>
                <div className="property-information-grid">
                  <div><span>Agreed rent</span><strong>{formatMoney(selectedTenant.rent)}</strong></div>
                  <div><span>Total paid</span><strong>{formatMoney(getTenantTotalPaid(selectedTenant.id))}</strong></div>
                  <div><span>Outstanding balance</span><strong>{formatMoney(getTenantBalance(selectedTenant))}</strong></div>
                  <div><span>Payment status</span><strong>{getPaymentStatus(selectedTenant)}</strong></div>
                </div>
                <div className="table-wrapper" style={{ marginTop: "22px" }}>
                  <table>
                    <thead><tr><th>DATE</th><th>METHOD</th><th>REFERENCE</th><th>AMOUNT</th></tr></thead>
                    <tbody>
                      {getTenantPayments(selectedTenant.id).length === 0 ? (
                        <tr><td colSpan="4" style={{ textAlign: "center", padding: "22px" }}>No payments recorded for this tenant yet.</td></tr>
                      ) : getTenantPayments(selectedTenant.id).map((payment) => (
                        <tr key={payment.id}>
                          <td>{formatDate(payment.paymentDate)}</td>
                          <td>{payment.paymentMethod}</td>
                          <td>{payment.reference || "—"}</td>
                          <td className="amount">{formatMoney(payment.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>

          /* DASHBOARD */

          ) : currentPage === "dashboard" ? (
            <>
              <section className="welcome-section">
                <div>
                  <p className="date-label">
                    {new Intl.DateTimeFormat("en-NG", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })
                      .format(new Date())
                      .toUpperCase()}
                  </p>

                  <h1>Good afternoon, Isaiah 👋</h1>

                  <p className="welcome-subtitle">
                    Here's what's happening with your properties today.
                  </p>
                </div>

                <button
                  className="primary-button"
                  type="button"
                  onClick={openPropertyModal}
                >
                  <Plus size={18} /> Add property
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total properties</span>
                    <div className="stat-icon green">
                      <Building2 size={20} />
                    </div>
                  </div>
                  <h2>{properties.length}</h2>
                  <p>In your workspace</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total units</span>
                    <div className="stat-icon blue">
                      <BedDouble size={20} />
                    </div>
                  </div>
                  <h2>{totalUnits}</h2>
                  <p>{occupiedUnits} currently occupied</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Occupied units</span>
                    <div className="stat-icon purple">
                      <Users size={20} />
                    </div>
                  </div>
                  <h2>{occupiedUnits}</h2>
                  <p>{occupancyRate}% portfolio occupancy</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Vacant units</span>
                    <div className="stat-icon orange">
                      <Home size={20} />
                    </div>
                  </div>
                  <h2>{vacantUnits}</h2>
                  <p>{maintenanceUnits} under maintenance</p>
                </div>
              </section>

              <section className="middle-grid">
                <div className="panel occupancy-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Property occupancy</h3>
                      <p>Overview of your property portfolio</p>
                    </div>
                    <button className="period-button" type="button">
                      All properties <ChevronDown size={15} />
                    </button>
                  </div>

                  <div className="occupancy-content">
                    <div
                      className="donut-chart"
                      style={{
                        background: `conic-gradient(#15965b 0 ${occupancyRate}%, #e9f1eb ${occupancyRate}% 100%)`,
                      }}
                    >
                      <div className="donut-center">
                        <strong>{occupancyRate}%</strong>
                        <span>Occupancy</span>
                      </div>
                    </div>

                    <div className="occupancy-legend">
                      <div>
                        <span className="legend-dot occupied"></span>
                        <div>
                          <strong>Occupied</strong>
                          <small>{occupiedUnits} units</small>
                        </div>
                      </div>

                      <div>
                        <span className="legend-dot vacant"></span>
                        <div>
                          <strong>Vacant</strong>
                          <small>{vacantUnits} units</small>
                        </div>
                      </div>

                      <div>
                        <span className="legend-dot maintenance"></span>
                        <div>
                          <strong>Maintenance</strong>
                          <small>{maintenanceUnits} units</small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="panel collection-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Rent collection</h3>
                      <p>Monthly collection performance</p>
                    </div>
                    <button className="period-button" type="button">
                      2026 <ChevronDown size={15} />
                    </button>
                  </div>

                  <div className="collection-summary">
                    <div>
                      <strong>₦18.4M</strong>
                      <span>Demo collection figure</span>
                    </div>
                    <span className="collection-percentage">78%</span>
                  </div>

                  <div className="progress-track">
                    <div className="progress-value"></div>
                  </div>

                  <div className="collection-footer">
                    <span>Target: ₦23.5M</span>
                    <span>₦5.1M remaining</span>
                  </div>

                  <div className="collection-insight">
                    <ArrowUpRight size={17} />
                    <span>Illustrative collection performance.</span>
                  </div>
                </div>
              </section>

              <section className="panel properties-panel" id="properties">
                <div className="panel-heading">
                  <div>
                    <h3>Your properties</h3>
                    <p>Open a property to manage its units</p>
                  </div>

                  <button
                    className="text-button"
                    type="button"
                    onClick={openPropertyModal}
                  >
                    Add property <Plus size={16} />
                  </button>
                </div>

                <div className="property-grid">
                  {properties.map((property) => {
                    const occupied = property.units.filter(
                      (unit) => unit.status === "Occupied"
                    ).length;

                    const rate = property.units.length
                      ? Math.round((occupied / property.units.length) * 100)
                      : 0;

                    return (
                      <button
                        className="property-card property-card-button"
                        key={property.id}
                        type="button"
                        onClick={() => openProperty(property.id)}
                      >
                        <div className="property-image">
                          <img src={property.image} alt={property.name} />
                          <span className="property-status">Active</span>
                          <span className="property-more">
                            <ArrowUpRight size={19} />
                          </span>
                        </div>

                        <div className="property-info">
                          <h4>{property.name}</h4>
                          <p>
                            <MapPin size={14} /> {property.location}
                          </p>

                          <div className="property-footer">
                            <span>
                              {occupied}/{property.units.length} units occupied
                            </span>
                            <strong>{rate}%</strong>
                          </div>

                          <div className="mini-progress">
                            <div style={{ width: `${rate}%` }}></div>
                          </div>

                          {property.rent > 0 && (
                            <p className="property-rent">
                              Indicative rent: {formatMoney(property.rent)}
                            </p>
                          )}

                          <span className="open-property-link">
                            Manage property <ArrowUpRight size={14} />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="panel transactions-panel" id="transactions">
                <div className="panel-heading">
                  <div>
                    <h3>Recent transactions</h3>
                    <p>Latest rent payments recorded in your workspace</p>
                  </div>
                  <button className="text-button" type="button" onClick={() => navigateToPage("transactions")}>
                    View all <ArrowUpRight size={16} />
                  </button>
                </div>

                {payments.length === 0 ? (
                  <div className="empty-units">
                    <div className="empty-units-icon"><Receipt size={28} /></div>
                    <h3>No payments recorded yet</h3>
                    <p>Once you record a tenant payment, it will appear here.</p>
                    {activeTenants.length > 0 && (
                      <button className="primary-button" type="button" onClick={() => openPaymentModal()}>
                        <Plus size={17} /> Record payment
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr><th>TENANT</th><th>PROPERTY</th><th>DATE</th><th>AMOUNT</th><th>METHOD</th></tr>
                      </thead>
                      <tbody>
                        {payments.slice(0, 5).map((payment) => (
                          <tr key={payment.id}>
                            <td><strong>{payment.tenantName}</strong></td>
                            <td>{payment.propertyName} · {payment.unitName}</td>
                            <td>{formatDate(payment.paymentDate)}</td>
                            <td className="amount">{formatMoney(payment.amount)}</td>
                            <td>{payment.paymentMethod}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="panel properties-panel">
                <div className="panel-heading">
                  <div>
                    <h3>All properties</h3>
                    <p>{properties.length} registered properties</p>
                  </div>
                </div>

                {properties.length === 0 ? (
                  <div className="empty-units">
                    <div className="empty-units-icon">
                      <Building2 size={28} />
                    </div>
                    <h3>No properties yet</h3>
                    <p>
                      Add your first property to start managing your portfolio.
                    </p>
                    <button
                      className="primary-button"
                      type="button"
                      onClick={openPropertyModal}
                    >
                      <Plus size={17} /> Add property
                    </button>
                  </div>
                ) : (
                  <div className="property-grid">
                    {properties.map((property) => {
                      const occupied = property.units.filter(
                        (unit) => unit.status === "Occupied"
                      ).length;

                      const rate = property.units.length
                        ? Math.round(
                            (occupied / property.units.length) * 100
                          )
                        : 0;

                      return (
                        <button
                          className="property-card property-card-button"
                          key={property.id}
                          type="button"
                          onClick={() => openProperty(property.id)}
                        >
                          <div className="property-image">
                            <img src={property.image} alt={property.name} />
                            <span className="property-status">Active</span>
                            <span className="property-more">
                              <ArrowUpRight size={19} />
                            </span>
                          </div>

                          <div className="property-info">
                            <h4>{property.name}</h4>
                            <p>
                              <MapPin size={14} /> {property.location}
                            </p>
                            <div className="property-footer">
                              <span>
                                {occupied}/{property.units.length} units
                                occupied
                              </span>
                              <strong>{rate}%</strong>
                            </div>
                            <div className="mini-progress">
                              <div style={{ width: `${rate}%` }}></div>
                            </div>
                            <span className="open-property-link">
                              Manage property <ArrowUpRight size={14} />
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            </>

          /* TENANTS PAGE */

          ) : currentPage === "tenants" ? (
            <>
              <section className="welcome-section">
                <div>
                  <p className="date-label">TENANT MANAGEMENT</p>
                  <h1>Your tenants</h1>
                  <p className="welcome-subtitle">
                    Manage tenant profiles, lease agreements and unit
                    assignments.
                  </p>
                </div>

                <button
                  className="primary-button"
                  type="button"
                  onClick={openTenantModal}
                >
                  <UserPlus size={18} /> Add tenant
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total tenants</span>
                    <div className="stat-icon blue">
                      <Users size={20} />
                    </div>
                  </div>
                  <h2>{tenants.length}</h2>
                  <p>Registered tenant profiles</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Active tenants</span>
                    <div className="stat-icon green">
                      <CheckCircle2 size={20} />
                    </div>
                  </div>
                  <h2>{activeTenants.length}</h2>
                  <p>Currently occupying units</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Expired leases</span>
                    <div className="stat-icon orange">
                      <CalendarDays size={20} />
                    </div>
                  </div>
                  <h2>{expiredTenants.length}</h2>
                  <p>Lease end date has passed</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Pending tenants</span>
                    <div className="stat-icon purple">
                      <Users size={20} />
                    </div>
                  </div>
                  <h2>{pendingTenants.length}</h2>
                  <p>Awaiting activation</p>
                </div>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Tenant directory</h3>
                    <p>
                      {tenants.length} tenant records in your workspace
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    flexWrap: "wrap",
                    alignItems: "center",
                    marginBottom: "22px",
                  }}
                >
                  <div
                    className="search-box"
                    style={{ flex: "1", minWidth: "220px" }}
                  >
                    <Search size={17} />
                    <input
                      placeholder="Search tenants, phone or property..."
                      value={tenantSearch}
                      onChange={(event) =>
                        setTenantSearch(event.target.value)
                      }
                    />
                  </div>

                  <select
                    value={tenantFilter}
                    onChange={(event) =>
                      setTenantFilter(event.target.value)
                    }
                    style={{
                      padding: "12px 15px",
                      border: "1px solid #e2e8e4",
                      borderRadius: "9px",
                      background: "#fff",
                      color: "#263b32",
                      font: "inherit",
                    }}
                  >
                    <option value="All">All statuses</option>
                    <option value="Active">Active</option>
                    <option value="Expired">Expired</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>

                {filteredTenants.length === 0 ? (
                  <div className="empty-units">
                    <div className="empty-units-icon">
                      <Users size={28} />
                    </div>
                    <h3>
                      {tenants.length === 0
                        ? "No tenants added yet"
                        : "No matching tenants"}
                    </h3>
                    <p>
                      {tenants.length === 0
                        ? "Add your first tenant and assign them to an available unit."
                        : "Try changing your search or status filter."}
                    </p>

                    {tenants.length === 0 && (
                      <button
                        className="primary-button"
                        type="button"
                        onClick={openTenantModal}
                      >
                        <UserPlus size={17} /> Add your first tenant
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>TENANT</th>
                          <th>CONTACT</th>
                          <th>PROPERTY / UNIT</th>
                          <th>ANNUAL RENT</th>
                          <th>LEASE END</th>
                          <th>STATUS</th>
                          <th></th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredTenants.map((tenant) => {
                          const status = getTenantStatus(tenant);

                          return (
                            <tr key={tenant.id}>
                              <td>
                                <strong>{tenant.fullName}</strong>
                              </td>
                              <td>
                                <div>{tenant.phone}</div>
                                <small>{tenant.email || "No email"}</small>
                              </td>
                              <td>
                                <strong>{tenant.propertyName}</strong>
                                <div>{tenant.unitName}</div>
                              </td>
                              <td className="amount">
                                {formatMoney(tenant.rent)}
                              </td>
                              <td>{formatDate(tenant.leaseEnd)}</td>
                              <td>
                                <span
                                  className={`status ${
                                    status === "Active"
                                      ? "paid"
                                      : status === "Expired"
                                      ? "pending"
                                      : "pending"
                                  }`}
                                >
                                  {status}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedTenantId(tenant.id)
                                  }
                                  style={{
                                    border: "none",
                                    background: "transparent",
                                    color: "#15965b",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                  }}
                                >
                                  View
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>

          /* TRANSACTIONS PAGE */

          ) : currentPage === "reports" ? (
            <>
              <section className="welcome-section">
                <div>
                  <p className="date-label">PORTFOLIO PERFORMANCE</p>
                  <h1>Reports & analytics</h1>
                  <p className="welcome-subtitle">Understand rent collection, operating costs and occupancy across your properties.</p>
                </div>
                <button className="primary-button" type="button" onClick={() => navigateToPage("expenses")}>
                  <TrendingDown size={17} /> Manage expenses
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top"><span>Total rent collected</span><div className="stat-icon green"><Wallet size={20} /></div></div>
                  <h2 style={{ fontSize: "22px" }}>{formatMoney(totalPaymentsCollected)}</h2>
                  <p>All recorded payment entries</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Outstanding balance</span><div className="stat-icon orange"><Receipt size={20} /></div></div>
                  <h2 style={{ fontSize: "22px" }}>{formatMoney(totalOutstanding)}</h2>
                  <p>Against active tenants' agreed rent</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Total expenses</span><div className="stat-icon red"><TrendingDown size={20} /></div></div>
                  <h2 style={{ fontSize: "22px" }}>{formatMoney(totalExpenses)}</h2>
                  <p>All recorded operating costs</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Net recorded cash flow</span><div className="stat-icon blue"><BarChart3 size={20} /></div></div>
                  <h2 style={{ fontSize: "22px", color: reportNetIncome < 0 ? "#c4473d" : "#24764b" }}>{formatMoney(reportNetIncome)}</h2>
                  <p>Rent collected minus recorded expenses</p>
                </div>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top"><span>Occupancy rate</span><div className="stat-icon green"><Building2 size={20} /></div></div>
                  <h2>{occupancyRate}%</h2>
                  <p>{occupiedUnits} occupied of {totalUnits} total units</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Vacant units</span><div className="stat-icon orange"><Home size={20} /></div></div>
                  <h2>{vacantUnits}</h2>
                  <p>Units currently marked vacant</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Active tenants</span><div className="stat-icon blue"><Users size={20} /></div></div>
                  <h2>{activeTenants.length}</h2>
                  <p>Current active tenancies</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Properties tracked</span><div className="stat-icon purple"><Building2 size={20} /></div></div>
                  <h2>{properties.length}</h2>
                  <p>Properties in this workspace</p>
                </div>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading" style={{ alignItems: "center", flexWrap: "wrap" }}>
                  <div><h3>Income vs expenses</h3><p>Monthly totals based on recorded transaction dates</p></div>
                  <select value={reportRange} onChange={(event) => setReportRange(event.target.value)} aria-label="Select report period" style={{ minWidth: "145px", border: "1px solid #dce5df", borderRadius: "10px", padding: "9px 12px", color: "#34443b", background: "#fff" }}>
                    <option value="6">Last 6 months</option>
                    <option value="12">Last 12 months</option>
                  </select>
                </div>
                <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", marginBottom: "20px", color: "#66756c", fontSize: "12px" }}>
                  <span><span style={{ display: "inline-block", width: "9px", height: "9px", borderRadius: "3px", background: "#27845c", marginRight: "6px" }} /> Rent collected</span>
                  <span><span style={{ display: "inline-block", width: "9px", height: "9px", borderRadius: "3px", background: "#e0a044", marginRight: "6px" }} /> Expenses</span>
                </div>
                {payments.length === 0 && expenses.length === 0 ? (
                  <div className="empty-units">
                    <div className="empty-units-icon"><BarChart3 size={28} /></div>
                    <h3>No financial activity yet</h3>
                    <p>Once you record rent payments and expenses, monthly performance will appear here.</p>
                    <button className="primary-button" type="button" onClick={() => navigateToPage("payments")}><Wallet size={17} /> View rent payments</button>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: `repeat(${reportMonthlyData.length}, minmax(0, 1fr))`, gap: "clamp(6px, 2vw, 18px)", alignItems: "end", minHeight: "230px", padding: "12px 2px 0" }}>
                    {reportMonthlyData.map((month) => (
                      <div key={month.key} style={{ minWidth: 0, textAlign: "center" }}>
                        <div style={{ height: "175px", display: "flex", alignItems: "end", justifyContent: "center", gap: "5px", borderBottom: "1px solid #e8eee9", padding: "0 2px" }}>
                          <div title={`Collected: ${formatMoney(month.collected)}`} style={{ width: "min(32%, 28px)", height: `${Math.max(month.collected > 0 ? 3 : 0, (month.collected / reportChartMax) * 100)}%`, background: "#27845c", borderRadius: "5px 5px 0 0", minHeight: month.collected > 0 ? "4px" : "0" }} />
                          <div title={`Expenses: ${formatMoney(month.expenses)}`} style={{ width: "min(32%, 28px)", height: `${Math.max(month.expenses > 0 ? 3 : 0, (month.expenses / reportChartMax) * 100)}%`, background: "#e0a044", borderRadius: "5px 5px 0 0", minHeight: month.expenses > 0 ? "4px" : "0" }} />
                        </div>
                        <div style={{ color: "#718078", fontSize: "11px", marginTop: "9px", whiteSpace: "nowrap" }}>{month.label}</div>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", flexWrap: "wrap", borderTop: "1px solid #edf1ee", marginTop: "18px", paddingTop: "16px" }}>
                  <div><span style={{ color: "#718078", fontSize: "12px" }}>Collected in selected period</span><strong style={{ display: "block", marginTop: "4px" }}>{formatMoney(reportMonthlyData.reduce((sum, month) => sum + month.collected, 0))}</strong></div>
                  <div><span style={{ color: "#718078", fontSize: "12px" }}>Expenses in selected period</span><strong style={{ display: "block", marginTop: "4px" }}>{formatMoney(reportMonthlyData.reduce((sum, month) => sum + month.expenses, 0))}</strong></div>
                  <div><span style={{ color: "#718078", fontSize: "12px" }}>Net in selected period</span><strong style={{ display: "block", marginTop: "4px" }}>{formatMoney(reportMonthlyData.reduce((sum, month) => sum + month.net, 0))}</strong></div>
                </div>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading"><div><h3>Property performance</h3><p>Recorded income, expenses and occupancy for each property</p></div></div>
                {reportPropertyData.length === 0 ? (
                  <div className="empty-units"><div className="empty-units-icon"><Building2 size={28} /></div><h3>No properties yet</h3><p>Add a property to start tracking portfolio performance.</p><button className="primary-button" type="button" onClick={() => navigateToPage("properties")}><Plus size={17} /> Add property</button></div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>PROPERTY</th><th>OCCUPANCY</th><th>RENT COLLECTED</th><th>EXPENSES</th><th>NET RECORDED</th></tr></thead>
                      <tbody>
                        {reportPropertyData.map((property) => (
                          <tr key={property.id}>
                            <td><strong>{property.name}</strong><div>{property.location || "Location not set"}</div></td>
                            <td>{property.occupancy}% <span style={{ color: "#718078", fontSize: "11px" }}>({property.occupiedUnits}/{property.totalUnits})</span></td>
                            <td className="amount">{formatMoney(property.collected)}</td>
                            <td className="amount">{formatMoney(property.expenses)}</td>
                            <td className="amount" style={{ color: property.net < 0 ? "#c4473d" : "#24764b" }}>{formatMoney(property.net)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
              <p style={{ color: "#718078", fontSize: "12px", marginTop: "14px" }}>Reports use the payment and expense entries currently saved in this browser. Net recorded cash flow is a simple total of recorded payments minus recorded expenses; it is not an accounting statement. Outstanding balance is calculated using each active tenant’s agreed rent less all payments recorded against that tenant.</p>
            </>
          ) : currentPage === "transactions" ? (
            <>
              <section className="welcome-section">
                <div>
                  <p className="date-label">FINANCIAL RECORDS</p>
                  <h1>Transactions</h1>
                  <p className="welcome-subtitle">Review actual rent payments recorded in your workspace.</p>
                </div>
                <button className="primary-button" type="button" onClick={() => openPaymentModal()} disabled={activeTenants.length === 0}>
                  <Plus size={18} /> Record payment
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top"><span>Total collected</span><div className="stat-icon green"><Wallet size={20} /></div></div>
                  <h2 style={{ fontSize: "22px" }}>{formatMoney(totalPaymentsCollected)}</h2>
                  <p>All recorded payments</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Payment records</span><div className="stat-icon blue"><Receipt size={20} /></div></div>
                  <h2>{payments.length}</h2>
                  <p>Saved transaction entries</p>
                </div>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading"><div><h3>Transaction history</h3><p>Payments recorded by you or your team</p></div></div>
                {payments.length === 0 ? (
                  <div className="empty-units">
                    <div className="empty-units-icon"><Receipt size={28} /></div>
                    <h3>No transactions yet</h3>
                    <p>Recorded rent payments will appear here.</p>
                    {activeTenants.length > 0 && <button className="primary-button" type="button" onClick={() => openPaymentModal()}><Plus size={17} /> Record first payment</button>}
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>TENANT</th><th>PROPERTY / UNIT</th><th>DATE</th><th>METHOD</th><th>REFERENCE</th><th>AMOUNT</th></tr></thead>
                      <tbody>
                        {payments.map((payment) => (
                          <tr key={payment.id}>
                            <td><strong>{payment.tenantName}</strong></td>
                            <td><strong>{payment.propertyName}</strong><div>{payment.unitName}</div></td>
                            <td>{formatDate(payment.paymentDate)}</td>
                            <td>{payment.paymentMethod}</td>
                            <td>{payment.reference || "—"}</td>
                            <td className="amount">{formatMoney(payment.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>

          /* PAYMENTS, MAINTENANCE AND REMINDERS */

          ) : currentPage === "payments" ? (
            <>
              <section className="welcome-section">
                <div>
                  <p className="date-label">RENT COLLECTION</p>
                  <h1>Rent payments</h1>
                  <p className="welcome-subtitle">Record tenant payments, monitor balances and review payment activity.</p>
                </div>
                <button className="primary-button" type="button" onClick={() => openPaymentModal()} disabled={activeTenants.length === 0}>
                  <Plus size={18} /> Record payment
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top"><span>Total collected</span><div className="stat-icon green"><Wallet size={20} /></div></div>
                  <h2 style={{ fontSize: "22px" }}>{formatMoney(totalPaymentsCollected)}</h2>
                  <p>{payments.length} payment records</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Outstanding balance</span><div className="stat-icon orange"><Receipt size={20} /></div></div>
                  <h2 style={{ fontSize: "22px" }}>{formatMoney(totalOutstanding)}</h2>
                  <p>Across active tenants</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Fully paid</span><div className="stat-icon green"><CheckCircle2 size={20} /></div></div>
                  <h2>{paidTenants.length}</h2>
                  <p>Active tenants</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Partially paid / unpaid</span><div className="stat-icon purple"><Users size={20} /></div></div>
                  <h2>{partiallyPaidTenants.length + unpaidTenants.length}</h2>
                  <p>{partiallyPaidTenants.length} partial · {unpaidTenants.length} unpaid</p>
                </div>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading"><div><h3>Tenant payment status</h3><p>Balances are calculated against each tenant's agreed rent amount.</p></div></div>
                {activeTenants.length === 0 ? (
                  <div className="empty-units">
                    <div className="empty-units-icon"><Users size={28} /></div>
                    <h3>No active tenants</h3>
                    <p>Add a tenant and assign them to a unit before recording rent payments.</p>
                    <button className="primary-button" type="button" onClick={openTenantModal}><UserPlus size={17} /> Add tenant</button>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>TENANT</th><th>PROPERTY / UNIT</th><th>AGREED RENT</th><th>TOTAL PAID</th><th>BALANCE</th><th>STATUS</th><th></th></tr></thead>
                      <tbody>
                        {activeTenants.map((tenant) => {
                          const status = getPaymentStatus(tenant);
                          return (
                            <tr key={tenant.id}>
                              <td><strong>{tenant.fullName}</strong><div>{tenant.phone}</div></td>
                              <td><strong>{tenant.propertyName}</strong><div>{tenant.unitName}</div></td>
                              <td className="amount">{formatMoney(tenant.rent)}</td>
                              <td className="amount">{formatMoney(getTenantTotalPaid(tenant.id))}</td>
                              <td className="amount">{formatMoney(getTenantBalance(tenant))}</td>
                              <td><span className={`status ${status === "Paid" ? "paid" : "pending"}`}>{status}</span></td>
                              <td><button type="button" className="text-button" onClick={() => openPaymentModal(tenant.id)}>Record</button></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading">
                  <div><h3>Recent payments</h3><p>Latest payment entries saved in RentDesk</p></div>
                  <button className="text-button" type="button" onClick={() => navigateToPage("transactions")}>View transactions <ArrowUpRight size={16} /></button>
                </div>
                {payments.length === 0 ? (
                  <p style={{ color: "#718078", padding: "12px 0" }}>No payments have been recorded yet.</p>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>TENANT</th><th>DATE</th><th>METHOD</th><th>AMOUNT</th></tr></thead>
                      <tbody>
                        {payments.slice(0, 5).map((payment) => (
                          <tr key={payment.id}>
                            <td><strong>{payment.tenantName}</strong><div>{payment.propertyName} · {payment.unitName}</div></td>
                            <td>{formatDate(payment.paymentDate)}</td>
                            <td>{payment.paymentMethod}</td>
                            <td className="amount">{formatMoney(payment.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          ) : currentPage === "maintenance" ? (
            <>
              <section className="welcome-section">
                <div>
                  <p className="date-label">PROPERTY OPERATIONS</p>
                  <h1>Maintenance management</h1>
                  <p className="welcome-subtitle">Track repair requests, coordinate work and monitor maintenance costs across your properties.</p>
                </div>
                <button className="primary-button" type="button" onClick={openMaintenanceModal}>
                  <Plus size={18} /> New request
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top"><span>Open requests</span><div className="stat-icon blue"><ClipboardList size={20} /></div></div>
                  <h2>{maintenanceOpenCount}</h2><p>Pending or in progress</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Pending</span><div className="stat-icon orange"><Clock3 size={20} /></div></div>
                  <h2>{maintenancePendingCount}</h2><p>Awaiting attention</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>In progress</span><div className="stat-icon purple"><Wrench size={20} /></div></div>
                  <h2>{maintenanceInProgressCount}</h2><p>Work currently underway</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Completed</span><div className="stat-icon green"><CheckCircle2 size={20} /></div></div>
                  <h2>{maintenanceCompletedCount}</h2><p>Requests completed</p>
                </div>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading">
                  <div><h3>Maintenance requests</h3><p>Review reported issues and keep each repair moving.</p></div>
                  <button className="text-button" type="button" onClick={openMaintenanceModal}>Create request <Plus size={16} /></button>
                </div>

                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "20px" }}>
                  <div className="search-box" style={{ flex: "1 1 240px", maxWidth: "360px" }}>
                    <Search size={17} />
                    <input placeholder="Search requests, properties or units..." value={maintenanceSearch} onChange={(event) => setMaintenanceSearch(event.target.value)} />
                  </div>
                  <select value={maintenanceStatusFilter} onChange={(event) => setMaintenanceStatusFilter(event.target.value)} aria-label="Filter maintenance requests by status" style={{ minWidth: "170px", border: "1px solid #dce5df", borderRadius: "10px", padding: "10px 12px", color: "#34443b", background: "#fff" }}>
                    <option value="All">All statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                {filteredMaintenanceRequests.length === 0 ? (
                  <div className="empty-units">
                    <div className="empty-units-icon"><Wrench size={28} /></div>
                    <h3>{maintenanceRequests.length === 0 ? "No maintenance requests yet" : "No matching requests"}</h3>
                    <p>{maintenanceRequests.length === 0 ? "Create a request when a property or unit needs repair or attention." : "Try another search term or change the status filter."}</p>
                    {maintenanceRequests.length === 0 && <button className="primary-button" type="button" onClick={openMaintenanceModal}><Plus size={17} /> Create first request</button>}
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>REQUEST</th><th>PROPERTY / UNIT</th><th>PRIORITY</th><th>REPORTED</th><th>ASSIGNED TO</th><th>EST. COST</th><th>STATUS</th></tr></thead>
                      <tbody>
                        {filteredMaintenanceRequests.map((request) => (
                          <tr key={request.id}>
                            <td><strong>{request.title}</strong><div style={{ color: "#718078", fontSize: "12px" }}>{request.category} · {request.id}</div></td>
                            <td><strong>{request.propertyName}</strong><div>{request.unitName}</div></td>
                            <td><span style={{ display: "inline-flex", padding: "5px 9px", borderRadius: "20px", fontSize: "12px", fontWeight: 600, background: request.priority === "Urgent" ? "#fff0ef" : request.priority === "High" ? "#fff4e5" : request.priority === "Low" ? "#eef5f0" : "#edf3fb", color: request.priority === "Urgent" ? "#c43d35" : request.priority === "High" ? "#a45c0a" : request.priority === "Low" ? "#47765a" : "#42658c" }}>{request.priority}</span></td>
                            <td>{formatDate(request.reportedDate)}</td>
                            <td>{request.assignedTo || "Unassigned"}</td>
                            <td className="amount">{request.estimatedCost ? formatMoney(request.estimatedCost) : "—"}</td>
                            <td>
                              <select value={request.status} onChange={(event) => updateMaintenanceStatus(request.id, event.target.value)} aria-label={`Update status for ${request.title}`} style={{ border: "1px solid #dce5df", borderRadius: "8px", padding: "7px 8px", background: "#fff", color: "#34443b", minWidth: "125px" }}>
                                <option value="Pending">Pending</option><option value="In Progress">In progress</option><option value="Completed">Completed</option><option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          ) : currentPage === "expenses" ? (
            <>
              <section className="welcome-section">
                <div>
                  <p className="date-label">PROPERTY FINANCES</p>
                  <h1>Expense management</h1>
                  <p className="welcome-subtitle">Record and review the costs of operating your properties.</p>
                </div>
                <button className="primary-button" type="button" onClick={() => openExpenseModal()} disabled={properties.length === 0}>
                  <Plus size={18} /> Record expense
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top"><span>Total expenses</span><div className="stat-icon orange"><TrendingDown size={20} /></div></div>
                  <h2 style={{ fontSize: "22px" }}>{formatMoney(totalExpenses)}</h2><p>All recorded expense entries</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>This month</span><div className="stat-icon blue"><CalendarDays size={20} /></div></div>
                  <h2 style={{ fontSize: "22px" }}>{formatMoney(monthlyExpenses)}</h2><p>Expenses dated in the current month</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Expense records</span><div className="stat-icon purple"><Receipt size={20} /></div></div>
                  <h2>{expenses.length}</h2><p>Across your portfolio</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Properties with expenses</span><div className="stat-icon green"><Building2 size={20} /></div></div>
                  <h2>{new Set(expenses.map((expense) => String(expense.propertyId))).size}</h2><p>Properties with recorded costs</p>
                </div>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading">
                  <div><h3>Expense records</h3><p>Track property operating costs, repairs and other payments.</p></div>
                  <button className="text-button" type="button" onClick={() => openExpenseModal()} disabled={properties.length === 0}>Add expense <Plus size={16} /></button>
                </div>
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "20px" }}>
                  <div className="search-box" style={{ flex: "1 1 240px", maxWidth: "380px" }}><Search size={17} /><input placeholder="Search property, category or vendor..." value={expenseSearch} onChange={(event) => setExpenseSearch(event.target.value)} /></div>
                  <select value={expenseCategoryFilter} onChange={(event) => setExpenseCategoryFilter(event.target.value)} aria-label="Filter expenses by category" style={{ minWidth: "180px", border: "1px solid #dce5df", borderRadius: "10px", padding: "10px 12px", color: "#34443b", background: "#fff" }}>
                    <option value="All">All categories</option>
                    <option>Repairs & maintenance</option><option>Utilities</option><option>Security</option><option>Cleaning</option><option>Property management</option><option>Insurance</option><option>Taxes & levies</option><option>Landscaping</option><option>Other</option>
                  </select>
                </div>
                {filteredExpenses.length === 0 ? (
                  <div className="empty-units">
                    <div className="empty-units-icon"><TrendingDown size={28} /></div>
                    <h3>{expenses.length === 0 ? "No expenses recorded yet" : "No matching expenses"}</h3>
                    <p>{expenses.length === 0 ? "Record costs such as repairs, utilities and security to understand what each property costs to operate." : "Try another search term or category filter."}</p>
                    {expenses.length === 0 && properties.length > 0 && <button className="primary-button" type="button" onClick={() => openExpenseModal()}><Plus size={17} /> Record first expense</button>}
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>DATE</th><th>PROPERTY / UNIT</th><th>CATEGORY</th><th>VENDOR</th><th>PAYMENT METHOD</th><th>AMOUNT</th><th>ACTIONS</th></tr></thead>
                      <tbody>{filteredExpenses.map((expense) => (
                        <tr key={expense.id}>
                          <td>{formatDate(expense.expenseDate)}</td>
                          <td><strong>{expense.propertyName}</strong><div>{expense.unitName}</div></td>
                          <td>{expense.category}</td>
                          <td>{expense.vendor || "—"}</td>
                          <td>{expense.paymentMethod}</td>
                          <td className="amount">{formatMoney(expense.amount)}</td>
                          <td><div style={{ display: "flex", gap: "10px", alignItems: "center" }}><button type="button" className="text-button" onClick={() => openExpenseModal(expense)}>Edit</button><button type="button" className="text-button" style={{ color: "#c4473d" }} onClick={() => deleteExpense(expense.id)}>Delete</button></div></td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
              </section>
              <p style={{ color: "#718078", fontSize: "12px", marginTop: "14px" }}>Expense records are currently stored in this browser on this device. They are not yet synced to a cloud account.</p>
            </>
          ) : currentPage === "leases" ? (
            <>
              <section className="welcome-section">
                <div>
                  <p className="date-label">TENANCY MANAGEMENT</p>
                  <h1>Lease expiry</h1>
                  <p className="welcome-subtitle">Monitor upcoming lease endings and record each tenant’s renewal plans.</p>
                </div>
                <button className="primary-button" type="button" onClick={() => navigateToPage("tenants")}>
                  <Users size={17} /> Manage tenants
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card"><div className="stat-top"><span>Expires in 30 days</span><div className="stat-icon red"><Clock3 size={20} /></div></div><h2>{lease30Count}</h2><p>Immediate follow-up needed</p></div>
                <div className="stat-card"><div className="stat-top"><span>Expires in 31–60 days</span><div className="stat-icon orange"><CalendarDays size={20} /></div></div><h2>{lease60Count}</h2><p>Plan renewal discussions</p></div>
                <div className="stat-card"><div className="stat-top"><span>Expires in 61–90 days</span><div className="stat-icon blue"><CalendarDays size={20} /></div></div><h2>{lease90Count}</h2><p>Upcoming lease endings</p></div>
                <div className="stat-card"><div className="stat-top"><span>Expired leases</span><div className="stat-icon red"><AlertCircle size={20} /></div></div><h2>{leaseExpiredCount}</h2><p>Past their lease end date</p></div>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading"><div><h3>Lease register</h3><p>Expiry windows are calculated automatically from each tenant’s lease end date.</p></div></div>
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", marginBottom: "20px" }}>
                  <div className="search-box" style={{ flex: "1 1 240px", maxWidth: "380px" }}><Search size={17} /><input placeholder="Search tenant, property or unit..." value={leaseSearch} onChange={(event) => setLeaseSearch(event.target.value)} /></div>
                  <select value={leaseFilter} onChange={(event) => setLeaseFilter(event.target.value)} aria-label="Filter leases" style={{ minWidth: "180px", border: "1px solid #dce5df", borderRadius: "10px", padding: "10px 12px", color: "#34443b", background: "#fff" }}>
                    <option value="All">All lease statuses</option><option value="Active">Active (90+ days)</option><option value="61–90 days">61–90 days</option><option value="31–60 days">31–60 days</option><option value="Within 30 days">Within 30 days</option><option value="Expired">Expired</option><option value="No end date">No end date</option>
                  </select>
                </div>
                {filteredLeaseRecords.length === 0 ? (
                  <div className="empty-units"><div className="empty-units-icon"><CalendarDays size={28} /></div><h3>{tenants.length === 0 ? "No tenant leases yet" : "No matching leases"}</h3><p>{tenants.length === 0 ? "Add tenants with lease start and end dates to begin tracking expirations." : "Try a different search or lease status filter."}</p>{tenants.length === 0 && <button className="primary-button" type="button" onClick={() => navigateToPage("tenants")}><UserPlus size={17} /> Add tenant</button>}</div>
                ) : (
                  <div className="table-wrapper"><table>
                    <thead><tr><th>TENANT</th><th>PROPERTY / UNIT</th><th>LEASE END</th><th>TIME LEFT</th><th>STATUS</th><th>RENEWAL INTENTION</th></tr></thead>
                    <tbody>{filteredLeaseRecords.map((tenant) => {
                      const statusColor = tenant.status === "Expired" || tenant.status === "Within 30 days" ? "#c4473d" : tenant.status === "31–60 days" ? "#b7791f" : tenant.status === "61–90 days" ? "#356caa" : "#47765a";
                      return <tr key={tenant.id}>
                        <td><strong>{tenant.fullName}</strong><div>{tenant.phone || "No phone number"}</div></td>
                        <td><strong>{tenant.propertyName || "—"}</strong><div>{tenant.unitName || "—"}</div></td>
                        <td>{tenant.leaseEnd ? formatDate(tenant.leaseEnd) : "Not set"}</td>
                        <td>{tenant.daysRemaining === null ? "—" : tenant.daysRemaining < 0 ? `${Math.abs(tenant.daysRemaining)} days overdue` : tenant.daysRemaining === 0 ? "Ends today" : `${tenant.daysRemaining} days`}</td>
                        <td><span style={{ display: "inline-flex", padding: "5px 9px", borderRadius: "20px", background: `${statusColor}18`, color: statusColor, fontSize: "11px", fontWeight: 700, whiteSpace: "nowrap" }}>{tenant.status}</span></td>
                        <td><select aria-label={`Renewal intention for ${tenant.fullName}`} value={tenant.renewalIntent} onChange={(event) => updateRenewalIntent(tenant.id, event.target.value)} style={{ minWidth: "155px", border: "1px solid #dce5df", borderRadius: "8px", padding: "8px", background: "#fff", color: "#34443b" }}><option>Undecided</option><option>Intends to renew</option><option>Not renewing</option><option>Negotiating</option></select></td>
                      </tr>;
                    })}</tbody>
                  </table></div>
                )}
                <p style={{ marginTop: "16px", color: "#718078", fontSize: "12px" }}>Renewal intentions are saved to this browser with the tenant record. Lease status is calculated from the lease end date; it does not automatically terminate a tenancy.</p>
              </section>
            </>
          ) : currentPage === "reminders" ? (
            <>
              <section className="welcome-section">
                <div>
                  <p className="date-label">RENT COLLECTION</p>
                  <h1>Rent reminders</h1>
                  <p className="welcome-subtitle">Track rent due dates and keep tenant follow-ups organised.</p>
                </div>
                <button className="primary-button" type="button" onClick={() => navigateToPage("payments")}>
                  <Wallet size={17} /> Record payment
                </button>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top"><span>Upcoming</span><div className="stat-icon blue"><CalendarDays size={20} /></div></div>
                  <h2>{reminderUpcomingCount}</h2><p>Rent periods not yet due</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Due today</span><div className="stat-icon orange"><Clock3 size={20} /></div></div>
                  <h2>{reminderDueCount}</h2><p>Require attention today</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Overdue</span><div className="stat-icon red"><Bell size={20} /></div></div>
                  <h2>{reminderOverdueCount}</h2><p>Outstanding rent periods</p>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span>Paid</span><div className="stat-icon green"><CheckCircle2 size={20} /></div></div>
                  <h2>{reminderPaidCount}</h2><p>Current periods settled</p>
                </div>
              </section>

              <section className="panel transactions-panel">
                <div className="panel-heading">
                  <div><h3>Tenant rent schedule</h3><p>Due dates are calculated from lease start date and payment frequency.</p></div>
                </div>

                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", marginBottom: "20px" }}>
                  <div className="search-box" style={{ flex: "1 1 240px", maxWidth: "380px" }}>
                    <Search size={17} />
                    <input placeholder="Search tenant, property or unit..." value={reminderSearch} onChange={(event) => setReminderSearch(event.target.value)} />
                  </div>
                  <select value={reminderFilter} onChange={(event) => setReminderFilter(event.target.value)} aria-label="Filter rent reminders" style={{ minWidth: "165px", border: "1px solid #dce5df", borderRadius: "10px", padding: "10px 12px", color: "#34443b", background: "#fff" }}>
                    <option value="All">All rent statuses</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Due Today">Due today</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>

                {filteredRentReminders.length === 0 ? (
                  <div className="empty-units">
                    <div className="empty-units-icon"><Bell size={28} /></div>
                    <h3>{activeTenants.length === 0 ? "No active tenants to remind" : "No rent reminders found"}</h3>
                    <p>{activeTenants.length === 0 ? "Add an active tenant with a lease start date to create a rent schedule." : "Try changing your search or status filter."}</p>
                    {activeTenants.length === 0 && <button className="primary-button" type="button" onClick={() => navigateToPage("tenants")}><UserPlus size={17} /> Manage tenants</button>}
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>TENANT</th><th>PROPERTY / UNIT</th><th>RENT DUE</th><th>PAID</th><th>BALANCE</th><th>DUE DATE</th><th>STATUS</th><th>REMINDER</th></tr></thead>
                      <tbody>
                        {filteredRentReminders.map((reminder) => (
                          <tr key={reminder.id}>
                            <td><strong>{reminder.tenantName}</strong><div>{reminder.phone}</div></td>
                            <td><strong>{reminder.propertyName}</strong><div>{reminder.unitName}</div></td>
                            <td className="amount">{formatMoney(reminder.rentAmount)}<div style={{ color: "#718078", fontSize: "12px", fontWeight: 400 }}>{reminder.paymentFrequency}</div></td>
                            <td className="amount">{formatMoney(reminder.amountPaid)}</td>
                            <td className="amount">{formatMoney(reminder.balance)}</td>
                            <td>{formatDate(reminder.dueDate)}</td>
                            <td><span className={`status ${reminder.status === "Paid" ? "paid" : reminder.status === "Overdue" ? "overdue" : "pending"}`}>{reminder.status}</span></td>
                            <td>
                              {reminder.status === "Paid" ? (
                                <span style={{ color: "#47765a", fontSize: "12px", fontWeight: 600 }}>Settled</span>
                              ) : (
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "8px" }}>
                                  {getWhatsAppReminderLink(reminder) ? (
                                    <a
                                      href={getWhatsAppReminderLink(reminder)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => addReminderHistoryEntry(reminder, "WhatsApp", "Message opened")}
                                      aria-label={`Open WhatsApp rent reminder for ${reminder.tenantName}`}
                                      style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "7px 10px", borderRadius: "8px", background: "#e9f7ee", color: "#16834a", fontSize: "12px", fontWeight: 600, textDecoration: "none", whiteSpace: "nowrap" }}
                                    >
                                      <MessageCircle size={14} /> WhatsApp
                                    </a>
                                  ) : (
                                    <span style={{ color: "#9a6a32", fontSize: "12px" }}>Add tenant phone number</span>
                                  )}
                                  <span style={{ color: reminder.reminderSent ? "#47765a" : "#718078", fontSize: "11px", fontWeight: 600 }}>{reminder.reminderSent ? "Previously marked sent" : "Not yet marked sent"}</span>
                                  <button type="button" className="text-button" onClick={() => markReminderAsSent(reminder)}>{reminder.reminderSent ? "Log follow-up sent" : "Mark as sent"}</button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <p style={{ marginTop: "16px", color: "#718078", fontSize: "12px" }}>WhatsApp opens with a pre-filled message for you to review and send. Opening WhatsApp is logged as an activity; use “Mark as sent” only after you have sent the message. No message is sent automatically.</p>
              </section>

              <section className="panel transactions-panel" style={{ marginTop: "22px" }}>
                <div className="panel-heading">
                  <div><h3>Reminder history</h3><p>WhatsApp message openings and follow-ups recorded in this workspace.</p></div>
                  <span style={{ color: "#718078", fontSize: "13px" }}>{reminderHistory.length} activities</span>
                </div>
                {reminderHistory.length === 0 ? (
                  <p style={{ color: "#718078", padding: "12px 0" }}>No reminder activity yet. Open a WhatsApp reminder or record a sent follow-up to start the history.</p>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>DATE & TIME</th><th>TENANT</th><th>PROPERTY / UNIT</th><th>CHANNEL</th><th>ACTIVITY</th><th>BALANCE AT TIME</th><th>DUE DATE</th></tr></thead>
                      <tbody>
                        {reminderHistory.map((entry) => (
                          <tr key={entry.id}>
                            <td>{new Date(entry.createdAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}</td>
                            <td><strong>{entry.tenantName}</strong></td>
                            <td><strong>{entry.propertyName}</strong><div>{entry.unitName}</div></td>
                            <td>{entry.channel}</td>
                            <td><span className={`status ${entry.action === "Marked as sent" ? "paid" : "pending"}`}>{entry.action}</span></td>
                            <td className="amount">{formatMoney(entry.balance)}</td>
                            <td>{formatDate(entry.dueDate)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          ) : null}

          <footer className="dashboard-footer">
            <span>
              © {new Date().getFullYear()} RentDesk. All rights reserved.
            </span>
            <span>Made for better property management.</span>
          </footer>
        </div>
      </main>

      {/* ADD PROPERTY MODAL */}

      {modalOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePropertyModal();
          }}
        >
          <div
            className="property-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="property-modal-title"
          >
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">PROPERTY MANAGEMENT</span>
                <h2 id="property-modal-title">Add a new property</h2>
                <p>
                  Enter the details of the property you want to manage.
                </p>
              </div>

              <button
                className="modal-close"
                type="button"
                onClick={closePropertyModal}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddProperty}>
              <div className="form-section">
                <h3>Basic information</h3>

                <div className="form-grid">
                  <label className="form-field full-field">
                    Property name *
                    <input
                      type="text"
                      placeholder="e.g. Sunrise Apartments"
                      value={form.name}
                      onChange={(event) =>
                        updateForm("name", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className="form-field">
                    Property type *
                    <select
                      value={form.type}
                      onChange={(event) =>
                        updateForm("type", event.target.value)
                      }
                    >
                      <option>Apartment</option>
                      <option>House</option>
                      <option>Duplex</option>
                      <option>Detached house</option>
                      <option>Terrace house</option>
                      <option>Estate</option>
                      <option>Shop</option>
                      <option>Office</option>
                      <option>Warehouse</option>
                      <option>Land</option>
                      <option>Other</option>
                    </select>
                  </label>

                  <label className="form-field">
                    Number of units *
                    <input
                      type="number"
                      min="1"
                      step="1"
                      placeholder="e.g. 12"
                      value={form.units}
                      onChange={(event) =>
                        updateForm("units", event.target.value)
                      }
                      required
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Property location</h3>

                <div className="form-grid">
                  <label className="form-field">
                    State / FCT *
                    <select
                      value={form.state}
                      onChange={(event) => {
                        setForm((current) => ({
                          ...current,
                          state: event.target.value,
                          lga: "",
                          area: "",
                        }));
                      }}
                      required
                    >
                      <option value="">Select state</option>
                      {locationData.states
                        .slice()
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map((state) => (
                          <option key={state.name} value={state.name}>
                            {state.name === "FCT"
                              ? "Federal Capital Territory (FCT)"
                              : state.name}
                          </option>
                        ))}
                    </select>
                  </label>

                  <label className="form-field">
                    LGA / Area Council *
                    <select
                      value={form.lga}
                      onChange={(event) => {
                        setForm((current) => ({
                          ...current,
                          lga: event.target.value,
                          area: "",
                        }));
                      }}
                      disabled={!form.state}
                      required
                    >
                      <option value="">
                        {form.state
                          ? "Select LGA / Area Council"
                          : "Select a state first"}
                      </option>
                      {availableLgas.map((lga) => (
                        <option key={lga.name} value={lga.name}>
                          {lga.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="form-field">
                    City / Town *
                    <input
                      type="text"
                      placeholder="e.g. Abuja"
                      value={form.city}
                      onChange={(event) =>
                        updateForm("city", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className="form-field">
                    Area / Neighbourhood
                    <input
                      type="text"
                      list="property-areas"
                      placeholder="e.g. Wuse 2"
                      value={form.area}
                      onChange={(event) =>
                        updateForm("area", event.target.value)
                      }
                      disabled={!form.lga}
                    />

                    <datalist id="property-areas">
                      {availableAreas.map((area, index) => (
                        <option key={`${area}-${index}`} value={area} />
                      ))}
                    </datalist>

                    <small>
                      Suggestions appear after selecting an LGA. You can also
                      enter your own neighbourhood.
                    </small>
                  </label>

                  <label className="form-field full-field">
                    Street address *
                    <input
                      type="text"
                      placeholder="House number, street and estate"
                      value={form.street}
                      onChange={(event) =>
                        updateForm("street", event.target.value)
                      }
                      required
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Rental information</h3>

                <div className="form-grid">
                  <label className="form-field full-field">
                    Indicative rent per unit (₦) *
                    <input
                      type="number"
                      min="1"
                      step="1000"
                      placeholder="e.g. 850000"
                      value={form.rent}
                      onChange={(event) =>
                        updateForm("rent", event.target.value)
                      }
                      required
                    />
                    <small>
                      Enter the expected rent for one unit. Actual rent
                      collection will be managed separately.
                    </small>
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="cancel-button"
                  type="button"
                  onClick={closePropertyModal}
                >
                  Cancel
                </button>

                <button
                  className="primary-button submit-property"
                  type="submit"
                >
                  <Plus size={17} /> Save property
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD UNIT MODAL */}

      {unitModalOpen && selectedProperty && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeUnitModal();
          }}
        >
          <div
            className="property-modal unit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="unit-modal-title"
          >
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">UNIT MANAGEMENT</span>
                <h2 id="unit-modal-title">Add a new unit</h2>
                <p>Add a unit to {selectedProperty.name}.</p>
              </div>

              <button
                className="modal-close"
                type="button"
                onClick={closeUnitModal}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddUnit}>
              <div className="form-section">
                <h3>Unit information</h3>

                <div className="form-grid">
                  <label className="form-field full-field">
                    Unit name *
                    <input
                      type="text"
                      placeholder="e.g. Flat 2A or Shop 04"
                      value={unitForm.name}
                      onChange={(event) =>
                        setUnitForm((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                      required
                    />
                  </label>

                  <label className="form-field">
                    Unit type *
                    <select
                      value={unitForm.type}
                      onChange={(event) =>
                        setUnitForm((current) => ({
                          ...current,
                          type: event.target.value,
                        }))
                      }
                    >
                      <option>Self-contained</option>
                      <option>Room</option>
                      <option>1 Bedroom Apartment</option>
                      <option>2 Bedroom Apartment</option>
                      <option>3 Bedroom Apartment</option>
                      <option>4 Bedroom Apartment</option>
                      <option>Duplex</option>
                      <option>Shop</option>
                      <option>Office</option>
                      <option>Warehouse</option>
                      <option>Other</option>
                    </select>
                  </label>

                  <label className="form-field">
                    Annual rent (₦) *
                    <input
                      type="number"
                      min="1"
                      step="1000"
                      placeholder="e.g. 850000"
                      value={unitForm.rent}
                      onChange={(event) =>
                        setUnitForm((current) => ({
                          ...current,
                          rent: event.target.value,
                        }))
                      }
                      required
                    />
                  </label>

                  <label className="form-field full-field">
                    Initial status *
                    <select
                      value={unitForm.status}
                      onChange={(event) =>
                        setUnitForm((current) => ({
                          ...current,
                          status: event.target.value,
                        }))
                      }
                    >
                      <option value="Vacant">Vacant</option>
                      <option value="Occupied">Occupied</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="cancel-button"
                  type="button"
                  onClick={closeUnitModal}
                >
                  Cancel
                </button>

                <button
                  className="primary-button submit-property"
                  type="submit"
                >
                  <Plus size={17} /> Save unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD TENANT MODAL */}

      {tenantModalOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeTenantModal();
          }}
        >
          <div
            className="property-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tenant-modal-title"
          >
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">TENANT MANAGEMENT</span>
                <h2 id="tenant-modal-title">Add a new tenant</h2>
                <p>
                  Create a tenant profile and assign them to an available unit.
                </p>
              </div>

              <button
                className="modal-close"
                type="button"
                onClick={closeTenantModal}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddTenant}>
              <div className="form-section">
                <h3>Personal information</h3>

                <div className="form-grid">
                  <label className="form-field full-field">
                    Full name *
                    <input
                      type="text"
                      placeholder="Enter tenant's full name"
                      value={tenantForm.fullName}
                      onChange={(event) =>
                        updateTenantForm("fullName", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className="form-field">
                    Phone number *
                    <input
                      type="tel"
                      placeholder="e.g. 08012345678"
                      value={tenantForm.phone}
                      onChange={(event) =>
                        updateTenantForm("phone", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className="form-field">
                    Email address
                    <input
                      type="email"
                      placeholder="tenant@example.com"
                      value={tenantForm.email}
                      onChange={(event) =>
                        updateTenantForm("email", event.target.value)
                      }
                    />
                  </label>

                  <label className="form-field full-field">
                    Emergency contact
                    <input
                      type="text"
                      placeholder="Name and phone number"
                      value={tenantForm.emergencyContact}
                      onChange={(event) =>
                        updateTenantForm(
                          "emergencyContact",
                          event.target.value
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Property and unit assignment</h3>

                <div className="form-grid">
                  <label className="form-field full-field">
                    Select property *
                    <select
                      value={tenantForm.propertyId}
                      onChange={(event) => {
                        setTenantForm((current) => ({
                          ...current,
                          propertyId: event.target.value,
                          unitId: "",
                          rent: "",
                        }));
                      }}
                      required
                    >
                      <option value="">Choose a property</option>
                      {properties.map((property) => (
                        <option key={property.id} value={property.id}>
                          {property.name} — {property.location}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="form-field full-field">
                    Select available unit *
                    <select
                      value={tenantForm.unitId}
                      onChange={(event) => {
                        const unit = availableTenantUnits.find(
                          (item) => String(item.id) === event.target.value
                        );

                        setTenantForm((current) => ({
                          ...current,
                          unitId: event.target.value,
                          rent: unit ? String(unit.rent) : "",
                        }));
                      }}
                      disabled={!tenantForm.propertyId}
                      required
                    >
                      <option value="">
                        {!tenantForm.propertyId
                          ? "Select a property first"
                          : availableTenantUnits.length
                          ? "Choose an available unit"
                          : "No vacant units available"}
                      </option>

                      {availableTenantUnits.map((unit) => (
                        <option key={unit.id} value={unit.id}>
                          {unit.name} — {unit.type} —{" "}
                          {formatMoney(unit.rent)}
                        </option>
                      ))}
                    </select>

                    <small>
                      Only vacant units that have no active tenant are shown.
                    </small>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Lease information</h3>

                <div className="form-grid">
                  <label className="form-field">
                    Lease start date *
                    <input
                      type="date"
                      value={tenantForm.leaseStart}
                      onChange={(event) =>
                        updateTenantForm("leaseStart", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className="form-field">
                    Lease end date *
                    <input
                      type="date"
                      min={tenantForm.leaseStart || undefined}
                      value={tenantForm.leaseEnd}
                      onChange={(event) =>
                        updateTenantForm("leaseEnd", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className="form-field">
                    Agreed rent (₦) *
                    <input
                      type="number"
                      min="1"
                      step="1000"
                      placeholder="e.g. 850000"
                      value={tenantForm.rent}
                      onChange={(event) =>
                        updateTenantForm("rent", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className="form-field">
                    Payment frequency *
                    <select
                      value={tenantForm.paymentFrequency}
                      onChange={(event) =>
                        updateTenantForm(
                          "paymentFrequency",
                          event.target.value
                        )
                      }
                    >
                      <option>Annually</option>
                      <option>Biannually</option>
                      <option>Quarterly</option>
                      <option>Monthly</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="cancel-button"
                  type="button"
                  onClick={closeTenantModal}
                >
                  Cancel
                </button>

                <button
                  className="primary-button submit-property"
                  type="submit"
                >
                  <UserPlus size={17} /> Save tenant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT EXPENSE MODAL */}

      {expenseModalOpen && (
        <div className="modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) closeExpenseModal(); }}>
          <div className="property-modal" role="dialog" aria-modal="true" aria-labelledby="expense-modal-title">
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">PROPERTY FINANCES</span>
                <h2 id="expense-modal-title">{editingExpenseId ? "Edit expense" : "Record an expense"}</h2>
                <p>Capture a cost associated with managing this property.</p>
              </div>
              <button className="modal-close" type="button" onClick={closeExpenseModal} aria-label="Close form"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveExpense}>
              <div className="form-section">
                <h3>Expense details</h3>
                <div className="form-grid">
                  <label className="form-field full-field">Property *
                    <select value={expenseForm.propertyId} onChange={(event) => updateExpenseForm("propertyId", event.target.value)} required>
                      <option value="">Select a property</option>
                      {properties.map((property) => <option key={property.id} value={property.id}>{property.name}</option>)}
                    </select>
                  </label>
                  <label className="form-field">Unit (optional)
                    <select value={expenseForm.unitId} onChange={(event) => updateExpenseForm("unitId", event.target.value)} disabled={!selectedExpenseProperty}>
                      <option value="">Whole property</option>
                      {selectedExpenseProperty?.units?.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
                    </select>
                  </label>
                  <label className="form-field">Category *
                    <select value={expenseForm.category} onChange={(event) => updateExpenseForm("category", event.target.value)} required>
                      <option>Repairs & maintenance</option><option>Utilities</option><option>Security</option><option>Cleaning</option><option>Property management</option><option>Insurance</option><option>Taxes & levies</option><option>Landscaping</option><option>Other</option>
                    </select>
                  </label>
                  <label className="form-field">Amount (₦) *
                    <input type="number" min="1" step="0.01" placeholder="e.g. 45000" value={expenseForm.amount} onChange={(event) => updateExpenseForm("amount", event.target.value)} required />
                  </label>
                  <label className="form-field">Expense date *
                    <input type="date" value={expenseForm.expenseDate} onChange={(event) => updateExpenseForm("expenseDate", event.target.value)} required />
                  </label>
                  <label className="form-field">Vendor / paid to
                    <input type="text" placeholder="e.g. ABC Plumbing Services" value={expenseForm.vendor} onChange={(event) => updateExpenseForm("vendor", event.target.value)} />
                  </label>
                  <label className="form-field">Payment method *
                    <select value={expenseForm.paymentMethod} onChange={(event) => updateExpenseForm("paymentMethod", event.target.value)} required>
                      <option>Bank Transfer</option><option>Cash</option><option>POS</option><option>Cheque</option><option>Online Payment</option><option>Other</option>
                    </select>
                  </label>
                  <label className="form-field full-field">Notes
                    <textarea rows="3" placeholder="Add details, receipt reference or reason for the expense..." value={expenseForm.notes} onChange={(event) => updateExpenseForm("notes", event.target.value)} />
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button className="cancel-button" type="button" onClick={closeExpenseModal}>Cancel</button>
                <button className="primary-button submit-property" type="submit"><CheckCircle2 size={17} /> {editingExpenseId ? "Save changes" : "Save expense"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE MAINTENANCE REQUEST MODAL */}

      {maintenanceModalOpen && (
        <div className="modal-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeMaintenanceModal();
        }}>
          <div className="property-modal" role="dialog" aria-modal="true" aria-labelledby="maintenance-modal-title">
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">PROPERTY OPERATIONS</span>
                <h2 id="maintenance-modal-title">New maintenance request</h2>
                <p>Record an issue and assign it for follow-up.</p>
              </div>
              <button className="modal-close" type="button" onClick={closeMaintenanceModal} aria-label="Close form"><X size={20} /></button>
            </div>

            <form onSubmit={handleAddMaintenanceRequest}>
              <div className="form-section">
                <h3>Issue details</h3>
                <div className="form-grid">
                  <label className="form-field full-field">
                    Request title *
                    <input type="text" placeholder="e.g. Leaking bathroom pipe" value={maintenanceForm.title} onChange={(event) => updateMaintenanceForm("title", event.target.value)} required />
                  </label>
                  <label className="form-field">
                    Property *
                    <select value={maintenanceForm.propertyId} onChange={(event) => updateMaintenanceForm("propertyId", event.target.value)} required>
                      <option value="">Select property</option>
                      {properties.map((property) => <option key={property.id} value={property.id}>{property.name}</option>)}
                    </select>
                  </label>
                  <label className="form-field">
                    Unit
                    <select value={maintenanceForm.unitId} onChange={(event) => updateMaintenanceForm("unitId", event.target.value)} disabled={!maintenanceForm.propertyId}>
                      <option value="">Whole property / common area</option>
                      {(selectedMaintenanceProperty?.units || []).map((unit) => <option key={unit.id} value={unit.id}>{unit.name} — {unit.type}</option>)}
                    </select>
                  </label>
                  <label className="form-field">
                    Issue category *
                    <select value={maintenanceForm.category} onChange={(event) => updateMaintenanceForm("category", event.target.value)} required>
                      <option>Plumbing</option><option>Electrical</option><option>Structural</option><option>Painting</option><option>Roofing</option><option>HVAC / Air conditioning</option><option>Cleaning</option><option>Security</option><option>Appliance repair</option><option>Other</option>
                    </select>
                  </label>
                  <label className="form-field">
                    Priority *
                    <select value={maintenanceForm.priority} onChange={(event) => updateMaintenanceForm("priority", event.target.value)} required>
                      <option>Low</option><option>Medium</option><option>High</option><option>Urgent</option>
                    </select>
                  </label>
                  <label className="form-field">
                    Date reported *
                    <input type="date" value={maintenanceForm.reportedDate} onChange={(event) => updateMaintenanceForm("reportedDate", event.target.value)} required />
                  </label>
                  <label className="form-field">
                    Initial status
                    <select value={maintenanceForm.status} onChange={(event) => updateMaintenanceForm("status", event.target.value)}>
                      <option>Pending</option><option>In Progress</option>
                    </select>
                  </label>
                  <label className="form-field full-field">
                    Description of the issue *
                    <textarea rows="4" placeholder="Describe the problem, where it is happening and any relevant details..." value={maintenanceForm.description} onChange={(event) => updateMaintenanceForm("description", event.target.value)} required />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Assignment and cost</h3>
                <div className="form-grid">
                  <label className="form-field full-field">
                    Assigned technician / vendor
                    <input type="text" placeholder="Name of technician, artisan or company" value={maintenanceForm.assignedTo} onChange={(event) => updateMaintenanceForm("assignedTo", event.target.value)} />
                  </label>
                  <label className="form-field">
                    Estimated cost (₦)
                    <input type="number" min="0" step="100" placeholder="Optional" value={maintenanceForm.estimatedCost} onChange={(event) => updateMaintenanceForm("estimatedCost", event.target.value)} />
                  </label>
                  <label className="form-field">
                    Actual cost (₦)
                    <input type="number" min="0" step="100" placeholder="Optional" value={maintenanceForm.actualCost} onChange={(event) => updateMaintenanceForm("actualCost", event.target.value)} />
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button className="cancel-button" type="button" onClick={closeMaintenanceModal}>Cancel</button>
                <button className="primary-button submit-property" type="submit"><ClipboardList size={17} /> Save request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD PAYMENT MODAL */}

      {paymentModalOpen && (
        <div className="modal-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closePaymentModal();
        }}>
          <div className="property-modal" role="dialog" aria-modal="true" aria-labelledby="payment-modal-title">
            <div className="modal-header">
              <div>
                <span className="modal-eyebrow">RENT COLLECTION</span>
                <h2 id="payment-modal-title">Record a payment</h2>
                <p>Save a rent payment against a tenant's agreed rent.</p>
              </div>
              <button className="modal-close" type="button" onClick={closePaymentModal} aria-label="Close form">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRecordPayment}>
              <div className="form-section">
                <h3>Payment details</h3>
                <div className="form-grid">
                  <label className="form-field full-field">
                    Tenant *
                    <select value={paymentForm.tenantId} onChange={(event) => updatePaymentForm("tenantId", event.target.value)} required>
                      <option value="">Select a tenant</option>
                      {activeTenants.map((tenant) => (
                        <option key={tenant.id} value={tenant.id}>{tenant.fullName} — {tenant.propertyName}, {tenant.unitName}</option>
                      ))}
                    </select>
                  </label>

                  {paymentForm.tenantId && (() => {
                    const selectedPaymentTenant = tenants.find((tenant) => String(tenant.id) === String(paymentForm.tenantId));
                    return selectedPaymentTenant ? (
                      <div className="form-field full-field">
                        <small>
                          Agreed rent: {formatMoney(selectedPaymentTenant.rent)} · Already paid: {formatMoney(getTenantTotalPaid(selectedPaymentTenant.id))} · Balance: {formatMoney(getTenantBalance(selectedPaymentTenant))}
                        </small>
                      </div>
                    ) : null;
                  })()}

                  <label className="form-field">
                    Amount received (₦) *
                    <input type="number" min="1" step="0.01" placeholder="Enter amount received" value={paymentForm.amount} onChange={(event) => updatePaymentForm("amount", event.target.value)} required />
                  </label>

                  <label className="form-field">
                    Payment date *
                    <input type="date" value={paymentForm.paymentDate} onChange={(event) => updatePaymentForm("paymentDate", event.target.value)} required />
                  </label>

                  <label className="form-field">
                    Payment method *
                    <select value={paymentForm.paymentMethod} onChange={(event) => updatePaymentForm("paymentMethod", event.target.value)} required>
                      <option>Bank Transfer</option><option>Cash</option><option>POS</option><option>Cheque</option><option>Online Payment</option><option>Other</option>
                    </select>
                  </label>

                  <label className="form-field">
                    Transaction reference
                    <input type="text" placeholder="Bank reference or receipt number" value={paymentForm.reference} onChange={(event) => updatePaymentForm("reference", event.target.value)} />
                  </label>

                  <label className="form-field full-field">
                    Notes
                    <textarea rows="3" placeholder="Optional payment notes" value={paymentForm.notes} onChange={(event) => updatePaymentForm("notes", event.target.value)} />
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button className="cancel-button" type="button" onClick={closePaymentModal}>Cancel</button>
                <button className="primary-button submit-property" type="submit"><CheckCircle2 size={17} /> Save payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
