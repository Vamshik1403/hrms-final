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
import { toast } from "sonner";
import { FormDrawer } from "../../components/ui/form-drawer";

const API = "/backend/attendance-cards";

const CARD_TYPES = ["EM Cards", "RFID", "MIFARE", "Barcode", "QR"] as const;
const ATTENDEE_TYPES = ["Employee", "Visitor"] as const;

type AttendanceCardRow = {
  id: number;
  cardNumber: string;
  cardType?: string | null;
  attendeeType?: string | null;
  status?: boolean | null;
  createdAt?: string;
};

type FormState = {
  cardNumber: string;
  cardType: string;
  attendeeType: string;
  status: boolean;
};

const emptyForm = (): FormState => ({
  cardNumber: "",
  cardType: CARD_TYPES[0],
  attendeeType: ATTENDEE_TYPES[0],
  status: true,
});

export function AttendanceCardManagement() {
  const user = useCurrentUser();
  const canManage =
    user?.role === "SUPERADMIN" ||
    user?.role === "SERVICE_PROVIDER" ||
    user?.role === "COMPANY_ADMIN" ||
    user?.role === "BRANCH_ADMIN";

  const [rows, setRows] = useState<AttendanceCardRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<AttendanceCardRow | null>(null);
  const [viewRow, setViewRow] = useState<AttendanceCardRow | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const fetchRows = async () => {
    setLoading(true);
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error("Failed to load cards");
      const raw = await res.json();
      setRows(Array.isArray(raw) ? raw : raw?.data ?? []);
    } catch {
      toast.error("Failed to load attendance cards");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchRows();
  }, [user]);

  const resetForm = (row?: AttendanceCardRow | null) => {
    if (row) {
      setForm({
        cardNumber: row.cardNumber ?? "",
        cardType: row.cardType ?? CARD_TYPES[0],
        attendeeType: row.attendeeType ?? ATTENDEE_TYPES[0],
        status: row.status !== false,
      });
    } else {
      setForm(emptyForm());
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.cardNumber.trim()) {
      toast.error("Card number is required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        cardNumber: form.cardNumber.trim(),
        cardType: form.cardType,
        attendeeType: form.attendeeType,
        status: form.status,
      };
      const url = editingRow ? `${API}/${editingRow.id}` : API;
      const method = editingRow ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      toast.success(editingRow ? "Card updated" : "Card created");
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
    if (!confirm("Delete this attendance card?")) return;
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
    return rows.filter((r) =>
      [r.cardNumber, r.cardType, r.attendeeType].some((v) =>
        (v ?? "").toLowerCase().includes(t)
      )
    );
  }, [rows, searchTerm]);

  const showList = !isFormOpen && !viewRow;

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto px-4">
      <div className="flex items-center justify-between w-full">
        <p className="text-gray-600 text-sm">Manage attendance cards for contract workforce</p>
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
        title={editingRow ? "Edit Attendance Card" : "Create Attendance Card"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-2">
            <Label>Card Number *</Label>
            <Input
              value={form.cardNumber}
              onChange={(e) => setForm((p) => ({ ...p, cardNumber: e.target.value }))}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Card Type</Label>
              <Select
                value={form.cardType}
                onValueChange={(v) => setForm((p) => ({ ...p, cardType: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CARD_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.checked }))}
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
        title="Attendance Card Details"
      >
        {viewRow && (
          <div className="space-y-3 text-sm">
            <p>
              <strong>Card Number:</strong> {viewRow.cardNumber}
            </p>
            <p>
              <strong>Card Type:</strong> {viewRow.cardType || "—"}
            </p>
            <p>
              <strong>Attendee Type:</strong> {viewRow.attendeeType || "—"}
            </p>
            <p>
              <strong>Status:</strong> {viewRow.status !== false ? "Active" : "Inactive"}
            </p>
          </div>
        )}
      </FormDrawer>

      {showList && (
        <>
          <div className="flex items-center gap-2 bg-white rounded-lg border px-3 py-2 max-w-sm">
            <Search className="w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search cards…"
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
                    <TableHead>Card Number</TableHead>
                    <TableHead>Card Type</TableHead>
                    <TableHead>Attendee Type</TableHead>
                    <TableHead>Status</TableHead>
                    {canManage && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={canManage ? 5 : 4} className="text-center py-8 text-gray-400">
                        Loading…
                      </TableCell>
                    </TableRow>
                  ) : filteredRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={canManage ? 5 : 4} className="text-center py-8 text-gray-400">
                        No attendance cards found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRows.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.cardNumber}</TableCell>
                        <TableCell>{r.cardType || "—"}</TableCell>
                        <TableCell>{r.attendeeType || "—"}</TableCell>
                        <TableCell>
                          <Badge variant={r.status !== false ? "default" : "secondary"}>
                            {r.status !== false ? "Active" : "Inactive"}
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
