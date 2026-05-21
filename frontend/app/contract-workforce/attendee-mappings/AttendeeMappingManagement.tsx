"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Plus, Search, Edit, Trash2, Eye, X } from "lucide-react";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { filterWorkforceByContext } from "../workforceContext";
import { toast } from "sonner";
import { FormDrawer } from "../../components/ui/form-drawer";
import { ID_PROOF_TYPES } from "../constants";

const API = "/backend/attendee-mappings";
const EMP_API = "/backend/contract-employees";
const CARDS_API = "/backend/attendance-cards";

const ATTENDEE_TYPES = ["Employee", "Visitor"] as const;

type ContractEmployeeOption = {
  id: number;
  companyID?: number | null;
  serviceProviderID?: number | null;
  contractorID?: number | null;
  firstName?: string | null;
  lastName?: string | null;
  mobileNo?: string | null;
  email?: string | null;
  idProofType?: string | null;
  idNo?: string | null;
  contractor?: {
    contractorName?: string | null;
    companyID?: number | null;
    serviceProviderID?: number | null;
  } | null;
};

type CardOption = { id: number; cardNumber: string; cardType?: string | null };

type AttendeeMappingRow = {
  id: number;
  companyID?: number | null;
  serviceProviderID?: number | null;
  contractor?: ContractEmployeeOption["contractor"];
  contractEmployeeID?: number | null;
  cardID?: number | null;
  attendeeType?: string | null;
  fullName?: string | null;
  mobileNo?: string | null;
  email?: string | null;
  idProofType?: string | null;
  idNo?: string | null;
  wef?: string | null;
  isActive?: boolean | null;
  contractEmployee?: ContractEmployeeOption | null;
  attendanceCard?: CardOption | null;
};

type FormState = {
  attendeeType: string;
  contractEmployeeID: string;
  cardID: string;
  wef: string;
  isActive: boolean;
  fullName: string;
  mobileNo: string;
  email: string;
  idProofType: string;
  idNo: string;
  contractorName: string;
};

const emptyForm = (): FormState => ({
  attendeeType: ATTENDEE_TYPES[0],
  contractEmployeeID: "",
  cardID: "",
  wef: "",
  isActive: true,
  fullName: "",
  mobileNo: "",
  email: "",
  idProofType: "",
  idNo: "",
  contractorName: "",
});

function empLabel(e: ContractEmployeeOption) {
  const name = [e.firstName, e.lastName].filter(Boolean).join(" ").trim() || `Employee #${e.id}`;
  const contractor = e.contractor?.contractorName?.trim();
  return contractor ? `${name} (${contractor})` : name;
}

function rowEmployeeName(row: AttendeeMappingRow) {
  if (row.fullName?.trim()) return row.fullName.trim();
  const e = row.contractEmployee;
  if (!e) return "—";
  return [e.firstName, e.lastName].filter(Boolean).join(" ").trim() || `Employee #${e.id}`;
}

