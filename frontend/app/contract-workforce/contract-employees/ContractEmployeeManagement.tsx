"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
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
import {
  filterWorkforceByContext,
  getWorkforceContextIds,
} from "../workforceContext";
import { toast } from "sonner";
import { FormDrawer } from "../../components/ui/form-drawer";
import { ID_PROOF_TYPES } from "../constants";

const API = "/backend/contract-employees";
const CONTRACTORS_API = "/backend/contractors";

type ContractorOption = {
  id: number;
  contractorName?: string | null;
  companyID?: number | null;
  serviceProviderID?: number | null;
};

type ContractEmployeeRow = {
  id: number;
  companyID?: number | null;
  serviceProviderID?: number | null;
  contractorID?: number | null;
  employeeCode?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  mobileNo?: string | null;
  email?: string | null;
  idProofType?: string | null;
  idNo?: string | null;
  skill?: string | null;
  remark?: string | null;
  wef?: string | null;
  status?: boolean | null;
  createdAt?: string;
  contractor?: {
    id: number;
    contractorName?: string | null;
    companyID?: number | null;
    serviceProviderID?: number | null;
  } | null;
};

type FormState = {
  contractorID: string;
  firstName: string;
  lastName: string;
  mobileNo: string;
  email: string;
  idProofType: string;
  idNo: string;
  skill: string;
  remark: string;
  wef: string;
  status: boolean;
};

const emptyForm = (): FormState => ({
  contractorID: "",
  firstName: "",
  lastName: "",
  mobileNo: "",
  email: "",
  idProofType: "",
  idNo: "",
  skill: "",
  remark: "",
  wef: "",
  status: true,
});

function contractorLabel(c: ContractorOption) {
  return c.contractorName?.trim() || `Contractor #${c.id}`;
}

function rowContractorName(row: ContractEmployeeRow) {
  return row.contractor?.contractorName?.trim() || (row.contractorID ? `Contractor #${row.contractorID}` : "—");
}

function employeeDisplayName(e: ContractEmployeeRow) {
  return [e.firstName, e.lastName].filter(Boolean).join(" ").trim() || `Employee #${e.id}`;
}

async function parseApiError(res: Response): Promise<string> {
  const text = await res.text();
  try {
    const json = JSON.parse(text);
    if (Array.isArray(json.message)) return json.message.join(", ");
    if (typeof json.message === "string") return json.message;
  } catch {
    /* plain text */
  }
  return text || `Request failed (${res.status})`;
}

function toPayload(form: FormState, contextIds: ReturnType<typeof getWorkforceContextIds>) {
  return {
    ...contextIds,
    contractorID: form.contractorID ? Number(form.contractorID) : undefined,
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim() || undefined,
    mobileNo: form.mobileNo.trim() || undefined,
    email: form.email.trim() || undefined,
    idProofType: form.idProofType || undefined,
    idNo: form.idNo.trim() || undefined,
    skill: form.skill.trim() || undefined,
    remark: form.remark.trim() || undefined,
    wef: form.wef || undefined,
    status: form.status,
  };
}

function rowToForm(row: ContractEmployeeRow): FormState {
  return {
    contractorID: row.contractorID != null ? String(row.contractorID) : row.contractor?.id != null ? String(row.contractor.id) : "",
    firstName: row.firstName ?? "",
    lastName: row.lastName ?? "",
    mobileNo: row.mobileNo ?? "",
    email: row.email ?? "",
    idProofType: row.idProofType ?? "",
    idNo: row.idNo ?? "",
    skill: row.skill ?? "",
    remark: row.remark ?? "",
    wef: row.wef ? new Date(row.wef).toISOString().split("T")[0] : "",
    status: row.status !== false,
  };
}

interface EmployeeFormProps {
  initialData: ContractEmployeeRow | null;
  contractors: ContractorOption[];
  onCancel: () => void;
  onSave: (payload: ReturnType<typeof toPayload>) => void | Promise<void>;
  contextIds: ReturnType<typeof getWorkforceContextIds>;
  saving: boolean;
}

