import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, Plus, Building2, CalendarRange, Briefcase, Users } from "lucide-react";
import { motion } from "framer-motion";

const initialRecords = [
  {
    id: 1,
    customer: "Wiltshire Police",
    service: "WAN Provider",
    supplier: "Virgin Media O2",
    contractStart: "2024-04-01",
    contractEnd: "2029-03-31",
    notes: "Core WAN service across operational and office locations.",
    category: "Network",
  },
  {
    id: 2,
    customer: "Police Scotland",
    service: "Firewall Support",
    supplier: "Softcat",
    contractStart: "2023-10-01",
    contractEnd: "2026-09-30",
    notes: "Incumbent support arrangement for managed firewall estate.",
    category: "Security",
  },
  {
    id: 3,
    customer: "Merseyside Fire & Rescue Service",
    service: "IT Managed Service",
    supplier: "Telent",
    contractStart: "2025-01-01",
    contractEnd: "2030-12-31",
    notes: "Includes service desk, on-site support and infrastructure support.",
    category: "Managed Service",
  },
];

const categories = [
  "All",
  "Network",
  "Security",
  "Managed Service",
  "Infrastructure",
  "Cloud",
  "Telephony",
  "Other",
];

function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getDaysRemaining(endDate) {
  if (!endDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  if (Number.isNaN(end.getTime())) return null;
  return Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getStatus(endDate) {
  const days = getDaysRemaining(endDate);
  if (days === null) return "No end date";
  if (days < 0) return "Expired";
  if (days <= 180) return "Due soon";
  return "Active";
}

function StatusPill({ endDate }) {
  const status = getStatus(endDate);
  const classes =
    status === "Expired"
      ? "bg-red-100 text-red-700"
      : status === "Due soon"
      ? "bg-amber-100 text-amber-700"
      : status === "No end date"
      ? "bg-slate-100 text-slate-700"
      : "bg-emerald-100 text-emerald-700";

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${classes}`}>
      {status}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, subtext }) {
  return (
    <Card className="rounded-2xl shadow-sm border-slate-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">{title}</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{subtext}</p>
          </div>
          <div className="rounded-2xl bg-slate-100 p-3">
            <Icon className="h-5 w-5 text-slate-700" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function CRMApp() {
  const [records, setRecords] = useState(initialRecords);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(initialRecords[0]?.id ?? null);
  const [newRecord, setNewRecord] = useState({
    customer: "",
    service: "",
    supplier: "",
    contractStart: "",
    contractEnd: "",
    notes: "",
    category: "Other",
  });

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const haystack = [record.customer, record.service, record.supplier, record.notes, record.category]
        .join(" ")
        .toLowerCase();
      const matchesSearch = haystack.includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "All" ? true : record.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [records, search, categoryFilter]);

  const selectedRecord = useMemo(
    () => records.find((record) => record.id === selectedId) || null,
    [records, selectedId]
  );

  const groupedByCustomer = useMemo(() => {
    const groups = {};
    filteredRecords.forEach((record) => {
      if (!groups[record.customer]) groups[record.customer] = [];
      groups[record.customer].push(record);
    });
    return Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredRecords]);

  const customersCount = useMemo(() => new Set(records.map((r) => r.customer)).size, [records]);
  const suppliersCount = useMemo(() => new Set(records.map((r) => r.supplier)).size, [records]);
  const activeContracts = useMemo(
    () => records.filter((r) => {
      const days = getDaysRemaining(r.contractEnd);
      return days === null || days >= 0;
    }).length,
    [records]
  );
  const expiringSoon = useMemo(
    () => records.filter((r) => {
      const days = getDaysRemaining(r.contractEnd);
      return days !== null && days >= 0 && days <= 180;
    }).length,
    [records]
  );

  function addRecord() {
    if (!newRecord.customer || !newRecord.service || !newRecord.supplier) return;

    const record = {
      id: Date.now(),
      ...newRecord,
    };

    setRecords((prev) => [record, ...prev]);
    setSelectedId(record.id);
    setNewRecord({
      customer: "",
      service: "",
      supplier: "",
      contractStart: "",
      contractEnd: "",
      notes: "",
      category: "Other",
    });
  }

  function updateSelectedRecord(field, value) {
    setRecords((prev) =>
      prev.map((record) => (record.id === selectedId ? { ...record, [field]: value } : record))
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Customer Supplier CRM
            </h1>
            <p className="mt-2 text-slate-600">
              Track which supplier each customer uses for each service, with contract dates and notes.
            </p>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button className="rounded-2xl">
                <Plus className="mr-2 h-4 w-4" />
                Add Record
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl rounded-2xl">
              <DialogHeader>
                <DialogTitle>Add Customer Service Record</DialogTitle>
              </DialogHeader>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label>Customer</Label>
                  <Input
                    value={newRecord.customer}
                    onChange={(e) => setNewRecord({ ...newRecord, customer: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Service</Label>
                  <Input
                    value={newRecord.service}
                    onChange={(e) => setNewRecord({ ...newRecord, service: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Current Supplier</Label>
                  <Input
                    value={newRecord.supplier}
                    onChange={(e) => setNewRecord({ ...newRecord, supplier: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                    value={newRecord.category}
                    onChange={(e) => setNewRecord({ ...newRecord, category: e.target.value })}
                  >
                    {categories.filter((c) => c !== "All").map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Contract Start</Label>
                  <Input
                    type="date"
                    value={newRecord.contractStart}
                    onChange={(e) => setNewRecord({ ...newRecord, contractStart: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Contract End</Label>
                  <Input
                    type="date"
                    value={newRecord.contractEnd}
                    onChange={(e) => setNewRecord({ ...newRecord, contractEnd: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Notes</Label>
                  <Textarea
                    rows={5}
                    value={newRecord.notes}
                    onChange={(e) => setNewRecord({ ...newRecord, notes: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={addRecord} className="rounded-2xl">
                  Save Record
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Customers" value={customersCount} icon={Users} subtext="Unique organisations tracked" />
          <StatCard title="Suppliers" value={suppliersCount} icon={Briefcase} subtext="Distinct suppliers recorded" />
          <StatCard title="Active Contracts" value={activeContracts} icon={Building2} subtext="Live contracts or no end date" />
          <StatCard title="Expiring Soon" value={expiringSoon} icon={CalendarRange} subtext="Ending in the next 180 days" />
        </div>

        <Tabs defaultValue="records" className="space-y-4">
          <TabsList className="grid w-full max-w-xl grid-cols-3 rounded-2xl">
            <TabsTrigger value="records">Records</TabsTrigger>
            <TabsTrigger value="customers">By Customer</TabsTrigger>
            <TabsTrigger value="detail">Detail</TabsTrigger>
          </TabsList>

          <TabsContent value="records">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card className="rounded-2xl shadow-sm xl:col-span-1">
                <CardHeader>
                  <CardTitle>Service Records</CardTitle>
                  <div className="space-y-3 pt-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <Input
                        className="rounded-2xl pl-9"
                        placeholder="Search customer, service or supplier"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    <select
                      className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </CardHeader>
                <CardContent className="max-h-[620px] space-y-3 overflow-auto">
                  {filteredRecords.map((record) => (
                    <button
                      key={record.id}
                      onClick={() => setSelectedId(record.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        selectedId === record.id
                          ? "border-slate-900 bg-slate-100"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-900">{record.customer}</p>
                          <p className="text-sm text-slate-600">{record.service}</p>
                        </div>
                        <StatusPill endDate={record.contractEnd} />
                      </div>
                      <div className="mt-3 text-sm text-slate-600">
                        <span className="font-medium">Supplier:</span> {record.supplier}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <span>{formatDate(record.contractStart)}</span>
                        <span>{formatDate(record.contractEnd)}</span>
                        <span>{record.category}</span>
                      </div>
                    </button>
                  ))}
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm xl:col-span-2">
                <CardHeader>
                  <CardTitle>Selected Record</CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedRecord ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <Label>Customer</Label>
                        <Input
                          value={selectedRecord.customer}
                          onChange={(e) => updateSelectedRecord("customer", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Service</Label>
                        <Input
                          value={selectedRecord.service}
                          onChange={(e) => updateSelectedRecord("service", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Current Supplier</Label>
                        <Input
                          value={selectedRecord.supplier}
                          onChange={(e) => updateSelectedRecord("supplier", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Category</Label>
                        <select
                          className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                          value={selectedRecord.category}
                          onChange={(e) => updateSelectedRecord("category", e.target.value)}
                        >
                          {categories.filter((c) => c !== "All").map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <Label>Contract Start</Label>
                        <Input
                          type="date"
                          value={selectedRecord.contractStart}
                          onChange={(e) => updateSelectedRecord("contractStart", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Contract End</Label>
                        <Input
                          type="date"
                          value={selectedRecord.contractEnd}
                          onChange={(e) => updateSelectedRecord("contractEnd", e.target.value)}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label>Notes</Label>
                        <Textarea
                          rows={8}
                          value={selectedRecord.notes}
                          onChange={(e) => updateSelectedRecord("notes", e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-3 pt-2 md:col-span-2 md:grid-cols-3">
                        <Card className="rounded-2xl border-slate-200 bg-slate-50">
                          <CardContent className="p-4">
                            <p className="text-xs text-slate-500">Supplier</p>
                            <p className="mt-1 font-medium">{selectedRecord.supplier || "-"}</p>
                          </CardContent>
                        </Card>
                        <Card className="rounded-2xl border-slate-200 bg-slate-50">
                          <CardContent className="p-4">
                            <p className="text-xs text-slate-500">Contract Window</p>
                            <p className="mt-1 font-medium">
                              {formatDate(selectedRecord.contractStart)} - {formatDate(selectedRecord.contractEnd)}
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="rounded-2xl border-slate-200 bg-slate-50">
                          <CardContent className="p-4">
                            <p className="text-xs text-slate-500">Status</p>
                            <p className="mt-1 font-medium">{getStatus(selectedRecord.contractEnd)}</p>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  ) : (
                    <p className="text-slate-500">Select a record to view details.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="customers">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Customer View</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {groupedByCustomer.map(([customer, customerRecords]) => (
                  <div key={customer} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="mb-4 flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-slate-600" />
                      <h3 className="font-semibold text-slate-900">{customer}</h3>
                    </div>
                    <div className="space-y-3">
                      {customerRecords.map((record) => (
                        <div
                          key={record.id}
                          className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-5"
                        >
                          <div>
                            <p className="text-xs text-slate-500">Service</p>
                            <p className="font-medium">{record.service}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Supplier</p>
                            <p className="font-medium">{record.supplier}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Start</p>
                            <p className="font-medium">{formatDate(record.contractStart)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">End</p>
                            <p className="font-medium">{formatDate(record.contractEnd)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">Category</p>
                            <p className="font-medium">{record.category}</p>
                          </div>
                          <div className="md:col-span-5">
                            <p className="text-xs text-slate-500">Notes</p>
                            <p className="mt-1 text-sm text-slate-700">{record.notes || "No notes added."}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="detail">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>How the CRM works</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-slate-700">
                <p>Each row is one customer-service-supplier record.</p>
                <p>
                  That means a single customer can have multiple rows covering WAN, LAN, firewalls, telephony,
                  managed services, or any other service you want to track.
                </p>
                <p>
                  This structure makes contract tracking much easier because every service can have its own supplier,
                  date range, and notes.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