export function AttendeeMappingManagement() {
  const user = useCurrentUser();
  const canManage =
    user?.role === "SUPERADMIN" ||
    user?.role === "SERVICE_PROVIDER" ||
    user?.role === "COMPANY_ADMIN" ||
    user?.role === "BRANCH_ADMIN";

  const [rows, setRows] = useState<AttendeeMappingRow[]>([]);
  const [employees, setEmployees] = useState<ContractEmployeeOption[]>([]);
  const [cards, setCards] = useState<CardOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<AttendeeMappingRow | null>(null);
  const [viewRow, setViewRow] = useState<AttendeeMappingRow | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const fetchEmployees = async () => {
    try {
      const res = await fetch(EMP_API);
      if (!res.ok) throw new Error("Failed to load employees");
      const raw = await res.json();
      const all: ContractEmployeeOption[] = Array.isArray(raw) ? raw : raw?.data ?? [];
      setEmployees(filterWorkforceByContext(all, user));
    } catch {
      setEmployees([]);
    }
  };

  const fetchCards = async () => {
    try {
      const res = await fetch(CARDS_API);
      const raw = await res.json();
      setCards(Array.isArray(raw) ? raw : raw?.data ?? []);
    } catch {
      setCards([]);
    }
  };

  const fetchRows = async () => {
    setLoading(true);
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error("Failed to load mappings");
      const raw = await res.json();
      const all: AttendeeMappingRow[] = Array.isArray(raw) ? raw : raw?.data ?? [];
      const scoped = all.map((r) => ({
        ...r,
        companyID: r.contractEmployee?.companyID ?? null,
        serviceProviderID: r.contractEmployee?.serviceProviderID ?? null,
        contractor: r.contractEmployee?.contractor ?? null,
      }));
      setRows(filterWorkforceByContext(scoped, user));
    } catch {
      toast.error("Failed to load attendee mappings");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRows();
      fetchEmployees();
      fetchCards();
    }
  }, [user]);

  useEffect(() => {
    const handler = () => {
      fetchRows();
      fetchEmployees();
      fetchCards();
    };
    window.addEventListener("sidebar-context-changed", handler);
    return () => window.removeEventListener("sidebar-context-changed", handler);
  }, [user]);

  const applyEmployeeToForm = (empId: string) => {
    const emp = employees.find((e) => String(e.id) === empId);
    if (!emp) return;
    const name = [emp.firstName, emp.lastName].filter(Boolean).join(" ").trim();
    setForm((p) => ({
      ...p,
      contractEmployeeID: empId,
      fullName: name,
      mobileNo: emp.mobileNo ?? "",
      email: emp.email ?? "",
      idProofType: emp.idProofType ?? "",
      idNo: emp.idNo ?? "",
      contractorName: emp.contractor?.contractorName?.trim() ?? "",
    }));
  };

  const resetForm = (row?: AttendeeMappingRow | null) => {
    if (row) {
      setForm({
        attendeeType: row.attendeeType ?? ATTENDEE_TYPES[0],
        contractEmployeeID:
          row.contractEmployeeID != null
            ? String(row.contractEmployeeID)
            : row.contractEmployee?.id != null
              ? String(row.contractEmployee.id)
              : "",
        cardID:
          row.cardID != null
            ? String(row.cardID)
            : row.attendanceCard?.id != null
              ? String(row.attendanceCard.id)
              : "",
        wef: row.wef ? new Date(row.wef).toISOString().split("T")[0] : "",
        isActive: row.isActive !== false,
        fullName: row.fullName ?? "",
        mobileNo: row.mobileNo ?? "",
        email: row.email ?? "",
        idProofType: row.idProofType ?? "",
        idNo: row.idNo ?? "",
        contractorName: row.contractEmployee?.contractor?.contractorName ?? "",
      });
    } else {
      setForm(emptyForm());
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.contractEmployeeID) {
      toast.error("Please select a contract employee");
      return;
    }
    if (!form.cardID) {
      toast.error("Please select an attendance card");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        contractEmployeeID: Number(form.contractEmployeeID),
        cardID: Number(form.cardID),
        attendeeType: form.attendeeType,
        fullName: form.fullName.trim() || undefined,
        mobileNo: form.mobileNo.trim() || undefined,
        email: form.email.trim() || undefined,
        idProofType: form.idProofType || undefined,
        idNo: form.idNo.trim() || undefined,
        wef: form.wef || undefined,
        isActive: form.isActive,
      };
      const url = editingRow ? `${API}/${editingRow.id}` : API;
      const method = editingRow ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      toast.success(editingRow ? "Mapping updated" : "Mapping created");
      setIsFormOpen(false);
      setEditingRow(null);
      await fetchRows();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this attendee mapping?")) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
      toast.success("Deleted");
      fetchRows();
    } catch {
      toast.error("Delete failed");
    }
  };

  const filteredRows = useMemo(() => {
    const t = searchTerm.trim().toLowerCase();
    if (!t) return rows;
    return rows.filter((r) => {
      const parts = [
        rowEmployeeName(r),
        r.attendanceCard?.cardNumber ?? "",
        r.attendeeType ?? "",
        r.contractEmployee?.contractor?.contractorName ?? "",
      ];
      return parts.some((p) => p.toLowerCase().includes(t));
    });
  }, [rows, searchTerm]);

  const showList = !isFormOpen && !viewRow;

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto px-4">
      <div className="flex items-center justify-between w-full">
        <p className="text-gray-600 text-sm">Map contract employees to attendance cards</p>
        {showList && canManage && (
          <Button
            onClick={() => {
              setEditingRow(null);
              resetForm(null);
              setIsFormOpen(true);
            }}
            className="text-sm px-3 py-2"
          >
            <Plus className="w-4 h-4 mr-1" /> Add New
          </Button>
        )}
        {!showList && (
          <Button
            variant="outline"
            onClick={() => {
              setIsFormOpen(false);
              setEditingRow(null);
              setViewRow(null);
            }}
            className="text-sm px-3 py-2"
          >
            <X className="w-4 h-4 mr-1" /> Cancel
          </Button>
        )}
      </div>

      <FormDrawer
        open={isFormOpen}
        onOpenChange={(v) => {
          if (!v) {
            setIsFormOpen(false);
            setEditingRow(null);
          }
        }}
        title={editingRow ? "Edit Attendee Mapping" : "Create Attendee Mapping"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Attendee Type</Label>
              <Select
                value={form.attendeeType}
                onValueChange={(v) => setForm((p) => ({ ...p, attendeeType: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ATTENDEE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>W.E.F</Label>
              <Input
                type="date"
                value={form.wef}
                onChange={(e) => setForm((p) => ({ ...p, wef: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Contract Employee *</Label>
            <Select
              value={form.contractEmployeeID || "none"}
              onValueChange={(v) => {
                if (v === "none") {
                  setForm((p) => ({ ...p, contractEmployeeID: "", contractorName: "" }));
                } else {
                  applyEmployeeToForm(v);
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Select employee</SelectItem>
                {employees.map((e) => (
                  <SelectItem key={e.id} value={String(e.id)}>
                    {empLabel(e)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Attendance Card *</Label>
            <Select
              value={form.cardID || "none"}
              onValueChange={(v) =>
                setForm((p) => ({ ...p, cardID: v === "none" ? "" : v }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select card" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Select card</SelectItem>
                {cards.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.cardNumber}
                    {c.cardType ? ` — ${c.cardType}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Contractor</Label>
              <Input value={form.contractorName} readOnly className="bg-gray-50" />
            </div>
            <div className="space-y-2">
              <Label>Mobile</Label>
              <Input
                value={form.mobileNo}
                onChange={(e) => setForm((p) => ({ ...p, mobileNo: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>ID Proof Type</Label>
              <Select
                value={form.idProofType || "none"}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, idProofType: v === "none" ? "" : v }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select ID proof type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Select ID proof type</SelectItem>
                  {ID_PROOF_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>ID No</Label>
              <Input
                value={form.idNo}
                onChange={(e) => setForm((p) => ({ ...p, idNo: e.target.value }))}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              className="rounded border-gray-300"
            />
            Active
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsFormOpen(false);
                setEditingRow(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : editingRow ? "Update" : "Save"}
            </Button>
          </div>
        </form>
      </FormDrawer>

      <FormDrawer
        open={!!viewRow}
        onOpenChange={(v) => {
          if (!v) setViewRow(null);
        }}
        title="Attendee Mapping Details"
      >
        {viewRow && (
          <div className="space-y-3 text-sm">
            <p>
              <strong>Name:</strong> {rowEmployeeName(viewRow)}
            </p>
            <p>
              <strong>Card:</strong> {viewRow.attendanceCard?.cardNumber ?? "—"}
            </p>
            <p>
              <strong>Attendee Type:</strong> {viewRow.attendeeType || "—"}
            </p>
            <p>
              <strong>Contractor:</strong>{" "}
              {viewRow.contractEmployee?.contractor?.contractorName || "—"}
            </p>
            <p>
              <strong>Status:</strong> {viewRow.isActive !== false ? "Active" : "Inactive"}
            </p>
          </div>
        )}
      </FormDrawer>

      {showList && (
        <>
          <div className="flex items-center gap-2 bg-white rounded-lg border px-3 py-2 max-w-sm">
            <Search className="w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search mappings…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-8 px-0 text-sm"
            />
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Card</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Contractor</TableHead>
                    <TableHead>Status</TableHead>
                    {canManage && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={canManage ? 6 : 5} className="text-center py-8 text-gray-400">
                        Loading…
                      </TableCell>
                    </TableRow>
                  ) : filteredRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={canManage ? 6 : 5} className="text-center py-8 text-gray-400">
                        No attendee mappings found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRows.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{rowEmployeeName(r)}</TableCell>
                        <TableCell>{r.attendanceCard?.cardNumber ?? "—"}</TableCell>
                        <TableCell>{r.attendeeType || "—"}</TableCell>
                        <TableCell>
                          {r.contractEmployee?.contractor?.contractorName || "—"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={r.isActive !== false ? "default" : "secondary"}>
                            {r.isActive !== false ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        {canManage && (
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button variant="ghost" size="sm" onClick={() => setViewRow(r)}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingRow(r);
                                  resetForm(r);
                                  setIsFormOpen(true);
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(r.id)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