function EmployeeForm({
  initialData,
  contractors,
  onCancel,
  onSave,
  saving,
  contextIds,
}: EmployeeFormProps) {
  const [form, setForm] = useState<FormState>(() =>
    initialData ? rowToForm(initialData) : emptyForm()
  );

  useEffect(() => {
    setForm(initialData ? rowToForm(initialData) : emptyForm());
  }, [initialData]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((p) => ({ ...p, [key]: value }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!form.firstName.trim()) {
          toast.error("First name is required");
          return;
        }
        onSave(toPayload(form, contextIds));
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Contractor</Label>
          <Select
            value={form.contractorID || "none"}
            onValueChange={(v) => update("contractorID", v === "none" ? "" : v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select contractor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Select contractor</SelectItem>
              {contractors.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {contractorLabel(c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>W.E.F</Label>
          <Input type="date" value={form.wef} onChange={(e) => update("wef", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>First Name *</Label>
          <Input
            value={form.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Last Name</Label>
          <Input value={form.lastName} onChange={(e) => update("lastName", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Mobile No</Label>
          <Input value={form.mobileNo} onChange={(e) => update("mobileNo", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Email</Label>
          <Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>ID Proof Type</Label>
          <Select
            value={form.idProofType || "none"}
            onValueChange={(v) => update("idProofType", v === "none" ? "" : v)}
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
          <Input value={form.idNo} onChange={(e) => update("idNo", e.target.value)} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Skill</Label>
          <Input value={form.skill} onChange={(e) => update("skill", e.target.value)} />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Remark</Label>
        <Textarea value={form.remark} onChange={(e) => update("remark", e.target.value)} rows={3} />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.status}
          onChange={(e) => update("status", e.target.checked)}
          className="rounded border-gray-300"
        />
        Active
      </label>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : initialData ? "Update" : "Save"}
        </Button>
      </div>
    </form>
  );
}

export function ContractEmployeeManagement() {
  const user = useCurrentUser();
  const canManage =
    user?.role === "SUPERADMIN" ||
    user?.role === "SERVICE_PROVIDER" ||
    user?.role === "COMPANY_ADMIN" ||
    user?.role === "BRANCH_ADMIN";

  const [rows, setRows] = useState<ContractEmployeeRow[]>([]);
  const [contractors, setContractors] = useState<ContractorOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<ContractEmployeeRow | null>(null);
  const [viewRow, setViewRow] = useState<ContractEmployeeRow | null>(null);

  const fetchContractors = async () => {
    try {
      const res = await fetch(CONTRACTORS_API);
      if (!res.ok) throw new Error("Failed to load contractors");
      const raw = await res.json();
      const all: ContractorOption[] = Array.isArray(raw) ? raw : raw?.data ?? [];
      setContractors(filterWorkforceByContext(all as ContractorOption[], user));
    } catch {
      setContractors([]);
    }
  };

  const fetchRows = async () => {
    setLoading(true);
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error("Failed to load contract employees");
      const raw = await res.json();
      const all: ContractEmployeeRow[] = Array.isArray(raw) ? raw : raw?.data ?? [];
      setRows(filterWorkforceByContext(all as ContractEmployeeRow[], user));
    } catch {
      toast.error("Failed to load contract employees");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRows();
      fetchContractors();
    }
  }, [user]);

  useEffect(() => {
    const handler = () => {
      fetchRows();
      fetchContractors();
    };
    window.addEventListener("sidebar-context-changed", handler);
    return () => window.removeEventListener("sidebar-context-changed", handler);
  }, [user]);

  const handleSave = async (payload: ReturnType<typeof toPayload>) => {
    setSaving(true);
    try {
      const url = editingRow ? `${API}/${editingRow.id}` : API;
      const method = editingRow ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await parseApiError(res));
      toast.success(editingRow ? "Contract employee updated" : "Contract employee created");
      setIsFormOpen(false);
      setEditingRow(null);
      await fetchRows();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Save failed";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const contextIds = useMemo(() => getWorkforceContextIds(user), [user]);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this contract employee?")) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(await res.text());
      toast.success("Deleted");
      fetchRows();
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingRow(null);
    setViewRow(null);
  };

  const filteredRows = useMemo(() => {
    const t = searchTerm.trim().toLowerCase();
    if (!t) return rows;
    return rows.filter((r) => {
      const name = employeeDisplayName(r).toLowerCase();
      const contractor = rowContractorName(r).toLowerCase();
      const parts = [
        name,
        contractor,
        r.mobileNo ?? "",
        r.email ?? "",
        r.skill ?? "",
        r.employeeCode ?? "",
      ];
      return parts.some((p) => p.toLowerCase().includes(t));
    });
  }, [rows, searchTerm]);

  const showList = !isFormOpen && !viewRow;

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto px-4">
      <div className="flex items-center justify-between w-full">
        <p className="text-gray-600 text-sm">Manage contract workforce employees</p>
        {showList && canManage && (
          <Button
            onClick={() => {
              setEditingRow(null);
              setIsFormOpen(true);
            }}
            className="text-sm px-3 py-2"
          >
            <Plus className="w-4 h-4 mr-1" /> Add New
          </Button>
        )}
        {!showList && (
          <Button variant="outline" onClick={handleCancel} className="text-sm px-3 py-2">
            <X className="w-4 h-4 mr-1" /> Cancel
          </Button>
        )}
      </div>

      <FormDrawer
        open={isFormOpen}
        onOpenChange={(v) => {
          if (!v) handleCancel();
        }}
        title={editingRow ? "Edit Contract Employee" : "Create Contract Employee"}
      >
        <EmployeeForm
          initialData={editingRow}
          contractors={contractors}
          onCancel={handleCancel}
          onSave={handleSave}
          saving={saving}
          contextIds={contextIds}
        />
      </FormDrawer>

      <FormDrawer
        open={!!viewRow}
        onOpenChange={(v) => {
          if (!v) setViewRow(null);
        }}
        title="Contract Employee Details"
      >
        {viewRow && (
          <div className="space-y-3 text-sm">
            <p>
              <strong>Name:</strong> {employeeDisplayName(viewRow)}
            </p>
            <p>
              <strong>Contractor:</strong> {rowContractorName(viewRow)}
            </p>
            <p>
              <strong>Mobile:</strong> {viewRow.mobileNo || "—"}
            </p>
            <p>
              <strong>Email:</strong> {viewRow.email || "—"}
            </p>
            <p>
              <strong>ID Proof:</strong> {viewRow.idProofType || "—"} {viewRow.idNo ? `(${viewRow.idNo})` : ""}
            </p>
            <p>
              <strong>Skill:</strong> {viewRow.skill || "—"}
            </p>
            <p>
              <strong>W.E.F:</strong>{" "}
              {viewRow.wef ? new Date(viewRow.wef).toLocaleDateString() : "—"}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              {viewRow.status !== false ? "Active" : "Inactive"}
            </p>
            <p>
              <strong>Remark:</strong> {viewRow.remark || "—"}
            </p>
          </div>
        )}
      </FormDrawer>

      {showList && (
        <>
          <div className="flex items-center gap-2 bg-white rounded-lg border px-3 py-2 max-w-sm">
            <Search className="w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search employees…"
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
                    <TableHead>ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Contractor</TableHead>
                    <TableHead>Mobile</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Skill</TableHead>
                    <TableHead>Status</TableHead>
                    {canManage && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={canManage ? 8 : 7} className="text-center py-8 text-gray-400">
                        Loading…
                      </TableCell>
                    </TableRow>
                  ) : filteredRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={canManage ? 8 : 7} className="text-center py-8 text-gray-400">
                        No contract employees found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRows.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-mono text-xs text-gray-500">{r.id}</TableCell>
                        <TableCell className="font-medium">{employeeDisplayName(r)}</TableCell>
                        <TableCell>{rowContractorName(r)}</TableCell>
                        <TableCell>{r.mobileNo || "—"}</TableCell>
                        <TableCell>{r.email || "—"}</TableCell>
                        <TableCell>{r.skill || "—"}</TableCell>
                        <TableCell>
                          <Badge variant={r.status !== false ? "default" : "secondary"}>
                            {r.status !== false ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        {canManage && (
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setViewRow(r)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingRow(r);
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
